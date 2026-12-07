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
    /* ---- Cenas: interfaces e visualizações de informação (Proposta B: inteligência digital).
       Cada cena é desenhada em uma área lógica de 440x500 e ampliada para a região livre do palco. ---- */
    var LW = 440, LH = 500, W, H, bufc = null, bufx = null;
    if (d.fonts && d.fonts.load) ['700 20px Outfit', '600 20px Outfit', '400 20px Inter', '600 20px Inter'].forEach(function (f) { d.fonts.load(f); });
    var MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace';
    function rr(x, y, w, h, r) { r = min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function tx(s, x, y, o) { o = o || {}; ctx.save(); ctx.font = (o.w || 400) + ' ' + (o.s || 14) + 'px ' + (o.f || 'Inter') + ',sans-serif'; ctx.textAlign = o.a || 'left'; ctx.textBaseline = 'alphabetic'; if (o.ls && 'letterSpacing' in ctx) ctx.letterSpacing = o.ls + 'px'; ctx.globalAlpha *= o.al == null ? 1 : o.al; ctx.fillStyle = o.c || '#fff'; ctx.fillText(s, x, y); ctx.restore(); }
    function mn(s, x, y, o) { o = o || {}; o.f = MONO; tx(s, x, y, o); }
    function painel(x, y, w, h, r, a) { ctx.save(); rr(x, y, w, h, r || 16); ctx.globalAlpha *= a == null ? 1 : a; ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill(); ctx.strokeStyle = 'rgba(160,226,250,.22)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
    function vidro(x, y, w, h, r, a) { ctx.save(); rr(x, y, w, h, r); var g = ctx.createLinearGradient(x, y, x + w * .4, y + h); g.addColorStop(0, 'rgba(255,255,255,' + .16 * a + ')'); g.addColorStop(1, 'rgba(255,255,255,' + .05 * a + ')'); ctx.fillStyle = g; ctx.fill(); var s = ctx.createLinearGradient(x, y, x, y + h); s.addColorStop(0, 'rgba(255,255,255,' + .4 * a + ')'); s.addColorStop(.5, 'rgba(255,255,255,' + .1 * a + ')'); s.addColorStop(1, 'rgba(160,226,250,' + .16 * a + ')'); ctx.strokeStyle = s; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); }
    function etq(s, x, y, o) { o = o || {}; ctx.save(); ctx.font = '600 ' + (o.s || 11) + 'px Inter,sans-serif'; var w = ctx.measureText(s).width + 20, h = (o.s || 11) + 13; ctx.globalAlpha *= o.al == null ? 1 : o.al; rr(x, y, w, h, h / 2); ctx.fillStyle = o.bg || 'rgba(43,179,230,.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(127,216,245,.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#EAF8FF'; ctx.textBaseline = 'middle'; ctx.fillText(s, x + 10, y + h / 2 + .5); ctx.restore(); return w; }
    function hb(a, b) { var x = sin(a * 127.1 + b * 311.7) * 43758.5453; return x - floor(x); }
    function eo(x) { x = cl(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
    function eio(x) { x = cl(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    var TIPOS = ['Alagamento', 'Bueiro', 'Via interditada', 'Escoamento'], LOCS = ['Local 14', 'Local 07', 'Local 22', 'Local 03', 'Local 14', 'Local 18'], ROWS = [];
    for (var ri = 0; ri < 9; ri++) { var lc = ri % 3 === 1 ? 'Local 14' : LOCS[(ri * 5 + 2) % 6]; ROWS.push({ h: (8 + (ri * 7) % 11) + ':' + ('0' + (ri * 13 % 60)).slice(-2), l: lc, t: TIPOS[(ri * 3 + 1) % 4], s: ['Em análise', 'Confirmado', 'Em análise', 'Resolvido'][ri % 4], hit: lc === 'Local 14' }); }

    /* 1 · PESQUISA: um inspetor percorre os registros e encontra recorrência */
    function B1(p) {
      painel(0, 0, 440, 290, 18); tx('REGISTROS', 20, 26, { s: 10, w: 600, c: '#7FD8F5', ls: 2 });
      [['Hora', 20], ['Local', 88], ['Tipo', 176]].forEach(function (c) { tx(c[0], c[1], 50, { s: 11, c: '#7C93B4' }); });
      var sel = lerp(1, 6.5, eio(p * 1.15)), i;
      for (i = 0; i < 9; i++) {
        var r = ROWS[i], y = 62 + i * 25, near = 1 - cl(abs(i - sel) / 2.2, 0, 1), pat = r.hit && (i / 9 * .8 + .1) < p * 1.1;
        if (pat) { rr(10, y - 2, 420, 22, 8); ctx.fillStyle = 'rgba(43,179,230,.14)'; ctx.fill(); ctx.fillStyle = '#2BB3E6'; ctx.fillRect(10, y + 3, 3, 12); }
        var al = .45 + .55 * max(near, pat ? .85 : 0);
        mn(r.h, 20, y + 14, { s: 12, c: '#B7CCE6', al: al }); mn(r.l, 88, y + 14, { s: 12, c: pat ? '#EAF8FF' : '#B7CCE6', al: al }); mn(r.t, 176, y + 14, { s: 12, c: '#B7CCE6', al: al });
      }
      var iy = 62 + sel * 25 - 4; ctx.save(); ctx.shadowColor = 'rgba(43,179,230,.55)'; ctx.shadowBlur = 12; rr(7, iy, 426, 25, 9); ctx.strokeStyle = '#7FD8F5'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
      var da = sm((p - .08) / .15), rw = ROWS[Math.round(sel)] || ROWS[0];
      ctx.save(); ctx.globalAlpha = da; vidro(0, 310, 440, 190, 20, 1);
      tx('DETALHE', 20, 336, { s: 10, w: 600, c: '#7FD8F5', ls: 2 }); tx(rw.l, 20, 372, { s: 26, f: 'Outfit', w: 700 }); tx(rw.t, 20, 394, { s: 13, c: '#B7CCE6' }); mn(rw.h + ' · ' + rw.s, 20, 416, { s: 12, c: '#EAF8FF' });
      for (var k = 0; k < 6; k++) { var on = k < 2 + floor(p * 4.4), bh = 18 + (k * 17 % 28); rr(20 + k * 36, 432, 26, 52, 7); ctx.fillStyle = on ? 'rgba(43,179,230,.2)' : 'rgba(255,255,255,.06)'; ctx.fill(); if (on) { ctx.fillStyle = '#2BB3E6'; rr(20 + k * 36, 484 - bh, 26, bh, 7); ctx.fill(); } }
      ctx.restore();
      ['mesmo local em dias diferentes', 'mais frequente após chuva'].forEach(function (s, i) { etq(s, 250 - (i ? 0 : 0), 340 + i * 36, { s: 10.5, al: sm((p - .35 - i * .14) / .12) }); });
      tx('dados ilustrativos', 430, 498, { s: 9, c: '#7C93B4', a: 'right', al: .9 });
    }
    /* 2 · CONHECIMENTO: o relato é lido, as informações viram campos e indicadores */
    var MSG = [['“Choveu forte e a '], ['rua das Flores', 'Local'], [' alagou perto das '], ['10h40', 'Hora'], ['. Água na altura do joelho, '], ['bueiro entupido', 'Tipo'], ['.”']];
    function B2(p) {
      painel(0, 0, 440, 150, 18); tx('RELATO RECEBIDO', 20, 26, { s: 10, w: 600, c: '#7FD8F5', ls: 2 });
      ctx.save(); ctx.font = '400 15px Inter,sans-serif'; var x = 20, y = 58, ents = [], lim = 398;
      MSG.forEach(function (sg) {
        if (sg[1]) { var ww = ctx.measureText(sg[0]).width; if (x + ww > 20 + lim) { x = 20; y += 26; } var ea = sm((p - .1 - ents.length * .1) / .16); ents.push({ t: sg[0], k: sg[1], x: x, y: y }); ctx.save(); ctx.globalAlpha = ea; rr(x - 4, y - 16, ww + 8, 24, 7); ctx.fillStyle = 'rgba(43,179,230,.26)'; ctx.fill(); ctx.restore(); ctx.fillStyle = '#EAF8FF'; ctx.fillText(sg[0], x, y); x += ww; }
        else sg[0].split(/(?<= )/).forEach(function (w) { var ww = ctx.measureText(w).width; if (x + ww > 20 + lim) { x = 20; y += 26; } ctx.fillStyle = '#C9D9EE'; ctx.fillText(w, x, y); x += ww; });
      }); ctx.restore();
      painel(0, 168, 440, 150, 18); tx('REGISTRO ESTRUTURADO', 20, 194, { s: 10, w: 600, c: '#7FD8F5', ls: 2 });
      ents.forEach(function (e, i) {
        var f = eio((p - .3 - i * .12) / .2), ty = 214 + i * 34, ex = lerp(e.x, 96, f), ey = lerp(e.y - 16, ty - 4, f);
        tx(e.k.toUpperCase(), 20, ty + 15, { s: 9.5, c: '#7C93B4', ls: 1.4 }); ctx.save(); rr(92, ty - 3, 330, 28, 9); ctx.fillStyle = 'rgba(255,255,255,' + .05 * f + ')'; ctx.fill(); ctx.restore();
        etq(e.t.trim(), ex, ey, { s: 11, bg: f > .9 ? 'rgba(43,179,230,.25)' : 'rgba(43,179,230,.18)' });
      });
      var ka = sm((p - .55) / .2); ctx.save(); ctx.globalAlpha = ka;
      [['Registros', 128], ['Locais', 34], ['Recorrência', 62]].forEach(function (k, i) { var kx = i * 150; painel(kx, 336, 140, 74, 16); tx(k[0], kx + 14, 360, { s: 11, c: '#7C93B4' }); tx(String(Math.round(k[1] * eo((p - .6 - i * .05) / .25))) + (i === 2 ? '%' : ''), kx + 14, 396, { s: 28, f: 'Outfit', w: 700 }); });
      painel(0, 426, 440, 74, 16); [.45, .8, .6, 1, .35, .7, .52].forEach(function (v, i) { var bh = 48 * v * eo((p - .68 - i * .03) / .22); rr(22 + i * 58, 486 - bh, 36, bh, 7); ctx.fillStyle = i === 3 ? '#2BB3E6' : 'rgba(127,216,245,.45)'; ctx.fill(); });
      ctx.restore(); tx('dados ilustrativos', 430, 498, { s: 9, c: '#7C93B4', a: 'right', al: ka });
    }
    /* 3 · ENGENHARIA: a informação passa por módulos e vira dado codificado e organizado */
    function B3(p, t) {
      var nomes = ['Entrada', 'Validação', 'Codificação', 'Organização'], i, k, fl = floor(t * 5);
      for (i = 0; i < 4; i++) {
        var a = sm((p - .02 - i * .08) / .16), y = i * 102; ctx.save(); ctx.globalAlpha = a; vidro(0, y, 440, 88, 20, 1); mn('0' + (i + 1), 20, y + 30, { s: 11, c: '#2BB3E6' }); tx(nomes[i], 20, y + 58, { s: 19, f: 'Outfit', w: 700 });
        var bx = 214;
        if (i === 0) for (k = 0; k < 3; k++) { rr(bx, y + 22 + k * 20, 110 + (k * 41 % 70), 7, 3.5); ctx.fillStyle = 'rgba(235,248,255,.5)'; ctx.fill(); }
        if (i === 1) for (k = 0; k < 3; k++) { var on = p * 9 > k + 1.5; rr(bx, y + 19 + k * 21, 13, 13, 4); ctx.strokeStyle = on ? '#2BB3E6' : 'rgba(160,226,250,.4)'; ctx.lineWidth = 1.4; ctx.stroke(); if (on) { ctx.beginPath(); ctx.moveTo(bx + 3, y + 26 + k * 21); ctx.lineTo(bx + 6, y + 29 + k * 21); ctx.lineTo(bx + 10.5, y + 22 + k * 21); ctx.strokeStyle = '#7FD8F5'; ctx.stroke(); } rr(bx + 24, y + 22 + k * 21, 70 + (k * 29 % 60), 7, 3.5); ctx.fillStyle = 'rgba(235,248,255,.35)'; ctx.fill(); }
        if (i === 2) for (k = 0; k < 3; k++) { var s2 = [0, 1, 2, 3, 4].map(function (j) { return '0123456789ABCDEF'[floor(hb(k * 7 + j, fl) * 16)]; }).join(''); mn(s2 + ' ' + '0123456789ABCDEF'[floor(hb(k, fl + 3) * 16)] + '0123456789ABCDEF'[floor(hb(k + 9, fl) * 16)], bx, y + 32 + k * 21, { s: 12.5, c: '#7FD8F5' }); }
        if (i === 3) for (k = 0; k < 3; k++) { rr(bx, y + 18 + k * 22, 190, 18, 7); ctx.fillStyle = 'rgba(43,179,230,' + (.1 + .05 * k) + ')'; ctx.fill(); ctx.fillStyle = '#2BB3E6'; ctx.fillRect(bx, y + 22 + k * 22, 3, 10); mn('#' + (100 + k * 7), bx + 14, y + 31 + k * 22, { s: 10.5, c: '#EAF8FF' }); }
        ctx.restore();
        if (i < 3) { var q = (p * 2.2 + i * .31) % 1, py = y + 88 + 14 * q; ctx.save(); ctx.globalAlpha = a * sm(q * 5) * (1 - sm((q - .85) * 6)); rr(214, py - 4, 12, 9, 3); ctx.fillStyle = i < 1 ? '#EAF8FF' : '#2BB3E6'; ctx.fill(); ctx.restore(); }
      }
      var la = sm((p - .45) / .2); ctx.save(); ctx.globalAlpha = la; ['recebida', 'conferida', 'codificada', 'organizada'].forEach(function (s, i) { etq(s, i * 112, 428, { s: 10.5, bg: 'rgba(160,226,250,.1)' }); }); ctx.restore();
      tx('representação conceitual', 430, 498, { s: 9, c: '#7C93B4', a: 'right', al: la });
    }
    /* 4 · INOVAÇÃO: componentes se encaixam, o protótipo evolui por versões */
    function celular(x, y, s, v, k, rot) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.transform(cos(rot), sin(rot) * .1, 0, 1, 0, 0);
      var pw = 220, ph = 440, wire = v === 1;
      function el(t0, t1) { return sm((k - t0) / (t1 - t0)); }
      ctx.lineWidth = 2; ctx.setLineDash(wire ? [6, 6] : []); rr(-pw / 2, -ph / 2, pw, ph, 34);
      if (!wire) { var g = ctx.createLinearGradient(0, -ph / 2, 0, ph / 2); g.addColorStop(0, v === 3 ? '#0E3F86' : '#0A2F63'); g.addColorStop(1, v === 3 ? '#072B5A' : '#06224A'); ctx.globalAlpha = el(0, .2); ctx.fillStyle = g; ctx.fill(); }
      ctx.globalAlpha = .9 * el(0, .22) + .05; ctx.strokeStyle = wire ? 'rgba(160,226,250,.8)' : 'rgba(235,248,255,.8)'; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      tx('Voluen Alerta', -pw / 2 + 24, -ph / 2 + 56, { s: 17, f: 'Outfit', w: 700, al: el(.2, .38) * (wire ? .55 : 1) });
      var e2 = el(.3, .55); ctx.save(); ctx.globalAlpha = e2; rr(-pw / 2 + 18, -ph / 2 + 78, pw - 36, 170, 20);
      if (wire) { ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(160,226,250,.6)'; ctx.stroke(); } else { ctx.fillStyle = v === 3 ? '#0A4A9A' : '#0D3B7A'; ctx.fill(); }
      ctx.setLineDash([]); ctx.save(); rr(-pw / 2 + 18, -ph / 2 + 78, pw - 36, 170, 20); ctx.clip(); ctx.strokeStyle = 'rgba(160,226,250,.3)'; ctx.lineWidth = 1.6; ctx.beginPath();
      [[-100, 150, 100, 135], [-100, 205, 100, 215], [-40, 70, -55, 250], [35, 70, 52, 250], [-100, 110, 100, 180]].forEach(function (q) { ctx.moveTo(q[0], -ph / 2 + q[1]); ctx.lineTo(q[2], -ph / 2 + q[3]); }); ctx.stroke();
      if (!wire) { ctx.globalAlpha = .5; ctx.fillStyle = 'rgba(43,179,230,.28)'; ctx.beginPath(); ctx.moveTo(-100, -ph / 2 + 215); ctx.quadraticCurveTo(-30, -ph / 2 + 190, 40, -ph / 2 + 225); ctx.lineTo(100, -ph / 2 + 250); ctx.lineTo(-100, -ph / 2 + 250); ctx.closePath(); ctx.fill(); } ctx.restore();
      if (v >= 2) { var e3 = el(.5, .66); [[-30, 130], [40, 168], [-62, 205]].forEach(function (pn, i) { ctx.globalAlpha = e3 * (v === 3 ? 1 : .6); ctx.fillStyle = i === 0 ? '#EAF8FF' : '#2BB3E6'; ctx.beginPath(); ctx.arc(pn[0], -ph / 2 + pn[1], 7 + (i === 0 ? 2 : 0), 0, TAU); ctx.fill(); }); }
      ctx.restore();
      var e4 = el(.55, .8); for (var i2 = 0; i2 < 3; i2++) { ctx.save(); ctx.globalAlpha = e4; rr(-pw / 2 + 18, -ph / 2 + 262 + i2 * 36, pw - 36, 28, 14); if (wire) { ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(160,226,250,.5)'; ctx.stroke(); } else { ctx.fillStyle = 'rgba(160,226,250,' + (v === 3 ? .16 : .09) + ')'; ctx.fill(); } ctx.restore(); }
      var e5 = el(.75, .95); ctx.save(); ctx.globalAlpha = e5; rr(-pw / 2 + 18, ph / 2 - 62, pw - 36, 38, 19);
      if (wire) { ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(160,226,250,.6)'; ctx.stroke(); } else { ctx.fillStyle = v === 3 ? '#2BB3E6' : '#1D6FB8'; ctx.fill(); tx('Registrar ocorrência', 0, ph / 2 - 38, { s: 13, w: 600, a: 'center', c: v === 3 ? '#032449' : '#EAF8FF' }); } ctx.restore();
      ctx.restore();
    }
    function B4(p) {
      var cx0 = 12;
      ['Cabeçalho', 'Mapa', 'Lista', 'Botão'].forEach(function (n, i) { var a = sm((p - .03 - i * .06) / .12), used = p > .2 + i * .14; ctx.save(); ctx.globalAlpha = a * (used ? .4 : 1); var w = etq(n, cx0, 6, { s: 11, bg: 'rgba(160,226,250,.1)' }); cx0 += w + 8; ctx.restore(); });
      var k = cl((p - .1) / .65, 0, 1); celular(160, 262, .8, 3, k, -.04);
      var cur = eio((p - .06) / .5); ctx.save(); ctx.globalAlpha = sm(p * 8) * (1 - sm((p - .72) / .1)); ctx.translate(lerp(40, 168, cur), lerp(26, 215, cur)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.lineTo(5, 13); ctx.lineTo(8.5, 22); ctx.lineTo(12, 20); ctx.lineTo(8, 12.5); ctx.lineTo(14, 12.5); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
      painel(330, 56, 110, 400, 18); tx('VERSÕES', 346, 84, { s: 10, w: 600, c: '#7FD8F5', ls: 1.6 });
      ['v0.1', 'v0.2', 'v0.3'].forEach(function (v, i) { var a = sm((p - .15 - i * .22) / .18), y = 130 + i * 110; ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(352, y, 7, 0, TAU); ctx.fillStyle = i < 2 ? '#7FD8F5' : '#2BB3E6'; ctx.fill(); if (i < 2) { ctx.fillStyle = 'rgba(127,216,245,.35)'; ctx.fillRect(351, y + 10, 2, 90); } mn(v, 368, y + 4, { s: 13, c: '#EAF8FF' }); tx(['rascunho', 'estrutura', 'protótipo'][i], 368, y + 22, { s: 10.5, c: '#9DB7D6' }); ctx.restore(); });
    }
    var CENAS = [B1, B2, B3, B4];

    function pesos(pp) {
      var ws = [0, 0, 0, 0], i;
      for (i = 0; i < 4; i++) { var dd = abs(pp - (i + .5)); ws[i] = 1 - sm((dd - .3) / .4); }
      if (pp < .5) ws[0] = 1; if (pp > 3.5) ws[3] = 1; return ws;
    }
    function layoutB() {
      var s, ox, oy;
      if (sv) { s = H * .88 / LH; ox = (W - LW * s) / 2; oy = (H - LH * s) / 2; }
      else if (mob) { s = min(W * .9 / LW, H * .5 / LH); ox = (W - LW * s) / 2; oy = H * .475 - LH * s / 2; }
      else { var rw = W * .5, rh = H * .8; s = min(rw / LW, rh / LH); ox = W * .47 + (rw - LW * s) / 2; oy = H * .5 - LH * s / 2; }
      return { s: s, ox: ox, oy: oy };
    }
    function desenhaCena(j, t, pp, L) {
      ctx.setTransform(L.s, 0, 0, L.s, L.ox, L.oy); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; CENAS[j](cl((pp - (j - .15)) / .65, 0, 1), t); ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    function quadro(t, pp) {
      W = P.W; H = P.H; lay();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      var bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#031735'); bg.addColorStop(.55, '#05234B'); bg.addColorStop(1, '#0A3F85'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      var ar = ctx.createRadialGradient(W * .8, H * .15, 0, W * .8, H * .15, max(W, H) * .7); ar.addColorStop(0, 'rgba(43,179,230,.12)'); ar.addColorStop(1, 'rgba(43,179,230,0)'); ctx.fillStyle = ar; ctx.fillRect(0, 0, W, H);
      /* escala: pixels do canvas por unidade lógica = pr * escala em px CSS */
      var L = layoutB(), k = cl(floor(pp - .2), 0, 3), q = k < 3 ? cl((pp - (k + .8)) / .4, 0, 1) : 0, pr = P.pr;
      var LL = { s: L.s, ox: L.ox, oy: L.oy };
      desenhaCena(k, t, pp, LL);
      if (q > 0) { /* transição: dissolução controlada em células, guiada pela rolagem */
        if (!bufc) { bufc = d.createElement('canvas'); bufx = bufc.getContext('2d'); } if (bufc.width !== W || bufc.height !== H) { bufc.width = W; bufc.height = H; }
        var main = ctx; ctx = bufx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); desenhaCena(k + 1, t, pp, LL); ctx = main;
        var cols = 8, rows = 10, cw = LW / cols, chh = LH / rows, cc, rw2;
        for (rw2 = 0; rw2 < rows; rw2++) for (cc = 0; cc < cols; cc++) {
          var dl = cc / cols * .5 + rw2 / rows * .3 + hb(cc, rw2) * .2, a = sm((q - dl * .6) / .34); if (a <= 0) continue;
          var sc = .6 + .4 * a, gx = cc * cw + cw / 2, gy = rw2 * chh + chh / 2;
          ctx.save(); ctx.setTransform(LL.s, 0, 0, LL.s, LL.ox, LL.oy); ctx.beginPath(); ctx.rect(gx - cw / 2 * sc - .4, gy - chh / 2 * sc - .4, cw * sc + .8, chh * sc + .8); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(bufc, 0, 0); ctx.restore();
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      /* véu para legibilidade do texto */
      if (!sv) { var vg = mob ? ctx.createLinearGradient(0, 0, 0, H) : ctx.createLinearGradient(0, 0, W, 0);
      if (mob) { vg.addColorStop(0, 'rgba(5,35,75,.82)'); vg.addColorStop(.2, 'rgba(5,35,75,.0)'); vg.addColorStop(.6, 'rgba(5,35,75,0)'); vg.addColorStop(1, 'rgba(5,35,75,.9)'); }
      else { vg.addColorStop(0, 'rgba(5,35,75,.9)'); vg.addColorStop(.3, 'rgba(5,35,75,.72)'); vg.addColorStop(.46, 'rgba(5,35,75,0)'); vg.addColorStop(1, 'rgba(5,35,75,0)'); }
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
      P.fim(t, .45);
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
