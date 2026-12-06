/* Voluen Signature Motion: movimento da página inicial. Sem dependências, sem eval, sem rede.
   Tudo é opcional: sem JS, sem canvas ou com movimento desligado, o conteúdo continua legível. */
(function () {
  'use strict';
  var d = document, de = d.documentElement, TAU = Math.PI * 2, RAD = Math.PI / 180;
  var RM = matchMedia('(prefers-reduced-motion:reduce)');
  var off = RM.matches; /* movimento desligado: preferência do sistema ou botão */
  de.classList.add('vsm-js');
  var lento = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
  function vivo() { return !off && !d.hidden; }
  var motores = [];

  /* ---------- ondas institucionais: fitas fluidas + arcos de sinal (setor de 20° a 70° do símbolo) ---------- */
  function Ondas(cv, c) {
    var x = cv.getContext('2d'), W = 1, H = 1, dpr = 1, vis = false, rod = false, ult = 0;
    var mx = .5, my = .5, tx = .5, ty = .5, ptr = false;
    var n = lento ? Math.max(3, c.n - 2) : c.n, L = [], i;
    for (i = 0; i < n; i++) L.push({ a: .03 + .028 * ((i * 37) % 7) / 7, f1: 1.1 + (i % 3) * .45, f2: 2.6 + (i % 4) * .6, s1: .22 + .04 * i, s2: .15 + .035 * i, ph: i * 1.7, y: (i - (n - 1) / 2) * .05, w: 1 + ((i * 13) % 5) / 3.4, al: .4 + .45 * ((i * 7) % 5) / 5 });
    function dim() { var r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, lento ? 1 : 1.5); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function sinais(t, F, m) {
      var a, p;
      {
        var fx = F.x + (mx - .5) * 16, fy = F.y + (my - .5) * 10, R = Math.hypot(W, H) * .62, na = lento ? 5 : 7;
        x.lineCap = 'round';
        for (a = 0; a < na; a++) {
          p = ((t * .05 + a / na) % 1); var al = Math.sin(Math.PI * Math.min(1, p * 1.05)) * .8 * (1 - p * .3);
          x.beginPath(); x.arc(fx, fy, 24 + p * R, -70 * RAD, -20 * RAD); x.strokeStyle = 'rgba(43,179,230,' + al * .25 + ')'; x.lineWidth = 8 + 20 * (1 - p) * (m ? .7 : 1); x.stroke(); x.strokeStyle = 'rgba(127,216,245,' + al + ')'; x.lineWidth = 2 + 7 * (1 - p) * (m ? .7 : 1); x.stroke();
        }
        var pul = 1 + .12 * Math.sin(t * 2.2), gr = x.createRadialGradient(fx, fy, 0, fx, fy, 110 * pul);
        var fl = x.createLinearGradient(fx - W * .32, 0, fx + W * .32, 0); fl.addColorStop(0, 'rgba(127,216,245,0)'); fl.addColorStop(.5, 'rgba(190,235,255,.55)'); fl.addColorStop(1, 'rgba(127,216,245,0)'); x.fillStyle = fl; x.fillRect(fx - W * .32, fy - 1.2, W * .64, 2.4);
        gr.addColorStop(0, 'rgba(190,235,255,.85)'); gr.addColorStop(.3, 'rgba(43,179,230,.35)'); gr.addColorStop(1, 'rgba(43,179,230,0)');
        x.fillStyle = gr; x.beginPath(); x.arc(fx, fy, 110 * pul, 0, TAU); x.fill();
        x.fillStyle = '#2BB3E6'; x.beginPath(); x.arc(fx, fy, 8, 0, TAU); x.fill();
        x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(fx, fy, 3, 0, TAU); x.fill();
      }
    }
    /* abertura: camadas de seda luminosa, feixe de fibras convergindo no ponto de sinal e faíscas de luz */
    var S = 6, FIB = lento ? 24 : 64, SP = lento ? 10 : 26, fibras = [], sparks = [], j;
    for (j = 0; j < FIB; j++) fibras.push({ b: j % S, l: ((j * 0.6180339) % 1), w: .5 + ((j * 7) % 4) * .22, al: .2 + ((j * 11) % 6) * .07, ph: j * 2.3 });
    for (j = 0; j < SP; j++) sparks.push({ f: (j * 5) % FIB, v: .03 + ((j * 13) % 7) * .008, o: (j * .137) % 1, r: 1.1 + ((j * 3) % 4) * .5 });
    function pintaSeda(ms) {
      var t = ms / 1000, m = W < 721, F = c.foco(m, W, H), ini = m ? .04 : (c.ini || .45), step = lento ? 12 : 8, nx = Math.ceil(W / step) + 2, k, i, xx, u, Y = [], y, par;
      x.clearRect(0, 0, W, H);
      x.globalCompositeOperation = c.claro ? 'source-over' : 'lighter';
      var mxp = mx * W, myp = my * H, cor = c.claro ? '11,77,162' : '127,216,245', cor2 = c.claro ? '43,179,230' : '255,255,255';
      for (k = 0; k <= S; k++) {
        var arr = new Float32Array(nx), a = (.08 + .02 * ((k * 5) % 4)) * (m ? .7 : 1), f1 = 1 + (k % 3) * .4, f2 = 2.4 + (k % 4) * .55, s1 = .2 + .035 * k, s2 = .13 + .03 * k, ph = k * 1.9, off = (k - S / 2) * .105;
        par = (k - S / 2) * 5 * (mx - .5);
        for (i = 0; i < nx; i++) {
          xx = i * step; u = xx / W;
          var pinch = .22 + .78 * Math.min(1, Math.abs(u - F.x / W) * 1.7), gx = Math.exp(-Math.pow((xx - mxp) / 210, 2) / 2);
          arr[i] = F.y + H * off * (.35 + .65 * pinch) + H * a * pinch * (Math.sin(u * TAU * f1 * .5 + t * s1 + ph) + .6 * Math.sin(u * TAU * f2 * .5 - t * s2)) + gx * (myp - F.y) * .1 + par;
        }
        Y.push(arr);
      }
      function grad(al) { var g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(' + cor + ',0)'); g.addColorStop(ini, 'rgba(' + cor + ',0)'); g.addColorStop(.68, 'rgba(' + cor + ',' + al * .8 + ')'); g.addColorStop(1, 'rgba(' + cor2 + ',' + al + ')'); return g; }
      /* seda: faixas preenchidas entre duas curvas vizinhas */
      for (k = 0; k < S; k++) {
        x.beginPath(); for (i = 0; i < nx; i++) { if (i) x.lineTo(i * step, Y[k][i]); else x.moveTo(0, Y[k][0]); }
        for (i = nx - 1; i >= 0; i--) x.lineTo(i * step, Y[k + 1][i]);
        x.closePath(); x.fillStyle = grad(.2 + .06 * (k % 3)); x.fill();
      }
      /* fibras: feixe fino que converge no ponto de sinal */
      x.lineWidth = 1;
      for (j = 0; j < FIB; j++) {
        var fb = fibras[j], A = Y[fb.b], B = Y[fb.b + 1], tw = H * .006;
        x.beginPath();
        for (i = 0; i < nx; i++) { xx = i * step; u = xx / W; y = A[i] + (B[i] - A[i]) * fb.l + Math.sin(u * TAU * 2.6 + t * .35 + fb.ph) * tw * (.3 + Math.abs(u - F.x / W) * 2); if (i) x.lineTo(xx, y); else x.moveTo(xx, y); }
        x.strokeStyle = grad(fb.al); x.lineWidth = fb.w; x.stroke();
      }
      /* contornos mais fortes nas bordas das camadas */
      for (k = 0; k <= S; k += 2) {
        x.beginPath(); for (i = 0; i < nx; i++) { if (i) x.lineTo(i * step, Y[k][i]); else x.moveTo(0, Y[k][0]); }
        x.strokeStyle = grad(.9); x.lineWidth = 2; x.stroke();
      }
      /* faíscas: pontos de luz percorrendo as fibras */
      for (j = 0; j < SP; j++) {
        var sp = sparks[j], fb2 = fibras[sp.f], A2 = Y[fb2.b], B2 = Y[fb2.b + 1];
        u = ((t * sp.v + sp.o) % 1.15) - .08; if (u < (ini) * .9 || u > 1) continue;
        i = Math.min(nx - 1, Math.max(0, Math.round(u * W / step))); y = A2[i] + (B2[i] - A2[i]) * fb2.l; xx = i * step;
        var br = Math.sin(Math.PI * Math.min(1, Math.max(0, (u - .4) / .6))), gr2 = x.createRadialGradient(xx, y, 0, xx, y, sp.r * 7);
        gr2.addColorStop(0, 'rgba(255,255,255,' + (.95 * br) + ')'); gr2.addColorStop(.25, 'rgba(' + (c.claro ? '43,179,230' : '127,216,245') + ',' + (.5 * br) + ')'); gr2.addColorStop(1, 'rgba(43,179,230,0)');
        x.fillStyle = gr2; x.beginPath(); x.arc(xx, y, sp.r * 7, 0, TAU); x.fill();
      }
      if (c.arcos) sinais(t, F, m);
      x.globalCompositeOperation = 'source-over';
    }
    function pinta(ms) {
      if (c.seda) return pintaSeda(ms);
      var t = ms / 1000, m = W < 721, F = c.foco(m, W, H), step = lento ? 12 : 7, k, p, u, xx, yy, pts, a;
      x.clearRect(0, 0, W, H);
      x.globalCompositeOperation = c.claro ? 'source-over' : 'lighter';
      var mxp = mx * W, myp = my * H;
      for (k = 0; k < L.length; k++) {
        var l = L[k], par = (k - n / 2) * 4 * (mx - .5);
        x.beginPath(); pts = [];
        for (xx = 0; xx <= W + step; xx += step) {
          u = xx / W;
          var pinch = .35 + .65 * Math.min(1, Math.abs(u - F.x / W) * 1.6);
          var gx = Math.exp(-Math.pow((xx - mxp) / 190, 2) / 2);
          yy = F.y + H * l.y + H * l.a * pinch * (Math.sin(u * TAU * l.f1 * .5 + t * l.s1 + l.ph) + .6 * Math.sin(u * TAU * l.f2 * .5 - t * l.s2)) + gx * (myp - F.y) * .12 + par;
          pts.push(xx, yy); if (xx === 0) x.moveTo(xx, yy); else x.lineTo(xx, yy);
        }
        var g = x.createLinearGradient(0, 0, W, 0), cor = c.claro ? '11,77,162' : (c.cor || '127,216,245');
        g.addColorStop(0, 'rgba(' + cor + ',0)'); g.addColorStop(c.ini || .38, 'rgba(' + cor + ',0)'); g.addColorStop(Math.max(.5, Math.min(.8, F.x / W - .1)), 'rgba(' + cor + ',' + (l.al * c.al * .7) + ')'); g.addColorStop(1, 'rgba(' + (c.claro ? '43,179,230' : '255,255,255') + ',' + (l.al * c.al) + ')');
        x.strokeStyle = g; x.lineWidth = l.w * c.lw * 5; x.globalAlpha = .07; x.stroke(); x.globalAlpha = 1; x.lineWidth = l.w * c.lw; x.stroke();
        /* pulso de luz que percorre a fita (propagação de sinal) */
        var u0 = ((t * .055 * (1 + k * .12) + l.ph / 7) % 1.35) - .18, i0 = Math.max(Math.floor((c.ini || .38) * 1.15 * pts.length / 2), Math.floor(u0 * pts.length / 2)), i1 = Math.min(pts.length / 2 - 1, i0 + Math.floor(pts.length / 2 * .1));
        if (i1 > i0) { x.beginPath(); for (p = i0; p <= i1; p++) { if (p === i0) x.moveTo(pts[p * 2], pts[p * 2 + 1]); else x.lineTo(pts[p * 2], pts[p * 2 + 1]); } x.strokeStyle = c.claro ? 'rgba(43,179,230,.9)' : 'rgba(255,255,255,.85)'; x.lineWidth = l.w * c.lw * 1.9; x.stroke(); }
      }
      if (c.arcos) sinais(t, F, m);
      x.globalCompositeOperation = 'source-over';
    }
    function quadro(ms) {
      if (!vis || !vivo()) { rod = false; return; }
      if (!lento || ms - ult > 33) { ult = ms; mx += (tx - mx) * .07; my += (ty - my) * .07; pinta(ms); }
      requestAnimationFrame(quadro);
    }
    function liga() { if (!rod && vis && vivo()) { rod = true; requestAnimationFrame(quadro); } }
    var o = { redesenha: function () { if (!vivo()) pinta(2400); else liga(); }, liga: liga };
    motores.push(o);
    dim();
    if ('ResizeObserver' in window) new ResizeObserver(function () { dim(); pinta(performance.now()); }).observe(cv.parentNode); else addEventListener('resize', function () { dim(); });
    var alvo = c.alvo || cv.parentNode;
    alvo.addEventListener('pointermove', function (e) { var r = alvo.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; if (c.luz) { alvo.style.setProperty('--mx', (tx * 100).toFixed(1) + '%'); alvo.style.setProperty('--my', (ty * 100).toFixed(1) + '%'); } }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { if (c.palco) c.palco.classList.add('ok'); o.redesenha(); } }, { rootMargin: '80px' }).observe(cv); else { vis = true; o.redesenha(); }
    pinta(2400);
  }
  var cv1 = d.getElementById('vsm-ondas'), palco = d.getElementById('vsm-palco'), capa = d.getElementById('imersao');
  if (cv1 && cv1.getContext) {
    var luzAlvo = capa;
    Ondas(cv1, { seda: true, claro: palco && palco.getAttribute('data-tema') === 'claro', n: 12, al: 1, lw: 1.6, ini: .52, arcos: true, palco: palco, alvo: capa, luz: true, foco: function (m, W, H) { return m ? { x: W * .5, y: H * .21 } : { x: W * .74, y: H * .56 }; } });
  }
  var cv2 = d.getElementById('vsm-fim-ondas');
  if (cv2 && cv2.getContext) Ondas(cv2, { n: 6, al: .55, lw: 1.3, arcos: false, cor: '255,255,255', foco: function (m, W, H) { return { x: W * .8, y: H * .55 }; } });

  /* ---------- botão de movimento ---------- */
  var btn = d.getElementById('vsm-mov');
  function aplica() {
    de.setAttribute('data-motion', off ? 'off' : 'on');
    if (btn) { btn.setAttribute('aria-pressed', off ? 'true' : 'false'); btn.querySelector('.vsm-mov-t').textContent = off ? 'Retomar movimento' : 'Pausar movimento'; }
    motores.forEach(function (o) { o.redesenha(); });
    palavras(); passos(); sinal();
  }
  if (btn) btn.addEventListener('click', function () { off = !off; aplica(); });
  RM.addEventListener && RM.addEventListener('change', function () { off = RM.matches; aplica(); });
  d.addEventListener('visibilitychange', function () { motores.forEach(function (o) { o.liga(); }); });

  /* ---------- tipografia cinética: título da capa e títulos dos capítulos (o texto continua o mesmo) ---------- */
  if (capa) requestAnimationFrame(function () { requestAnimationFrame(function () { capa.classList.add('entrou'); }); });
  d.querySelectorAll('.vsm-capa h1,.vsm-titulo.vsm-rv,.vsm-gigante').forEach(function (h) {
    var i = 0;
    (function varre(no) {
      [].slice.call(no.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(d.createTextNode(' ')); return; }
            var a = d.createElement('span'), b = d.createElement('span'); a.className = 'mw'; a.style.setProperty('--i', i++); b.textContent = w; a.appendChild(b); f.appendChild(a);
          });
          no.replaceChild(f, c);
        } else if (c.nodeType === 1) varre(c);
      });
    })(h);
  });

  /* ---------- revelações ---------- */
  var rv = d.querySelectorAll('.vsm-rv,.vsm-gigante,.vsm-lista li');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .15 });
    rv.forEach(function (e) { io.observe(e); });
  } else rv.forEach(function (e) { e.classList.add('on'); });

  /* ---------- palavras que acendem com a rolagem ---------- */
  var pal = d.querySelectorAll('.vsm-palavras');
  pal.forEach(function (el) { el.innerHTML = el.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' '); });
  function palavras() {
    pal.forEach(function (el) {
      var ws = el.querySelectorAll('.w'), r = el.getBoundingClientRect(), H = innerHeight;
      var p = off ? 1 : Math.max(0, Math.min(1, (H * 0.9 - r.top) / (r.height + H * 0.35)));
      var n = Math.round(p * ws.length * 1.15);
      ws.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    });
  }

  /* ---------- propagação do sinal no capítulo 2 (arcos se desenham com a rolagem) ---------- */
  var sg = d.getElementById('vsm-sinal'), sa = sg ? sg.querySelectorAll('path') : [], sec2 = d.getElementById('proposito');
  function sinal() {
    if (!sg) return;
    var r = sec2.getBoundingClientRect(), H = innerHeight, p = off ? 1 : Math.max(0, Math.min(1, (H * .75 - r.top) / (r.height * .8)));
    [].forEach.call(sa, function (a, i) { a.style.setProperty('--a', Math.max(0, Math.min(1, p * sa.length - i)).toFixed(3)); });
  }

  /* ---------- metodologia: a linha acompanha a rolagem e carrega cada quadrado ao chegar nele ---------- */
  var lista = d.getElementById('vsm-passos'), pas = lista ? lista.querySelectorAll('li') : [];
  function passos() {
    if (!lista || !pas.length) return;
    var r = lista.getBoundingClientRect(), H = innerHeight;
    var c = [].map.call(pas, function (li) { return li.offsetTop + 17; });
    var y0 = c[0], yN = c[c.length - 1];
    var f = off ? yN : Math.max(y0, Math.min(yN, H * 0.55 - r.top));
    lista.style.setProperty('--y0', y0 + 'px'); lista.style.setProperty('--h', (yN - y0) + 'px'); lista.style.setProperty('--f', (f - y0).toFixed(1) + 'px');
    pas.forEach(function (li, i) {
      var k = off ? 1 : Math.max(0, Math.min(1, (f - (c[i] - 70)) / 70));
      li.style.setProperty('--k', k.toFixed(3)); li.classList.toggle('on', k >= 1);
    });
  }

  /* ---------- trilho de capítulos e profundidade das capturas ---------- */
  var links = d.querySelectorAll('.vsm-trilho a'), dev = d.getElementById('vsm-dev');
  function trilho() {
    var atual = null, H = innerHeight;
    links.forEach(function (a) { var s = d.querySelector(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < H * 0.45) atual = a; });
    links.forEach(function (a) { if (a === atual) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (dev) { var r = dev.getBoundingClientRect(); dev.style.setProperty('--par', off ? 0 : Math.max(0, Math.min(1, (H - r.top) / (H + r.height))).toFixed(3)); }
  }

  /* ---------- filme do Voluen Alerta: controles próprios e acessíveis (arquivos de vídeo intactos) ---------- */
  (function () {
    var fig = d.getElementById('vsm-filme'), mol = d.getElementById('vsm-moldura'), v = fig && fig.querySelector('video');
    if (!v || !mol) return;
    v.removeAttribute('controls');
    var ic = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>', pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>', som: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9zM16 8.5a4.5 4.5 0 0 1 0 7M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 9v6h4l5 4V5L7 9z"/></svg>', mudo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" fill="none"/></svg>', tela: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>' };
    var gp = d.createElement('button'); gp.type = 'button'; gp.className = 'vsm-grande-play'; gp.setAttribute('aria-label', 'Reproduzir o filme do Voluen Alerta');
    v.parentNode.appendChild(gp);
    var bar = d.createElement('div'); bar.className = 'vsm-ctl'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Controles do filme');
    bar.innerHTML = '<button type="button" class="bp" aria-label="Reproduzir">' + ic.play + '</button><span class="t" aria-hidden="true">0:00 / 0:30</span><input class="seek" type="range" min="0" max="1000" value="0" aria-label="Posição do filme"><button type="button" class="bm" aria-label="Ativar áudio">' + ic.mudo + '</button><input class="vol" type="range" min="0" max="100" value="80" aria-label="Volume"><button type="button" class="bf" aria-label="Tela cheia">' + ic.tela + '</button>';
    mol.appendChild(bar);
    var bp = bar.querySelector('.bp'), bm = bar.querySelector('.bm'), bf = bar.querySelector('.bf'), sk = bar.querySelector('.seek'), vo = bar.querySelector('.vol'), tt = bar.querySelector('.t');
    function mm(s) { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); }
    function fill(el) { el.style.setProperty('--v', (el.value / el.max * 100) + '%'); }
    function est() { var p = !v.paused && !v.ended; bp.innerHTML = p ? ic.pausa : ic.play; bp.setAttribute('aria-label', p ? 'Pausar' : 'Reproduzir'); gp.classList.toggle('fora', p || v.currentTime > 0); bm.innerHTML = v.muted || v.volume === 0 ? ic.mudo : ic.som; bm.setAttribute('aria-label', v.muted || v.volume === 0 ? 'Ativar áudio' : 'Desativar áudio'); }
    function tick() { var dur = v.duration || 30; tt.textContent = mm(v.currentTime) + ' / ' + mm(dur); sk.value = Math.round(v.currentTime / dur * 1000); sk.setAttribute('aria-valuetext', mm(v.currentTime) + ' de ' + mm(dur)); fill(sk); }
    function alterna() { if (v.paused || v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    v.muted = false; v.volume = .8; fill(vo); fill(sk);
    bp.addEventListener('click', alterna); gp.addEventListener('click', alterna); v.addEventListener('click', alterna);
    ['play', 'pause', 'ended', 'volumechange'].forEach(function (e) { v.addEventListener(e, est); });
    ['timeupdate', 'loadedmetadata', 'seeked'].forEach(function (e) { v.addEventListener(e, tick); });
    sk.addEventListener('input', function () { fill(sk); v.currentTime = (sk.value / 1000) * (v.duration || 30); });
    vo.addEventListener('input', function () { v.volume = vo.value / 100; v.muted = v.volume === 0; fill(vo); });
    bm.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted && v.volume === 0) { v.volume = .8; vo.value = 80; fill(vo); } });
    bf.addEventListener('click', function () {
      var fs = d.fullscreenElement || d.webkitFullscreenElement;
      if (fs) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
      else if (mol.requestFullscreen) mol.requestFullscreen(); else if (mol.webkitRequestFullscreen) mol.webkitRequestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });
    est(); tick();
  })();

  /* ---------- rolagem ---------- */
  var pend = false;
  function rola() { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; palavras(); passos(); trilho(); sinal(); }); }
  addEventListener('scroll', rola, { passive: true }); addEventListener('resize', rola);
  aplica(); trilho();
})();
