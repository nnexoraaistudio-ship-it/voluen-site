/* Voluen Digital Design System: motor de cenas 3D procedurais (Canvas 2D).
   Sem dependências. A mesma função de cena desenha a página e os quadros do vídeo de abertura.
   Tudo é função pura do tempo normalizado u (0 a 1), por isso o vídeo fecha em laço perfeito. */
(function (g) {
  'use strict';
  var TAU = Math.PI * 2;
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sm(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  /* pulso periódico suave: 1 no centro c, 0 a uma distância w (em u, com volta) */
  function bump(u, c, w) { var d = Math.abs(((u - c + 1.5) % 1) - 0.5); return sm(1 - d / w); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* ---------- malhas ---------- */
  function icosa(sub, seed, jag) {
    var t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
    var f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    function nz(p) { var l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; }
    v = v.map(nz);
    for (var s = 0; s < sub; s++) {
      var cache = {}, nf = [];
      var mid = function (a, b) { var k = a < b ? a + '_' + b : b + '_' + a; if (cache[k] === undefined) { cache[k] = v.length; v.push(nz([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2])); } return cache[k]; };
      f.forEach(function (q) { var a = mid(q[0], q[1]), b = mid(q[1], q[2]), c = mid(q[2], q[0]); nf.push([q[0], a, c], [q[1], b, a], [q[2], c, b], [a, b, c]); });
      f = nf;
    }
    if (jag) { var r = rng(seed || 7); v = v.map(function (p) { var k = 1 + (r() - 0.5) * jag; return [p[0] * k, p[1] * k, p[2] * k]; }); }
    return { v: v, f: f };
  }
  function slab(y, s, h, rot) {
    var c = Math.cos(rot), n = Math.sin(rot), p = [[-s, -s], [s, -s], [s, s], [-s, s]], v = [];
    p.forEach(function (q) { v.push([q[0] * c - q[1] * n, y - h, q[0] * n + q[1] * c]); });
    p.forEach(function (q) { v.push([q[0] * c - q[1] * n, y + h, q[0] * n + q[1] * c]); });
    return { v: v, f: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] };
  }
  function merge(list) {
    var v = [], f = [];
    list.forEach(function (m) { var o = v.length; m.v.forEach(function (p) { v.push(p); }); m.f.forEach(function (q) { f.push(q.map(function (i) { return i + o; })); }); });
    return { v: v, f: f };
  }
  function tower() { /* antiprismas torcidos empilhados: estrutura de engenharia */
    var rings = 6, n = 6, v = [], f = [];
    for (var i = 0; i < rings; i++) {
      var y = (i / (rings - 1) - 0.5) * 2.2, r = 0.75 + 0.25 * Math.cos(i * 1.1), tw = i * 0.5;
      for (var k = 0; k < n; k++) { var a = tw + k / n * TAU; v.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
    }
    for (var j = 0; j < rings - 1; j++) for (var m = 0; m < n; m++) {
      var a0 = j * n + m, a1 = j * n + (m + 1) % n, b0 = (j + 1) * n + m, b1 = (j + 1) * n + (m + 1) % n;
      f.push([a0, a1, b0], [a1, b1, b0]);
    }
    f.push([0, 1, 2, 3, 4, 5]); f.push([30, 31, 32, 33, 34, 35]);
    return { v: v, f: f };
  }
  var FORMAS = {
    nucleo: function () { var m = icosa(1, 11, 0.32); m.mat = 'ti'; return m; },
    pesquisa: function () { var m = icosa(1, 3, 0); m.mat = 'vidro'; m.nos = true; return m; },
    conhecimento: function () { var l = []; for (var i = 0; i < 5; i++) l.push(slab(-0.8 + i * 0.4, 1.05 - i * 0.06, 0.035, i * 0.32)); var m = merge(l); m.mat = 'vidro'; m.ti = true; return m; },
    engenharia: function () { var m = tower(); m.mat = 'ti'; return m; },
    inovacao: function () { var a = icosa(0, 0, 0); a.v = a.v.map(function (p) { return [p[0] * 1.15, p[1] * 1.15, p[2] * 1.15]; }); a.mat = 'vidro'; a.ti = true; var b = icosa(1, 5, 0.12); b.v = b.v.map(function (p) { return [p[0] * 0.5, p[1] * 0.5, p[2] * 0.5]; }); b.mat = 'ti'; return { partes: [a, b] }; }
  };

  /* ---------- renderização de malhas ---------- */
  var LUZ = norm([-0.5, 0.75, -0.6]), LUZ2 = norm([0.8, -0.2, -0.3]);
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function rot(p, ay, ax) {
    var c = Math.cos(ay), s = Math.sin(ay), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c, c2 = Math.cos(ax), s2 = Math.sin(ax);
    return [x, p[1] * c2 - z * s2, p[1] * s2 + z * c2];
  }
  /* desenha uma malha em (cx,cy) com raio R px; ay/ax em radianos; op = opacidade geral; brilho = emissão do interior */
  function malha(ctx, forma, cx, cy, R, ay, ax, op, brilho) {
    var partes = forma.partes || [forma];
    var listaFaces = [];
    partes.forEach(function (m) {
      var pv = m.v.map(function (p) { return rot(p, ay, ax); });
      m.f.forEach(function (q) {
        var a = pv[q[0]], b = pv[q[1]], c = pv[q[2]];
        var n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]));
        var cz = 0; q.forEach(function (i) { cz += pv[i][2]; }); cz /= q.length;
        var cen = [0, 0, 0]; q.forEach(function (i) { cen[0] += pv[i][0]; cen[1] += pv[i][1]; cen[2] += pv[i][2]; }); cen = [cen[0] / q.length, cen[1] / q.length, cen[2] / q.length];
        if (dot(n, cen) < 0 && m.mat !== 'vidro') { n = [-n[0], -n[1], -n[2]]; }
        listaFaces.push({ q: q, pv: pv, n: n, z: cz + (m.mat === 'ti' && partes.length > 1 ? -0.0 : 0), m: m });
      });
    });
    listaFaces.sort(function (a, b) { return b.z - a.z; });
    ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = 'round';
    var D = 4.2;
    listaFaces.forEach(function (F) {
      var pts = F.q.map(function (i) { var p = F.pv[i], k = D / (D + p[2]); return [p[0] * R * k, -p[1] * R * k]; });
      var n = F.n, vis = Math.abs(n[2]);
      var d1 = Math.max(0, dot(n, LUZ)), d2 = Math.max(0, dot(n, LUZ2));
      var h = norm([LUZ[0], LUZ[1], LUZ[2] - 1]), sp = Math.pow(Math.max(0, dot(n, h)), 28);
      var fr = Math.pow(1 - vis, 2.2);
      ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
      if (F.m.mat === 'ti') {
        /* titânio escovado: base azul-grafite, difusa fria, brilho especular branco, borda de luz ciano */
        var r = 14 + 120 * d1 * 0.62 + 40 * d2 * 0.5 + 150 * sp, gg = 24 + 135 * d1 * 0.62 + 60 * d2 * 0.5 + 150 * sp, b = 44 + 150 * d1 * 0.62 + 110 * d2 * 0.55 + 140 * sp + 90 * fr;
        ctx.fillStyle = 'rgba(' + (r | 0) + ',' + (gg | 0) + ',' + Math.min(255, b | 0) + ',' + op + ')'; ctx.fill();
        ctx.strokeStyle = 'rgba(190,225,255,' + (0.1 + 0.22 * sp + 0.18 * fr) * op + ')'; ctx.lineWidth = 0.7; ctx.stroke();
      } else {
        /* vidro óptico: quase transparente, borda de Fresnel e reflexo fino */
        ctx.fillStyle = 'rgba(' + (40 + 80 * sp | 0) + ',' + (120 + 100 * sp | 0) + ',255,' + (0.035 + 0.12 * fr + 0.25 * sp) * op + ')'; ctx.fill();
        ctx.strokeStyle = 'rgba(' + (120 + 100 * sp | 0) + ',' + (205 + 40 * sp | 0) + ',255,' + (0.22 + 0.4 * fr + 0.3 * sp) * op + ')'; ctx.lineWidth = 0.8; ctx.stroke();
      }
    });
    /* nós de vidro (vértices) e brilho interno */
    if (forma.nos) {
      ctx.globalCompositeOperation = 'lighter';
      forma.v.forEach(function (p) { var q = rot(p, ay, ax), k = D / (D + q[2]); ctx.fillStyle = 'rgba(127,216,245,' + (0.55 * op * (0.4 + 0.6 * (1 - (q[2] + 1) / 2))) + ')'; ctx.beginPath(); ctx.arc(q[0] * R * k, -q[1] * R * k, 1.7 + 1.2 * k, 0, TAU); ctx.fill(); });
    }
    if (brilho) {
      ctx.globalCompositeOperation = 'lighter';
      var gr = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.9); gr.addColorStop(0, 'rgba(120,210,255,' + 0.5 * brilho * op + ')'); gr.addColorStop(1, 'rgba(43,179,230,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, R * 0.9, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  function peca(nome) { return FORMAS[nome](); }

  /* ---------- Voluen Universe ---------- */
  function universo(opts) {
    opts = opts || {};
    var N = opts.nos || 380, R = rng(opts.semente || 20260606), nos = [], arestas = [];
    var grupos = [[-1.9, 0.4, 0.8], [1.6, -0.5, -0.4], [0.2, 1.4, -1.2], [-0.4, -1.3, 1.1], [2.8, 0.9, 1.2]];
    for (var i = 0; i < N; i++) {
      var gct = grupos[(R() * grupos.length) | 0], sp = 1.15 + R() * 1.1;
      var o = [gct[0] + gauss(R) * sp * 0.75, gct[1] + gauss(R) * sp * 0.55, gct[2] + gauss(R) * sp * 0.75];
      var l = [Math.round(o[0] / 0.7) * 0.7, Math.round(o[1] / 0.7) * 0.7, Math.round(o[2] / 0.7) * 0.7];
      nos.push({ o: o, l: l, ph: R(), t: 1 + ((R() * 2) | 0), ord: R() });
    }
    for (var a = 0; a < N; a++) {
      var cand = [];
      for (var b = 0; b < N; b++) if (a !== b) cand.push([dist2(nos[a].o, nos[b].o), b]);
      cand.sort(function (x, y) { return x[0] - y[0]; });
      for (var k = 0; k < 2; k++) if (cand[k][1] > a || k === 0) arestas.push({ a: a, b: cand[k][1], ord: R(), ph: R(), v: (1 + ((R() * 2) | 0)) });
    }
    return { nos: nos, arestas: arestas, glow: null };
  }
  function gauss(R) { return (R() + R() + R() + R() - 2) * 1.2; }
  function dist2(a, b) { var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return x * x + y * y + z * z; }
  function sprite() {
    var c = (typeof document !== 'undefined') ? document.createElement('canvas') : null; if (!c) return null; c.width = c.height = 64; var x = c.getContext('2d');
    var gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.12, 'rgba(160,225,255,.9)'); gr.addColorStop(0.4, 'rgba(43,179,230,.28)'); gr.addColorStop(1, 'rgba(11,77,162,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c;
  }

  /* cena de abertura: u de 0 a 1 (laço). opts: cx, cy (centro do núcleo, fração), esc (escala) */
  var SPR = null, UNI = null, NUC = null;
  function abertura(ctx, w, h, u, o) {
    o = o || {};
    if (!SPR) SPR = sprite();
    if (!UNI) UNI = universo({ nos: o.nos || 380 });
    if (!NUC) NUC = peca('nucleo');
    var cx = (o.cx === undefined ? 0.68 : o.cx) * w, cy = (o.cy === undefined ? 0.5 : o.cy) * h, esc = (o.esc || 1) * Math.min(w, h * 1.5) * 0.115;
    var tri = u * TAU;
    /* fundo: vazio profundo + luz volumétrica que respira */
    ctx.globalCompositeOperation = 'source-over';
    var bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.9);
    bg.addColorStop(0, '#0A1A38'); bg.addColorStop(0.45, '#071127'); bg.addColorStop(1, '#03060F');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    var resp = 0.5 + 0.5 * Math.sin(tri - 1.2);
    var l1 = ctx.createRadialGradient(cx + Math.cos(tri) * w * 0.03, cy - h * 0.12, 0, cx, cy, Math.max(w, h) * 0.55); l1.addColorStop(0, 'rgba(37,99,235,' + (0.22 + 0.1 * resp) + ')'); l1.addColorStop(1, 'rgba(37,99,235,0)'); ctx.fillStyle = l1; ctx.fillRect(0, 0, w, h);
    var shaft = ctx.createLinearGradient(cx - w * 0.18, 0, cx + w * 0.18, 0); shaft.addColorStop(0, 'rgba(43,179,230,0)'); shaft.addColorStop(0.5, 'rgba(43,179,230,' + (0.035 + 0.02 * resp) + ')'); shaft.addColorStop(1, 'rgba(43,179,230,0)');
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.5); ctx.translate(-cx, -cy); ctx.fillStyle = shaft; ctx.fillRect(cx - w * 0.18, -h, w * 0.36, h * 3); ctx.restore();
    /* câmera: órbita lenta, aproximação suave e retorno */
    var ang = Math.sin(tri) * 0.5 + tri * 0.0, tilt = 0.18 + Math.sin(tri + 0.8) * 0.06;
    var dolly = 9.5 - 1.7 * bump(u, 0.55, 0.45);
    var ay = tri, ax = tilt;
    /* fases: estruturas surgem (0-.22), conexões (.22-.44), expansão (.44-.66), transformação (.66-.88), retorno */
    var base = 0.2, vis = base + (1 - base) * bump(u, 0.55, 0.5);
    var arestaVis = 0.3 + 0.7 * bump(u, 0.5, 0.42);
    var morf = bump(u, 0.78, 0.2);
    var f = Math.min(w, h * 1.4) * 0.7;
    var pr = UNI.nos.map(function (n) {
      var x = mix(n.o[0], n.l[0], morf), y = mix(n.o[1], n.l[1], morf) + Math.sin(tri * n.t + n.ph * TAU) * 0.05, z = mix(n.o[2], n.l[2], morf);
      var p = rot([x * 0.9, y * 0.9, z * 0.9], ay + ang, ax), k = f / (dolly + p[2]);
      return { x: cx + p[0] * k * 1.45, y: cy - p[1] * k * 1.45, k: k, z: p[2], v: sm((vis * 1.35 - n.ord * 0.5) * 2) };
    });
    /* conexões */
    ctx.lineWidth = 1;
    UNI.arestas.forEach(function (e) {
      var A = pr[e.a], B = pr[e.b]; var av = sm((arestaVis * 1.5 - e.ord * 0.9) * 2.2); if (av <= 0.01) return;
      var d = (A.z + B.z) / 2, depth = Math.max(0.08, Math.min(1, 1 - (d + 3) / 9));
      var a = 0.5 * av * depth * Math.min(A.v, B.v);
      if (a < 0.015) return;
      ctx.strokeStyle = 'rgba(80,170,240,' + a + ')'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    });
    /* fluxos de informação: pacotes de luz que percorrem as conexões (voltas inteiras: laço perfeito) */
    var fluxo = bump(u, 0.62, 0.4);
    if (fluxo > 0.02) UNI.arestas.forEach(function (e, i) {
      if (i % 3) return; var A = pr[e.a], B = pr[e.b]; var p = ((u * e.v + e.ph) % 1);
      var t0 = sm(p), x = mix(A.x, B.x, t0), y = mix(A.y, B.y, t0), tx = mix(A.x, B.x, Math.max(0, t0 - 0.2)), ty = mix(A.y, B.y, Math.max(0, t0 - 0.2));
      var al = fluxo * Math.sin(p * Math.PI) * Math.min(A.v, B.v) * 0.9; if (al < 0.03) return;
      var gr = ctx.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, 'rgba(127,216,245,0)'); gr.addColorStop(1, 'rgba(220,245,255,' + al + ')'); ctx.strokeStyle = gr; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
    });
    /* nós */
    pr.sort(function (a, b) { return b.z - a.z; });
    pr.forEach(function (n) {
      if (n.v < 0.02) return; var depth = Math.max(0.1, Math.min(1, 1 - (n.z + 3) / 9));
      var s = (3 + 11 * depth) * Math.min(w, h) / 900 * 1.3; ctx.globalAlpha = Math.min(1, n.v * (0.25 + 0.75 * depth)); ctx.drawImage(SPR, n.x - s, n.y - s, s * 2, s * 2);
    });
    ctx.globalAlpha = 1;
    /* núcleo: titânio e vidro, no centro da composição, girando em voltas inteiras */
    ctx.globalCompositeOperation = 'source-over';
    var halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, esc * 2.4); halo.addColorStop(0, 'rgba(43,179,230,' + (0.22 + 0.1 * morf) + ')'); halo.addColorStop(1, 'rgba(11,77,162,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = halo; ctx.fillRect(cx - esc * 3, cy - esc * 3, esc * 6, esc * 6); ctx.globalCompositeOperation = 'source-over';
    var apar = sm(vis * 3);
    malha(ctx, NUC, cx, cy, esc * (1 + 0.06 * morf), tri * 1 + 0.6, 0.28 + Math.sin(tri) * 0.12, apar, 0);
    ctx.globalCompositeOperation = 'lighter';
    var gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, esc * 0.6); gl.addColorStop(0, 'rgba(180,235,255,' + (0.18 + 0.2 * bump(u, 0.7, 0.3)) + ')'); gl.addColorStop(1, 'rgba(43,179,230,0)'); ctx.fillStyle = gl; ctx.fillRect(cx - esc, cy - esc, esc * 2, esc * 2);
    ctx.globalCompositeOperation = 'source-over';
    /* vinheta */
    var vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.78); vg.addColorStop(0, 'rgba(3,6,15,0)'); vg.addColorStop(1, 'rgba(3,6,15,0.7)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  }

  /* ---------- Voluen Pulse (ondas de monitoramento) ---------- */
  function pulso(ctx, w, h, u) {
    ctx.clearRect(0, 0, w, h); var cx = w / 2, cy = h / 2, M = Math.min(w, h) / 2;
    for (var i = 0; i < 4; i++) { var p = (u * 1 + i / 4) % 1, r = M * (0.12 + 0.86 * p); ctx.strokeStyle = 'rgba(43,179,230,' + (0.55 * (1 - p) * sm(p * 6)) + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = 'rgba(190,235,255,.95)'; ctx.beginPath(); ctx.arc(cx, cy, M * 0.035, 0, TAU); ctx.fill();
  }

  g.VoluenCena = { abertura: abertura, malha: malha, peca: peca, pulso: pulso, bump: bump };
})(typeof window !== 'undefined' ? window : globalThis);
