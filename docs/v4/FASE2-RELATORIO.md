# Voluen 4.0, Fase 2: refinamento artístico (relatório)
Status: **APROVADO COM RESSALVAS para revisão executiva**. Nada publicado. Branch `feat/voluen-4-cinematic-experience`, PR #52 (rascunho).

## 1. Diagnóstico visual da Fase 1 (aceito) e o que mudou
| Problema apontado | O que foi feito |
|---|---|
| Abertura procedural | Nova abertura renderizada em **Blender 5.3 (Cycles, CPU)**: três anéis de **titânio escovado** (anisotropia + bump), núcleo de **vidro óptico** em duas cascas com refração, filamentos finos de luz com profundidade de campo. Laço perfeito de 18 s (rotações em voltas inteiras). |
| Objetos facetados/low-poly | Quatro esculturas novas (Pesquisa, Conhecimento, Engenharia, Inovação) em titânio e vidro, 24 quadros cada, giram com a rolagem. Sem low-poly. |
| Partículas de template | Removidas. Ficam só filamentos finos, fora da área do texto. |
| Faixas de gradiente azul | Removidas. Transição clara/escura agora é borda nítida com fio ciano de 1 px. |
| Espaços verticais | Seções reduzidas (≈ −30% de altura da página: 11 526 → 10 520 px). |
| Alerta abaixo do padrão | Filme refeito: celular e monitor em **mockups 3D de titânio** (perspectiva, câmera orbitando e aproximando), sobre o fundo da abertura. Interfaces reais do app/demo, dados fictícios, selo "Ambiente de demonstração". |
| Cores | Proposta em `EXTENSAO-DIGITAL-CORES.md` (aguarda aprovação). |

**Avaliação crítica do filme antigo**: era 2D (capturas com zoom, texto pequeno, cena de texto sem imagem). Preservei a estrutura de 6 cenas e os textos; reconstruí as cenas 3 a 5 em 3D e as cenas 1, 2 e 6 sobre o novo universo. Nenhuma função nova foi inventada.

## 2. Blender (item 2)
Não instalado; instalei o pacote oficial **bpy 5.3.0 (PyPI, Blender Foundation)** em venv isolado, com autorização. CPU 4 núcleos, sem GPU. Cycles com denoise; sem Eevee (precisa de GPU). Tempo: ~10 s/quadro (960×540, 40 amostras). Total ≈ 1 100 quadros ≈ 3 h de renderização. Tudo por scripts Python em `tools/v4-producao/blender/` (reprodutível, sem modelagem manual). Mestres sem perda e quadros PNG ficam fora do Git.
Compromisso: abertura renderizada a 960×540 (desktop) e 540×960 (celular), 12 fps ampliada para 1280×720/24 fps por Lanczos e mistura de quadros; bloom e vinheta em FFmpeg. Qualidade boa, mas **abaixo de um render 1080p de estúdio**; para isso são necessárias GPU ou mais horas de CPU.

## 3. Resultados técnicos
- **Lighthouse (Chromium headless, local)**: mobile e desktop: Desempenho 100, Acessibilidade 100 (após corrigir contraste das palavras em revelação), Boas práticas 100, **SEO 92** (único item: "robots.txt is not valid" no servidor local; o arquivo é o de produção e não foi alterado: verificar no site publicado). LCP lab 1,4 s (mobile simulado), CLS 0, TBT 90 ms. É laboratório, não dado de campo.
- **Orçamentos**: JS inicial 9 KB; CSS 55 KB (inclui CSS antigo do site); abertura mobile 1,2 MB (MP4) / 1,3 MB (WebM); desktop 2,0 / 2,3 MB; posters 85 e 103 KB; esculturas 2,1 MB (carregam só perto da tela); filme 2,3 MB MP4 / 3,1 MB WebM (só no play).
- **Matriz Chromium** 320, 375, 390, 768, 1024, 1440, 1920: sem overflow horizontal, sem erros, sem falhas de recurso. Sem JS, sem vídeo e movimento reduzido: conteúdo íntegro; botão de movimento por teclado funciona.
- **Contraste sobre o vídeo**: texto sobre véu escuro; medido no percentil 95 do fundo atrás do texto: ≥ 10,6:1 (desktop e celular). **Limitação**: o servidor local não aceita busca de posição (Range), então a medida usou o primeiro quadro; a composição mantém o objeto fora da zona do texto em todos os quadros, mas não medi quadro a quadro.
- **VWQS**: 0 críticos, 0 altos, 3 médios (cores #050810, #0A1428, #142B4A, aguardando decisão), navegador 0 achados, 25/25 testes do protocolo. VWQS não foi alterado.
- **Firefox e WebKit: NÃO testados** (não instalados; `playwright install` é vedado). **Leitor de tela, celular físico: NÃO testados.**

## 4. Autoavaliação (0–10, não é aprovação)
Identidade 8 · Sofisticação 7,5 · Originalidade 7 · Maturidade 8 · Cinematográfica 7 · 3D 7,5 · Audiovisual 7 · Tipografia 8 · Consistência 8 · Narrativa 7,5 · Mobile 7 · Interações 7 · Acessibilidade 8 (sem teste humano) · Desempenho 9 (lab) · Segurança 8. Meta 9 artística **não atingida**; o que falta: render 1080p+ com mais amostras, HDRI de estúdio e modelagem mais autoral dos objetos.

## 5. Pendências e riscos
Cores escuras (aprovação); Firefox/WebKit; robots.txt em produção; vídeos no Git (≈15 MB em `media/`); filme usa a captura do app (mapa com mosaico de OpenStreetMap ilustrativo); outras páginas ainda no visual antigo (próxima fase).
Reverter: `git revert` do merge; home antiga em 52853d3.
