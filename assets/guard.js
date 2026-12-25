// Segurança: o site não abre dentro de outro site (evita golpes de clique escondido).
// Obs.: o GitHub Pages não permite cabeçalhos HTTP (frame-ancestors); este script é a proteção possível aqui.
// Só o próprio site pode abrir uma página sua por cima de outra (troca contínua, em casca.js).
(function () {
  var fora = false;
  try { fora = window.top.location.origin !== location.origin; } catch (e) { fora = true; }
  if (fora) window.top.location = window.self.location;
})();
// Links antigos (voluen.com.br/#/...) eram do app: levam para o novo endereço.
if (location.hash.indexOf('#/') === 0) location.replace('https://imperatriz.voluen.com.br/' + location.hash);
