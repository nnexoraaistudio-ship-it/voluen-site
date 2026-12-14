/* Páginas de frente: abertura de ~3 s (logo + nome da frente) e entrada suave das seções ao rolar */
(function () {
  var d = document, b = d.body, reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* entrada suave ao rolar */
  var alvos = d.querySelectorAll('.sis section > *, .s-cards > *, .s-steps > *, .s-feat > *, .s-prints > *');
  if ('IntersectionObserver' in window && !reduz) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    alvos.forEach(function (el) { el.classList.add('rev'); io.observe(el); });
  }

  /* abertura */
  var nome = b.getAttribute('data-intro');
  if (!nome || reduz) return;
  var o = d.createElement('div');
  o.id = 'intro'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<img class="lg" src="/logo-branco.svg" alt="" width="360" height="94" /><div class="sy">' + nome + '<i></i></div>';
  b.insertBefore(o, b.firstChild);
  b.style.overflow = 'hidden';
  var fim = false;
  function sai() {
    if (fim) return; fim = true;
    o.classList.add('out'); b.style.overflow = '';
    setTimeout(function () { o.remove(); }, 700);
  }
  o.addEventListener('click', sai);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') sai(); });
  setTimeout(sai, 3000);
})();
