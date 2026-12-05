# Site institucional da Voluen
Site estático (HTML, CSS e JS puros), publicado pelo GitHub Pages em voluen.com.br.

- `tools/paginas/` guarda o conteúdo de cada página e `tools/gerar.py` monta os HTML finais (cabeçalho, rodapé e metadados iguais em todas). Depois de editar, rode `python3 tools/gerar.py` na raiz e envie o resultado.
- `assets/` tem o estilo e os scripts compartilhados. Nada é carregado de fora do domínio, exceto o envio do formulário (FormSubmit) e a lista de cidades (IBGE).
- Links antigos `voluen.com.br/#/...` são redirecionados para o app em imperatriz.voluen.com.br.
- Nenhuma chave, senha ou credencial pode ficar neste repositório.

- Qualidade: o site segue o **VWQS 1.0** (`tools/vwqs/`, leia `PROTOCOLO.md`). Rode `python3 tools/vwqs/qa.py` antes de todo PR.
