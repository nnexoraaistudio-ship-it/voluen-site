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
    /* ---- Cenas: uma mesma família de fibras de luz que se transforma de um conceito no outro,
       com uma camada própria de significado em cada capítulo ---- */
    var rn = rng(5), ph = [], kk = [], ss = [];
    for (var q0 = 0; q0 < 40; q0++) { ph.push(rn() * TAU); kk.push(4 + rn() * 7); ss.push(.4 + rn() * .8); }
    function hb(a, b) { var x = sin(a * 127.1 + b * 311.7) * 43758.5453; return x - floor(x); }
    var W, H, PAR = 0, KF = 0, VX = -.5, VY = .02;
    /* quatro "formas" das fibras: leque de observação, dispersão→ordem, canais de segurança, traçados de projeto */
    function Lfan(xn, u, i, tt) { var r = (xn - VX) / (1 - VX); return H * VY + (u * 1.15 - .08) * 1.12 * H * r + sin(xn * 5.3 + ph[i] - tt * .09 * ss[i] + PAR * .6) * H * .03 * r; }
    function Lsab(xn, u, i, tt) {
      var b0 = H * (.16 + u * .68), yo = b0 + sin(xn * 3.1 + tt * .15 + PAR * .5) * H * .025 * (1 + .35 * u);
      var yd = b0 + sin(xn * kk[i] + ph[i] + tt * .35 * ss[i]) * H * .07 + sin(xn * kk[i] * 2.3 + ph[i + 7] - tt * .2) * H * .03;
      return lerp(yd, yo, sm((KF - xn) * 3.2 + .35));
    }
    function Lsec(xn, u, i, tt) { var b = min(5, floor(u * 6)), fr = u * 6 - b; return H * (.2 + .6 * (b + .5) / 6) + (fr - .5) * H * .034 + sin(xn * 2 + tt * .1 + PAR * .4) * H * .008; }
    function Lbp(xn, u, i, tt) {
      var v = xn * 5.5 + (i % 4) * .37 + tt * .012, f = floor(v), fr = v - f;
      var a = ((f * 7 + i * 3) % 3 + 3) % 3 - 1, b = (((f + 1) * 7 + i * 3) % 3 + 3) % 3 - 1;
      return H * (.16 + .68 * u) + H * .055 * lerp(a, b, sm(cl((fr - .78) / .22, 0, 1)));
    }
    var LAY = [Lfan, Lsab, Lsec, Lbp], M = [1, 0, 0, 0], GN = [1, .6, .5, .42];
    function yb(xn, u, i, tt) { var y = 0, k; for (k = 0; k < 4; k++) if (M[k] > .002) y += M[k] * LAY[k](xn, u, i, tt); return y; }
    function planos(t, g) {
      familia(P, t, { n: fraco ? 9 : 14, N: 40, col: '127,216,245', a: .15 * g, w: .8, y: function (xn, i) { return H * (.1 + .3 * i / 14) + sin(xn * 6 + ph[i] + t * .05 + PAR * .3) * H * .012; } });
      familia(P, t, { n: 3, N: 40, col: '160,226,250', a: .17 * g, w: 3, halo: .55, hw: 4.5, y: function (xn, i) { return H * (.82 + i * .06) + sin(xn * 2.1 + ph[i + 20] - t * .07 - PAR) * H * .05; } });
    }
    function fibras(t, g) {
      var cor = function (i) { return i % 3 === 0 ? '235,248,255' : i % 3 === 1 ? '127,216,245' : '43,179,230'; };
      var n1 = fraco ? 12 : 18, n2 = 13, n3 = 6;
      familia(P, t, { n: n1, cor: cor, a: .26 * g, w: .8, y: function (xn, i, tt) { return yb(xn, i / (n1 - 1), i, tt); } });
      familia(P, t, { n: n2, cor: cor, a: .42 * g, w: 1.25, halo: .3, hw: 3, fluxo: 3, fv: .05, fa: .5 * g, y: function (xn, i, tt) { return yb(xn, i / (n2 - 1), i, tt); } });
      familia(P, t, { n: n3, cor: cor, a: .34 * g, w: 2.4, halo: .4, hw: 3.4, fluxo: 1, fv: .045, fa: .45 * g, y: function (xn, i, tt) { return yb(xn, i / (n3 - 1), i, tt); } });
    }
    function ln(x0, y0, x1, y1) { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }

    /* 1 · PESQUISA: observação. Uma varredura de luz atravessa as fibras e detecta sinais discretos */
    function ov1(t, a) {
      var pr = P.pr, x = ((t * .05) % 1.5 - .25) * W, g = ctx.createLinearGradient(x - .22 * W, 0, x + .01 * W, 0);
      ctx.globalCompositeOperation = 'lighter';
      g.addColorStop(0, 'rgba(160,226,250,0)'); g.addColorStop(.7, 'rgba(160,226,250,.045)'); g.addColorStop(1, 'rgba(235,248,255,.11)');
      ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - .22 * W, 0, .23 * W, H);
      for (var i = 0; i < 13; i++) {
        var y = yb(x / W, i / 12, i, t); if (x < 0 || x > W) break;
        ctx.globalAlpha = a * .5; ctx.drawImage(SP.c, x - 6 * pr, y - 6 * pr, 12 * pr, 12 * pr);
        ctx.globalAlpha = a * .5; ctx.beginPath(); ln(x + 4 * pr, y, x + 14 * pr, y); ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.lineWidth = pr; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    /* 2 · CONHECIMENTO: informações dispersas cruzam a tela, se alinham e viram uma matriz de dados com padrões identificáveis */
    var QN = 22 * 9, Q = [], q;
    for (q = 0; q < QN; q++) Q.push({ x: rn(), y: rn(), sp: .5 + rn(), ph: rn() * TAU, d: rn() });
    function calor(x, y) {
      function gs(cx, cy, sx, sy) { return Math.exp(-((x - cx) * (x - cx) / sx + (y - cy) * (y - cy) / sy)); }
      return cl(.1 + .85 * Math.max(gs(.27, .32, .02, .045), gs(.72, .66, .045, .035) * .9, gs(.5, .5, .015, .03) * .7) + .1 * x * (1 - y), 0, 1);
    }
    function ov2(t, a, s) {
      var pr = P.pr, C = mob ? 14 : 22, R = 9, nn = C * R, j, x0, x1, y0, y1;
      if (mob) { x0 = .1 * W; x1 = .9 * W; y0 = .3 * H; y1 = .72 * H; } else { x0 = .5 * W; x1 = .95 * W; y0 = .22 * H; y1 = .78 * H; }
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (j = 0; j < nn; j++) {
        var c = j % C, r = floor(j / C), nx = (c + .5) / C, ny = (r + .5) / R, qq = Q[j], p = sm(s * 1.7 - qq.d * .7);
        var fx = ((qq.x * 1.4 + t * .03 * qq.sp) % 1.4 - .2) * W + sin(t * .4 * qq.sp + qq.ph) * W * .02, fy = qq.y * H * .8 + H * .1 + sin(t * .3 * qq.sp + qq.ph) * H * .03;
        var x = lerp(fx, x0 + nx * (x1 - x0), p), y = lerp(fy, y0 + ny * (y1 - y0), p), len = lerp(16, 2 + 11 * v, p) * pr, v = calor(nx, ny);
        ctx.globalAlpha = lerp(.5, .14 + .86 * v, p) * a; ctx.lineWidth = lerp(1.1, 2.2, p) * pr;
        ctx.strokeStyle = v > .6 && p > .8 ? 'rgba(235,248,255,1)' : 'rgba(127,216,245,1)';
        ctx.beginPath(); ln(x - len, y, x, y); ctx.stroke();
      }
      var ea = sm((s - .55) * 3) * a;
      if (ea > .01) { /* eixos da estrutura analítica e um contorno que isola o padrão principal */
        ctx.globalAlpha = .38 * ea; ctx.lineWidth = pr; ctx.strokeStyle = 'rgba(160,226,250,1)'; ctx.beginPath();
        ln(x0 - 10 * pr, y0, x0 - 10 * pr, y1); ln(x0, y1 + 12 * pr, x1, y1 + 12 * pr);
        for (j = 0; j <= C; j += 2) { var tx = x0 + j / C * (x1 - x0); ln(tx, y1 + 12 * pr, tx, y1 + 17 * pr); }
        for (j = 0; j <= R; j += 2) { var ty = y0 + j / R * (y1 - y0); ln(x0 - 10 * pr, ty, x0 - 16 * pr, ty); }
        ctx.stroke();
        var ca = sm((s - .78) * 4) * a; ctx.globalAlpha = .55 * ca; ctx.beginPath();
        var ccx = x0 + .27 * (x1 - x0), ccy = y0 + .32 * (y1 - y0), k;
        for (k = 0; k <= 48; k++) { var an = k / 48 * TAU, rr = (1 + .12 * sin(an * 3 + t * .4)); ctx.lineTo(ccx + cos(an) * (x1 - x0) * .13 * rr, ccy + sin(an) * (y1 - y0) * .21 * rr); }
        ctx.closePath(); ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.setLineDash([5 * pr, 6 * pr]); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
    }

    /* 3 · ENGENHARIA: o fluxo atravessa camadas de proteção e vira padrão codificado, depois estrutura ordenada */
    function ov3(t, a, s) {
      var pr = P.pr, xs = mob ? [.3, .54, .78] : [.47, .63, .79], pe = [sm(s * 3), sm(s * 3 - .7), sm(s * 3 - 1.4)], b, k, i;
      var y0 = H * .13, y1 = H * .87, sk = .016 * W, sc = ((t * .08) % 1) * (y1 - y0) + y0;
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < 3; i++) { /* planos translúcidos em perspectiva */
        var x = xs[i] * W, e = pe[i] * a; if (e < .01) continue;
        ctx.beginPath(); ctx.moveTo(x + sk, y0); ctx.lineTo(x + sk * .4 + .004 * W, y0); ctx.lineTo(x - sk * .4 + .004 * W, y1); ctx.lineTo(x - sk, y1); ctx.closePath();
        ctx.globalAlpha = .06 * e; ctx.fillStyle = 'rgba(43,179,230,1)'; ctx.fill();
        ctx.globalAlpha = .5 * e; ctx.strokeStyle = 'rgba(160,226,250,1)'; ctx.lineWidth = pr; ctx.stroke();
        ctx.globalAlpha = .16 * e; ctx.beginPath(); for (k = 0; k < 24; k++) { var yy = y0 + (y1 - y0) * k / 24, xo = lerp(sk, -sk, k / 24); ln(x + xo * .7 - .01 * W, yy, x + xo * .7 + .014 * W, yy); } ctx.lineWidth = pr * .8; ctx.stroke();
        var xo2 = lerp(sk, -sk, (sc - y0) / (y1 - y0)) * .7 + x;
        ctx.globalAlpha = .55 * e; ctx.beginPath(); ln(xo2 - .014 * W, sc, xo2 + .02 * W, sc); ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.lineWidth = 1.4 * pr; ctx.stroke();
      }
      for (b = 0; b < 6; b++) { /* os seis canais: aberto → pulsos → bits → estrutura */
        var yl = function (xn) { return H * (.2 + .6 * (b + .5) / 6) + sin(xn * 2 + t * .1 + PAR * .4) * H * .008; };
        var xa = xs[0] * W, xb = xs[1] * W, xc = xs[2] * W;
        ctx.beginPath(); for (k = 0; k <= 24; k++) { var px = xa + (xb - xa) * k / 24; k ? ctx.lineTo(px, yl(px / W)) : ctx.moveTo(px, yl(px / W)); }
        ctx.setLineDash([3 * pr, 6 * pr]); ctx.lineDashOffset = -t * 18 * pr; ctx.globalAlpha = .55 * pe[0] * a; ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.lineWidth = 1.4 * pr; ctx.stroke(); ctx.setLineDash([]);
        var stp = (mob ? 5 : 6) * pr; ctx.beginPath();
        for (var px2 = xb + 6 * pr; px2 < xc - 6 * pr; px2 += stp) { var bit = hb(floor((px2 - xb) / stp) + floor(t * 3.2 * (1 + b * .08)), b + 1) > .5, hh = (bit ? 7 : 2.5) * pr, yy2 = yl(px2 / W); ln(px2, yy2 - hh, px2, yy2 + hh); }
        ctx.globalAlpha = .6 * pe[1] * a; ctx.strokeStyle = 'rgba(160,226,250,1)'; ctx.lineWidth = 1.2 * pr; ctx.stroke();
        ctx.beginPath(); for (k = 0; k <= 30; k++) { var px3 = xc + (W * 1.03 - xc) * k / 30; k ? ctx.lineTo(px3, yl(px3 / W)) : ctx.moveTo(px3, yl(px3 / W)); }
        ctx.globalAlpha = .62 * pe[2] * a; ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.lineWidth = 1.8 * pr; ctx.stroke();
        ctx.beginPath(); for (var px4 = xc + .05 * W; px4 < W; px4 += .075 * W) { var y4 = yl(px4 / W); ln(px4, y4 - 5 * pr, px4, y4 + 5 * pr); }
        ctx.globalAlpha = .45 * pe[2] * a; ctx.lineWidth = pr; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    /* 4 · INOVAÇÃO: do rascunho ao projeto técnico: um protótipo em camadas que se constrói e se separa em arquitetura */
    var RR = (function () { var p = [], k, r = .075, hx = .245, hy = .5, cs = [[hx - r, -hy + r, -PI / 2], [hx - r, hy - r, 0], [-hx + r, hy - r, PI / 2], [-hx + r, -hy + r, PI]]; for (var c = 0; c < 4; c++) for (k = 0; k <= 6; k++) { var an = cs[c][2] + k / 6 * PI / 2; p.push([cs[c][0] + cos(an) * r, cs[c][1] + sin(an) * r]); } p.push(p[0]); return p; })();
    function trecho(pts, fr) {
      var n = pts.length - 1, m = fr * n, f = floor(m), i; if (fr <= 0) return;
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (i = 1; i <= min(f, n); i++) ctx.lineTo(pts[i][0], pts[i][1]);
      if (f < n) { var a = pts[f], b = pts[f + 1], tt = m - f; ctx.lineTo(a[0] + (b[0] - a[0]) * tt, a[1] + (b[1] - a[1]) * tt); }
    }
    function ov4(t, a, s) {
      var pr = P.pr, hp = mob ? u * .78 : u * .74, ang = (mob ? -.8 : -.95) + .07 * sin(t * .2), ca = cos(ang), sa = sin(ang), i, k, j;
      var g = sm(s * 4), sk = 1 - sm((s - .22) * 3), pu = sm((s - .18) * 2.2), ex = sm((s - .42) * 2.2), ct = sm((s - .35) * 2), dm = sm((s - .62) * 3), sp = ex * .3;
      function pj(px, py, pz) { var x = px * ca + pz * sa, z = -px * sa + pz * ca, f = 1 / (1 + z * .45); return [cx + x * f * hp, cy + py * f * hp]; }
      function cam(pts, z, jit) { return pts.map(function (q, n) { return pj(q[0] + (jit ? (hb(n, 1.3) - .5) * jit : 0), q[1] + (jit ? (hb(n, 2.9) - .5) * jit : 0), z); }); }
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      /* guias de construção */
      ctx.globalAlpha = .22 * g * a; ctx.strokeStyle = 'rgba(160,226,250,1)'; ctx.lineWidth = pr; ctx.setLineDash([2 * pr, 7 * pr]); ctx.beginPath();
      ln(cx - W * .5 * g, cy, cx + W * .5 * g, cy); ln(cx, cy - H * .5 * g, cx, cy + H * .5 * g);
      var c0 = pj(-.245, -.5, 0), c1 = pj(.245, -.5, 0), c2 = pj(.245, .5, 0), c3 = pj(-.245, .5, 0);
      [c0, c1, c2, c3].forEach(function (cq) { var dx = cq[0] - cx, dy = cq[1] - cy; ln(cq[0], cq[1], cq[0] + dx * 2.2 * g, cq[1] + dy * 2.2 * g); });
      ctx.stroke(); ctx.setLineDash([]);
      /* camadas: vidro, mapa, circuito, base */
      var z = [-1.5, -.5, .5, 1.5].map(function (m) { return m * sp; });
      for (i = 0; i < 4; i++) {
        var la = (i === 0 ? 1 : ct) * a, jt = i === 0 ? sk * .02 : 0;
        ctx.strokeStyle = i === 0 ? 'rgba(235,248,255,1)' : 'rgba(160,226,250,1)'; ctx.lineWidth = (i === 0 ? 1.6 : 1.2) * pr;
        ctx.globalAlpha = (.28 + .5 * pu) * (i === 0 ? 1 : ct) * a * (i === 0 ? 1 : .8);
        ctx.beginPath(); trecho(cam(RR, z[i], jt), i === 0 ? sm(s * 3.2) : 1); ctx.stroke();
        if (la < .02) continue;
        ctx.globalAlpha = .5 * la * pu; ctx.lineWidth = pr; ctx.beginPath();
        if (i === 0) { for (k = 0; k < 3; k++) { var d0 = pj(-.14 + k * .12, -.42, z[0]), d1 = pj(-.09 + k * .12, -.42, z[0]); ln(d0[0], d0[1], d1[0], d1[1]); } var n0 = pj(-.06, -.47, z[0]), n1 = pj(.06, -.47, z[0]); ln(n0[0], n0[1], n1[0], n1[1]); }
        if (i === 1) { for (k = 0; k < 6; k++) { for (j = 0; j <= 16; j++) { var qx = -.2 + .4 * j / 16, qy = -.3 + k * .1 + sin(qx * 11 + k * 1.4 + t * .3) * .035, qp = pj(qx, qy, z[1]); j ? ctx.lineTo(qp[0], qp[1]) : ctx.moveTo(qp[0], qp[1]); } } }
        if (i === 2) { for (k = 0; k < 7; k++) { var tx = -.19 + k * .063, ty = -.34 + (k * 5 % 4) * .02, cur = pj(tx, ty, z[2]); ctx.moveTo(cur[0], cur[1]); var seg = [[0, .13 + (k % 3) * .05], [.04 * (k % 2 ? 1 : -1), .05], [0, .17]]; var px5 = tx, py5 = ty; seg.forEach(function (sg) { px5 += sg[0]; py5 += sg[1]; var qq = pj(px5, py5, z[2]); ctx.lineTo(qq[0], qq[1]); }); } }
        if (i === 3) { for (k = 0; k < 9; k++) { var ya = -.4 + k * .1, qa = pj(-.19, ya, z[3]), qb = pj(.19, ya, z[3]); ln(qa[0], qa[1], qb[0], qb[1]); } }
        ctx.stroke();
        if (i === 1) { var pin = pj(.05, -.02, z[1]); ctx.globalAlpha = .75 * la; ctx.drawImage(SP.c, pin[0] - 7 * pr, pin[1] - 7 * pr, 14 * pr, 14 * pr); }
        if (i === 2) { ctx.globalAlpha = .6 * la; for (k = 0; k < 7; k++) { var pp0 = pj(-.19 + k * .063 + 0, -.34 + (k * 5 % 4) * .02, z[2]); ctx.fillStyle = 'rgba(235,248,255,1)'; ctx.fillRect(pp0[0] - 1.5 * pr, pp0[1] - 1.5 * pr, 3 * pr, 3 * pr); } }
      }
      if (ex > .02) { /* conexões entre as camadas */
        ctx.globalAlpha = .28 * ex * a; ctx.setLineDash([2 * pr, 5 * pr]); ctx.lineWidth = pr; ctx.beginPath();
        [[-.245, -.5], [.245, -.5], [.245, .5], [-.245, .5]].forEach(function (cq) { var A = pj(cq[0], cq[1], z[0]), B = pj(cq[0], cq[1], z[3]); ln(A[0], A[1], B[0], B[1]); });
        ctx.stroke(); ctx.setLineDash([]);
      }
      if (dm > .02) { /* cotas técnicas */
        ctx.globalAlpha = .55 * dm * a; ctx.strokeStyle = 'rgba(235,248,255,1)'; ctx.lineWidth = pr; ctx.beginPath();
        var A1 = pj(-.245, .62, z[3]), B1 = pj(.245, .62, z[3]), A2 = pj(.4, -.5, z[0]), B2 = pj(.4, .5, z[0]);
        ln(A1[0], A1[1], B1[0], B1[1]); ln(A1[0], A1[1] - 5 * pr, A1[0], A1[1] + 5 * pr); ln(B1[0], B1[1] - 5 * pr, B1[0], B1[1] + 5 * pr);
        ln(A2[0], A2[1], B2[0], B2[1]); ln(A2[0] - 5 * pr, A2[1], A2[0] + 5 * pr, A2[1]); ln(B2[0] - 5 * pr, B2[1], B2[0] + 5 * pr, B2[1]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function pesos(pp) {
      var ws = [0, 0, 0, 0], i;
      for (i = 0; i < 4; i++) { var dd = abs(pp - (i + .5)); ws[i] = 1 - sm((dd - .3) / .4); }
      if (pp < .5) ws[0] = 1; if (pp > 3.5) ws[3] = 1; return ws;
    }
    var OVS = [ov1, ov2, ov3, ov4];
    function quadro(t, pp) {
      W = P.W; H = P.H; lay();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      var bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#031735'); bg.addColorStop(.55, '#05234B'); bg.addColorStop(1, '#0A3F85'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var ws = pesos(pp);
      var ar = ctx.createRadialGradient(W * .8, H * .95, 0, W * .8, H * .95, max(W, H) * .8); ar.addColorStop(0, 'rgba(43,179,230,.13)'); ar.addColorStop(1, 'rgba(43,179,230,0)'); ctx.fillStyle = ar; ctx.fillRect(0, 0, W, H);
      var tot = ws[0] + ws[1] + ws[2] + ws[3], i, g = 0;
      for (i = 0; i < 4; i++) { M[i] = ws[i] / tot; g += M[i] * GN[i]; }
      PAR = pp; KF = cl((pp - .85) / .65, 0, 1) * 1.35 - .12;
      planos(t, .9); fibras(t, g);
      for (i = 0; i < 4; i++) { var ao = sm((ws[i] - .2) / .5); if (ao > .01) OVS[i](t, ao, cl((pp - (i - .15)) / .65, 0, 1)); }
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
