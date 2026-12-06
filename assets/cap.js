/* Voluen: capítulo 03 (palco cinematográfico em quatro cenas) e capítulo 07 (assinatura de encerramento).
   Tudo desenhado em canvas 2D a partir de curvas procedurais; só cores oficiais. Sem dependências.
   Respeita prefers-reduced-motion e o botão de movimento (html[data-motion=off]). */
(function () {
  'use strict';
  var d = document, de = d.documentElement;
  var RM = matchMedia('(prefers-reduced-motion:reduce)');
  function semMov() { return RM.matches || de.getAttribute('data-motion') === 'off'; }
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, floor = Math.floor;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function sm(x) { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var fraco = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;

  /* ---------- recursos comuns: sprites de brilho, grão, bloom ---------- */
  function sprite(rgb) {
    var c = d.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d');
    var g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(' + rgb + ',.8)'); g.addColorStop(.18, 'rgba(' + rgb + ',.4)'); g.addColorStop(.5, 'rgba(' + rgb + ',.14)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
  }
  var SP = { w: sprite('235,248,255'), c: sprite('43,179,230'), b: sprite('26,127,203') };
  var grao = (function () {
    var c = d.createElement('canvas'); c.width = c.height = 200; var x = c.getContext('2d'), im = x.createImageData(200, 200), r = rng(7);
    for (var i = 0; i < im.data.length; i += 4) { var v = 128 + (r() - .5) * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); return c;
  })();


  /* ---------- motor: família de linhas fluidas com halo e fluxo de luz ---------- */
  var NP = fraco ? 44 : 72;
  function familia(P, t, o) {
    var ctx = P.ctx, W = P.W, pr = P.pr, n = o.n, N = o.N || NP, x0 = -.03 * W, x1 = 1.03 * W, i, j;
    ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (i = 0; i < n; i++) {
      var cc = o.cor ? o.cor(i, n) : o.col, al = o.a;
      ctx.beginPath();
      for (j = 0; j <= N; j++) { var xn = j / N, y = o.y(xn, i, t); if (j) ctx.lineTo(x0 + (x1 - x0) * xn, y); else ctx.moveTo(x0 + (x1 - x0) * xn, y); }
      ctx.strokeStyle = 'rgba(' + cc + ',1)';
      if (o.halo) { ctx.globalAlpha = al * o.halo; ctx.lineWidth = o.w * pr * o.hw; ctx.stroke(); }
      ctx.globalAlpha = al; ctx.lineWidth = o.w * pr; if (o.dash) ctx.setLineDash([o.dash[0] * pr, o.dash[1] * pr]); ctx.stroke(); if (o.dash) ctx.setLineDash([]);
      if (o.fluxo && i % o.fluxo === 0) {
        var q = ((t * o.fv + i * .173 + (o.fo || 0)) % 1.5) - .25, xa = x0 + (x1 - x0) * (q - .2), xb = x0 + (x1 - x0) * q;
        var g = ctx.createLinearGradient(xa, 0, xb, 0); g.addColorStop(0, 'rgba(235,248,255,0)'); g.addColorStop(.85, 'rgba(235,248,255,1)'); g.addColorStop(1, 'rgba(235,248,255,0)');
        ctx.strokeStyle = g; ctx.globalAlpha = o.fa; ctx.lineWidth = o.w * pr * 1.7; ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function Palco(cv, opc) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, pr = 1, mob = false;
    var b1 = d.createElement('canvas'), b2 = d.createElement('canvas'), x1 = b1.getContext('2d'), x2 = b2.getContext('2d');
    var o = { ctx: ctx, W: 0, H: 0, mob: false, pr: 1, esc: 1, ema: 16, n: 0 };
    /* qualidade adaptativa: se o aparelho não sustenta o quadro, reduz a resolução interna (nunca abaixo de 78%) */
    o.adapta = function (dtms) { o.ema += (dtms - o.ema) * .08; if (++o.n > 40 && o.ema > 31 && o.esc > .7) { o.esc = max(.7, o.esc * .92); o.n = 0; o.ema = 18; o.dim(); } };
    o.dim = function () {
      var r = cv.parentNode.getBoundingClientRect();
      pr = min(devicePixelRatio || 1, fraco ? 1.75 : 2, Math.sqrt(2300000 / max(1, r.width * r.height))) * o.esc;
      W = max(2, Math.round(r.width * pr)); H = max(2, Math.round(r.height * pr));
      cv.width = W; cv.height = H; b1.width = max(2, W / 5 | 0); b1.height = max(2, H / 5 | 0); b2.width = max(2, W / 16 | 0); b2.height = max(2, H / 16 | 0);
      o.W = W; o.H = H; o.pr = pr; o.mob = r.width < 700;
    };
    o.bloom = function (a1, a2) {
      x1.imageSmoothingEnabled = x2.imageSmoothingEnabled = true; x1.imageSmoothingQuality = x2.imageSmoothingQuality = 'high';
      x1.clearRect(0, 0, b1.width, b1.height); x1.drawImage(cv, 0, 0, b1.width, b1.height);
      x2.clearRect(0, 0, b2.width, b2.height); x2.drawImage(b1, 0, 0, b2.width, b2.height);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = a1; ctx.drawImage(b1, 0, 0, W, H); ctx.globalAlpha = a2; ctx.drawImage(b2, 0, 0, W, H); ctx.restore();
    };
    o.fim = function (t, vig) {
      ctx.save();
      var g = ctx.createRadialGradient(W / 2, H / 2, min(W, H) * .35, W / 2, H / 2, max(W, H) * .78);
      g.addColorStop(0, 'rgba(4,22,52,0)'); g.addColorStop(1, 'rgba(4,22,52,' + (vig || .55) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .07;
      var ox = (t * 37 % 200) | 0, oy = (t * 53 % 200) | 0; ctx.translate(-ox, -oy); ctx.fillStyle = ctx.createPattern(grao, 'repeat'); ctx.fillRect(0, 0, W + 200, H + 200);
      ctx.restore();
    };
    o.brilho = function (k, x, y, r, a) { ctx.globalAlpha = a * .5; ctx.drawImage(SP[k], x - r, y - r, r * 2, r * 2); };
    return o;
  }

  /* =====================================================================
     CAPÍTULO 03: palco com quatro cenas (Pesquisa, Conhecimento, Engenharia, Inovação)
     ===================================================================== */
  var sec = d.getElementById('engenharia'), trilho = d.getElementById('c3-trilho'), pin = d.getElementById('c3-pin'), cv3 = d.getElementById('c3-cv');
  var c3 = null;
  if (sec && trilho && pin && cv3 && cv3.getContext) c3 = (function () {
    var P = Palco(cv3), ctx = P.ctx;
    var paineis = [].slice.call(sec.querySelectorAll('.c3-p')), rail = [].slice.call(sec.querySelectorAll('.c3-r'));
    var p = 0, alvoP = 0, ativo = -1, vis = false, raf = 0, ultimo = 0, vivo = false, t0 = performance.now();
    var u, cx, cy, mob, sv = false;
    function lay() {
      var W = P.W, H = P.H; mob = P.mob;
      if (mob) { cx = W * .5; cy = H * .4; u = min(W * .98, H * .46); }
      else if (sv) { cx = W * .5; cy = H * .5; u = min(W * .5, H * .86); }
      else { cx = W * .66; cy = H * .5; u = min(W * .5, H * .82); }
    }
    /* ---- Cenas: linhas fluidas em três planos de profundidade (mesma linguagem do encerramento) ---- */
    var rn = rng(5), ph = [], kk = [], ss = [];
    for (var q0 = 0; q0 < 40; q0++) { ph.push(rn() * TAU); kk.push(4 + rn() * 7); ss.push(.4 + rn() * .8); }
    function planos(t, w, pp, o) {
      /* plano distante: linhas pequenas e suaves; plano próximo: poucas linhas largas, com desfoque discreto */
      var W = P.W, H = P.H, par = pp * .5;
      familia(P, t, { n: fraco ? 9 : 14, N: 40, col: '127,216,245', a: .17 * w * o.f, w: .8, y: function (xn, i) { return H * (.1 + .3 * i / 14) + sin(xn * 6 + ph[i] + t * .05 + par) * H * .012; } });
      familia(P, t, { n: 3, N: 40, col: '160,226,250', a: .2 * w * o.n, w: 3, halo: .55, hw: 4.5, y: function (xn, i) { return H * (.82 + i * .06) + sin(xn * 2.1 + ph[i + 20] - t * .07 - par * 2) * H * .05; } });
    }
    function cena1(t, w, s, pp) {
      var W = P.W, H = P.H, par = pp * .6, vx = -.5, vy = .02;
      function fan(spread, n) { return function (xn, i, tt) { var u = i / (n - 1) * 1.15 - .08, r = (xn - vx) / (1 - vx); return H * vy + u * spread * H * r + sin(xn * 5.3 + ph[i] - tt * .09 * ss[i] + par) * H * .03 * r; }; }
      planos(t, w, pp, { f: 1, n: 1 });
      familia(P, t, { n: fraco ? 14 : 22, col: '127,216,245', a: .3 * w, w: .8, y: fan(1.0, fraco ? 14 : 22) });
      familia(P, t, { n: 15, col: '235,248,255', a: .5 * w, w: 1.2, halo: .35, hw: 3, fluxo: 2, fv: .06, fa: .6 * w, y: fan(1.12, 15) });
      familia(P, t, { n: 7, col: '160,226,250', a: .42 * w, w: 2.6, halo: .45, hw: 3.6, fluxo: 1, fv: .045, fa: .55 * w, y: fan(1.3, 7) });
    }
    function cena2(t, w, s, pp) {
      var W = P.W, H = P.H, par = pp * .5, f = s * 1.35 - .12;
      function org(top, span, n, amp, dis) {
        return function (xn, i, tt) {
          var u = i / (n - 1), yo = H * (top + u * span) + sin(xn * 3.1 + tt * .15 + par) * H * amp * (1 + .35 * u);
          var yd = H * (top + u * span) + sin(xn * kk[i] + ph[i] + tt * .35 * ss[i]) * H * dis + sin(xn * kk[i] * 2.3 + ph[i + 7] - tt * .2) * H * dis * .45;
          return lerp(yd, yo, sm((f - xn) * 3.2 + .35));
        };
      }
      var cor = function (i, n) { return i % 3 === 0 ? '235,248,255' : i % 3 === 1 ? '127,216,245' : '43,179,230'; };
      planos(t, w, pp, { f: .8, n: .8 });
      familia(P, t, { n: fraco ? 12 : 18, cor: cor, a: .2 * w, w: .8, y: org(.14, .7, fraco ? 12 : 18, .02, .05) });
      familia(P, t, { n: 13, cor: cor, a: .4 * w, w: 1.3, halo: .3, hw: 3, fluxo: 3, fv: .05, fa: .45 * w, y: org(.2, .66, 13, .025, .085) });
      familia(P, t, { n: 6, cor: cor, a: .34 * w, w: 2.3, halo: .4, hw: 3.4, y: org(.3, .6, 6, .03, .12) });
    }
    var tickN = 56;
    function cena3(t, w, s, pp) {
      var W = P.W, H = P.H, ctx = P.ctx, par = pp * .4, m = 7, j, k;
      planos(t, w, pp, { f: .7, n: .6 });
      function yj(xn, jj, tt) { var u = jj / (m - 1); return H * (.16 + .72 * Math.pow(u, 1.35)) + sin(xn * 3 + tt * .13 + par) * H * (.022 + .012 * jj); }
      var ent = function (jj) { return sm(s * 3.4 - (m - 1 - jj) * .28 + .25); };
      for (j = 0; j < m - 1; j++) { /* lâminas: superfícies entre camadas consecutivas */
        var e = ent(j), x0 = -.03 * W, x1 = 1.03 * W, N = 40;
        ctx.beginPath(); for (k = 0; k <= N; k++) { var xn = k / N; ctx.lineTo(x0 + (x1 - x0) * xn, yj(xn, j, t) + (1 - e) * H * .12); }
        for (k = N; k >= 0; k--) { xn = k / N; ctx.lineTo(x0 + (x1 - x0) * xn, yj(xn, j + 1, t) + (1 - ent(j + 1)) * H * .12); }
        ctx.closePath(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(' + (j % 2 ? '26,127,203' : '43,179,230') + ',1)'; ctx.globalAlpha = (.1 + .02 * j) * w * e; ctx.fill();
      }
      for (j = 0; j < m; j++) {
        e = ent(j); var jj = j, ya = function (xn, i, tt) { return yj(xn, jj, tt) + (1 - e) * H * .12; };
        familia(P, t, { n: 1, col: j === m - 1 ? '235,248,255' : '160,226,250', a: (.45 + .06 * j) * w * e, w: 1 + .35 * j, halo: .3, hw: 3, fluxo: 1, fv: .09, fa: .6 * w * e, fo: -j * .07, y: ya });
        /* marcas de precisão ao longo da borda */
        ctx.beginPath(); for (k = 0; k < tickN; k++) { var tx = ((k + .5) / tickN) * W, ty = ya(k / tickN, 0, t); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty + (3 + 2.2 * j) * P.pr); }
        ctx.strokeStyle = 'rgba(160,226,250,1)'; ctx.globalAlpha = .3 * w * e; ctx.lineWidth = P.pr; ctx.stroke();
      }
      /* condutos verticais coordenados */
      [.6, .76, .9].forEach(function (cx0, ci) {
        var xn = cx0, yA = yj(xn, 0, t) + (1 - ent(0)) * H * .12, yB = yj(xn, m - 1, t); ctx.beginPath(); ctx.moveTo(xn * W, yA); ctx.lineTo(xn * W, yB);
        ctx.setLineDash([2 * P.pr, 9 * P.pr]); ctx.lineDashOffset = -t * 14 * P.pr; ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.globalAlpha = .45 * w * ent(m - 1); ctx.lineWidth = 1.3 * P.pr; ctx.stroke(); ctx.setLineDash([]);
      });
    }
    function cena4(t, w, s, pp) {
      var W = P.W, H = P.H, ctx = P.ctx, par = pp * .5, e = sm(s * 1.5), n = 9, i, k;
      planos(t, w, pp, { f: .9, n: .9 });
      var kf = lerp(8, 2.1, e), amp = lerp(.02, .105, e), jit = (1 - e) * .006;
      function ym(i0) { return function (xn, i, tt) { var u = i0 == null ? i : i0, b = (.16 + .68 * (u / (n - 1))); return H * b + sin(xn * kf + ph[u] + tt * .22 * ss[u] + par) * H * amp * (.7 + .5 * sin(u * 1.3)) + sin(xn * 37 + u * 3 + tt * 3) * H * jit + sin(xn * 2 - tt * .1) * H * .03 * e; }; }
      /* superfície que surge entre as linhas à medida que a ideia vira solução */
      ctx.globalCompositeOperation = 'source-over';
      for (i = 0; i < n - 1; i += 2) { var y1 = ym(i), y2 = ym(i + 1); ctx.beginPath(); for (k = 0; k <= 40; k++) ctx.lineTo(-.03 * W + 1.06 * W * k / 40, y1(k / 40, i, t)); for (k = 40; k >= 0; k--) ctx.lineTo(-.03 * W + 1.06 * W * k / 40, y2(k / 40, i + 1, t)); ctx.closePath(); ctx.fillStyle = 'rgba(' + (i % 4 ? '43,179,230' : '26,127,203') + ',1)'; ctx.globalAlpha = .17 * e * w; ctx.fill(); }
      var cor = function (i, nn) { return e > .5 && i % 3 === 0 ? '43,179,230' : '200,236,252'; };
      familia(P, t, { n: n, cor: cor, a: lerp(.3, .55, e) * w, w: lerp(.8, 1.7, e), halo: e * .35, hw: 3, dash: e < .5 ? [4, 7] : null, fluxo: e > .4 ? 2 : 0, fv: .06, fa: .5 * w * e, y: function (xn, i, tt) { return ym(i)(xn, i, tt); } });
      /* ramificações: a composição evolui para novas direções */
      var br = sm((s - .4) * 3);
      if (br > .01) for (i = 0; i < n; i += 2) {
        var xb = .25 + (i / n) * .35, dir = (i % 4 < 2) ? -1 : 1, main = ym(i); ctx.beginPath(); var began = false;
        for (k = 0; k <= 50; k++) { var xn = xb + (1.03 - xb) * k / 50; if (xn > 1.03) break; var off = sm((xn - xb) / .4) * H * .1 * br * dir; var xx = -.03 * W + 1.06 * W * xn, yy = main(xn, i, t) + off; if (!began) { ctx.moveTo(xx, yy); began = true; } else ctx.lineTo(xx, yy); }
        ctx.strokeStyle = 'rgba(160,226,250,1)'; ctx.globalAlpha = .5 * br * w; ctx.lineWidth = 1.2 * P.pr; ctx.globalCompositeOperation = 'lighter'; ctx.stroke();
      }
    }
    var cenas = [cena1, cena2, cena3, cena4];

    function pesos(pp) {
      var ws = [0, 0, 0, 0], i;
      for (i = 0; i < 4; i++) { var dd = abs(pp - (i + .5)); ws[i] = 1 - sm((dd - .3) / .4); }
      if (pp < .5) ws[0] = 1; if (pp > 3.5) ws[3] = 1; return ws;
    }
    function quadro(t, pp) {
      var W = P.W, H = P.H; lay();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      var bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#031735'); bg.addColorStop(.55, '#05234B'); bg.addColorStop(1, '#0A3F85'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var ws = pesos(pp);
      var ar = ctx.createRadialGradient(W * .8, H * .95, 0, W * .8, H * .95, max(W, H) * .8); ar.addColorStop(0, 'rgba(43,179,230,.13)'); ar.addColorStop(1, 'rgba(43,179,230,0)'); ctx.fillStyle = ar; ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 4; i++) if (ws[i] > .01) { var si = cl((pp - (i - .35)) / .85, 0, 1); cenas[i](t, ws[i], si, pp); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      /* véu para legibilidade do texto */
      if (!sv) { var vg = mob ? ctx.createLinearGradient(0, 0, 0, H) : ctx.createLinearGradient(0, 0, W, 0);
      if (mob) { vg.addColorStop(0, 'rgba(5,35,75,.82)'); vg.addColorStop(.2, 'rgba(5,35,75,.0)'); vg.addColorStop(.6, 'rgba(5,35,75,0)'); vg.addColorStop(1, 'rgba(5,35,75,.9)'); }
      else { vg.addColorStop(0, 'rgba(5,35,75,.9)'); vg.addColorStop(.3, 'rgba(5,35,75,.72)'); vg.addColorStop(.52, 'rgba(5,35,75,0)'); vg.addColorStop(1, 'rgba(5,35,75,0)'); }
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
      P.bloom(.18, .16); P.fim(t, .55);
    }
    function ui(pp) {
      var a = cl(floor(pp + .0001), 0, 3);
      if (pp > 3.5) a = 3;
      if (a !== ativo) { ativo = a; paineis.forEach(function (el, i) { el.classList.toggle('on', i === a); el.setAttribute('aria-hidden', i === a ? 'false' : 'true'); }); }
      rail.forEach(function (el, i) { el.style.setProperty('--f', cl(pp - i, 0, 1).toFixed(3)); if (i === a) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
    }
    function lePos() {
      var r = trilho.getBoundingClientRect(), tot = r.height - innerHeight; if (tot < 1) return 0;
      return cl(-r.top / tot, 0, 1) * 4;
    }
    function laco(now) {
      raf = 0; if (!vivo || !vis) return;
      var dt = min(.05, (now - ultimo) / 1000 || .016); P.adapta(dt * 1000); ultimo = now;
      alvoP = lePos(); p += (alvoP - p) * (1 - Math.pow(.0016, dt)); if (abs(alvoP - p) < .0004) p = alvoP;
      ui(p); quadro((now - t0) / 1000, p);
      raf = requestAnimationFrame(fraco ? function (n) { setTimeout(function () { laco(n); }, 33); } : laco);
    }
    var o = {
      liga: function () { if (vivo && vis && !raf && !d.hidden) { ultimo = performance.now(); raf = requestAnimationFrame(laco); } },
      estatico: function () { P.dim(); lay(); ui(lePos()); quadro(6, lePos()); },
      ativa: function (v) {
        vivo = v; sec.classList.toggle('c3-vivo', v);
        if (v) { P.dim(); p = alvoP = lePos(); ui(p); o.liga(); } else { if (raf) cancelAnimationFrame(raf); raf = 0; paineis.forEach(function (el) { el.classList.remove('on'); el.removeAttribute('aria-hidden'); }); ativo = -1; }
      },
      quadro: function (t, pp, semVeu) { P.dim(); sv = !!semVeu; quadro(t, pp); sv = false; },
      desenha: function (t, pp) { quadro(t, pp); }
    };
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (vivo) { P.dim(); quadro((performance.now() - t0) / 1000, p); } }).observe(pin);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) o.liga(); }, { rootMargin: '120px' }).observe(trilho); else vis = true;
    d.addEventListener('visibilitychange', function () { o.liga(); });
    rail.forEach(function (el, i) { el.addEventListener('click', function (e) { if (!vivo) return; e.preventDefault(); var r = trilho.getBoundingClientRect(), tot = r.height - innerHeight, y = scrollY + r.top + (i + .5) / 4 * tot; scrollTo({ top: y, behavior: semMov() ? 'auto' : 'smooth' }); }); });
    return o;
  })();

  /* =====================================================================
     CAPÍTULO 07: assinatura de encerramento
     ===================================================================== */
  var fim = d.getElementById('conexao'), cvf = d.getElementById('c7-cv'), c7 = null;
  if (fim && cvf && cvf.getContext) c7 = (function () {
    var P = Palco(cvf), ctx = P.ctx, vis = false, raf = 0, vivo = true, ult = 0, t0 = performance.now(), prog = 0, ponteiro = { x: .72, y: .5, ax: .72, ay: .5 };
    var NB = fraco ? 9 : 14, r7 = rng(77), ondas = [], fl = [];
    for (var k = 0; k < NB; k++) ondas.push({ y: .42 + k * .042, a: .05 + k * .008, f: 1.2 + k * .17, ph: r7() * TAU, v: .08 + k * .012 });
    for (k = 0; k < (fraco ? 18 : 34); k++) fl.push({ w: r7() * (NB - 1) | 0, q: r7(), v: .03 + r7() * .06 });
    function y_(o, xn, t, W, H, par) { return H * (o.y + par) + sin(xn * o.f * PI + o.ph + t * o.v) * H * o.a + sin(xn * o.f * 2.3 * PI - t * o.v * 1.4) * H * o.a * .35; }
    function quadro(t, pg) {
      var W = P.W, H = P.H, mob = P.mob, k, i, xn;
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#04193B'); bg.addColorStop(.55, '#062A59'); bg.addColorStop(1, '#0A3F85'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var lx = lerp(mob ? W * .5 : W * .78, ponteiro.ax * W, .22), ly = mob ? H * .78 : lerp(H * .6, ponteiro.ay * H, .2);
      var gl = ctx.createRadialGradient(lx, ly, 0, lx, ly, max(W, H) * .6); gl.addColorStop(0, 'rgba(43,179,230,.34)'); gl.addColorStop(.35, 'rgba(26,127,203,.12)'); gl.addColorStop(1, 'rgba(11,77,162,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
      var par = -pg * .06;
      ctx.globalCompositeOperation = 'lighter';
      var N = fraco ? 70 : 120, pts = [];
      for (k = 0; k < NB; k++) {
        var o = ondas[k], ys = []; ctx.beginPath();
        for (i = 0; i <= N; i++) { xn = i / N; var y = y_(o, xn, t, W, H, par); ys.push(y); if (i) ctx.lineTo(xn * W, y); else ctx.moveTo(0, y); }
        pts.push(ys);
        var fr = k / (NB - 1);
        ctx.strokeStyle = 'rgba(127,216,245,1)'; ctx.globalAlpha = (.08 + .4 * fr); ctx.lineWidth = (.8 + fr * 1.6) * P.pr; ctx.stroke();
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        var fg = ctx.createLinearGradient(0, H * (o.y - .1), 0, H); fg.addColorStop(0, 'rgba(26,127,203,' + (.07 + .07 * fr) + ')'); fg.addColorStop(1, 'rgba(11,77,162,0)'); ctx.fillStyle = fg; ctx.globalAlpha = 1; ctx.fill();
      }
      /* fluxos luminosos percorrendo as ondas */
      for (i = 0; i < fl.length; i++) {
        var f = fl[i], q = (t * f.v + f.q) % 1, idx = q * N, i0 = idx | 0, fr2 = idx - i0, ys2 = pts[f.w], yy = lerp(ys2[i0], ys2[min(N, i0 + 1)], fr2), xx = q * W, e = sm(q * 8) * (1 - sm((q - .9) * 10));
        P.brilho('w', xx, yy, (6 + (f.w / NB) * 6) * P.pr, .85 * e); P.brilho('c', xx, yy, 28 * P.pr, .5 * e);
      }
      P.brilho('w', lx, ly, min(W, H) * .09, .4); P.brilho('c', lx, ly, min(W, H) * .5, .3);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      /* transição para o rodapé: a última onda se funde ao azul noite do rodapé */
      var fb = ctx.createLinearGradient(0, H * .62, 0, H); fb.addColorStop(0, 'rgba(7,43,90,0)'); fb.addColorStop(1, 'rgba(7,43,90,1)'); ctx.fillStyle = fb; ctx.fillRect(0, H * .62, W, H * .38);
      /* véu de legibilidade à esquerda */
      var vg = ctx.createLinearGradient(0, 0, W, 0); vg.addColorStop(0, mob ? 'rgba(6,31,68,.55)' : 'rgba(6,31,68,.78)'); vg.addColorStop(.55, mob ? 'rgba(6,31,68,.4)' : 'rgba(6,31,68,.3)'); vg.addColorStop(1, 'rgba(6,31,68,0)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      P.bloom(.18, .16); P.fim(t, .45);
    }
    function pg() { var r = fim.getBoundingClientRect(), H = innerHeight; return cl((H - r.top) / (H + r.height), 0, 1); }
    function laco(now) { raf = 0; if (!vivo || !vis) return; P.adapta(min(60, now - (ult || now - 16))); ult = now; ponteiro.ax += (ponteiro.x - ponteiro.ax) * .05; ponteiro.ay += (ponteiro.y - ponteiro.ay) * .05; quadro((now - t0) / 1000, pg()); raf = requestAnimationFrame(fraco ? function (n) { setTimeout(function () { laco(n); }, 33); } : laco); }
    var o = {
      liga: function () { if (vivo && vis && !raf && !d.hidden) raf = requestAnimationFrame(laco); },
      ativa: function (v) { vivo = v; if (!v) { if (raf) cancelAnimationFrame(raf); raf = 0; P.dim(); quadro(7, .5); } else o.liga(); },
      quadro: function (t, g) { P.dim(); quadro(t, g == null ? .5 : g); }
    };
    P.dim();
    if ('ResizeObserver' in window) new ResizeObserver(function () { P.dim(); quadro((performance.now() - t0) / 1000, pg()); }).observe(cvf.parentNode);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { if (!vivo) o.ativa(false); else o.liga(); } }, { rootMargin: '60px' }).observe(fim); else vis = true;
    fim.addEventListener('pointermove', function (e) { var r = fim.getBoundingClientRect(); ponteiro.x = cl((e.clientX - r.left) / r.width, .1, .95); ponteiro.y = cl((e.clientY - r.top) / r.height, .2, .9); }, { passive: true });
    d.addEventListener('visibilitychange', function () { o.liga(); });
    return o;
  })();


  /* =====================================================================
     CAPÍTULO 01: abertura (ondas institucionais em três planos, sem núcleo luminoso)
     ===================================================================== */
  var capa1 = d.getElementById('imersao'), cv1 = d.getElementById('vsm-ondas'), pal1 = d.getElementById('vsm-palco'), c1 = null;
  if (capa1 && cv1 && cv1.getContext) c1 = (function () {
    var P = Palco(cv1), ctx = P.ctx, vis = false, raf = 0, vivo = true, ult = 0, t0 = performance.now(), po = { x: .5, ax: .5 }, r1 = rng(91), ph1 = [], k1 = [];
    for (var i0 = 0; i0 < 60; i0++) { ph1.push(r1() * TAU); k1.push(.9 + r1() * 1.3); }
    function onda(base, amp, nn, fase, vel, sp) { sp = sp || .16; return function (xn, i, tt) { var u = i / max(1, nn - 1) - .5; return P.H * (base + u * sp * (1 + .25 * sin(xn * 3 + fase))) + sin(xn * k1[i % 60] * PI + ph1[i % 60] + tt * vel + (po.ax - .5) * fase) * P.H * amp * (1 + .5 * u) + sin(xn * 2.1 * PI - tt * vel * .8 + fase) * P.H * amp * .6; }; }
    function quadro(t) {
      var W = P.W, H = P.H, mob = P.mob, i, n;
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      var bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#04193B'); bg.addColorStop(.5, '#062A59'); bg.addColorStop(1, '#0A3F85'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      /* atmosfera: luz ampla e baixa, sem ponto de emissão */
      var at = ctx.createRadialGradient(W * .78, H * 1.02, 0, W * .78, H * 1.02, max(W, H) * .9); at.addColorStop(0, 'rgba(43,179,230,.22)'); at.addColorStop(.5, 'rgba(26,127,203,.1)'); at.addColorStop(1, 'rgba(26,127,203,0)'); ctx.fillStyle = at; ctx.fillRect(0, 0, W, H);
      /* plano distante */
      n = fraco ? 12 : 20; familia(P, t, { n: n, N: 44, col: '127,216,245', a: .2, w: .7, y: onda(.2, .02, n, 1.3, .06, .26) });
      /* plano intermediário: seda em faixas + linhas definidas com fluxos longos e suaves */
      var m = fraco ? 10 : 14, k, j;
      ctx.globalCompositeOperation = 'source-over';
      var yA = onda(.47, .05, m, 2.1, .09, .2), yB = onda(.74, .045, 10, 3.3, .07, .17);
      for (k = 0; k < m - 1; k += 2) { ctx.beginPath(); for (j = 0; j <= 48; j++) ctx.lineTo(-.03 * W + 1.06 * W * j / 48, yA(j / 48, k, t)); for (j = 48; j >= 0; j--) ctx.lineTo(-.03 * W + 1.06 * W * j / 48, yA(j / 48, k + 1, t)); ctx.closePath(); ctx.fillStyle = 'rgba(26,127,203,1)'; ctx.globalAlpha = .2; ctx.fill(); }
      for (k = 0; k < 9; k += 2) { ctx.beginPath(); for (j = 0; j <= 48; j++) ctx.lineTo(-.03 * W + 1.06 * W * j / 48, yB(j / 48, k, t)); for (j = 48; j >= 0; j--) ctx.lineTo(-.03 * W + 1.06 * W * j / 48, yB(j / 48, k + 1, t)); ctx.closePath(); ctx.fillStyle = 'rgba(43,179,230,1)'; ctx.globalAlpha = .1; ctx.fill(); }
      familia(P, t, { n: m, col: '200,236,252', a: .5, w: 1.3, halo: .3, hw: 3, fluxo: 2, fv: .04, fa: .55, y: yA });
      familia(P, t, { n: 10, col: '160,226,250', a: .42, w: 1.1, halo: .3, hw: 3, fluxo: 3, fv: .035, fa: .45, fo: .4, y: yB });
      /* plano próximo: poucas linhas largas, com desfoque discreto */
      familia(P, t, { n: 4, N: 44, col: '160,226,250', a: .3, w: 3.2, halo: .5, hw: 4.5, y: onda(.92, .05, 4, 3.4, .07, .1) });
      familia(P, t, { n: 3, N: 44, col: '160,226,250', a: .18, w: 4, halo: .5, hw: 4.5, y: onda(.08, .045, 3, 4.1, .05, .1) });
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      var fb = ctx.createLinearGradient(0, H * .78, 0, H); fb.addColorStop(0, 'rgba(7,43,90,0)'); fb.addColorStop(1, 'rgba(7,43,90,.85)'); ctx.fillStyle = fb; ctx.fillRect(0, H * .78, W, H * .22);
      var vg = ctx.createLinearGradient(0, 0, W, 0); vg.addColorStop(0, mob ? 'rgba(4,25,59,.6)' : 'rgba(4,25,59,.82)'); vg.addColorStop(.55, mob ? 'rgba(4,25,59,.42)' : 'rgba(4,25,59,.28)'); vg.addColorStop(1, 'rgba(4,25,59,0)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      P.bloom(.16, .14); P.fim(t, .45);
    }
    function laco(now) { raf = 0; if (!vivo || !vis) return; P.adapta(min(60, now - (ult || now - 16))); ult = now; po.ax += (po.x - po.ax) * .04; quadro((now - t0) / 1000); raf = requestAnimationFrame(fraco ? function (n) { setTimeout(function () { laco(n); }, 33); } : laco); }
    var o = {
      liga: function () { if (vivo && vis && !raf && !d.hidden) raf = requestAnimationFrame(laco); },
      ativa: function (v) { vivo = v; P.dim(); if (pal1) pal1.classList.add('ok'); if (!v) { if (raf) cancelAnimationFrame(raf); raf = 0; quadro(8); } else o.liga(); },
      quadro: function (t) { P.dim(); quadro(t); }
    };
    P.dim(); if (pal1) pal1.classList.add('ok');
    if ('ResizeObserver' in window) new ResizeObserver(function () { P.dim(); quadro((performance.now() - t0) / 1000); }).observe(cv1.parentNode);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { if (!vivo) o.ativa(false); else o.liga(); } }, { rootMargin: '60px' }).observe(capa1); else vis = true;
    capa1.addEventListener('pointermove', function (e) { var r = capa1.getBoundingClientRect(); po.x = cl((e.clientX - r.left) / r.width, 0, 1); }, { passive: true });
    d.addEventListener('visibilitychange', function () { o.liga(); });
    return o;
  })();

  /* ---------- botões do encerramento: resposta ao cursor ---------- */
  d.querySelectorAll('.c7-b').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      b.style.setProperty('--bx', x + 'px'); b.style.setProperty('--by', y + 'px');
      if (!semMov()) { b.style.setProperty('--mx', ((x / r.width - .5) * 5).toFixed(2) + 'px'); b.style.setProperty('--my', ((y / r.height - .5) * 4).toFixed(2) + 'px'); }
    });
    b.addEventListener('pointerleave', function () { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  });

  /* ---------- palavras do título do encerramento e entrada da seção ---------- */
  if (fim) {
    fim.querySelectorAll('.c7-t').forEach(function (h) {
      var i = 0;
      (function varre(no) { [].slice.call(no.childNodes).forEach(function (c) { if (c.nodeType === 3) { var f = d.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(d.createTextNode(' ')); return; } var a = d.createElement('span'), b = d.createElement('span'); a.className = 'mw'; a.style.setProperty('--i', i++); b.textContent = w; a.appendChild(b); f.appendChild(a); }); no.replaceChild(f, c); } else if (c.nodeType === 1) varre(c); }); })(h);
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { fim.classList.toggle('c7-on', e.intersectionRatio > .28); }); }, { threshold: [0, .28, .5] }).observe(fim); else fim.classList.add('c7-on');
  }

  /* ---------- indicador de capítulos: discreto sobre o palco e o encerramento ---------- */
  var tr = d.querySelector('.vsm-trilho');
  if (tr && 'IntersectionObserver' in window) {
    var contagem = {};
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { contagem[e.target.id] = e.isIntersecting; }); tr.classList.toggle('c-d', !!(contagem.conexao || contagem.engenharia)); }, { rootMargin: '-35% 0px -35% 0px' });
    [sec, fim].forEach(function (el) { if (el) io.observe(el); });
  }

  /* ---------- modo vivo x estático ---------- */
  function aplica() {
    var estat = semMov();
    if (c3) { c3.ativa(!estat); if (estat) c3.estatico(); }
    if (c7) c7.ativa(!estat);
    if (c1) c1.ativa(!estat);
  }
  new MutationObserver(aplica).observe(de, { attributes: true, attributeFilter: ['data-motion'] });
  RM.addEventListener && RM.addEventListener('change', aplica);
  aplica();
  window.VoluenCap = { c1: c1, c3: c3, c7: c7, aplica: aplica };
})();
