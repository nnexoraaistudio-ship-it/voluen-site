# Voluen 4.0 Signature Motion Experience: relatório executivo

**Classificação: APROVADO COM RESSALVAS para revisão executiva.** Esta classificação não autoriza publicação. Nada foi mesclado nem publicado; tudo está na branch `feat/voluen-signature-motion-experience`.

## O que mudou
Esculturas 3D e a abertura em vídeo foram removidas. A identidade agora vem do símbolo oficial (arcos de sinal e ponto) e de fitas fluidas animadas. Proposta C (Hybrid): capa azul, propósito em Gelo, engenharia em azul institucional, filme em azul noite, metodologia em branco, confiança em Gelo, conexão no degradê oficial, com ondas de transição entre capítulos. Páginas internas receberam cabeçalho com a mesma linguagem. Conteúdo, URLs, formulários e textos legais foram preservados.

## Diagnóstico inicial (versão publicada antes desta branch)
- Objetos 3D: 4 esculturas (pesquisa, conhecimento, engenharia, inovação) nos capítulos 3 e nas páginas internas, mais um vídeo de abertura com anéis e esfera. Rejeitados pela direção (genéricos, sem significado narrativo). Custo: cerca de 5 MB de mídia e 96 quadros WebP. Todos removidos do site; o histórico do Git permite recuperar.
- Aderência à identidade: paleta já oficial, mas o fundo grafite e quase preto (#050810, #0A1428, #142B4A) estava fora do Manual. Agora só existem as cores oficiais, e os 3 avisos médios do VWQS sumiram.
- Páginas internas: usavam as esculturas; agora usam ondas e arcos.

## Filme do Voluen Alerta: integridade
Arquivos de vídeo e poster não foram tocados. SHA-256 antes e depois idênticos (`HASHES-FILME-ANTES.txt` e `HASHES-FILME-DEPOIS.txt`). A mudança é só em volta: moldura com degradê oficial, brilho, botão de play grande, controles próprios (reproduzir, pausar, posição, áudio, volume, tela cheia). Sem som automático. Legendas continuam na imagem (o vídeo não tem faixa de legenda separada).

## Protótipos
A (Signature Blue), B (Signature Light) e C (Hybrid, a home da branch). A e B ficam em `tools/signature/prototipos/` (não vão para o site publicado). Recomendação: **C**. A é coerente mas monótona; B é elegante mas perde a presença cinematográfica; C dá ritmo entre claro e azul e mantém contraste.

## Resultados (laboratório local, Chromium)
| Verificação | Resultado |
|---|---|
| VWQS completo | 0 críticos, 0 altos, 0 médios, 0 baixos; 25 de 25 testes do protocolo |
| Lighthouse (home) | Mobile e desktop: Desempenho 100, Acessibilidade 100, Boas práticas 100, SEO 92 |
| LCP / CLS / TBT | Mobile (simulado): 1,4 s / 0 / 10 ms. Desktop: 0,3 s / 0 / 0 |
| Larguras 320, 375, 390, 768, 1024, 1440, 1920 em 8 páginas | Sem erros de console; 1 rolagem horizontal em /privacidade/ a 320 px (link longo, já existia; corrigido com quebra de palavra) |
| Sem JavaScript | Texto, capa em SVG e filme com controles nativos visíveis |
| Movimento reduzido | Quadro estático, textos completos, sem transições |
| Peso | CSS e JS da home dentro dos orçamentos do VWQS; mídia da home caiu de cerca de 15 MB para o filme (5,4 MB, sob demanda) mais imagens |

SEO 92 é o robots.txt do servidor local (o Lighthouse não o valida aqui); confirmar em produção.

## Matriz de qualidade (autoavaliação, não substitui sua revisão)
Fidelidade à identidade 9; Originalidade 8; Sofisticação 8; Maturidade institucional 8,5; Qualidade cinematográfica 7,5; Qualidade das animações 8; Interatividade 8; Tipografia 8,5; Composição 8; Coerência entre seções 8,5; Mobile 8; Apresentação do vídeo 8,5; Acessibilidade 9; Desempenho 9; Segurança 9. Meta de 9 nos critérios visuais **não foi atingida** em cinematografia, originalidade e sofisticação.

## Limitações e riscos
- Firefox e WebKit não estão instalados no ambiente; não testados. Também não testei celular real, leitor de tela nem a rede real.
- Gravações foram feitas em Chromium; o movimento no seu aparelho pode variar.
- A capa é gerada em canvas (sem WebGL/shaders). Há espaço para mais profundidade se você quiser investir em shaders.
- Métricas de campo (INP real) não existem; só laboratório.
- O reproduzidor próprio precisa de teste em Safari/iOS (tela cheia usa fallback do sistema).
- Mudanças no Manual de Marca não foram feitas; só se usam as cores oficiais.

## Decisões pendentes (suas)
1. Aprovar a proposta C (ou pedir ajustes).
2. Autorizar merge e publicação (plano abaixo).
3. Estender o padrão às páginas internas além do cabeçalho (hoje só o cabeçalho e o fundo mudaram).

## Plano de publicação e rollback
Publicar: abrir PR da branch, aguardar VWQS verde, mesclar com sua autorização expressa; o deploy é automático (cerca de 2 minutos). Rollback: reverter o commit de merge na main (guia em `tools/vwqs/ROLLBACK.md`); o filme não muda, então não há risco de perda dele.

## Entregáveis
Gravações (desktop, celular, A, B), capturas completas, documentos em `docs/signature/` e `tools/signature/` (gerador da home e protótipos). Inventário de dependências: nenhuma biblioteca externa nova (JS próprio, sem rede, sem eval).
