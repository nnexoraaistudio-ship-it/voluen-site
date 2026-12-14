/* Voluen: capítulo 03, quatro cenas em minimalismo cinematográfico.
   Cada cena tem um único protagonista, é desenhada em canvas 2D e só usa cores oficiais.
   A rolagem é natural: a cena toca quando está visível e para quando sai de vista.
   Respeita prefers-reduced-motion e o botão de movimento (html[data-motion=off]): mostra um quadro final composto. */
(function () {
  'use strict';
  var d = document, de = d.documentElement, RM = matchMedia('(prefers-reduced-motion:reduce)');
  var TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max;
  var MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace';
  var fraco = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
  function semMov() { return RM.matches || de.getAttribute('data-motion') === 'off'; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ss(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  function eio(v) { v = cl(v, 0, 1); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(n) { var x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function glow(c, x, y, r, rgb, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* ---------- motor comum: resolução adaptativa, só toca quando visível ---------- */
  function Cena(cv, per, quadroFixo, desenha) {
    var c = cv.getContext('2d'), W = 0, H = 0, pr = 1, esc = 1, ema = 16, n = 0, vis = false, raf = 0, ult = 0, t0 = performance.now(), estat = false;
    var camada = d.createElement('canvas'), cx2 = camada.getContext('2d');
    var o = {};
    function dim() {
      var r = cv.getBoundingClientRect(); if (r.width < 2) return false;
      W = r.width; H = r.height;
      pr = min(devicePixelRatio || 1, fraco ? 1.75 : 2, Math.sqrt(2300000 / (W * H))) * esc;
      cv.width = camada.width = Math.max(2, Math.round(W * pr)); cv.height = camada.height = Math.max(2, Math.round(H * pr));
      return true;
    }
    function quadro(t) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      c.setTransform(pr, 0, 0, pr, 0, 0);
      desenha({ c: c, W: W, H: H, pr: pr, lay: camada, lx: cx2, mob: W < 560 }, t);
    }
    function laco(now) {
      raf = 0; if (!vis || estat || d.hidden) return;
      var dt = min(60, now - (ult || now - 16)); ult = now;
      ema += (dt - ema) * .08; if (++n > 40 && ema > 31 && esc > .7) { esc = max(.7, esc * .92); n = 0; ema = 18; dim(); }
      quadro((now - t0) / 1000); raf = requestAnimationFrame(laco);
    }
    o.liga = function () { if (vis && !estat && !raf && !d.hidden) { ult = performance.now(); raf = requestAnimationFrame(laco); } };
    o.aplica = function () {
      estat = semMov(); if (!dim()) return;
      if (estat) { if (raf) cancelAnimationFrame(raf); raf = 0; quadro(quadroFixo); } else o.liga();
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { if (!estat) o.liga(); } }, { rootMargin: '80px 0px' }).observe(cv);
    else { vis = true; }
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (dim() && estat) quadro(quadroFixo); }).observe(cv);
    d.addEventListener('visibilitychange', function () { if (!d.hidden) o.liga(); });
    o.quadro = function (t) { dim(); quadro(t); };
    o.aplica();
    return o;
  }

  /* =====================================================================
     1. PESQUISA: uma lente de vidro percorre um campo quase invisível e revela o que estava escondido
     ===================================================================== */
  var PER1 = 14;
  var campo = (function () {
    var r = rng(11), pts = [], i;
    for (i = 0; i < 120; i++) pts.push({ x: .04 + r() * .92, y: .06 + r() * .88, s: .8 + r() * 1.5, a: .14 + r() * .2, o: 0 });
    for (i = 0; i < 20; i++) { var a = r() * TAU, rd = Math.sqrt(r()) * .55; pts.push({ x: .64 + cos(a) * rd * .11, y: .5 + sin(a) * rd * .17, s: 1.2 + r() * .9, a: .14, o: 1 }); }
    return pts;
  })();
  function cena1(k, t) {
    var c = k.c, W = k.W, H = k.H, u = (t % PER1) / PER1, m = min(W, H), R = m * (k.mob ? .27 : .22), hx = W * .64, hy = H * .5;
    var x0 = max(W * .2, R * 1.15), x1 = min(W * .86, W - R * 1.15), lx, f = ss(u / .1) * (1 - ss((u - .92) / .08));
    if (u < .12) lx = x0; else if (u < .46) lx = lerp(x0, hx - R * .06, eio((u - .12) / .34)); else if (u < .76) lx = hx - R * .06 + sin((u - .46) * 9) * R * .035; else lx = lerp(hx - R * .06, x1, eio((u - .76) / .2));
    var ly = hy + sin(u * TAU) * m * .03 - (u > .12 && u < .46 ? 0 : 0);
    var rev = ss(1 - Math.hypot(lx - hx, ly - hy) / (R * .95));
    glow(c, W * .5, H * .5, m * .75, '43,179,230', .07);
    var i, p;
    c.fillStyle = '#EAF8FF';
    for (i = 0; i < campo.length; i++) { p = campo[i]; c.globalAlpha = p.a * f; c.beginPath(); c.arc(p.x * W, p.y * H, p.s, 0, TAU); c.fill(); }
    // interior da lente: o mesmo campo, ampliado, e o que estava escondido aparece
    c.save(); c.globalAlpha = f; c.beginPath(); c.arc(lx, ly, R, 0, TAU); c.clip();
    var g0 = c.createRadialGradient(lx, ly, 0, lx, ly, R); g0.addColorStop(0, 'rgba(10,50,105,.55)'); g0.addColorStop(1, 'rgba(5,30,66,.78)'); c.fillStyle = g0; c.fillRect(lx - R, ly - R, R * 2, R * 2);
    var Z = 1.7;
    for (i = 0; i < campo.length; i++) {
      p = campo[i]; var px = lx + (p.x * W - lx) * Z, py = ly + (p.y * H - ly) * Z;
      if ((px - lx) * (px - lx) + (py - ly) * (py - ly) > R * R * 1.1) continue;
      if (p.o) { var pu = .5 + .5 * sin(t * 2 + i); c.fillStyle = 'rgba(43,179,230,' + (.25 + .75 * rev) + ')'; c.globalAlpha = f; glow(c, px, py, p.s * 5.5 * (.5 + rev), '43,179,230', .55 * rev * (.6 + .4 * pu)); c.beginPath(); c.arc(px, py, p.s * (1 + rev * .8) * Z * .8, 0, TAU); c.fillStyle = 'rgba(' + (rev > .4 ? '190,240,255' : '43,179,230') + ',' + (.3 + .7 * rev) + ')'; c.fill(); }
      else { c.globalAlpha = f * min(1, p.a * 2.4); c.fillStyle = '#EAF8FF'; c.beginPath(); c.arc(px, py, p.s * Z * .8, 0, TAU); c.fill(); }
    }
    if (rev > .02) { c.globalAlpha = f * rev * .5; c.strokeStyle = 'rgba(190,240,255,1)'; c.lineWidth = 1; c.beginPath(); c.arc(lx + (hx - lx) * Z, ly + (hy - ly) * Z, R * .2 * (1 + .06 * sin(t * 2)), 0, TAU); c.stroke(); }
    c.restore(); c.globalAlpha = 1;
    // vidro: sombra, aro de luz, brilho especular
    c.save(); c.globalAlpha = f;
    var sh = c.createRadialGradient(lx, ly, R * .92, lx, ly, R * 1.35); sh.addColorStop(0, 'rgba(2,14,34,.35)'); sh.addColorStop(1, 'rgba(2,14,34,0)'); c.fillStyle = sh; c.beginPath(); c.arc(lx, ly, R * 1.35, 0, TAU); c.arc(lx, ly, R, 0, TAU, true); c.fill('evenodd');
    var rim = c.createLinearGradient(lx - R, ly - R, lx + R, ly + R); rim.addColorStop(0, 'rgba(235,248,255,.95)'); rim.addColorStop(.5, 'rgba(43,179,230,.28)'); rim.addColorStop(1, 'rgba(190,240,255,.6)');
    c.lineWidth = Math.max(2, R * .035); c.strokeStyle = rim; c.beginPath(); c.arc(lx, ly, R, 0, TAU); c.stroke();
    c.lineWidth = 1; c.strokeStyle = 'rgba(190,240,255,.18)'; c.beginPath(); c.arc(lx, ly, R * .93, 0, TAU); c.stroke();
    var sp = c.createLinearGradient(lx - R * .7, ly - R * .8, lx, ly - R * .1); sp.addColorStop(0, 'rgba(255,255,255,.34)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
    c.strokeStyle = sp; c.lineWidth = R * .05; c.lineCap = 'round'; c.beginPath(); c.arc(lx, ly, R * .8, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
    c.restore();
  }

  /* =====================================================================
     2. CONHECIMENTO: fragmentos soltos se organizam em uma única estrutura, o "o" da marca
     ===================================================================== */
  var PER2 = 13, NF = 40;
  var frag = (function () { var r = rng(23), a = [], i; for (i = 0; i < NF; i++) a.push({ x: .08 + r() * .84, y: .1 + r() * .8, ang: r() * TAU, ph: r() * TAU, dl: r() * .3, sz: .6 + r() * .7 }); return a; })();
  function cena2(k, t) {
    var c = k.c, W = k.W, H = k.H, u = (t % PER2) / PER2, m = min(W, H), R = m * (k.mob ? .3 : .3), cx = W * (k.mob ? .5 : .5), cy = H * .5;
    var f = ss(u / .08) * (1 - ss((u - .93) / .07)), conv = (u - .16) / .5;
    var circ = TAU * R, L = circ / NF * .62, lw = Math.max(3, m * .016);
    glow(c, cx, cy, m * .8, '43,179,230', .06 + .06 * ss((u - .6) / .2));
    var cheg = ss((u - .6) / .16);
    c.lineCap = 'round';
    c.globalAlpha = f * cheg * .16; c.strokeStyle = '#7FD8F5'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    for (var i = 0; i < NF; i++) {
      var p = frag[i], q = eio(cl(conv - p.dl * .5 - (i / NF) * .18, 0, 1) / .66 * 1);
      q = eio(cl((conv - p.dl * .6) / .55, 0, 1));
      var sx = p.x * W + sin(t * .45 + p.ph) * m * .02, sy = p.y * H + cos(t * .38 + p.ph) * m * .02, sa = p.ang + t * .12 * (p.ph > 3 ? 1 : -1);
      var a = i / NF * TAU - Math.PI / 2 + t * .02 * cheg, tx = cx + cos(a) * R, ty = cy + sin(a) * R, ta = a + Math.PI / 2;
      var da = ((ta - sa) % TAU + TAU + Math.PI) % TAU - Math.PI;
      var x = lerp(sx, tx, q), y = lerp(sy, ty, q), ang = sa + da * q, len = lerp(L * p.sz * 1.15, L, q);
      var al = f * (.5 + .45 * q), hot = q > .98 ? cheg : 0;
      c.save(); c.translate(x, y); c.rotate(ang);
      c.globalAlpha = al; c.strokeStyle = hot > 0 ? 'rgba(' + Math.round(lerp(235, 43, hot)) + ',' + Math.round(lerp(248, 179, hot)) + ',' + Math.round(lerp(255, 230, hot)) + ',1)' : '#EAF8FF';
      c.lineWidth = lw; c.beginPath(); c.moveTo(-len / 2, 0); c.lineTo(len / 2, 0); c.stroke();
      c.restore();
    }
    // o ponto de sinal no centro
    var sg = ss((u - .66) / .12) * f;
    if (sg > .01) {
      var pu = .5 + .5 * sin(t * 2.2), rp = m * .035;
      glow(c, cx, cy, m * .16, '43,179,230', .5 * sg); c.globalAlpha = sg; c.fillStyle = '#EAF8FF'; c.beginPath(); c.arc(cx, cy, rp * (.8 + .06 * pu), 0, TAU); c.fill();
      var ex = ((u - .68) / .2); if (ex > 0 && ex < 1) { c.globalAlpha = (1 - ex) * .5 * f; c.strokeStyle = '#7FD8F5'; c.lineWidth = 1.2; c.beginPath(); c.arc(cx, cy, rp + ex * R * .9, 0, TAU); c.stroke(); }
    }
    c.globalAlpha = 1;
  }

  /* =====================================================================
     3. ENGENHARIA: uma frase legível é percorrida por um feixe de luz e vira caracteres codificados sob vidro
     ===================================================================== */
  var PER3 = 11.6, HEX = '0123456789ABCDEF', FRASE = ['relato do', 'morador'], temFiltro = null;
  var memo3 = { w: 0, info: null };
  function layout3(k) {
    if (memo3.w === k.W + ':' + k.mob && memo3.info) return memo3.info;
    var c = k.c, narrow = k.mob, lines = narrow ? FRASE : [FRASE.join(' ')], fs = narrow ? k.W * .17 : k.W * .082, info = [], x0 = 1e9, x1 = -1e9, id = 0;
    c.font = '700 ' + fs + 'px Outfit,Inter,sans-serif';
    var lh = fs * 1.12, tot = lh * lines.length, y0 = k.H / 2 - tot / 2 + lh * .78;
    lines.forEach(function (L, li) {
      var w = c.measureText(L).width, x = k.W / 2 - w / 2, y = y0 + li * lh;
      for (var i = 0; i < L.length; i++) { var cw = c.measureText(L[i]).width; info.push({ ch: L[i], x: x, cx: x + cw / 2, y: y, id: id++, sp: L[i] === ' ' }); x += cw; }
      x0 = Math.min(x0, k.W / 2 - w / 2); x1 = Math.max(x1, k.W / 2 + w / 2);
    });
    info.fs = fs; info.x0 = x0; info.x1 = x1; info.y0 = y0 - fs * .9; info.y1 = y0 + (lines.length - 1) * lh + fs * .34;
    memo3 = { w: k.W + ':' + k.mob, info: info }; return info;
  }
  function cena3(k, t) {
    var c = k.c, W = k.W, H = k.H, pr = k.pr, info = layout3(k), fs = info.fs, tx = k.lx;
    if (temFiltro === null) temFiltro = 'filter' in c;
    var u = ((t % PER3) + PER3) % PER3, p = ss((u - 2) / 3.2), bx = info.x0 - fs * .5 + p * (info.x1 - info.x0 + fs), gA = ss(u / .8) * (1 - ss((u - 10.5) / .9)), painel = ss((u - 5) / 1.8);
    tx.setTransform(pr, 0, 0, pr, 0, 0); tx.clearRect(0, 0, W, H); tx.textBaseline = 'alphabetic';
    info.forEach(function (ch) {
      if (ch.sp) return;
      var amt = u < 2 ? 0 : ss((bx - ch.cx + fs * .22) / (fs * .44)), zona = amt > .02 && amt < .98;
      if (amt < .98) { tx.textAlign = 'left'; tx.font = '700 ' + fs + 'px Outfit,Inter,sans-serif'; tx.fillStyle = 'rgba(243,246,250,' + (1 - amt) + ')'; tx.fillText(ch.ch, ch.x, ch.y); }
      if (amt > .02) {
        var b = Math.floor(t * (zona ? 14 : .5) + ch.id * 7.3), g = HEX[Math.floor(hash(b + ch.id * 31) * 16)];
        tx.textAlign = 'center'; tx.font = '600 ' + (fs * .78) + 'px ' + MONO;
        tx.fillStyle = zona ? 'rgba(190,240,255,' + amt + ')' : 'rgba(43,179,230,' + (.78 * amt) + ')'; tx.fillText(g, ch.cx, ch.y - fs * .06);
      }
    });
    glow(c, W / 2, H / 2, H * .5, '43,179,230', .10 + .05 * p);
    c.globalAlpha = gA; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(k.lay, 0, 0); c.setTransform(pr, 0, 0, pr, 0, 0); c.globalAlpha = 1;
    if (u > 1.6 && u < 9.6) {
      var ba = ss((u - 1.6) / .6) * (1 - ss((u - 5.6) / 1.2)) * gA;
      if (ba > .01) {
        var gy0 = info.y0 - fs * .5, gy1 = info.y1 + fs * .5, wv = fs * 1.1, hv = (gy1 - gy0) * .75;
        c.save(); c.translate(bx, (gy0 + gy1) / 2); c.scale(1, hv / wv);
        var lg = c.createRadialGradient(0, 0, 0, 0, 0, wv); lg.addColorStop(0, 'rgba(190,240,255,' + (.30 * ba) + ')'); lg.addColorStop(1, 'rgba(43,179,230,0)'); c.fillStyle = lg; c.fillRect(-wv, -wv, wv * 2, wv * 2); c.restore();
        var cg = c.createLinearGradient(0, gy0, 0, gy1); cg.addColorStop(0, 'rgba(255,255,255,0)'); cg.addColorStop(.5, 'rgba(255,255,255,' + .95 * ba + ')'); cg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = cg; c.fillRect(bx - 1, gy0, 2, gy1 - gy0);
      }
    }
    if (painel > .01) {
      var pad = fs * .8, px = info.x0 - pad, pw = info.x1 - info.x0 + pad * 2, py = info.y0 - pad * .55 + (1 - painel) * fs * .35, ph = info.y1 - info.y0 + pad * 1.1, rd = min(fs * .5, ph / 2);
      c.save(); c.globalAlpha = painel * gA; rr(c, px, py, pw, ph, rd); c.clip();
      if (temFiltro) { c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'blur(' + (fs * .075 * pr) + 'px)'; c.drawImage(k.lay, 0, 0); c.filter = 'none'; c.setTransform(pr, 0, 0, pr, 0, 0); }
      var fg = c.createLinearGradient(0, py, 0, py + ph); fg.addColorStop(0, 'rgba(120,190,255,.20)'); fg.addColorStop(1, 'rgba(10,40,90,.34)'); c.fillStyle = fg; c.fillRect(px, py, pw, ph);
      var sw = ((u - 5) / 4.4) % 1.5, sx = px + (pw + fs * 2) * sw - fs, sg = c.createLinearGradient(sx - fs, 0, sx + fs, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.10)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(px, py, pw, ph);
      c.restore();
      c.save(); c.globalAlpha = painel * gA; var bg = c.createLinearGradient(px, py, px + pw, py + ph);
      bg.addColorStop(0, 'rgba(190,240,255,.75)'); bg.addColorStop(.45, 'rgba(43,179,230,.16)'); bg.addColorStop(1, 'rgba(190,240,255,.5)'); c.strokeStyle = bg; c.lineWidth = 1.4; rr(c, px, py, pw, ph, rd); c.stroke(); c.restore();
    }
  }

  /* =====================================================================
     4. INOVAÇÃO: um único protótipo evolui do esboço ao produto funcional
     ===================================================================== */
  var PER4 = 14;
  function cena4(k, t) {
    var c = k.c, W = k.W, H = k.H, u = (t % PER4) / PER4, f = ss(u / .06) * (1 - ss((u - .93) / .07));
    var h = min(H * .8, W * (k.mob ? .78 : .5)), w = h * .5, x = W / 2 - w / 2, y = H / 2 - h / 2, r = w * .17;
    var trac = eio((u - .04) / .2), fill = ss((u - .34) / .12), tela = ss((u - .5) / .12), ligar = ss((u - .66) / .12), lift = ss((u - .66) / .14);
    y -= lift * H * .012;
    glow(c, W / 2, H / 2, h * .9, '43,179,230', .05 + .09 * ligar);
    c.save(); c.globalAlpha = f;
    // linhas de construção do esboço
    var cons = (1 - fill) * ss((u - .1) / .1);
    if (cons > .01) {
      c.globalAlpha = f * cons * .22; c.strokeStyle = '#7FD8F5'; c.lineWidth = 1; c.setLineDash([3, 6]);
      c.beginPath(); c.moveTo(W / 2, y - h * .08); c.lineTo(W / 2, y + h * 1.08); c.moveTo(x - w * .5, H / 2); c.lineTo(x + w * 1.5, H / 2); c.stroke(); c.setLineDash([]);
      c.globalAlpha = f * cons * .5; c.strokeStyle = '#EAF8FF'; var q = w * .1;
      [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(function (p) { c.beginPath(); c.moveTo(p[0] - p[2] * q * .8, p[1] - p[3] * q * .8); c.lineTo(p[0] - p[2] * q * .8 + p[2] * q, p[1] - p[3] * q * .8); c.moveTo(p[0] - p[2] * q * .8, p[1] - p[3] * q * .8); c.lineTo(p[0] - p[2] * q * .8, p[1] - p[3] * q * .8 + p[3] * q); c.stroke(); });
    }
    // corpo do dispositivo
    c.globalAlpha = f;
    if (fill > .01) {
      var fg = c.createLinearGradient(x, y, x + w, y + h); fg.addColorStop(0, 'rgba(120,190,255,' + (.22 * fill) + ')'); fg.addColorStop(1, 'rgba(10,40,90,' + (.55 * fill) + ')');
      rr(c, x, y, w, h, r); c.fillStyle = fg; c.fill();
    }
    var per = 2 * (w + h) - (8 - TAU) * r;
    c.strokeStyle = fill > .02 ? 'rgba(190,240,255,' + (.4 + .45 * fill) + ')' : 'rgba(234,248,255,.78)'; c.lineWidth = fill > .5 ? 1.6 : 1.3;
    rr(c, x, y, w, h, r);
    if (trac < 1 && fill < .02) { c.setLineDash([max(1, per * trac), per]); c.stroke(); c.setLineDash([]); } else c.stroke();
    // tela: um ponto de sinal, um título e duas linhas
    var ix = x + w * .12, iw = w * .76;
    if (tela > .01) {
      c.globalAlpha = f * tela;
      c.fillStyle = 'rgba(234,248,255,.55)'; rr(c, x + w * .5 - w * .13, y + h * .035, w * .26, h * .018, 99); c.fill();
      var mx = x + w / 2, my = y + h * .36, mr = w * .2;
      c.strokeStyle = 'rgba(127,216,245,' + (.35 + .4 * ligar) + ')'; c.lineWidth = 1.4; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.stroke();
      c.fillStyle = ligar > .3 ? '#EAF8FF' : 'rgba(234,248,255,.6)'; c.beginPath(); c.arc(mx, my, mr * .2, 0, TAU); c.fill();
      c.fillStyle = 'rgba(234,248,255,.78)'; rr(c, ix, y + h * .64, iw * .62, h * .026, 99); c.fill();
      c.fillStyle = 'rgba(234,248,255,.34)'; rr(c, ix, y + h * .705, iw * .86, h * .02, 99); c.fill(); rr(c, ix, y + h * .75, iw * .5, h * .02, 99); c.fill();
      c.fillStyle = 'rgba(43,179,230,' + (.35 + .5 * ligar) + ')'; rr(c, ix, y + h * .86, iw, h * .06, 99); c.fill();
    }
    if (ligar > .01) {
      glow(c, W / 2, y + h * .36, h * .32, '43,179,230', .26 * ligar);
      var ssw = ((u - .66) / .26); if (ssw > 0 && ssw < 1.4) { c.save(); rr(c, x, y, w, h, r); c.clip(); var sxx = x - w + (w * 3) * ssw, sg = c.createLinearGradient(sxx - w * .4, y, sxx + w * .4, y + h * .6); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,' + .16 * ligar + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(x, y, w, h); c.restore(); }
    }
    // três marcas de versão
    var vy = y + h + h * .06;
    [.04, .34, .66].forEach(function (s0, i) { var on = ss((u - s0 - .04) / .06); c.globalAlpha = f; c.fillStyle = on > .5 ? '#2BB3E6' : 'rgba(234,248,255,.3)'; c.beginPath(); c.arc(W / 2 + (i - 1) * w * .22, vy, Math.max(2, w * .018) * (1 + .3 * on * (1 - on)), 0, TAU); c.fill(); });
    c.restore();
  }

  /* ---------- início ---------- */
  var lista = [['pesquisa', PER1, 7.5, cena1], ['conhecimento', PER2, PER2 * .86, cena2], ['engenharia', PER3, 8, cena3], ['inovacao', PER4, PER4 * .86, cena4]], cenas = [];
  function inicia() {
    lista.forEach(function (it) {
      var cv = d.querySelector('canvas[data-cena="' + it[0] + '"]'); if (!cv || !cv.getContext) return;
      cenas.push(Cena(cv, it[1], it[2], it[3]));
    });
    function aplica() { cenas.forEach(function (c) { c.aplica(); }); }
    new MutationObserver(aplica).observe(de, { attributes: true, attributeFilter: ['data-motion'] });
    RM.addEventListener && RM.addEventListener('change', aplica);
    window.VoluenCenas = { cenas: cenas, desenhar: function (i, t) { cenas[i].quadro(t); }, aplica: aplica };
  }
  if (d.fonts && d.fonts.load) Promise.all([d.fonts.load('700 40px Outfit'), d.fonts.load('600 20px Outfit')]).then(inicia, inicia); else inicia();
})();
