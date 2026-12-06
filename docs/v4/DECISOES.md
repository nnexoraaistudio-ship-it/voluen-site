# Decisões de arquitetura (ADR) — Voluen 4.0
**ADR-1 Manter site estático e gerador (`tools/gerar.py`).** Atende ao objetivo; evita migração de framework. Gerador ganhou `css` e `body` por página e `media-src 'self'` na CSP.
**ADR-2 Canvas 2D próprio em vez de Three.js.** Three.js (~170 KB comprimido) consumiria sozinho o orçamento de JS (VWQS: 80 KB; meta do brief: 200 KB). Cena pura em função do tempo, reutilizada para renderizar o vídeo (laço perfeito).
**ADR-3 Vídeo por renderização offline (Playwright + FFmpeg).** Blender não existe no ambiente; Remotion não adiciona valor. Mestres sem perda fora do Git.
**ADR-4 Sem GSAP/ScrollTrigger.** Revelações por IntersectionObserver e CSS; progresso por scroll com rAF. Sem scroll hijacking.
**ADR-5 CSP.** Só `media-src 'self'`. Sem unsafe-eval, sem origens novas.
**ADR-6 Extensão digital de cores.** Superfícies escuras derivadas do Azul noite (#050810, #03060F, #0A1428, #142B4A) pendentes de aprovação; cores oficiais continuam nos textos e acentos.
**ADR-7 Acessibilidade.** Texto sempre em HTML; botão de movimento; reduced-motion; filme com descrição textual; trilho de capítulos depois do conteúdo na ordem de foco.
