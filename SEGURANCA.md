# Segurança do site da Voluen
- Site estático: sem banco de dados e sem login. O formulário de contato usa o FormSubmit (aviso de privacidade incluído). Nada para invadir no servidor.
- CSP restrita (nada é carregado de fora), proteção contra abrir dentro de outro site.
- Risco real = contas: ligar verificação em duas etapas (2FA) no GitHub, registro.br e e-mail.

## Limites conhecidos
- O GitHub Pages não permite definir cabeçalhos HTTP. A CSP vai em uma tag `meta`, que não aceita `frame-ancestors`, e não há HSTS próprio nem `X-Content-Type-Options`. Solução futura: colocar o domínio atrás do Cloudflare (gratuito), que adiciona esses cabeçalhos e permite CAPTCHA (Turnstile) e regras contra abuso.
- A CSP não permite mais scripts embutidos (`script-src 'self'`). Estilos embutidos ainda são aceitos e serão removidos nas próximas etapas.
- Validação do formulário no navegador não impede abuso: serve só para ajudar quem digita. A proteção real contra spam será tratada no servidor/serviço de envio.
