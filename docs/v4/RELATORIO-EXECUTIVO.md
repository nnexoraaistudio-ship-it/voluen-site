# Voluen 4.0 — Cinematic Intelligence Experience: relatório executivo (revisão)
**Classificação proposta: APROVADO COM RESSALVAS para revisão executiva.** Não autoriza publicação. Nada foi publicado, mesclado ou alterado em DNS, hospedagem, GitHub ou Supabase.

## O que foi feito (branch `feat/voluen-4-cinematic-experience`)
- **Página inicial reconstruída em 7 capítulos** (Imersão, Propósito, Inteligência e engenharia, Tecnologia aplicada, Metodologia, Confiança, Conexão). Textos oficiais preservados (slogan, subtítulo, conteúdo do Propósito e dos 3 problemas, Alerta "protótipo funcional em fase de validação"). Nenhuma outra página, URL, sitemap ou documento legal foi tocado.
- **Vídeo de abertura original** de 18 s em laço (storyboard 0–4/4–8/8–12/12–16/16–18 s): WebM e MP4, desktop (1,4 MB MP4 / 1,5 MB WebM) e celular (0,6 / 0,75 MB), poster JPEG. Sem áudio, sem texto, sem corte. Orçamento: desktop ≤3 MB e celular ≤1,5 MB cumpridos.
- **Filme do Voluen Alerta** de 45 s (WebM 3,3 MB, MP4 2,9 MB), carregamento só no play, com alternativa em texto. Usa apenas capturas do ambiente de demonstração (dados fictícios) e capturas ilustrativas já publicadas. Identificado como demonstração.
- **Voluen Digital Design System**: tokens em `assets/v4.css`; motor de cenas `assets/cena.js` (Universe, Core, Structure, Pulse, Grid/Flow nos vídeos). Quatro esculturas (Pesquisa, Conhecimento, Engenharia, Inovação) em titânio e vidro, giram com a rolagem.
- **Controle de movimento** (botão acessível por teclado), `prefers-reduced-motion`, pausa fora da tela e em aba inativa, sem vídeo em economia de dados/2G, sem JS e sem vídeo funcionam (verificado).

## Tecnologias (ADR resumido) — `docs/v4/DECISOES.md`
Mantido HTML/CSS/JS estáticos e o gerador atual. Canvas 2D próprio (sem Three.js: seria >150 KB, estouraria o orçamento de JS do VWQS), vídeos renderizados com Playwright+FFmpeg (já disponíveis, sem custo). Sem GSAP, sem dependências novas. JS novo ≈ 25 KB; CSS novo ≈ 13 KB.

## Resultados
- **VWQS**: 0 críticos, 0 altos, 0 baixos, **4 médios** (MARCA-02): cores escuras novas (#03060F, #050810, #0A1428, #142B4A). Não alterei o VWQS; precisa de decisão do dono da marca (aprovar como extensão digital ou trocar). Navegador do VWQS: 0 achados. Testes do protocolo: 25/25.
- **Matriz própria (Chromium)**: 320, 375, 390, 768, 1024, 1440, 1920 px sem overflow horizontal, sem erros de console, sem falhas de recurso. Teclado: ordem natural, botão de movimento funciona por Enter. Laboratório (390 px, local): CLS 0; LCP não é confiável localmente (72 ms). Lighthouse NÃO foi rodado; métricas de campo não existem.
- **Não testado**: Firefox e WebKit (não instalados aqui), dispositivos físicos, leitor de tela, contraste automático sobre vídeo, desempenho em celular intermediário real.

## Autoavaliação (0–10, não é aprovação)
Identidade 8 · Sofisticação 6,5 · Originalidade 6 · Maturidade 7,5 · Cinematográfica 6 · 3D 6 · Audiovisual 6 · Tipografia 8 · Consistência 8 · Narrativa 7,5 · Mobile 7 · Interações 7 · Acessibilidade 7 (sem teste humano) · Desempenho 8 (laboratório) · Segurança 8.
**Limitação honesta**: não há Blender aqui; os objetos 3D e o vídeo são procedurais (Canvas), com sombreamento facetado, não renderização fotorreal de titânio/vidro. A meta 9 nos critérios artísticos NÃO foi atingida; para chegar lá é preciso modelagem/render em Blender (GLB + renders pré-produzidos) por quem tenha a ferramenta. Os arquivos-fonte e o storyboard estão no repositório.

## Riscos e pendências
1. Cores escuras novas aguardam aprovação (4 médios). 2. CSP ganhou `media-src 'self'` (necessário para vídeo; nada externo). 3. Vídeos no Git (~10 MB) — aceitável; alternativa futura: GitHub Releases. 4. Capítulo 3 não tem fallback visual sem JS (some só a ilustração; texto permanece). 5. Outras páginas ainda no visual atual (reconstrução integral = próxima fase, se aprovada). 6. Frase exploratória "O futuro não se espera. Se constrói." usada só no capítulo 7; slogan oficial é o H1.

## Pré-visualização
Rode `python3 tools/gerar.py && python3 -m http.server 8099` no branch e abra http://localhost:8099/. Capturas em `/mnt/project-files/voluen-site-v4/`.

## Plano de publicação (só com autorização expressa)
PR → CI do VWQS verde (após decisão das cores) → revisão visual → merge pelo usuário → Pages publica → checar vídeos/CSP em produção e rodar `monitor.py`.
## Plano de reversão
`git revert` do merge (ou workflow `restaurar.yml` / `tools/vwqs/ROLLBACK.md`); a home antiga está no histórico (commit 52853d3) e não há mudança em outras páginas.
## Decisões que dependem de aprovação
Cores escuras da extensão digital; manter Canvas procedural ou contratar render em Blender; reconstruir as demais páginas; usar o filme como versão final ou refazer com capturas novas do demo.
