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
    if (!lista) return;
    var r = lista.getBoundingClientRect(), H = innerHeight, p = off ? 1 : Math.max(0, Math.min(1, (H * 0.6 - r.top) / r.height));
    lista.style.setProperty('--p', p.toFixed(3));
    pas.forEach(function (li, i) { li.classList.toggle('on', off || p >= (i + 0.15) / pas.length || (i === 0 && r.top < H * 0.7)); });
  }

  /* ---------- trilho de capítulos ---------- */
  var links = d.querySelectorAll('.v4-trilho a');
  function trilho() {
    var atual = null, H = innerHeight;
    links.forEach(function (a) { var s = d.querySelector(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < H * 0.45) atual = a; });
    links.forEach(function (a) { if (a === atual) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

  /* ---------- esculturas 3D (Voluen Structure) e pulso (Voluen Pulse) ---------- */
  var todos = [];
  function canvasVivo(cv, desenha, ciclo) {
    var ctx = cv.getContext('2d'), vis = false, dpr = Math.min(devicePixelRatio || 1, 1.5);
    var W = cv.width, H = cv.height;
    if (dpr > 1) { cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr); }
    var o = { pinta: function () { desenha(ctx, W, H, performance.now()); } };
    o.pinta();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) laco(); }).observe(cv);
    var rodando = false;
    function laco() { if (rodando) return; rodando = true; (function f() { if (!vis || !vivo()) { rodando = false; return; } o.pinta(); requestAnimationFrame(f); })(); }
    todos.push(o);
    return o;
  }
  if (window.VoluenCena) {
    d.querySelectorAll('.v4-obj').forEach(function (cv, i) {
      var forma = VoluenCena.peca(cv.getAttribute('data-forma'));
      canvasVivo(cv, function (ctx, W, H, t) {
        ctx.clearRect(0, 0, W, H);
        var s = off ? 0 : t / 1000, rolagem = scrollY / 700;
        var g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.5); g.addColorStop(0, 'rgba(11,77,162,.35)'); g.addColorStop(1, 'rgba(11,77,162,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        VoluenCena.malha(ctx, forma, W / 2, H / 2, W * 0.27, s * 0.28 + rolagem + i, 0.35 + Math.sin(rolagem * 0.7 + i) * 0.18, 1, forma.partes ? 0.9 : 0);
      });
    });
    var pc = d.getElementById('v4-pulso');
    if (pc) canvasVivo(pc, function (ctx, W, H, t) { VoluenCena.pulso(ctx, W, H, off ? 0.35 : (t / 5200) % 1); });
  }

  /* ---------- rolagem ---------- */
  var pend = false;
  function rola() { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; palavras(); passos(); trilho(); if (off) todos.forEach(function (o) { o.pinta(); }); }); }
  addEventListener('scroll', rola, { passive: true }); addEventListener('resize', rola);
  aplica(); trilho();
})();
