# Refinamento da Signature Motion (rascunho; nada publicado)

Branch `feat/voluen-refino-signature`, a partir da main (b6c6e40).

## Diagnóstico (verificado no código e no navegador)
- **Transições entre seções:** cada divisor tinha DUAS animações independentes (46 s e 30 s, em sentidos opostos) e uma linha decorativa deslocada (`translate(-360 -12)`) que passava solta sobre a superfície; a linha de destaque não seguia a borda do preenchimento (curvas escritas à mão, com trechos diferentes) e o recorte de 80 px cortava os picos. Era a causa das "linhas soltas", "curvas interrompidas" e "ondas dessincronizadas".
- **Páginas internas:** as duas decorações do cabeçalho (arcos e fita) usavam `url("data:...xmlns="http...")` com aspas duplas dentro de aspas duplas, CSS inválido: nunca apareciam. O cabeçalho terminava num corte reto.
- **Abertura:** núcleo luminoso, arcos de sinal, pulsos e luz do cursor concentravam a imagem no centro-direita.
- **Cap. 03:** as linhas convergiam para um ponto brilhante central; as quatro cenas usavam o mesmo esquema.
- **Símbolo do Alerta:** ocupava ~260 px entre o botão e o vídeo, sem função narrativa.

## O que foi feito
- **Transições:** uma geometria compartilhada (`tools/signature/ondas.py`): borda, preenchimento e 3 linhas paralelas saem da mesma função periódica, numa só animação (70 s). Usada na home e agora também nas páginas internas (mesmo desenho, borda clara).
- **Abertura:** ondas em 3 planos (distante, intermediário em seda, próximo com desfoque discreto), distribuídas pela tela inteira, sem núcleo, arcos ou radar; luz atmosférica ampla e baixa.
- **Cap. 03:** três planos de profundidade, sem centro luminoso e sem cruzamento forte. Pesquisa: linhas em perspectiva que se abrem na diagonal. Conhecimento: linhas desordenadas que se organizam da esquerda para a direita. Engenharia: lâminas paralelas com marcas de precisão e fluxos em cascata. Inovação: esboço que vira superfície fluida, com ramificações.
- **Símbolo do Alerta:** removido (alternativa A, preferida no briefing): o símbolo oficial não acrescentaria valor ali e a remoção aproxima o botão do vídeo.
- **Botões da home:** em pílula, como no encerramento.
- **Capítulo 07 e filme:** intactos (arquivos do filme com SHA-256 idêntico; ver HASHES-*).

## Testes executados
- 8 larguras (320, 375, 390, 430, 768, 1024, 1440, 1920) x 7 páginas: sem overflow horizontal e sem erro de JavaScript (Chromium).
- VWQS completo (navegador): 0 críticos, 0 altos, 6 médios (todos MARCA-03, cantos arredondados pedidos pela direção); 25 testes do protocolo passaram.
- Lighthouse (home, emulação de celular): desempenho 92, acessibilidade 100, boas práticas 100, LCP 1,5 s, CLS 0, TBT 350 ms.
- Quadros por segundo durante a rolagem do cap. 03 (Chromium sem GPU, gravando vídeo): desktop 56, celular 60.

## Não executado / limitações
- Firefox e WebKit não estão instalados nesta máquina (instalar exigiria autorização): sem teste nesses navegadores nem em iPhone real.
- Sem teste com leitor de tela; sem medição em aparelhos reais.
- Cenas são procedurais em canvas 2D (sem Blender). Autoavaliação artística: ~8/10 (abertura e cap. 03 bem melhores, mas ainda abaixo do filme em riqueza de material); meta de 9 depende de revisão humana.
- Recursos gráficos: capturas do Alerta (1915 px) e imagens do cap. 03 (1600x900, regeneradas) estão nítidas; poster do filme não foi tocado por ser arquivo aprovado.
- Arredondado: os 6 médios do VWQS e o Manual de Marca (cantos 2px/4px) aguardam decisão de evoluir o protocolo.

## Rollback
Reverter o commit de merge deste PR (guia em `tools/vwqs/ROLLBACK.md`).
