#!/usr/bin/env python3
"""Gera as páginas HTML do site a partir de tools/paginas/*.html.

O site continua estático: este script só evita repetir cabeçalho, rodapé e
metadados em cada página. Rode `python3 tools/gerar.py` na raiz do repositório
e envie os HTML gerados junto com as fontes. Nada aqui roda no servidor.
"""
import json, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PAGINAS = RAIZ / "tools" / "paginas"
SITE = "https://voluen.com.br"
OG = SITE + "/og-voluen-v2.jpg"
DATA = "2026-12-25"

CSP = ("default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-src 'self'; "
       "img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self' https://servicodados.ibge.gov.br; "
       "object-src 'none'; base-uri 'none'; form-action https://wa.me; upgrade-insecure-requests")

REDES = [
    ("Instagram", "https://www.instagram.com/voluen.ofc"),
    ("LinkedIn", "https://www.linkedin.com/company/voluen-solu%C3%A7oes/"),
    ("YouTube", "https://www.youtube.com/channel/UCa5PRmnaFDjdW0UJkDZf11Q"),
]
ICONES = {
 "Instagram": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/></svg>',
 "LinkedIn": '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11.5H3V9.75zm6.5 0h3.8v1.6h.06c.53-1 1.84-2.05 3.78-2.05 4.04 0 4.78 2.66 4.78 6.12v5.83h-4v-5.17c0-1.23-.02-2.82-1.72-2.82-1.72 0-1.98 1.34-1.98 2.73v5.26h-4V9.75z"/></svg>',
 "YouTube": '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.84C18.2 4.9 12 4.9 12 4.9s-6.2 0-7.8.46A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.84c1.6.46 7.8.46 7.8.46s6.2 0 7.8-.46a2.6 2.6 0 0 0 1.8-1.84A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z"/></svg>',
}

FRENTES = [("Início", "/"), ("Sites", "/solucoes/sites/"), ("Sistemas", "/solucoes/empresas/"),
           ("Gestão Pública", "/solucoes/cidades/"), ("Projetos Especiais", "/solucoes/sob-medida/")]
EMPRESA = [("Soluções", "/solucoes/"), ("Sobre", "/sobre/"), ("Como pensamos", "/como-pensamos/"), ("Segurança", "/seguranca/")]
VOLTA = '<li class="volta-t"><a href="/"><span aria-hidden="true">← </span>Página inicial</a></li>'

def redes_html():
    return '<div class="redes">' + "".join(
        f'<a href="{u}" target="_blank" rel="noopener noreferrer" aria-label="{n} da Voluen" title="{n}">{ICONES[n]}</a>'
        for n, u in REDES) + "</div>"

def casca(meta):
    """Faixa das frentes e menu: os mesmos em todas as páginas. "secoes" troca os itens do meio pelas partes da própria página."""
    url = meta["url"]
    frente = next((h for _, h in FRENTES[1:] if h == url), "/")
    def item(r, h, v="page"):
        return f'<a href="{h}"' + (f' aria-current="{v}"' if h == url else "") + f">{r}</a>"
    faixa = "".join(f'<a href="{h}"' + (f' aria-current="{"page" if h == url else "true"}"' if h == frente else "") + f">{r}</a>"
                    for r, h in FRENTES)
    meio = "" if url == "/" else VOLTA
    # sem partes próprias, estes itens já estão no grupo "A Voluen" do menu do celular
    meio += "".join(f"<li>{item(r, h)}</li>" if "secoes" in meta else f'<li class="so-lg">{item(r, h)}</li>' for r, h in meta.get("secoes", EMPRESA))
    cta_r, cta_h = meta.get("cta", ["Fale conosco", "/contato/"])
    return f'''<a class="pular" href="#conteudo">Ir para o conteúdo</a>
<div id="nav"><nav class="eco" aria-label="Ecossistema Voluen"><div>{faixa}</div></nav>
<header class="nav">
  <a class="marca" href="/" aria-label="Voluen, página inicial"><img src="/logo-branco.svg" alt="voluen" width="108" height="26"></a>
  <nav id="menu-m" aria-label="Principal"><ul>{meio}</ul>
    <div class="mais"><div><b>Frentes</b>{"".join(item(r, h) for r, h in FRENTES[1:])}</div><div><b>A Voluen</b>{"".join(item(r, h) for r, h in EMPRESA + [("Contato", "/contato/")])}</div></div></nav>
  <a class="cta" href="{cta_h}">{cta_r}</a>
  <button class="hamb" id="menu-btn" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu-m"><i></i><i></i></button>
</header></div>'''

def rodape(meta):
    cred = meta.get("creditos", "")
    lig = lambda itens: "".join(f'<a href="{h}">{r}</a>' for r, h in itens)
    return f'''<footer><div class="rod">
  <div><img src="/logo-branco.svg" alt="voluen" width="124" height="30"><p>Tecnologia e inteligência para resolver problemas reais.</p>{redes_html()}</div>
  <nav aria-label="Frentes"><b>Frentes</b>{lig(FRENTES[1:])}</nav>
  <nav aria-label="A Voluen"><b>A Voluen</b>{lig([("Página inicial", "/"), ("Sobre a Voluen", "/sobre/"), ("Missão, visão e valores", "/institucional/"), ("Como pensamos", "/como-pensamos/"), ("Soluções e estágios", "/solucoes/")])}</nav>
  <nav aria-label="Contato e documentos"><b>Contato e documentos</b>{lig([("Fale conosco", "/contato/"), ("contato@voluen.com.br", "mailto:contato@voluen.com.br"), ("Segurança e privacidade", "/seguranca/"), ("Política de privacidade", "/privacidade/")])}</nav>
  <p class="miudo">Voluen · Imperatriz, Maranhão.{" " + cred if cred else ""}</p>
</div></footer>'''

def ld_org():
    return json.dumps({
        "@context": "https://schema.org", "@type": ["Organization", "ProfessionalService"], "name": "Voluen", "alternateName": "Voluen Soluções",
        "url": SITE + "/", "logo": SITE + "/logo-cor.svg",
        "slogan": "Tecnologia e inteligência para resolver problemas reais.",
        "description": "Empresa de tecnologia de Imperatriz (MA) que desenvolve software e soluções inteligentes para cidades e organizações.",
        "foundingLocation": {"@type": "Place", "name": "Imperatriz, Maranhão, Brasil"},
        "areaServed": [{"@type": "City", "name": "Imperatriz"}, {"@type": "AdministrativeArea", "name": "Maranhão"}],
        "knowsAbout": ["criação de sites", "desenvolvimento de software", "sistemas para empresas", "tecnologia para a gestão pública"],
        "email": "contato@voluen.com.br", "sameAs": [u for _, u in REDES]},
        ensure_ascii=False)

def ver(nome):
    """Versão pelo conteúdo do arquivo: evita que o navegador use cópia antiga em cache."""
    import hashlib, pathlib
    arq = pathlib.Path(__file__).resolve().parent.parent / "assets" / nome
    return hashlib.md5(arq.read_bytes()).hexdigest()[:8]



def pagina(meta, corpo, scripts):
    url = SITE + meta["url"]
    sc = "".join(f'<script src="/assets/{s}?v={ver(s)}" defer></script>' for s in scripts)
    estilos = "".join(f'<link rel="stylesheet" href="/assets/{c}?v={ver(c)}" />\n' for c in ["casca.css"] + meta["css"])
    adianta = "".join(f"<link {a} />\n" for a in meta.get("adianta", []))
    corpo = corpo.replace("{{CASCA}}", casca(meta)).replace("{{RODAPE}}", rodape(meta))
    q = meta.get("quadro")
    quadro = f'<div class="quadro" aria-hidden="true" style="--q:url(/img/quadros/{q}.webp);--qm:url(/img/quadros/{q}-m.webp)"></div>' if q else ""
    corpo = corpo.replace("{{QUADRO}}", quadro) if "{{QUADRO}}" in corpo else quadro + corpo
    corpo = corpo.replace("{{TITULO}}", f'<script src="/assets/titulo.js?v={ver("titulo.js")}"></script>')
    if "{{" in corpo:
        sys.exit(f"marcação sem troca em {meta['corpo']}")
    org = f'<script type="application/ld+json">{ld_org()}</script>' if meta["url"] == "/" else ""
    if meta["url"] not in ("/", "/404.html"):
        trilha = [{"@type": "ListItem", "position": 1, "name": "Voluen", "item": SITE + "/"}]
        if meta["url"].startswith("/solucoes/") and meta["url"] != "/solucoes/":
            trilha.append({"@type": "ListItem", "position": 2, "name": "Soluções", "item": SITE + "/solucoes/"})
        trilha.append({"@type": "ListItem", "position": len(trilha) + 1, "name": meta["titulo"].split(" | ")[0], "item": url})
        org = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": trilha}, ensure_ascii=False) + '</script>\n'

    return f'''<!doctype html>
<html lang="pt-BR" class="sem-gl sem3d">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="{CSP}" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="{meta.get("cor_tema", "#020A1A")}" />
<title>{meta["titulo"]}</title>
<meta name="description" content="{meta["descricao"]}" />
<link rel="canonical" href="{url}" />
<meta property="og:title" content="{meta.get("og_titulo", meta["titulo"])}" />
<meta property="og:description" content="{meta["descricao"]}" />
<meta property="og:url" content="{url}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Voluen" />
<meta property="og:locale" content="pt_BR" />
<meta property="og:image" content="{OG}" />
<meta property="og:image:type" content="image/jpeg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Voluen: tecnologia e inteligência para resolver problemas reais" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{meta.get("og_titulo", meta["titulo"])}" />
<meta name="twitter:description" content="{meta["descricao"]}" />
<meta name="twitter:image" content="{OG}" />
<link rel="icon" href="/favicon-32.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="preload" href="{meta.get("fonte_inicial", "/fontes/Outfit_Variavel.woff2")}" as="font" type="font/woff2" crossorigin />
{adianta}{estilos}<script src="/assets/guard.js?v={ver('guard.js')}"></script>
<script src="/assets/casca.js?v={ver('casca.js')}"></script>
{org}
</head>
<body>
{corpo}
{sc}
</body>
</html>
'''

def main():
    cfg = json.loads((PAGINAS / "paginas.json").read_text(encoding="utf-8"))
    sitemap = []
    for p in cfg:
        corpo = (PAGINAS / p["corpo"]).read_text(encoding="utf-8")
        html = pagina(p, corpo, p["scripts"])
        destino = RAIZ / p["arquivo"]
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(html, encoding="utf-8")
        if p.get("sitemap", True):
            sitemap.append(p["url"])
    linhas = "".join(f"  <url><loc>{SITE}{u}</loc><lastmod>{DATA}</lastmod></url>\n" for u in sitemap)
    (RAIZ / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + linhas + "</urlset>\n",
        encoding="utf-8")
    print("páginas:", len(cfg))

if __name__ == "__main__":
    sys.exit(main())
