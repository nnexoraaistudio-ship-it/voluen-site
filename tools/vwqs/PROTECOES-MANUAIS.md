# Proteções que dependem do GitHub (plano e configuração manual)

O que o código do repositório **já faz sozinho**: verificação VWQS em todo PR, verificador da main nos PRs, comparação anti-enfraquecimento, testes do protocolo, CODEOWNERS, monitoramento e restauração (workflows).
**Atalho (1 minuto):** *Settings → Rules → Rulesets → New ruleset → **Import a ruleset*** e escolha `tools/vwqs/ruleset-main.json`. Ele liga PR obrigatório, o check `VWQS / Verificação`, bloqueio de force-push e de exclusão da `main`, sem bypass. (O Claude não consegue criar rulesets: o acesso da sessão à API de configurações é bloqueado.)

O que **só passa a valer** com configuração na conta (repositório público: tudo abaixo existe no plano gratuito, salvo indicação):

| Proteção | Onde ligar (Settings do repositório) | Plano | Estado |
|---|---|---|---|
| **Exigir o check "VWQS / Verificação" antes do merge** (bloqueia crítico e alto) | *Rules → Rulesets → New branch ruleset* (alvo: `main`) → *Require status checks to pass* → adicionar `VWQS / Verificação` | Grátis em repositório público | Manual (ver PR) |
| Exigir PR (sem push direto na `main`) | mesmo ruleset → *Require a pull request before merging* | Grátis (público) | Manual |
| Bloquear force-push e exclusão da `main` | mesmo ruleset → *Block force pushes* / *Restrict deletions* | Grátis (público) | Manual |
| Revisão do dono em mudanças do protocolo | ruleset → *Require review from Code Owners* | Grátis (público); **com um único dono, o autor não pode aprovar o próprio PR** — use um segundo colaborador (ex.: sócio) ou deixe sem exigir e dependa do check + aviso do resumo | Manual, decidir |
| Alertas de dependência/segredos | *Code security* → Dependabot alerts, **Secret scanning** e **Push protection** | Grátis (público) | Manual |
| Notificação de falha do monitoramento | e-mail automático do GitHub ao último editor do agendamento; ligar *Notifications → Actions* | Grátis | Manual |
| Aprovação para publicar (ambiente `github-pages`) | *Environments → github-pages → Required reviewers* (opcional) | Grátis em público | Opcional |
| Proteções em repositório **privado** | as mesmas regras exigem GitHub Team/Enterprise | Pago | — |

Observações: um ruleset só bloqueia o merge se o check já tiver rodado pelo menos uma vez (aparece na busca). Administradores podem ter "bypass"; para o dono único, deixe o bypass desligado e use o próprio check como trava. Cabeçalhos HTTP de segurança (HSTS etc.) não existem no GitHub Pages; dependem de Cloudflare à frente do domínio (já previsto no plano).
