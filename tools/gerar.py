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
DATA = "2026-11-30"

CSP = ("default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; "
       "img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src https://servicodados.ibge.gov.br; "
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

# Menu: (rótulo, endereço, atual). Atualizado a cada etapa, conforme as páginas passam a existir.
MENU = json.loads((PAGINAS / "menu.json").read_text(encoding="utf-8"))

def redes_html():
    return '<div class="redes">' + "".join(
        f'<a href="{u}" target="_blank" rel="noopener noreferrer" aria-label="{n} da Voluen" title="{n}">{ICONES[n]}</a>'
        for n, u in REDES) + "</div>"

def nav_html(atual):
    itens = "".join(
        f'<li class="opc"><a href="{h}"{" aria-current=\"page\"" if h.rstrip("/") == atual.rstrip("/") else ""}>{r}</a></li>'
        for r, h in MENU["itens"])
    cta_r, cta_h = MENU["cta"]
    itens_m = "".join(f'<li><a href="{h}">{r}</a></li>' for r, h in MENU["itens"] + [tuple(MENU["cta"])])
    return f'''<nav id="nav" aria-label="Principal"><div class="wrap">
  <a href="/" aria-label="Voluen, página inicial"><img src="/logo-branco.svg" alt="voluen" width="110" height="28" /></a>
  <ul>{itens}<li><a class="btn claro" href="{cta_h}">{cta_r}</a></li></ul>
  <button class="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="menu-m" aria-label="Abrir menu"><span></span><span></span><span></span></button>
</div>
<ul class="menu-m" id="menu-m" hidden>{itens_m}</ul></nav>'''

def footer_html():
    col = "".join(f'<a href="{h}">{r}</a>' for r, h in MENU["rodape"])
    return f'''<footer><div class="wrap">
  <div class="cols">
    <div><img src="/logo-branco.svg" alt="voluen" width="110" height="30" /><p>Tecnologia e inteligência para resolver problemas reais.</p>{redes_html()}</div>
    <div><span class="ft">Voluen</span>{col}</div>
    <div><span class="ft">Contato</span><a href="mailto:contato@voluen.com.br">contato@voluen.com.br</a><a href="https://imperatriz.voluen.com.br/">Voluen Alerta (protótipo)</a><span>Imperatriz, Maranhão</span></div>
  </div>
  <div class="fim">© 2026 Voluen. Todos os direitos reservados.</div>
</div></footer>'''

def ld_org():
    return json.dumps({
        "@context": "https://schema.org", "@type": "Organization", "name": "Voluen",
        "url": SITE + "/", "logo": SITE + "/logo-cor.svg",
        "slogan": "Tecnologia e inteligência para resolver problemas reais.",
        "description": "Empresa de tecnologia de Imperatriz (MA) que desenvolve software e soluções inteligentes para cidades e organizações.",
        "foundingLocation": {"@type": "Place", "name": "Imperatriz, Maranhão, Brasil"},
        "email": "contato@voluen.com.br", "sameAs": [u for _, u in REDES]},
        ensure_ascii=False)

def ver(nome):
    """Versão pelo conteúdo do arquivo: evita que o navegador use cópia antiga em cache."""
    import hashlib, pathlib
    arq = pathlib.Path(__file__).resolve().parent.parent / "assets" / nome
    return hashlib.md5(arq.read_bytes()).hexdigest()[:8]



FRENTES = [("Voluen", "/", "Institucional"), ("Voluen Cidades", "/solucoes/cidades/", "Cidades e governos"),
           ("Voluen Empresas", "/solucoes/empresas/", "Sistemas SaaS"), ("Voluen Sites", "/solucoes/sites/", "Presença digital"),
           ("Voluen Sob Medida", "/solucoes/sob-medida/", "Projetos personalizados")]
MAIS = [("Sobre a Voluen", "/sobre/"), ("Missão, visão e valores", "/institucional/"), ("Como pensamos", "/como-pensamos/"),
        ("Segurança e privacidade", "/seguranca/"), ("Contato", "/contato/")]

CUR = ' aria-current="page"'

def cab_nova(atual):
    """Cabeçalho do sistema visual novo (o mesmo das páginas Cidades, Empresas, Sites e Sob Medida)."""
    at = atual.rstrip("/")
    secs = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h.rstrip("/") == at else ""}>{r}</a>'
                   for r, h in [("Sobre", "/sobre/"), ("Como pensamos", "/como-pensamos/"), ("Segurança", "/seguranca/"), ("Contato", "/contato/")])
    fr = "".join(f'<a href="{h}" data-f="{r}"{" aria-current=\"page\"" if h.rstrip("/") == at else ""}>{r}<small>{d}</small></a>' for r, h, d in FRENTES)
    mais = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h.rstrip("/") == at else ""}>{r}</a>' for r, h in MAIS)
    strip = "".join(f'<a href="{h}"{CUR if h.rstrip("/") == at else ""}>{r}</a>' for r, h, _ in FRENTES)
    return f'''<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<div class="gstrip" role="navigation" aria-label="Ecossistema Voluen"><nav class="gnav" aria-label="Ecossistema Voluen">{strip}</nav></div>
<header class="fnav lg" data-refract><a class="logo" href="/" aria-label="Voluen, início"><img class="br" src="/logo-branco.svg" alt="voluen" width="110" height="28"><img class="cor" src="/logo-cor.svg" alt="" width="110" height="28"></a>
<div class="secs">{secs}</div>
<a class="btn pri cta" href="/contato/" style="margin-left:6px"><span>Fale conosco</span></a>
<div class="mob"><button class="chip-fr" type="button" aria-expanded="false" aria-controls="sheet"><span class="nome">Voluen</span></button><button class="mb" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="sheet"><i></i></button></div></header>
<div class="veu" id="veu"></div>
<div class="sheet lg" id="sheet" role="dialog" aria-label="Frentes da Voluen" aria-hidden="true"><h3>Ecossistema Voluen</h3>{fr}<hr><h3>Mais da Voluen</h3>{mais}</div>
<div id="toast" class="toast" role="status" aria-live="polite"></div>'''

ACESS = '<div class="acess" role="group" aria-label="Acessibilidade"><span>Acessibilidade</span><button id="prt" type="button" aria-pressed="false">Transparência reduzida</button><button id="prm" type="button" aria-pressed="false">Sem movimento</button></div>'

def rod_novo(acess=False):
    docs = "".join(f'<a href="{h}">{r}</a>' for r, h in [("Sobre a Voluen", "/sobre/"), ("Como pensamos", "/como-pensamos/"), ("Segurança e privacidade", "/seguranca/"), ("Política de privacidade", "/privacidade/"), ("Contato", "/contato/")])
    return f'''<footer class="rod"><div class="w"><div><img src="/logo-branco.svg" alt="voluen" width="110" height="28"><p>Tecnologia e inteligência para resolver problemas reais.</p>{redes_html()}</div><div><h4>Documentos</h4>{docs}</div><p class="leg2">Voluen · Imperatriz, Maranhão. Empresa ainda em formalização. Texto institucional provisório, em revisão pelos sócios.</p>{ACESS if acess else ""}</div></footer>'''

def casca_nova(meta, corpo):
    # o topo escuro e o corpo claro avisam a navegação flutuante qual tom usar
    if '<div class="topo-interno">' in corpo:
        corpo = corpo.replace('<div class="topo-interno">', '<div class="topo-interno" data-tom="escuro">', 1)
        corpo = re.sub(r'(</div></div>\s*\n)', r'\1<div data-tom="claro">\n', corpo, count=1) + "\n</div>"
    return f'''{cab_nova(meta["url"])}
<main id="conteudo">
{corpo}
</main>
{rod_novo(False)}'''

def _casca(meta, corpo):
    return f'''<a class="pular" href="#conteudo">Pular para o conteúdo</a>
{nav_html(meta["url"])}
<main id="conteudo">
{corpo}
</main>
{footer_html()}'''


def abertura(meta):
    """Abertura (logo + nome da frente) já no HTML, para cobrir a tela desde o primeiro quadro."""
    if not meta.get("intro"):
        return ""
    rot = meta.get("intro_rotulo", meta["intro"])
    return (f'<div id="intro" aria-hidden="true"><img class="il" src="/logo-branco.svg" alt="" width="360" height="94" />'
            f'<div class="sy">{rot}<i></i></div></div>\n')


def pagina(meta, corpo, scripts):
    url = SITE + meta["url"]
    sc = "".join(f'<script src="/assets/{s}?v={ver(s)}" defer></script>' for s in scripts)
    csss = list(meta.get("css", [])) + (["entrada.css"] if meta.get("intro") else [])
    extra_css = "".join(f'<link rel="stylesheet" href="/assets/{c}?v={ver(c)}" />\n' for c in csss)
    boot = f'<script src="/assets/{meta["boot"]}?v={ver(meta["boot"])}" data-area="{meta.get("intro_area", "")}"></script>\n' if meta.get("boot") else ""
    gate = (f'<script src="/assets/entrada.js?v={ver("entrada.js")}" data-area="{meta["intro"].lower().replace(" ", "-")}"></script>\n'
            if meta.get("intro") else "")
    body_cls = f' class="{meta["body"]}"' if meta.get("body") else ""
    body_cls += meta.get("body_extra", "")
    if meta.get("intro"):
        body_cls += f' data-intro="{meta["intro"]}"'
    base_css = "" if meta.get("bruto") else (f'<link rel="stylesheet" href="/assets/site.css?v={ver("site.css")}" />\n'
                                           f'<link rel="stylesheet" href="/assets/identidade.css?v={ver("identidade.css")}" />\n')
    org = f'<script type="application/ld+json">{ld_org()}</script>' if meta["url"] == "/" else ""
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="{CSP + ("; frame-src 'self'" if meta.get("frames") else "")}" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<noscript><style>.rv{{opacity:1!important;transform:none!important;filter:none!important}}html.intro .hero .rv{{opacity:1!important}}</style></noscript>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="{meta.get("cor_tema", "#0B4DA2")}" />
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
<link rel="preload" href="{meta.get("fonte_inicial", "/fontes/Outfit_700Bold.woff2")}" as="font" type="font/woff2" crossorigin />
{base_css}{extra_css}{gate}{boot}<script src="/assets/guard.js?v={ver('guard.js')}"></script>
{org}
</head>
<body{body_cls}>
{abertura(meta)}{casca_nova(meta, corpo) if meta.get("casca_nova") else (corpo if meta.get("bruto") else _casca(meta, corpo))}
{sc}
</body>
</html>
'''

def _ondas_internas(corpo, body_cls):
    # páginas internas: a mesma geometria compartilhada da home fecha o cabeçalho escuro sobre o corpo claro
    if "vsm-inner" not in body_cls or '<div class="topo-interno">' not in corpo:
        return corpo
    import sys
    sys.path.insert(0, str(RAIZ / "tools" / "signature"))
    from ondas import DEFS_ONDA, divisor
    return corpo.replace('<div class="topo-interno">', '<div class="topo-interno">' + DEFS_ONDA + divisor(), 1)

def main():
    cfg = json.loads((PAGINAS / "paginas.json").read_text(encoding="utf-8"))
    sitemap = []
    for p in cfg:
        corpo = _ondas_internas((PAGINAS / p["corpo"]).read_text(encoding="utf-8"), p.get("body", ""))
        html = pagina(p, corpo, p.get("scripts", ["site.js"]))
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
