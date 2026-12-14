/* Abertura de ~3 s (logo + nome da página) em todas as páginas; clique ou Esc pula */
(function () {
  var d = document, b = d.body, reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
