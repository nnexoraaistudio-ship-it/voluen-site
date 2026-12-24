/* Abertura de ~1 s, só na primeira entrada do dia em cada área. Roda no <head>, antes da pintura:
   o bloco #intro já vem no HTML e cobre a tela desde o primeiro quadro. Clique ou Esc pula. */
(function () {
  var d = document, h = d.documentElement, s = d.currentScript, area = s && s.getAttribute('data-area');
  if (!area) return;
  var t = new Date(), hoje = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(), k = 'voluen:intro:v1:' + area;
  try {
    if (localStorage.getItem(k) === hoje) { h.classList.add('sem-intro'); return; }
    localStorage.setItem(k, hoje);
    if (localStorage.getItem(k) !== hoje) { h.classList.add('sem-intro'); return; }
  } catch (x) { h.classList.add('sem-intro'); return; }
  function pronto() {
    var o = d.getElementById('intro');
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
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', pronto); else pronto();
})();
