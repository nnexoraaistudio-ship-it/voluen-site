# VWQS 1.0: encerramento (2026-12-05)

Estado: **VWQS 1.0 concluído e em vigor** na main (commit validado: `46a9414`).
Esta página registra o fechamento. Não cria regras novas nem altera o protocolo.

## Histórico resumido
| PR | Conteúdo |
|---|---|
| #44 | Vitrine do Voluen Alerta e melhorias do site |
| #45 | Protocolo VWQS 1.0 (qa.py, navegador.js, monitor.py, testes, workflows) |
| #47 | Actions fixadas por SHA, `font-display`, fontes em WOFF2 |
| #48 | Veredito do CI roda sempre e reprova com qualquer falha obrigatória |
| #49 | Exceção de canto restrita ao celular da vitrine; dois pares de contraste |
| #50 | Cinzas trocados por cores da paleta, cantos de 2px, contraste do topo, frase neutra em Sobre |

## Validação de encerramento (main `46a9414`)
- VWQS completo (estático + navegador em 320/390/768/1024/1440/1920): 0 críticos, 0 altos, 0 médios, 0 baixos. Relatório: aprovado.
- Testes do protocolo: 25 de 25 OK.
- CI na main: "VWQS / Verificação", build e deploy com sucesso. (A execução do commit `37fe3bd` foi cancelada pelo próprio GitHub porque o `46a9414` chegou segundos depois; é o comportamento esperado da regra de concorrência.)
- Proteções do GitHub ativas: Ruleset "VWQS: proteger a main" (bloqueia exclusão e força-push, exige PR e o check "VWQS / Verificação"), secret scanning, push protection e Dependabot security updates.

## Exceção visual aprovada (única)
- **Elemento:** `.vitrine .fone` (moldura do celular ilustrativo da vitrine do Voluen Alerta), canto de 26px.
- **Justificativa:** carcaça de um objeto físico, não componente de interface.
- **Aprovação:** Filipe Assunção (dono da marca), 2026-12-05.
- **Escopo fechado:** só esse seletor com esse raio; qualquer outro elemento ou valor continua sendo apontado. Registro em `config.json` > `marca.excecoes_cantos`; aparece em seção própria do relatório.

## Limitações da auditoria (o que o VWQS 1.0 NÃO garante)
1. **Produção não verificada pelo protocolo nesta etapa:** a sessão que executou o fechamento não alcança voluen.com.br. A publicação foi confirmada pelo sucesso do workflow de deploy; o funcionamento em produção depende do `monitor.py` agendado e de conferência visual do dono.
2. **Laboratório, não usuários reais:** LCP e CLS são medidos em máquina de teste; não há dados de campo (CrUX/Search Console).
3. **Acessibilidade parcial:** só critérios automatizáveis do WCAG 2.2 AA. Não substitui leitor de tela (NVDA/VoiceOver), navegação só por teclado nem revisão humana. Contraste sobre gradiente ou imagem não é calculado.
4. **LGPD e jurídico:** detecta coleta e rastreadores técnicos; base legal, política de privacidade, encarregado e CNPJ exigem revisão jurídica.
5. **SEO:** valida estrutura técnica; não mede ranking nem indexação.
6. **Cadeia de dependências:** verifica os arquivos do repositório; não consulta bases externas de vulnerabilidades. Os PRs do Dependabot (Actions) são avaliados à parte, cada um com o VWQS.
7. **Exceções de gravidade média não têm prazo:** a dispensa com prazo vale só para achados altos; a exceção de canto é permanente até revogação pelo dono.
8. **Tons toleráveis:** a lista de tons da marca em `config.json` ainda contém cinzas antigos sem uso no site, e alguns usos de #E4ECF7 (rótulos do topo, chamada final, faixa) ficaram como estão. Nenhum é apontado hoje; limpeza só com autorização.
9. **Governança de uma só pessoa:** CODEOWNERS indica um único dono; o GitHub não permite exigir segunda aprovação de quem é o único dono sem outro revisor.
10. **Formulário e e-mail:** o monitor verifica o serviço de formulário, mas o VWQS não envia mensagens de teste.

## Como manter
Antes de todo PR: `python3 tools/vwqs/qa.py` e `python3 tools/vwqs/testes/test_vwqs.py` (e `navegador.js` para mudanças visuais). Mudança de regra = nova versão do protocolo. Ver `PROTOCOLO.md`, `PROTECOES-MANUAIS.md` e `ROLLBACK.md`.
