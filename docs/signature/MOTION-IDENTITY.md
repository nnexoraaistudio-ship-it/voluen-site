# Voluen Motion Identity (v0.1, proposta)

O movimento da Voluen nasce do **símbolo oficial**: um ponto (o "o" da marca) que emite um **sinal**, desenhado como arcos de 20° a 70° com pontas arredondadas. Tudo o que se move no site é variação dessa ideia: um sinal que sai de um ponto, se propaga e se conecta.

## Padrões reutilizáveis
| Padrão | O que é | Onde aparece | Conceito |
|---|---|---|---|
| Arcos de sinal | Arcos do símbolo (setor 20°–70°) que se expandem e esmaecem a partir de um ponto | Abertura, glifo "Pesquisa", Voluen Alerta, cabeçalhos internos | Sinal, inovação |
| Fitas fluidas | Linhas orgânicas (somas de senoides) que convergem para o ponto de sinal | Abertura, conexão final | Conexão, fluxo de informação |
| Pulso de luz | Trecho brilhante que percorre uma fita | Abertura, glifos de conhecimento e engenharia | Propagação |
| Desenho progressivo | Arcos que se desenham conforme a rolagem | Capítulo 02 | Transformação |
| Revelação tipográfica | Palavras sobem de uma máscara, em sequência (70 ms entre palavras) | Capa e títulos de capítulo | Clareza |
| Onda de transição | Borda ondulada na cor do capítulo seguinte, com linha ciano | Entre todos os capítulos | Continuidade |
| Carga de etapa | Linha que chega ao quadrado, enche e segue | Metodologia | Evolução |

## Parâmetros
- Curva de entrada: `cubic-bezier(.2,.7,.2,1)`. Saída e retorno: mesma curva, duração menor.
- Durações: microinterações 250 ms; revelações 800–900 ms; entrada da capa 1,1 s; ondas de transição 30 s e 46 s (ciclo contínuo); arcos de sinal 4,2 a 4,8 s.
- Intensidade por capítulo: capa e conexão alta; engenharia e Alerta média/alta; propósito e metodologia média; confiança baixa.
- Ciano é sinal pontual (ponto, pulso, linha de destaque). Nunca luz de fundo generalizada.

## Interação
- Cursor: a origem do sinal se desloca poucos pixels e as fitas próximas se inclinam levemente em direção ao cursor; um halo discreto segue o ponteiro na capa.
- Botões: varredura do degradê institucional e seta que avança 4 px. Cartões: elevação de 4 px e filete em degradê.
- Toque: sem efeitos que dependam de hover; todos os estados têm foco visível por teclado.

## Responsivo e desempenho
- Celular: foco do sinal no alto da capa, menos fitas em aparelhos com 4 núcleos ou menos ou 2 GB de memória, 30 quadros por segundo, resolução de canvas limitada.
- Canvas pausa fora da tela e com a aba oculta. Nada de movimento contínuo sem pausa.

## Alternativas estáticas e acessibilidade
- Botão "Pausar movimento" na capa e respeito a `prefers-reduced-motion`: com movimento desligado, o canvas mostra um quadro fixo, os textos aparecem completos e as transições são removidas.
- Sem JavaScript: capa com ilustração SVG estática, todo o texto visível e o filme com controles nativos.
- Nenhuma informação essencial existe só em animação.

## Restrições
Não distorcer nem redesenhar o logotipo. Não introduzir cores fora da paleta oficial. Não animar todos os textos. Não bloquear a rolagem (sem scroll hijacking). Sem áudio automático.
