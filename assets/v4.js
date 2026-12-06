/* Voluen 4.0: movimento da página inicial. Sem dependências, sem eval, sem rede.
   Tudo é opcional: sem JS, sem vídeo ou sem canvas, o conteúdo continua legível. */
(function () {
  'use strict';
  var d = document, de = d.documentElement, TAU = Math.PI * 2;
  var RM = matchMedia('(prefers-reduced-motion:reduce)');
  var off = RM.matches; /* movimento desligado: preferência do sistema ou botão */
  de.classList.add('v4js');
  function vivo() { return !off && !d.hidden; }

  /* ---------- botão de movimento ---------- */
  var btn = d.getElementById('v4-mov'), video = null;
  function aplica() {
    de.setAttribute('data-motion', off ? 'off' : 'on');
    if (btn) { btn.setAttribute('aria-pressed', off ? 'true' : 'false'); btn.querySelector('.v4-mov-t').textContent = off ? 'Retomar movimento' : 'Pausar movimento'; }
    if (video) { if (off) video.pause(); else tocaSeVisivel(); }
    todos.forEach(function (o) { o.pinta(); });
    palavras(); passos();
  }
  if (btn) btn.addEventListener('click', function () { off = !off; aplica(); });
  RM.addEventListener && RM.addEventListener('change', function () { off = RM.matches; aplica(); });

  /* ---------- vídeo de abertura ---------- */
  var palco = d.getElementById('v4-palco'), capa = d.getElementById('imersao'), capaVisivel = true;
  function tocaSeVisivel() { if (video && vivo() && capaVisivel) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } else if (video) video.pause(); }
  (function () {
    if (!palco) return;
    var c = navigator.connection || {}, lento = c.saveData || /(^|-)2g$/.test(c.effectiveType || '');
    if (lento) return; /* conexão lenta ou economia de dados: fica só a imagem */
    var m = matchMedia('(max-width:720px)').matches, k = m ? 'm' : 'd';
    video = d.createElement('video');
    video.muted = true; video.loop = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true'); video.tabIndex = -1; video.preload = 'auto';
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (t) { var s = d.createElement('source'); s.src = palco.getAttribute('data-' + t[0] + '-' + k); s.type = t[1]; video.appendChild(s); });
    video.addEventListener('playing', function () { video.classList.add('on'); });
    video.addEventListener('error', function () { video.remove(); video = null; }, true);
    var iniciar = function () { palco.appendChild(video); tocaSeVisivel(); };
    if ('requestIdleCallback' in window) requestIdleCallback(iniciar, { timeout: 1200 }); else setTimeout(iniciar, 400);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { capaVisivel = es[0].isIntersecting; tocaSeVisivel(); }).observe(capa);
    d.addEventListener('visibilitychange', tocaSeVisivel);
  })();

  /* ---------- revelações ---------- */
  var rv = d.querySelectorAll('.v4-rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .15 });
    rv.forEach(function (e) { io.observe(e); });
  } else rv.forEach(function (e) { e.classList.add('on'); });

  /* ---------- palavras que acendem com a rolagem (texto continua em HTML) ---------- */
  var pal = d.querySelectorAll('.v4-palavras');
  pal.forEach(function (el) {
    var out = [], t = el.textContent.trim().split(/\s+/);
    t.forEach(function (w, i) { out.push('<span class="w">' + w + '</span>'); });
    el.innerHTML = out.join(' ');
  });
  function palavras() {
    pal.forEach(function (el) {
      var ws = el.querySelectorAll('.w'), r = el.getBoundingClientRect(), H = innerHeight;
      var p = off ? 1 : Math.max(0, Math.min(1, (H * 0.85 - r.top) / (r.height + H * 0.35)));
      var n = Math.round(p * ws.length * 1.15);
      ws.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    });
  }

  /* ---------- metodologia: progresso acompanha a rolagem ---------- */
  var lista = d.getElementById('v4-passos'), pas = lista ? lista.querySelectorAll('li') : [];
  function passos() {
    if (!lista || !pas.length) return;
    var r = lista.getBoundingClientRect(), H = innerHeight;
    var c = [].map.call(pas, function (li) { return li.offsetTop + 15; });
    var y0 = c[0], yN = c[c.length - 1];
    var f = off ? yN : Math.max(y0, Math.min(yN, H * 0.55 - r.top));
    lista.style.setProperty('--y0', y0 + 'px');
    lista.style.setProperty('--h', (yN - y0) + 'px');
    lista.style.setProperty('--f', (f - y0).toFixed(1) + 'px');
    pas.forEach(function (li, i) {
      var k = off ? 1 : Math.max(0, Math.min(1, (f - (c[i] - 70)) / 70));
      li.style.setProperty('--k', k.toFixed(3));
      li.classList.toggle('on', k >= 1);
    });
  }

  /* ---------- trilho de capítulos ---------- */
  var links = d.querySelectorAll('.v4-trilho a');
  function trilho() {
    var atual = null, H = innerHeight;
    links.forEach(function (a) { var s = d.querySelector(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < H * 0.45) atual = a; });
    links.forEach(function (a) { if (a === atual) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

  /* ---------- esculturas 3D: sequência pré-renderizada (Blender/Cycles) girada pela rolagem ---------- */
  var todos = [];
  var N = 24, objs = d.querySelectorAll('.v4-obj');
  objs.forEach(function (box, i) {
    var img = box.querySelector('img'), forma = box.getAttribute('data-forma'), quadros = [], carregado = false, vis = false, atual = 0;
    function quadro(k) { return '/media/esc/' + forma + '-' + (k < 10 ? '0' : '') + k + '.webp'; }
    function carrega() { if (carregado) return; carregado = true; for (var k = 1; k < N; k++) { var im = new Image(); im.decoding = 'async'; im.src = quadro(k); quadros[k] = im; } }
    function pinta() {
      var u = (scrollY / 2600 + i * 0.13 + (off ? 0 : performance.now() / 90000)) % 1, k = Math.floor(u * N) % N;
      if (k !== atual && (k === 0 || (quadros[k] && quadros[k].complete))) { atual = k; img.src = quadro(k); }
    }
    var o = { pinta: pinta }; todos.push(o);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { carrega(); laco(); } }, { rootMargin: '300px' }).observe(box);
    var rodando = false;
    function laco() { if (rodando) return; rodando = true; (function f() { if (!vis || !vivo()) { rodando = false; return; } pinta(); requestAnimationFrame(f); })(); }
  });
  var pc = d.getElementById('v4-pulso');
  if (pc) {
    var cx = pc.getContext('2d'), PW = pc.width, vp = false;
    function pulso(t) { var u = off ? 0.35 : (t / 5200) % 1, M = PW / 2; cx.clearRect(0, 0, PW, PW);
      for (var i = 0; i < 4; i++) { var p = (u + i / 4) % 1, a = p < 0.16 ? p / 0.16 : 1; cx.strokeStyle = 'rgba(43,179,230,' + (0.55 * (1 - p) * a) + ')'; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(M, M, M * (0.12 + 0.86 * p), 0, TAU); cx.stroke(); }
      cx.fillStyle = 'rgba(190,235,255,.95)'; cx.beginPath(); cx.arc(M, M, M * 0.035, 0, TAU); cx.fill(); }
    pulso(0); todos.push({ pinta: function () { pulso(performance.now()); } });
    var rp = false; function lp() { if (rp) return; rp = true; (function f() { if (!vp || !vivo()) { rp = false; return; } pulso(performance.now()); requestAnimationFrame(f); })(); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vp = es[0].isIntersecting; if (vp) lp(); }).observe(pc);
  }

  /* ---------- rolagem ---------- */
  var pend = false;
  function rola() { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; palavras(); passos(); trilho(); if (off) todos.forEach(function (o) { o.pinta(); }); }); }
  addEventListener('scroll', rola, { passive: true }); addEventListener('resize', rola);
  aplica(); trilho();
})();
