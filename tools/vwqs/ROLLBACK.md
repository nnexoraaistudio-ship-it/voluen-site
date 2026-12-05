# Política de rollback (VWQS)

O site é estático e publicado pelo GitHub Pages a partir da `main`. Voltar a uma versão estável é rápido e seguro.

## Quando restaurar
Página quebrada, formulário fora, conteúdo errado ou problema crítico descoberto **depois** de publicar. Restaurar primeiro, investigar depois.

## Marcar versões estáveis
Depois de cada publicação verificada (relatório VWQS aprovado e site conferido no ar), crie uma tag no commit publicado: `estavel-AAAAMMDD-N` (ex.: `estavel-20261205-1`). No GitHub: *Releases → Draft a new release → Choose a tag → Create new tag*. A última tag `estavel-*` é a "última versão estável".

## Opção A (mais rápida, 2 minutos): workflow "Restaurar versão estável"
GitHub → **Actions → Restaurar versão estável → Run workflow**. Informe a tag (ou SHA) e digite `RESTAURAR`. Ele republica aquele commit no Pages sem alterar a `main`. Depois, corrija a `main` por PR (opção B) para que o próximo deploy não reponha o problema.

## Opção B (corrige a `main`): reverter por PR
1. Abra o PR que causou o problema → botão **Revert** (cria um PR de reversão). 
2. Passe pelo VWQS e faça o merge; o deploy normal republica.
Alternativa: Actions → *Publicar site* → escolha a última execução verde anterior → **Re-run all jobs** (republica o commit daquela execução).

## Depois de restaurar
Confira o site (monitor.py ou abra as páginas), registre a causa no PR de correção e rode o VWQS completo antes de publicar de novo.
Observação: restaurar não é bloqueado pelo VWQS (a urgência é voltar ao estável); a correção que vier depois é.
