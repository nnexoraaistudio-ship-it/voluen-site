# VWQS 1.0 — Voluen Web Quality Standard

Padrão permanente de revisão e controle de qualidade do site institucional (voluen.com.br).
Roda antes de **todo PR** e **toda publicação**. O verificador é `tools/vwqs/qa.py`; a configuração, `config.json`.

## 1. Como executar
```
python3 tools/vwqs/qa.py --saida relatorio.md                     # estático (segundos, roda também no GitHub)
NODE_PATH=$(npm root -g) node tools/vwqs/navegador.js --saida n.json --capturas capturas/   # navegador, 6 resoluções
python3 tools/vwqs/qa.py --navegador n.json --saida relatorio.md  # relatório completo
python3 tools/vwqs/testes/test_vwqs.py                            # testes do próprio protocolo
```
A verificação de navegador exige Playwright e roda na sessão de quem prepara o PR (não no GitHub). Sem ela, o relatório diz "NÃO EXECUTADA" e **o PR não pode ser declarado totalmente verificado**.

## 2. Gravidade e aprovação
| Gravidade | Exemplos | Efeito |
|---|---|---|
| **Crítico** | build desatualizado; CSP fraca; script externo/rastreador; segredo no repositório; formulário para destino não autorizado; link interno quebrado; arquivo do Google removido; página/campo/frase existente removida; afirmação inventada (cliente, contrato, certificação) | **bloqueia sempre; não pode ser dispensado** |
| **Alto** | falha WCAG 2.2 AA (alt, rótulo, H1, idioma, contraste, alvo < 24 px); rolagem horizontal; LCP/CLS de laboratório fora da meta; orçamento de peso estourado; action de terceiros sem SHA; falta de aviso LGPD | bloqueia; só passa com **dispensa válida** |
| **Médio** | cor fora da paleta; canto arredondado; texto em cinza; título fora de ordem; action oficial por tag | registrado no relatório |
| **Baixo** | contraste que passa a WCAG mas não o padrão interno; formato de fonte; sugestões | registrado |

**Aprovado = 0 críticos e 0 altos sem dispensa.** Aprovação significa "as verificações listadas passaram", nunca "conformidade integral".
Vulnerabilidade **crítica e explorável bloqueia imediatamente** qualquer publicação (inclusive restauração não é bloqueada — ver `ROLLBACK.md`).

## 3. Exigência obrigatória x padrão interno (não misturar)
- **WCAG 2.2 AA (obrigatório):** 1.1.1, 1.3.1, 1.4.3 (4,5:1; 3:1 texto grande), 1.4.10 (reflow), 2.4.2, 2.4.4, 2.4.7, 2.5.8 (alvo 24 px, com exceções de espaçamento e de link em linha), 3.1.1, 3.3.2, 4.1.2. Falha = **alto**.
- **Padrão interno Voluen (mais rigoroso, NÃO é exigência legal):** contraste 7:1 em texto corrido, alvos de 44 px, link "pular para o conteúdo", respeitar `prefers-reduced-motion`, nada de texto em cinza, cantos arredondados até 24 px (evolução aprovada em 13/12/2026; antes: retos, 2 px). Falha = **médio ou baixo**, e o relatório rotula como "padrão interno".
- Critérios WCAG que dependem de julgamento (2.4.11, 3.2.6, 3.3.7) e teste com leitor de tela **não são automatizados**: ficam em "Limitações".

## 4. Desempenho: laboratório x usuários reais
- **Laboratório** (medido por `navegador.js`): LCP ≤ 2,5 s, CLS ≤ 0,1; perfil móvel com CPU 4x e rede ~1,6 Mbps. É indicativo, de uma máquina só.
- **Campo** (usuários reais, CrUX/Search Console, INP): **não é coletado por este protocolo**. O relatório sempre declara isso; qualquer afirmação sobre "Core Web Vitals reais" exige dados do Search Console.

## 5. Segurança, cadeia de dependências e LGPD
- CSP obrigatória sem `unsafe-eval`, sem curinga, `script-src` só `'self'`. Scripts externos só se listados em `config.json > seguranca.scripts_externos_autorizados` (hoje: nenhum). Rastreadores (analytics, pixels) são **críticos** até haver base legal, aviso e decisão do dono.
- Destinos de formulário e conexões de rede só os autorizados em `config.json` (hoje: WhatsApp e IBGE, sem dado pessoal para o IBGE).
- Cookies/armazenamento no navegador: hoje **nenhum** é usado, logo não há banner de consentimento. Se surgir, classificar pela **finalidade**: *estritamente necessário* (ex.: preferência de tema; registrar em `config.json` com a finalidade, sem consentimento) x *análise/publicidade* (exige base legal, geralmente consentimento prévio e aviso — LGPD art. 7º/9º e orientação da ANPD). Armazenamento sem finalidade registrada = **alto**.
- Cadeia de dependências: workflows com `permissions` mínimas, sem `pull_request_target` perigoso, sem interpolação de texto de PR em `run`, actions de terceiros fixadas por SHA, Dependabot cobrindo Actions, ativos de marca e fontes com **sha256** em `dados/integridade.json`, sem CDN externo.
- LGPD: página de privacidade existente, linkada em todas as páginas e no formulário; revisão jurídica do texto é humana.

## 6. Dispensas (governança de exceções)
Só para **alto**. Arquivo `dados/excecoes.json`:
`{"dispensas":[{"id":"LGPD-01","escopo":"trecho do local","justificativa":"...","aprovador":"nome","prazo":"AAAA-MM-DD"}]}`
Sem justificativa, aprovador ou prazo futuro a dispensa é inválida (e vira problema alto `GOV-01`). **Crítico não se dispensa** (tentativa vira `GOV-01`). Prazo vencido = o problema volta a bloquear. Toda mudança nesse arquivo exige revisão do dono (CODEOWNERS).

### 6.1 Exceções de canto arredondado (MARCA-02 estático e MARCA-03 navegador)
Lista fechada em `config.json` > `marca.excecoes_cantos`. Cada exceção exige `seletor`, `raio_px`, `escopo`, `justificativa`, `aprovador` e `data_aprovacao`. Vale **só** para o seletor exato (apenas classes/ids, sem curingas, vírgulas ou tags soltas) com o raio exato; o mesmo raio em qualquer outro elemento, ou outro raio no mesmo elemento, continua sendo apontamento. Exceção incompleta ou ampla vira problema **alto** `MARCA-04` e não é aplicada. As exceções e o número de aplicações aparecem no relatório em seção própria, separada dos apontamentos. Exceção vigente: `.vitrine .fone` (26px), celular ilustrativo da vitrine, aprovada pelo dono em 2026-12-05.

## 7. Proteção contra enfraquecimento do protocolo
1. Em PRs, o GitHub roda o verificador **da main**, não o do PR; o PR não consegue desligar uma verificação editando `qa.py`.
2. `qa.py --comparar` falha se o PR remover uma verificação, rebaixar a gravidade, afrouxar o limite WCAG ou cortar resoluções.
3. `tools/vwqs/`, `.github/` e `dados/` têm dono (CODEOWNERS); o resumo do job avisa quando um PR os altera.
4. Os testes em `testes/test_vwqs.py` introduzem 41 falhas intencionais no site, mais casos de dispensa, comparador e monitor, e exigem que cada uma seja detectada e reprovada. Mudança no protocolo só vale se esses testes passarem. Passar sem erro **não** prova que o protocolo funciona: o que prova é a falha intencional ser pega.
5. Dados do site (`inventario.json`, `integridade.json`) só mudam por comando explícito (`--gerar-inventario`, `--gerar-integridade`) revisado pelo dono.

## 8. Responsividade (sem redundância)
Todas as páginas em **320, 390, 768, 1024, 1440 e 1920 px**: rolagem horizontal, erros de console, recursos quebrados (barato). Alvos de toque, contraste computado, cantos efetivos, LCP/CLS: só em **390 (celular) e 1440 (desktop)**. Capturas de evidência: início nas 6 larguras; demais páginas em 390 e 1440.

## 9. Relatório (rastreabilidade)
Todo relatório traz: data (UTC), commit analisado (e se havia alterações não commitadas), versão do protocolo e hash da configuração, páginas analisadas, verificações executadas com contagem de itens, resultados por gravidade, dispensas, correções necessárias e **limitações**. Resultado reportado só vale para o commit citado.

## 10. Monitoramento em produção
`monitor.py` (a cada 6 h, grátis, `monitor.yml`): página inicial e slogan, certificado SSL (alerta < 21 dias, falha < 7), todas as páginas do sitemap, app Voluen Alerta, formulário de contato e e-mail, MX do domínio. Falha do job = e-mail do GitHub a quem editou o agendamento. Ver `PROTECOES-MANUAIS.md`.

## 11. Controle de versões do protocolo
Versão em `config.json > versao_protocolo`. Mudança de regra = nova versão (1.1, 2.0) e registro em `CHANGELOG` abaixo.
- **1.0 (2026-12-05):** versão inicial.
- **1.0 (2026-12-05, encerramento):** versão 1.0 concluída; exceção de canto (§6.1) incluída antes do encerramento. Detalhes em `ENCERRAMENTO.md`. Sem mudança de regra.
