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

  function Palco(cv, opc) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, pr = 1, mob = false;
    var b1 = d.createElement('canvas'), b2 = d.createElement('canvas'), x1 = b1.getContext('2d'), x2 = b2.getContext('2d');
    var o = { ctx: ctx, W: 0, H: 0, mob: false, pr: 1, esc: 1, ema: 16, n: 0 };
    /* qualidade adaptativa: se o aparelho não sustenta o quadro, reduz a resolução interna (nunca abaixo de 55%) */
    o.adapta = function (dtms) { o.ema += (dtms - o.ema) * .08; if (++o.n > 40 && o.ema > 27 && o.esc > .56) { o.esc = max(.56, o.esc * .85); o.n = 0; o.ema = 18; o.dim(); } };
    o.dim = function () {
      var r = cv.parentNode.getBoundingClientRect();
      pr = min(devicePixelRatio || 1, fraco ? 1 : 1.5) * o.esc;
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
    /* ---- Cena 1: Pesquisa (feixe de fibras ópticas com profundidade de campo, sinais sendo captados) ---- */
    var NF = fraco ? 44 : 78, NS = 56, F = [], r1 = rng(11);
    for (var k = 0; k < NF; k++) F.push({ u: (k / (NF - 1)) * 2 - 1 + (r1() - .5) * .04, z: r1(), ph: r1() * TAU, w: .6 + r1() * 1.1, sp: .05 + r1() * .09, n: 1 + (r1() * 2 | 0), q: r1() });
    var bok = []; for (k = 0; k < 16; k++) bok.push({ x: r1(), y: r1(), r: .02 + r1() * .06, v: .01 + r1() * .03, a: .05 + r1() * .11 });
    var fp = new Float32Array(NF * NS * 2);
    function cena1(t, w, s) {
      var W = P.W, H = P.H, xp = mob ? .5 : .56, band = u * (mob ? .62 : .66), i, k, f, a;
      ctx.globalCompositeOperation = 'lighter';
      /* bokeh de primeiro plano, fora de foco */
      for (i = 0; i < bok.length; i++) { var b = bok[i]; var bx = ((b.x + t * b.v * .1) % 1) * W, by = (b.y + sin(t * .1 + i) * .02) * H; P.brilho(i % 3 ? 'c' : 'w', bx, by, b.r * u * 1.1, b.a * w * .6); }
      for (k = 0; k < NF; k++) {
        f = F[k];
        for (i = 0; i < NS; i++) {
          var xn = i / (NS - 1), dx = (xn - xp) / max(xp, 1 - xp);
          var spread = (.07 + .93 * Math.pow(abs(dx), 1.5)) * band;
          var curva = sin(xn * 4.2 - .6 + t * .11) * u * .13 + sin(xn * 9.1 + f.ph + t * .2) * u * .012 * (spread / band);
          var x = xn * W, y = cy + f.u * spread * (1 + (f.z - .5) * .4) + curva * (mob ? .8 : 1) - u * .02;
          fp[(k * NS + i) * 2] = x; fp[(k * NS + i) * 2 + 1] = y;
        }
        var foco = 1 - abs(f.z - .35) * 1.5; foco = cl(foco, 0, 1);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        /* halo largo (desfoque de profundidade) */
        ctx.beginPath(); for (i = 0; i < NS; i++) { var qx = fp[(k * NS + i) * 2], qy = fp[(k * NS + i) * 2 + 1]; if (i) ctx.lineTo(qx, qy); else ctx.moveTo(qx, qy); }
        ctx.strokeStyle = 'rgba(43,179,230,1)'; ctx.globalAlpha = (.05 + .1 * (1 - foco)) * w; ctx.lineWidth = (3 + (1 - foco) * 14) * P.pr * (u / 700 + .4); ctx.stroke();
        ctx.strokeStyle = foco > .5 ? 'rgba(235,248,255,1)' : 'rgba(127,216,245,1)'; ctx.globalAlpha = (.08 + .5 * foco) * w; ctx.lineWidth = (.6 + foco * 1.1) * P.pr; ctx.stroke();
        /* pacotes de luz convergindo para o ponto de leitura */
        for (a = 0; a < f.n; a++) {
          var q = (t * f.sp + f.q + a * .43) % 1, side = ((k + a) & 1) ? 0 : 1;
          var idx = side ? lerp(NS - 1, NS * xp, q) : lerp(0, NS * xp, q); idx = cl(idx, 0, NS - 1.001);
          var i0 = idx | 0, fr = idx - i0, bx2 = lerp(fp[(k * NS + i0) * 2], fp[(k * NS + i0 + 1) * 2], fr), by2 = lerp(fp[(k * NS + i0) * 2 + 1], fp[(k * NS + i0 + 1) * 2 + 1], fr);
          var el = sm(q * 6) * (1 - sm((q - .92) * 12));
          P.brilho('w', bx2, by2, (6 + foco * 6) * P.pr * (u / 700 + .5), (.55 * foco + .18) * el * w);
          P.brilho('c', bx2, by2, (22 + (1 - foco) * 30) * P.pr * (u / 700 + .5), .16 * el * w);
        }
      }
      /* plano de leitura: linha fina com marcas onde cada fibra cruza */
      var X = xp * W, hh = band * .7;
      ctx.globalAlpha = .55 * w * s; var gg = ctx.createLinearGradient(0, cy - hh, 0, cy + hh); gg.addColorStop(0, 'rgba(235,248,255,0)'); gg.addColorStop(.5, 'rgba(235,248,255,.9)'); gg.addColorStop(1, 'rgba(235,248,255,0)');
      ctx.fillStyle = gg; ctx.fillRect(X - P.pr * .6, cy - hh, P.pr * 1.2, hh * 2);
      for (k = 0; k < NF; k += 3) { var ii = (NS * xp) | 0, yy = fp[(k * NS + ii) * 2 + 1], pulso = .5 + .5 * sin(t * 2 + k); P.brilho('w', X, yy, 4 * P.pr * (u / 700 + .5), (.35 + .55 * pulso) * w * s); }
      /* núcleo e raio horizontal */
      P.brilho('c', X, cy, u * .4, .17 * w); P.brilho('w', X, cy, u * .09, .34 * w * s);
      var hg = ctx.createLinearGradient(X - u * .9, 0, X + u * .9, 0); hg.addColorStop(0, 'rgba(43,179,230,0)'); hg.addColorStop(.5, 'rgba(160,226,250,.9)'); hg.addColorStop(1, 'rgba(43,179,230,0)');
      ctx.globalAlpha = .5 * w * s; ctx.fillStyle = hg; ctx.fillRect(X - u * .9, cy - P.pr * .8, u * 1.8, P.pr * 1.6);
      /* arco de sinal da marca: um único pulso por ciclo, interpretando o que foi captado */
      var cic = (t * .32) % 1, ang0 = -70 * PI / 180, ang1 = -20 * PI / 180; ctx.lineCap = 'round';
      for (a = 0; a < 2; a++) { var cc = (cic + a * .5) % 1; ctx.beginPath(); ctx.arc(X, cy, u * (.07 + cc * .22), ang0, ang1); ctx.strokeStyle = 'rgba(127,216,245,1)'; ctx.globalAlpha = (1 - cc) * .8 * w * s; ctx.lineWidth = 2.2 * P.pr; ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    /* ---- Cena 2: Conhecimento (relatos dispersos se organizam em superfície de dados) ---- */
    var R2 = fraco ? 20 : 30, C2 = fraco ? 36 : 54, G = [], r2 = rng(23);
    for (k = 0; k < R2 * C2; k++) G.push({ sx: r2(), sy: r2(), ph: r2() * TAU, v: .02 + r2() * .06, d: r2() });
    function alt(rn, cn) { // paisagem de dados: picos de interesse sobre ondulação suave
      var x = cn / (C2 - 1), z = rn / (R2 - 1);
      var h = .35 * sin(x * 7 + z * 3) * cos(z * 5 - x * 2) + .5 * Math.exp(-((x - .3) * (x - .3) / .012 + (z - .55) * (z - .55) / .05)) + .75 * Math.exp(-((x - .72) * (x - .72) / .01 + (z - .35) * (z - .35) / .06)) + .45 * Math.exp(-((x - .5) * (x - .5) / .02 + (z - .8) * (z - .8) / .03));
      return h;
    }
    var gp = new Float32Array(R2 * C2 * 3);
    function cena2(t, w, s) {
      var W = P.W, H = P.H, i, rr, cc, g, org;
      ctx.globalCompositeOperation = 'lighter';
      var varre = (t * .09) % 1.4 - .2; // faixa de análise
      var yaw = .34 + sin(t * .12) * .05, ampl = u * .3;
      for (rr = 0; rr < R2; rr++) for (cc = 0; cc < C2; cc++) {
        g = G[rr * C2 + cc]; i = (rr * C2 + cc) * 3;
        var x = cc / (C2 - 1), z = rr / (R2 - 1);
        var ent = cl((s * 1.35 - x * .5 - (1 - z) * .15 - .02) * 2.4, 0, 1); org = sm(ent);
        var h = alt(rr, cc);
        var gx0 = (x - .5) * u * 1.7, gz = (z - .5);
        var pers = 1 / (1 + gz * .55);
        var tx = cx + (gx0 + gz * u * 1.7 * yaw * 0) * pers + gz * u * .35 * yaw * 2;
        var ty = cy + u * .12 + (gz * u * .55 + u * .05) * pers - h * ampl * pers;
        var scx = g.sx * W, scy = g.sy * H + sin(t * g.v * 4 + g.ph) * u * .04, scx2 = scx + sin(t * g.v * 3 + g.ph * 2) * u * .06;
        gp[i] = lerp(scx2, tx, org); gp[i + 1] = lerp(scy, ty, org); gp[i + 2] = org * pers;
      }
      /* linhas da superfície: aparecem conforme a organização */
      for (rr = 0; rr < R2; rr++) {
        var z0 = rr / (R2 - 1), lo = .1 + .55 * z0, pz = 1 / (1 + (z0 - .5) * .55);
        ctx.beginPath(); var ab = false;
        for (cc = 0; cc < C2; cc++) { i = (rr * C2 + cc) * 3; var okp = gp[i + 2] / pz > .93; if (okp) { if (ab) ctx.lineTo(gp[i], gp[i + 1]); else ctx.moveTo(gp[i], gp[i + 1]); ab = true; } else ab = false; }
        ctx.strokeStyle = 'rgba(127,216,245,1)'; ctx.globalAlpha = w * lo * .8; ctx.lineWidth = (.7 + z0 * 1.1) * P.pr; ctx.stroke();
      }
      for (cc = 0; cc < C2; cc += 3) {
        ctx.beginPath(); for (rr = 0; rr < R2; rr++) { i = (rr * C2 + cc) * 3; if (rr) ctx.lineTo(gp[i], gp[i + 1]); else ctx.moveTo(gp[i], gp[i + 1]); }
        ctx.strokeStyle = 'rgba(43,179,230,1)'; ctx.globalAlpha = w * .12 * cl(s * 1.5 - cc / C2, 0, 1); ctx.lineWidth = P.pr; ctx.stroke();
      }
      /* ligações pelas colunas somente onde já há estrutura */
      /* partículas (relatos) */
      for (rr = 0; rr < R2; rr++) for (cc = 0; cc < C2; cc++) {
        i = (rr * C2 + cc) * 3; g = G[rr * C2 + cc]; var og = cl(gp[i + 2] / (1 / (1 + ((rr / (R2 - 1)) - .5) * .55)), 0, 1);
        var near = rr / (R2 - 1), xx = cc / (C2 - 1), band = Math.exp(-((xx - varre) * (xx - varre)) / .006), key = (g.d > .7 ? 'w' : g.d > .35 ? 'c' : 'b');
        var rad = (2.6 + near * 3.4 + (og > .9 ? band * 2.5 : 0)) * P.pr * (u / 700 + .5);
        P.brilho(og > .9 ? (band > .3 ? 'w' : key) : key, gp[i], gp[i + 1], rad * (og < .5 ? 1.4 : 1.1), w * .6 * (og < .5 ? .5 : .55 + .2 * band) * (.55 + .45 * near));
      }
      /* plano de análise: faixa luminosa passando pela superfície */
      var bxm = cx + (varre - .5) * u * 1.7 * .95; ctx.globalAlpha = .1 * w * s;
      var gl = ctx.createLinearGradient(bxm - u * .03, 0, bxm + u * .03, 0); gl.addColorStop(0, 'rgba(43,179,230,0)'); gl.addColorStop(.5, 'rgba(160,226,250,1)'); gl.addColorStop(1, 'rgba(43,179,230,0)');
      ctx.fillStyle = gl; ctx.fillRect(bxm - u * .03, cy - u * .5, u * .06, u * 1.0);
      /* marcas de leitura nos picos organizados */
      var pk = [[.72, .35], [.3, .55], [.5, .8]];
      for (i = 0; i < pk.length; i++) {
        var qc = (pk[i][0] * (C2 - 1)) | 0, qr = (pk[i][1] * (R2 - 1)) | 0, ii2 = (qr * C2 + qc) * 3, ap = sm((s - .55 - i * .1) * 4);
        if (ap > 0) { var mx = gp[ii2], my = gp[ii2 + 1], L = u * .035, q = P.pr; ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.globalAlpha = ap * w * .9; ctx.lineWidth = 1.2 * q; ctx.beginPath();
          ctx.moveTo(mx - L * 1.6, my - L * 1.6 + L * .6); ctx.lineTo(mx - L * 1.6, my - L * 1.6); ctx.lineTo(mx - L * 1.6 + L * .6, my - L * 1.6);
          ctx.moveTo(mx + L * 1.6, my + L * 1.6 - L * .6); ctx.lineTo(mx + L * 1.6, my + L * 1.6); ctx.lineTo(mx + L * 1.6 - L * .6, my + L * 1.6); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(mx, my - L * 2); ctx.lineTo(mx, my - L * 5.5 - i * L); ctx.stroke(); P.brilho('w', mx, my, L * 3.2, ap * w * .8); P.brilho('w', mx, my - L * 5.5 - i * L, L * 1.1, ap * w * .6); }
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    /* ---- Cena 3: Engenharia (arquitetura em camadas de vidro óptico, fluxos controlados) ---- */
    var NL = 5, r3 = rng(37), camadas = [];
    function trilhas(rr, ncur) {
      var out = [], i;
      for (i = 0; i < ncur; i++) {
        var x = (rr() * 1.7 - .85), z = (rr() * 1.7 - .85), pts = [[x, z]], n = 3 + (rr() * 3 | 0), dirx = rr() > .5;
        for (var j = 0; j < n; j++) { var step = (rr() * .45 + .12) * (rr() > .5 ? 1 : -1); if (dirx) x = cl(x + step, -.9, .9); else z = cl(z + step, -.9, .9); pts.push([x, z]); dirx = !dirx; }
        out.push(pts);
      }
      return out;
    }
    for (k = 0; k < NL; k++) camadas.push({ tr: trilhas(r3, 16), chips: (function () { var c = []; for (var j = 0; j < 6; j++) c.push([r3() * 1.4 - .7, r3() * 1.2 - .6, .06 + r3() * .1, .05 + r3() * .08]); return c; })(), ph: r3() * TAU });
    var portas = [[-.45, -.25], [.15, .3], [.55, -.35]];
    function proj3(x, y, z, a, b) { // yaw a, pitch b
      var X = x * cos(a) - z * sin(a), Z = x * sin(a) + z * cos(a);
      var Y = y * cos(b) - Z * sin(b), Z2 = y * sin(b) + Z * cos(b);
      var f = 2.6 / (2.6 + Z2 * .5); return [cx + X * f * u * .62, cy - Y * f * u * .62, f];
    }
    function cena3(t, w, s) {
      var uu = u, cx0 = cx; u = uu * (mob ? .78 : .66); if (!mob) cx = cx0 + P.W * .05;
      var a = .62 + s * .5 + sin(t * .1) * .04, b = .98 - s * .05, i, k, j, pt;
      var sep = lerp(.62, .27, sm(s * 1.6)), SX = 1.05, SZ = .78;
      ctx.globalCompositeOperation = 'lighter';
      /* luz volumétrica de base */
      var bp = proj3(0, -2 * sep - .15, 0, a, b); P.brilho('c', bp[0], bp[1], u * .8, .22 * w); P.brilho('b', bp[0], bp[1], u * 1.2, .3 * w);
      /* feixes verticais pelas portas */
      for (j = 0; j < portas.length; j++) {
        var p1 = proj3(portas[j][0] * SX, -2 * sep, portas[j][1] * SZ, a, b), p2 = proj3(portas[j][0] * SX, 2 * sep, portas[j][1] * SZ, a, b);
        var lg = ctx.createLinearGradient(p1[0], p1[1], p2[0], p2[1]); lg.addColorStop(0, 'rgba(43,179,230,0)'); lg.addColorStop(.4, 'rgba(127,216,245,.55)'); lg.addColorStop(1, 'rgba(235,248,255,.05)');
        ctx.strokeStyle = lg; ctx.globalAlpha = w * .85; ctx.lineWidth = 2 * P.pr; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
        ctx.globalAlpha = w * .05; ctx.lineWidth = 18 * P.pr * (u / 700 + .4); ctx.stroke();
        var q = (t * .22 + j * .31) % 1; P.brilho('w', lerp(p1[0], p2[0], q), lerp(p1[1], p2[1], q), 9 * P.pr * (u / 700 + .5), w * .55 * sin(q * PI));
      }
      for (k = 0; k < NL; k++) {
        var L = camadas[k], Y = (k - 2) * sep, ent = sm(s * 3.2 - (NL - 1 - k) * .22 + .3), Yd = Y + (1 - ent) * .5, alpha = w * (.35 + .65 * ent);
        var ch = .16, poly = [[-SX + ch, -SZ], [SX - ch, -SZ], [SX, -SZ + ch], [SX, SZ - ch], [SX - ch, SZ], [-SX + ch, SZ], [-SX, SZ - ch], [-SX, -SZ + ch]];
        var pp = poly.map(function (v) { return proj3(v[0], Yd, v[1], a, b); });
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath(); pp.forEach(function (v, n) { if (n) ctx.lineTo(v[0], v[1]); else ctx.moveTo(v[0], v[1]); }); ctx.closePath();
        var gcol = ctx.createLinearGradient(pp[0][0], pp[0][1], pp[4][0], pp[4][1]);
        gcol.addColorStop(0, 'rgba(26,127,203,.2)'); gcol.addColorStop(.5, 'rgba(11,77,162,.16)'); gcol.addColorStop(1, 'rgba(43,179,230,.2)');
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = gcol; ctx.globalAlpha = alpha; ctx.fill(); ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = k === NL - 1 ? 'rgba(235,248,255,1)' : 'rgba(160,226,250,1)'; ctx.lineWidth = (k === NL - 1 ? 1.8 : 1.3) * P.pr; ctx.globalAlpha = alpha * .8; ctx.stroke();
        /* espessura do vidro */
        var pb = poly.map(function (v) { return proj3(v[0], Yd - .035, v[1], a, b); });
        ctx.beginPath(); [3, 4, 5, 6].forEach(function (n, m) { if (m) ctx.lineTo(pb[n][0], pb[n][1]); else ctx.moveTo(pb[n][0], pb[n][1]); }); ctx.globalAlpha = alpha * .35; ctx.stroke();
        ctx.beginPath(); [3, 4, 5, 6].forEach(function (n) { ctx.moveTo(pp[n][0], pp[n][1]); ctx.lineTo(pb[n][0], pb[n][1]); }); ctx.globalAlpha = alpha * .25; ctx.stroke();
        /* trilhas de circuito */
        ctx.lineWidth = 1 * P.pr; ctx.strokeStyle = 'rgba(127,216,245,1)'; ctx.globalAlpha = alpha * .3;
        for (i = 0; i < L.tr.length; i++) {
          ctx.beginPath(); L.tr[i].forEach(function (v, n) { var pq = proj3(v[0] * SX, Yd, v[1] * SZ, a, b); if (n) ctx.lineTo(pq[0], pq[1]); else ctx.moveTo(pq[0], pq[1]); }); ctx.stroke();
        }
        /* pacotes de luz percorrendo as trilhas */
        for (i = 0; i < L.tr.length; i += 2) {
          var tr = L.tr[i], seg = tr.length - 1, qq = ((t * (.07 + (i % 5) * .02) + i * .137 + L.ph) % 1) * seg, sidx = qq | 0, fr = qq - sidx;
          if (sidx >= seg) continue;
          var A = tr[sidx], B = tr[sidx + 1], pq2 = proj3(lerp(A[0], B[0], fr) * SX, Yd, lerp(A[1], B[1], fr) * SZ, a, b);
          P.brilho('w', pq2[0], pq2[1], 6 * P.pr * (u / 700 + .5), alpha * .5); P.brilho('c', pq2[0], pq2[1], 16 * P.pr * (u / 700 + .5), alpha * .16);
        }
        /* componentes */
        for (i = 0; i < L.chips.length; i++) {
          var cp = L.chips[i], c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (v) { return proj3((cp[0] + v[0] * cp[2]) * SX, Yd + .012, (cp[1] + v[1] * cp[3]) * SZ, a, b); });
          ctx.beginPath(); c4.forEach(function (v, n) { if (n) ctx.lineTo(v[0], v[1]); else ctx.moveTo(v[0], v[1]); }); ctx.closePath();
          ctx.fillStyle = 'rgba(235,248,255,.06)'; ctx.globalAlpha = alpha; ctx.fill(); ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.globalAlpha = alpha * .5; ctx.lineWidth = P.pr; ctx.stroke();
        }
        /* portas de acesso controlado: aberturas por onde o fluxo atravessa a camada */
        for (j = 0; j < portas.length; j++) {
          var cpx = portas[j][0], cpz = portas[j][1], rg = .075, pts = [];
          for (i = 0; i < 28; i++) pts.push(proj3((cpx + cos(i / 28 * TAU) * rg * 1.2) * SX, Yd + .005, (cpz + sin(i / 28 * TAU) * rg) * SZ, a, b));
          ctx.beginPath(); pts.forEach(function (v, n) { if (n) ctx.lineTo(v[0], v[1]); else ctx.moveTo(v[0], v[1]); }); ctx.closePath();
          ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.lineWidth = 1.6 * P.pr; ctx.globalAlpha = alpha * .9; ctx.stroke();
          pt = proj3(cpx * SX, Yd, cpz * SZ, a, b); P.brilho('w', pt[0], pt[1], 10 * P.pr * (u / 700 + .5), alpha * (.18 + .12 * sin(t * 2 + j + k)));
        }
        /* camada superior: varredura de proteção */
        if (k === NL - 1) {
          var sx = ((t * .14) % 1.4 - .2) * 2 - 1, e1 = proj3(sx * SX, Yd, -SZ, a, b), e2 = proj3(sx * SX, Yd, SZ, a, b);
          var sg = ctx.createLinearGradient(e1[0], e1[1], e2[0], e2[1]); sg.addColorStop(0, 'rgba(235,248,255,0)'); sg.addColorStop(.5, 'rgba(235,248,255,1)'); sg.addColorStop(1, 'rgba(235,248,255,0)');
          ctx.strokeStyle = sg; ctx.lineWidth = 2.2 * P.pr; ctx.globalAlpha = alpha * .9 * (sx > -1 && sx < 1 ? 1 : 0); ctx.beginPath(); ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.stroke();
          ctx.lineWidth = 26 * P.pr * (u / 700 + .4); ctx.globalAlpha *= .1; ctx.stroke();
        }
      }
      u = uu; cx = cx0; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    /* ---- Cena 4: Inovação (ideia, estrutura, protótipo funcional) ---- */
    var r4 = rng(51), ras = [], j; for (k = 0; k < 10; k++) { var arr = []; for (j = 0; j < 4; j++) arr.push([r4() * 2 - 1, r4() * 2 - 1]); ras.push(arr); }
    function rr4(x0, y0, w0, h0, r0, n) { var pts = [], i, c, sx, sy, a0, k2; var cs = [[x0 + w0 - r0, y0 + r0, -PI / 2], [x0 + w0 - r0, y0 + h0 - r0, 0], [x0 + r0, y0 + h0 - r0, PI / 2], [x0 + r0, y0 + r0, PI]]; for (c = 0; c < 4; c++) for (i = 0; i <= n; i++) { a0 = cs[c][2] + i / n * PI / 2; pts.push([cs[c][0] + cos(a0) * r0, cs[c][1] + sin(a0) * r0]); } return pts; }
    var DW = 1.0, DH = .64, perim = rr4(-DW / 2, -DH / 2, DW, DH, .07, 8);
    function cena4(t, w, s) {
      var uu = u; u = uu * (mob ? 1.1 : 1.12);
      var ph1 = sm(s / .36), ph2 = sm((s - .28) / .36), ph3 = sm((s - .62) / .36), i, j, k;
      var yaw = -.52 + sin(t * .16) * .07 + s * .12, pit = .22 + sin(t * .13) * .03;
      function T(x, y, z, sc) { return proj3(x * (sc || 1) * 1.05, -y * (sc || 1) * 1.05, z || 0, yaw, pit - .0).slice(); }
      function Q(x, y, z, sc) { var q = proj3(x * (sc || 1) * 1.15, -y * (sc || 1) * 1.15, z || 0, yaw, 0); q[1] = q[1] - (y * 0) + sin(pit) * 0; return q; }
      var sc0 = u * 1.0 / u; ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      var oc = proj3(0, 0, 0, yaw, pit); P.brilho('c', oc[0], oc[1], u * .7, (.14 + .12 * ph3) * w); P.brilho('b', oc[0], oc[1], u * 1.1, .3 * w);
      /* refinamento: versões fantasma que antecedem o protótipo */
      [1.34, 1.17].forEach(function (sc, gi) {
        var ga = (.3 - gi * .08) * ph2 * (1 - ph3 * .75) * w; if (ga < .01) return;
        ctx.beginPath(); perim.forEach(function (v, n) { var q = proj3(v[0] * sc * 1.15, -v[1] * sc * 1.15, -.18 - gi * .1, yaw, pit); if (n) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        ctx.strokeStyle = 'rgba(127,216,245,1)'; ctx.globalAlpha = ga; ctx.lineWidth = 1 * P.pr; ctx.setLineDash([4 * P.pr, 8 * P.pr]); ctx.stroke(); ctx.setLineDash([]);
      });
      /* fase 1: ideia, traços de esboço que se firmam */
      if (ph1 * (1 - ph2 * .85) > .01) {
        var ea = ph1 * (1 - ph2 * .85) * w, n0 = perim.length;
        for (var pass = 0; pass < 3; pass++) {
          var rj = rng(100 + pass), m = floor(n0 * ph1);
          ctx.beginPath(); for (i = 0; i <= m; i++) { var v = perim[i % n0], jx = (rj() - .5) * .02 * (1 - ph2), jy = (rj() - .5) * .02 * (1 - ph2); var q = proj3((v[0] + jx) * 1.15, -(v[1] + jy) * 1.15, 0, yaw, pit); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
          ctx.strokeStyle = pass ? 'rgba(127,216,245,1)' : 'rgba(235,248,255,1)'; ctx.globalAlpha = ea * (pass ? .5 : .85); ctx.lineWidth = (pass ? 1 : 1.6) * P.pr; ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(127,216,245,1)'; ctx.lineWidth = P.pr; ctx.setLineDash([3 * P.pr, 7 * P.pr]); ctx.globalAlpha = ea * .35;
        [[-.7, 0, .7, 0], [0, -.5, 0, .5], [-.5, -.34, .5, .34], [-.5, .34, .5, -.34]].forEach(function (l) { var a1 = proj3(l[0] * 1.15, -l[1] * 1.15, 0, yaw, pit), a2 = proj3(l[2] * 1.15, -l[3] * 1.15, 0, yaw, pit); ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.stroke(); });
        ctx.setLineDash([]);
        /* rabiscos de ideias que se dissolvem */
        for (i = 0; i < ras.length; i++) { var R = ras[i], ph0 = (i / ras.length); ctx.beginPath(); var A0 = proj3(R[0][0] * .6, -R[0][1] * .45, 0, yaw, pit), A1 = proj3(R[1][0] * .7, -R[1][1] * .5, 0, yaw, pit), A2 = proj3(R[2][0] * .7, -R[2][1] * .5, 0, yaw, pit), A3 = proj3(R[3][0] * .6, -R[3][1] * .45, 0, yaw, pit);
          ctx.moveTo(A0[0], A0[1]); ctx.bezierCurveTo(A1[0], A1[1], A2[0], A2[1], A3[0], A3[1]); ctx.strokeStyle = 'rgba(160,226,250,1)'; ctx.globalAlpha = ea * .22 * sm(ph1 * 2 - ph0); ctx.lineWidth = P.pr; ctx.stroke(); }
        P.brilho('w', oc[0], oc[1], u * .05 * (1 + .3 * sin(t * 2)), ea); P.brilho('c', oc[0], oc[1], u * .22, ea * .7);
      }
      /* fase 2: estrutura (malha e profundidade) */
      if (ph2 > .01) {
        var sa = ph2 * w, depth = -.07, cols = 9, rows = 5, g2;
        ctx.beginPath(); perim.forEach(function (v, n) { var q = proj3(v[0] * 1.15, -v[1] * 1.15, 0, yaw, pit); if (n) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.globalAlpha = sa * .9; ctx.lineWidth = 1.7 * P.pr; ctx.stroke();
        ctx.beginPath(); perim.forEach(function (v, n) { var q = proj3(v[0] * 1.15, -v[1] * 1.15, depth, yaw, pit); if (n) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        ctx.strokeStyle = 'rgba(127,216,245,1)'; ctx.globalAlpha = sa * .45; ctx.lineWidth = P.pr; ctx.stroke();
        for (i = 0; i < perim.length; i += 4) { var qa = proj3(perim[i][0] * 1.15, -perim[i][1] * 1.15, 0, yaw, pit), qb = proj3(perim[i][0] * 1.15, -perim[i][1] * 1.15, depth, yaw, pit); ctx.beginPath(); ctx.moveTo(qa[0], qa[1]); ctx.lineTo(qb[0], qb[1]); ctx.globalAlpha = sa * .3; ctx.stroke(); }
        ctx.strokeStyle = 'rgba(43,179,230,1)'; ctx.lineWidth = P.pr; ctx.globalAlpha = sa * .5 * (1 - ph3 * .6);
        for (i = 1; i < cols; i++) { var gx = -DW / 2 + DW * i / cols, g0 = proj3(gx * 1.15, DH / 2 * 1.15 * cl(ph2 * 1.4, 0, 1), 0, yaw, pit), g1 = proj3(gx * 1.15, -DH / 2 * 1.15 * cl(ph2 * 1.4, 0, 1), 0, yaw, pit); ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.lineTo(g1[0], g1[1]); ctx.stroke(); }
        for (j = 1; j < rows; j++) { var gy = -DH / 2 + DH * j / rows, h0 = proj3(-DW / 2 * 1.15 * cl(ph2 * 1.4, 0, 1), -gy * 1.15, 0, yaw, pit), h1 = proj3(DW / 2 * 1.15 * cl(ph2 * 1.4, 0, 1), -gy * 1.15, 0, yaw, pit); ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]); ctx.stroke(); }
        for (i = 1; i < cols; i++) for (j = 1; j < rows; j++) { g2 = proj3((-DW / 2 + DW * i / cols) * 1.15, -(-DH / 2 + DH * j / rows) * 1.15, 0, yaw, pit); P.brilho('w', g2[0], g2[1], 4.5 * P.pr * (u / 700 + .5), sa * (.5 + .4 * sin(t * 2 + i * 1.7 + j))); }
      }
      /* fase 3: protótipo funcional (vidro, mapa vivo, alertas, indicadores) */
      if (ph3 > .01) {
        var fa = ph3 * w, X = function (x, y) { return proj3(x * 1.15, -y * 1.15, 0, yaw, pit); };
        ctx.save(); ctx.beginPath(); perim.forEach(function (v, n) { var q = X(v[0], v[1]); if (n) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        var f0 = X(-DW / 2, -DH / 2), f1 = X(DW / 2, DH / 2), fg = ctx.createLinearGradient(f0[0], f0[1], f1[0], f1[1]);
        fg.addColorStop(0, 'rgba(5,35,75,.9)'); fg.addColorStop(.6, 'rgba(7,43,90,.85)'); fg.addColorStop(1, 'rgba(11,77,162,.8)'); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fa; ctx.fillStyle = fg; ctx.fill(); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
        /* mapa: curvas de nível */
        ctx.lineWidth = P.pr; for (i = 0; i < 9; i++) { ctx.beginPath(); for (j = 0; j <= 30; j++) { var xx = -DW / 2 + DW * j / 30, yy = -.2 + i * .06 + sin(j * .35 + i * .6 + t * .25) * .035 + sin(j * .13 + i) * .04; var q2 = X(xx, yy); if (j) ctx.lineTo(q2[0], q2[1]); else ctx.moveTo(q2[0], q2[1]); }
          ctx.strokeStyle = 'rgba(160,226,250,1)'; ctx.globalAlpha = fa * (.28 + (i % 3 === 0 ? .25 : 0)); ctx.stroke(); }
        /* alertas com sinal da marca */
        [[-.22, .02], [.12, -.1], [.28, .14]].forEach(function (al, ai) {
          var pq3 = X(al[0], al[1]); P.brilho('w', pq3[0], pq3[1], 8 * P.pr * (u / 700 + .5), fa * .6); P.brilho('c', pq3[0], pq3[1], 28 * P.pr * (u / 700 + .5), fa * .3);
          var cc2 = (t * .4 + ai * .33) % 1; ctx.beginPath(); ctx.arc(pq3[0], pq3[1], u * (.02 + cc2 * .08), -70 * PI / 180, -20 * PI / 180); ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.globalAlpha = fa * (1 - cc2); ctx.lineWidth = 1.6 * P.pr; ctx.stroke();
        });
        /* indicadores laterais */
        for (i = 0; i < 5; i++) { var bh = .08 + .1 * (.5 + .5 * sin(t * .8 + i * 1.3)), bx0 = X(.36, -.2 + i * .09), bx1 = X(.36 + bh, -.2 + i * .09); ctx.beginPath(); ctx.moveTo(bx0[0], bx0[1]); ctx.lineTo(bx1[0], bx1[1]); ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.globalAlpha = fa * .7; ctx.lineWidth = 3 * P.pr; ctx.stroke(); }
        var hd0 = X(-.44, -.25), hd1 = X(-.16, -.25); ctx.beginPath(); ctx.moveTo(hd0[0], hd0[1]); ctx.lineTo(hd1[0], hd1[1]); ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.globalAlpha = fa * .8; ctx.lineWidth = 3 * P.pr; ctx.stroke();
        /* reflexo varrendo o vidro */
        var sw = ((t * .12) % 1.6 - .3) * DW - DW / 2, s1 = X(sw - .12, -DH / 2), s2 = X(sw + .12, DH / 2), sgl = ctx.createLinearGradient(s1[0], s1[1], s2[0], s2[1]);
        sgl.addColorStop(0, 'rgba(255,255,255,0)'); sgl.addColorStop(.5, 'rgba(255,255,255,.12)'); sgl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalAlpha = fa; ctx.fillStyle = sgl; ctx.fillRect(0, 0, P.W, P.H);
        ctx.restore();
        ctx.beginPath(); perim.forEach(function (v, n) { var q = X(v[0], v[1]); if (n) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.globalAlpha = fa; ctx.lineWidth = 2 * P.pr; ctx.stroke();
      }
      u = uu; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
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
      var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, u * .95); glow.addColorStop(0, 'rgba(43,179,230,.08)'); glow.addColorStop(1, 'rgba(43,179,230,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 4; i++) if (ws[i] > .01) { var si = cl((pp - (i - .35)) / .85, 0, 1); cenas[i](t, ws[i], si); }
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
  }
  new MutationObserver(aplica).observe(de, { attributes: true, attributeFilter: ['data-motion'] });
  RM.addEventListener && RM.addEventListener('change', aplica);
  aplica();
  window.VoluenCap = { c3: c3, c7: c7, aplica: aplica };
})();
