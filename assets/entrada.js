/* Abertura de ~1 s: o bloco #intro já vem no HTML e cobre a tela desde o primeiro quadro. Clique ou Esc pula. */
(function () {
  var d = document, o = d.getElementById('intro');
  if (!o) return;
  var fim = false;
  function sai() {
    if (fim) return; fim = true;
    o.classList.add('out');
    setTimeout(function () { o.remove(); }, 350);
  }
  o.addEventListener('click', sai);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') sai(); });
  setTimeout(sai, 1100);
})();
