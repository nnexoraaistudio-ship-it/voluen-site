// Segurança: o site não abre dentro de outro site (evita golpes de clique escondido).
// Obs.: o GitHub Pages não permite cabeçalhos HTTP (frame-ancestors); este script é a proteção possível aqui.
if (window.top !== window.self) { window.top.location = window.self.location; }
// Links antigos (voluen.com.br/#/...) eram do app: levam para o novo endereço.
if (location.hash.indexOf('#/') === 0) location.replace('https://imperatriz.voluen.com.br/' + location.hash);
