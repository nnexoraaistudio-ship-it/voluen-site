# Produção audiovisual da Voluen 4.0
Scripts que geraram os vídeos de `media/`. Não rodam no site. Cada um usa `assets/cena.js` (mesma cena da página).
- `render.js` + `harness.html`: quadros do vídeo de abertura (Playwright → FFmpeg). Ex.: `node render.js 1280 720 24 18 mestre.mkv 0.7 0.5 1` (celular: `540 960 24 18 ... 0.5 0.3 1.1`).
- `renderfilme.js` + `filme.html`: filme do Voluen Alerta (45 s). Usa só imagens do ambiente de demonstração e capturas ilustrativas já publicadas.
- Codificação final: VP9 (`-crf 40`) e H.264 (`-crf 29`), sem áudio. Os mestres sem perda (≈140 MB) NÃO ficam no Git.
- `matriz.js`: matriz de testes (7 larguras, movimento reduzido, teclado, sem JS, sem vídeo, medição de bytes).
Os caminhos nos scripts apontam para /home/user (ambiente de produção); ajuste ao reutilizar.
