/* Páginas de frente: entrada suave das seções ao rolar */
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

})();
