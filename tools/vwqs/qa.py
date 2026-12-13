#!/usr/bin/env python3
"""VWQS - Voluen Web Quality Standard. Verificador do site institucional.

Só biblioteca padrão do Python. Uso:
  python3 tools/vwqs/qa.py                       # verifica o site e imprime o relatório
  python3 tools/vwqs/qa.py --saida relatorio.md  # grava o relatório
  python3 tools/vwqs/qa.py --navegador n.json    # inclui o resultado da checagem de navegador
  python3 tools/vwqs/qa.py --listar              # registro de verificações (JSON)
  python3 tools/vwqs/qa.py --comparar base.json pr.json   # impede enfraquecer o protocolo
Código de saída: 0 aprovado; 1 há problema crítico ou alto sem dispensa válida.
"""
import argparse, datetime, hashlib, html.parser, json, os, pathlib, re, shutil, subprocess, sys, tempfile
from urllib.parse import urlparse

AQUI = pathlib.Path(__file__).resolve().parent
SEVS = ["baixo", "medio", "alto", "critico"]
NOME_SEV = {"critico": "Crítico", "alto": "Alto", "medio": "Médio", "baixo": "Baixo"}
CHECKS = {}


def reg(id, cat, sev, desc, origem="estatico"):
    CHECKS[id] = {"categoria": cat, "severidade_max": sev, "descricao": desc, "origem": origem}


# ---------------------------------------------------------------- registro
reg("BUILD-01", "Código", "critico", "HTML publicado é idêntico ao gerado por tools/gerar.py")
reg("BUILD-02", "Código", "alto", "gerar.py compila; JS tem sintaxe válida; CSS com chaves balanceadas")
reg("COD-01", "Código", "medio", "Sem arquivos gerados/lixo versionados; HTML bem formado; ids únicos")
reg("COD-02", "Código", "baixo", "Sem TODO/FIXME/console.log esquecidos")
reg("LINK-01", "Links", "critico", "Links e recursos internos existem")
reg("LINK-02", "Links", "alto", "Âncoras internas existem; links externos seguros (https, noopener)")
reg("LINK-03", "Links", "medio", "Hosts externos conhecidos")
reg("SEC-01", "Segurança", "critico", "CSP presente e sem unsafe-eval, curingas ou scripts externos")
reg("SEC-02", "Segurança", "critico", "Scripts externos não autorizados / rastreadores")
reg("SEC-03", "Segurança", "critico", "Segredos e credenciais no repositório")
reg("SEC-04", "Segurança", "critico", "Formulários só enviam para destinos autorizados")
reg("SEC-05", "Segurança", "alto", "Sem recursos http://, CDNs externos ou arquivos sensíveis")
reg("SUP-01", "Cadeia de dependências", "critico", "Workflows: permissões mínimas, sem injeção, sem pull_request_target perigoso")
reg("SUP-02", "Cadeia de dependências", "alto", "GitHub Actions fixadas por versão/SHA; Dependabot cobre Actions")
reg("SUP-03", "Cadeia de dependências", "alto", "Integridade dos ativos de marca e fontes (sha256)")
reg("LGPD-01", "LGPD", "critico", "Armazenamento no navegador e rastreadores avaliados por finalidade")
reg("LGPD-02", "LGPD", "alto", "Política de privacidade existe, está no rodapé e nos formulários")
reg("MARCA-01", "Marca", "alto", "Fontes só Outfit/Inter; logo e slogan presentes")
reg("MARCA-02", "Marca", "medio", "Cores dentro da paleta; cantos arredondados até o limite; sem texto em cinza (padrão interno)")
reg("MARCA-04", "Marca", "alto", "Exceções de canto arredondado: escopo fechado (seletor exato, raio exato, justificativa, aprovador, data)")
reg("A11Y-01", "Acessibilidade", "alto", "WCAG 2.2 AA (estático): idioma, H1, alt, rótulos, nomes, ids, foco")
reg("A11Y-02", "Acessibilidade", "alto", "Contraste dos pares de cor da marca (WCAG AA) e padrão interno 7:1")
reg("A11Y-03", "Acessibilidade", "medio", "Boas práticas internas: skip link, movimento reduzido, ordem de títulos")
reg("SEO-01", "SEO", "critico", "Arquivo do Google, robots e sitemap íntegros")
reg("SEO-02", "SEO", "alto", "Títulos, descrições, canonical, Open Graph, JSON-LD, duplicidade")
reg("DES-01", "Desempenho", "alto", "Orçamento de peso (HTML, CSS, JS, imagens, fontes) e dimensões de imagem")
reg("REG-01", "Regressão", "critico", "Inventário: páginas, arquivos, menu, frases, links e campos preservados")
reg("CONT-01", "Conteúdo", "critico", "Sem afirmações proibidas (clientes, contratos, certificações inventados)")
reg("CONT-02", "Conteúdo", "medio", "Conteúdo marcado para revisão")
reg("GOV-01", "Governança", "alto", "Dispensas válidas: justificativa, responsável e prazo; crítico não se dispensa")
reg("NAV-01", "Responsividade", "alto", "Sem rolagem horizontal em 320/390/768/1024/1440/1920 px", "navegador")
reg("NAV-02", "Responsividade", "alto", "Sem erros de console nem recursos quebrados", "navegador")
reg("NAV-03", "Acessibilidade", "alto", "Alvos de toque: 24 px (WCAG 2.5.8) e 44 px (padrão interno)", "navegador")
reg("NAV-04", "Desempenho", "alto", "LCP e CLS em laboratório (não são dados de usuários reais)", "navegador")
reg("NAV-05", "Acessibilidade", "alto", "Contraste calculado no navegador (fundos sólidos)", "navegador")
reg("MARCA-03", "Marca", "medio", "Cantos arredondados efetivos (computados no navegador)", "navegador")
reg("NAV-06", "Regressão", "alto", "Formulário e navegação funcionam; capturas de evidência geradas", "navegador")

# ---------------------------------------------------------------- HTML
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}


class Pagina(html.parser.HTMLParser):
    def __init__(self, caminho, rel):
        super().__init__(convert_charrefs=True)
        self.caminho, self.rel = caminho, rel
        self.el, self.pilha, self.erros_html = [], [], []
        self.titulo, self.in_title = "", False
        self.headings, self.metas, self.ld, self.scripts, self.forms = [], [], [], [], []
        self.ids, self.ids_dup, self.labels_for, self.links = set(), set(), set(), []
        self.texto_aberto, self.form_atual, self.label_aberto, self.script_atual = [], None, 0, None
        self.imgs, self.controles, self.botoes = [], [], []
        self.feed(caminho.read_text(encoding="utf-8", errors="replace"))
        self.close()

    def handle_starttag(self, tag, attrs):
        a = {k: (v if v is not None else "") for k, v in attrs}
        linha = self.getpos()[0]
        self.el.append((tag, a, linha))
        if "id" in a:
            if a["id"] in self.ids:
                self.ids_dup.add(a["id"])
            self.ids.add(a["id"])
        if tag == "title":
            self.in_title = True
        elif tag == "meta":
            self.metas.append(a)
        elif tag == "script":
            self.script_atual = {"attrs": a, "texto": "", "linha": linha}
            self.scripts.append(self.script_atual)
        elif tag == "img":
            self.imgs.append((a, linha))
        elif tag == "form":
            self.form_atual = {"attrs": a, "campos": [], "links": [], "linha": linha}
            self.forms.append(self.form_atual)
        elif tag == "label":
            self.label_aberto += 1
            if "for" in a:
                self.labels_for.add(a["for"])
        elif tag in ("input", "select", "textarea"):
            if a.get("type", "text") not in ("hidden", "submit", "button", "image", "reset") and a.get("aria-hidden") != "true" and a.get("tabindex") != "-1":
                self.controles.append((tag, a, linha, self.label_aberto > 0))
            if self.form_atual is not None and a.get("name"):
                self.form_atual["campos"].append(a["name"])
        if tag in ("a", "button") or re.fullmatch(r"h[1-6]", tag):
            self.texto_aberto.append({"tag": tag, "attrs": a, "texto": "", "linha": linha})
        if tag == "a" and "href" in a:
            self.links.append((a["href"], a, linha))
            if not any(p[0] == "footer" for p in self.pilha):
                self.links_fora_do_rodape = getattr(self, "links_fora_do_rodape", []) + [a["href"]]
            if self.form_atual is not None:
                self.form_atual["links"].append(a["href"])
        if tag in ("link", "img", "script", "source") and False:
            pass
        if tag not in VOID:
            self.pilha.append((tag, linha))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.pilha and self.pilha[-1][0] == tag:
            self.pilha.pop()

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script":
            self.script_atual = None
        if tag == "form":
            self.form_atual = None
        if tag == "label" and self.label_aberto:
            self.label_aberto -= 1
        for i in range(len(self.texto_aberto) - 1, -1, -1):
            if self.texto_aberto[i]["tag"] == tag:
                t = self.texto_aberto.pop(i)
                if tag == "button":
                    self.botoes.append(t)
                elif tag.startswith("h"):
                    self.headings.append((int(tag[1]), t["texto"].strip(), t["linha"]))
                else:
                    t["fim"] = True
                    self.links_texto = getattr(self, "links_texto", []) + [t]
                break
        if tag in VOID:
            return
        if self.pilha and self.pilha[-1][0] == tag:
            self.pilha.pop()
        elif any(p[0] == tag for p in self.pilha):
            while self.pilha and self.pilha[-1][0] != tag:
                self.erros_html.append(f"<{self.pilha[-1][0]}> não fechado (linha {self.pilha[-1][1]})")
                self.pilha.pop()
            self.pilha.pop()
        else:
            self.erros_html.append(f"</{tag}> sem abertura (linha {self.getpos()[0]})")

    def handle_data(self, d):
        if self.in_title:
            self.titulo += d
        if self.script_atual is not None:
            self.script_atual["texto"] += d
        for t in self.texto_aberto:
            t["texto"] += d

    def meta(self, chave, valor, attr="name"):
        for m in self.metas:
            if m.get(attr, "").lower() == valor:
                return m.get(chave, "")
        return None

    def tags(self, nome):
        return [(a, ln) for t, a, ln in self.el if t == nome]


# ---------------------------------------------------------------- contexto
class Ctx:
    def __init__(self, raiz, cfg, dados):
        self.raiz, self.cfg, self.dados = raiz, cfg, dados
        self.achados, self.exec = [], {}
        self.excecoes_cantos_usadas = []
        self.paginas = []
        for p in sorted(raiz.rglob("*.html")):
            rel = p.relative_to(raiz).as_posix()
            if rel.split("/")[0] in (".git", "tools", ".github", "node_modules", "_site"):
                continue
            if "google-site-verification" in p.read_text(encoding="utf-8", errors="replace")[:300]:
                continue
            self.paginas.append(Pagina(p, rel))
        self.css = {p.name: p.read_text(encoding="utf-8", errors="replace") for p in sorted((raiz / "assets").glob("*.css"))} if (raiz / "assets").is_dir() else {}
        self.js = {p.name: p.read_text(encoding="utf-8", errors="replace") for p in sorted((raiz / "assets").glob("*.js"))} if (raiz / "assets").is_dir() else {}

    def add(self, id, sev, msg, onde="", norma="boa prática"):
        self.achados.append({"id": id, "severidade": sev, "mensagem": msg, "onde": onde, "norma": norma})

    def n(self, id, qtd=1):
        self.exec[id] = self.exec.get(id, 0) + qtd

    def url_da(self, rel):
        r = rel[:-10] if rel.endswith("index.html") else rel
        return "/" + r if r else "/"


def resolver(ctx, pagina, href):
    href = href.split("#")[0].split("?")[0]
    if not href:
        return pagina.caminho
    base = ctx.raiz if href.startswith("/") else pagina.caminho.parent
    alvo = (base / href.lstrip("/")).resolve() if href.startswith("/") else (base / href).resolve()
    if alvo.is_dir():
        alvo = alvo / "index.html"
    return alvo


def hexnorm(c):
    c = c.strip().lstrip("#")
    if len(c) in (3, 4):
        c = "".join(ch * 2 for ch in c[:3])
    return "#" + c[:6].upper()


def lum(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def razao(a, b):
    la, lb = lum(hexnorm(a)), lum(hexnorm(b))
    if la < lb:
        la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)


# ---------------------------------------------------------------- verificações
def v_build(ctx):
    r = ctx.raiz
    gerar = r / "tools" / "gerar.py"
    ctx.n("BUILD-01")
    if not gerar.exists():
        ctx.add("BUILD-01", "critico", "tools/gerar.py não existe", "tools/gerar.py")
        return
    with tempfile.TemporaryDirectory() as t:
        d = pathlib.Path(t) / "site"
        shutil.copytree(r, d, ignore=shutil.ignore_patterns(".git", "__pycache__", "node_modules"))
        res = subprocess.run([sys.executable, "-I", str(d / "tools" / "gerar.py")], cwd=d, capture_output=True, text=True)
        if res.returncode != 0:
            ctx.add("BUILD-01", "critico", "gerar.py falhou: " + res.stderr.strip()[-200:], "tools/gerar.py")
            return
        for novo in sorted(d.rglob("*.html")):
            rel = novo.relative_to(d).as_posix()
            if rel.split("/")[0] in ("tools", ".github"):
                continue
            velho = r / rel
            if not velho.exists() or velho.read_bytes() != novo.read_bytes():
                ctx.add("BUILD-01", "critico", "HTML publicado difere do gerado (rode python3 tools/gerar.py e envie o resultado)", rel)
    ctx.n("BUILD-02")
    res = subprocess.run([sys.executable, "-I", "-m", "py_compile", str(gerar)], capture_output=True, text=True)
    if res.returncode != 0:
        ctx.add("BUILD-02", "alto", "gerar.py não compila", "tools/gerar.py")
    cache = gerar.parent / "__pycache__"
    if shutil.which("node"):
        for nome in ctx.js:
            ctx.n("BUILD-02")
            res = subprocess.run(["node", "--check", str(r / "assets" / nome)], capture_output=True, text=True)
            if res.returncode != 0:
                ctx.add("BUILD-02", "alto", "Erro de sintaxe no JS: " + res.stderr.strip().splitlines()[0][:120], "assets/" + nome)
    for nome, c in ctx.css.items():
        ctx.n("BUILD-02")
        sem = re.sub(r"/\*.*?\*/", "", c, flags=re.S)
        sem = re.sub(r'"[^"]*"|\'[^\']*\'', "", sem)
        if sem.count("{") != sem.count("}"):
            ctx.add("BUILD-02", "alto", "CSS com chaves desbalanceadas", "assets/" + nome)


def v_codigo(ctx):
    r = ctx.raiz
    ctx.n("COD-01")
    if shutil.which("git") and (r / ".git").exists():
        res = subprocess.run(["git", "ls-files"], cwd=r, capture_output=True, text=True)
        for f in res.stdout.splitlines():
            if "__pycache__" in f or f.endswith((".pyc", ".bak", ".orig", ".DS_Store")):
                ctx.add("COD-01", "medio", "Arquivo gerado/lixo versionado (adicione ao .gitignore)", f)
    for p in ctx.paginas:
        for e in p.erros_html[:5]:
            ctx.add("COD-01", "medio", "HTML malformado: " + e, p.rel)
        for i in sorted(p.ids_dup):
            ctx.add("A11Y-01", "alto", f'id duplicado "{i}"', p.rel, "WCAG 4.1.1/1.3.1")
    for nome, c in {**ctx.css, **ctx.js}.items():
        ctx.n("COD-02")
        for m in re.finditer(r"TODO|FIXME|console\.log\(", c):
            ctx.add("COD-02", "baixo", f"Resto de desenvolvimento: {m.group(0)}", "assets/" + nome)
            break


def v_links(ctx):
    cfg = ctx.cfg["links"]
    ids_por_arquivo = {p.caminho.resolve(): p.ids for p in ctx.paginas}
    for p in ctx.paginas:
        itens = [(h, a, ln, "href") for h, a, ln in p.links]
        for tag in ("img", "script", "link", "source"):
            for a, ln in p.tags(tag):
                for k in ("src", "href"):
                    if k in a and not (tag == "link" and a.get("rel") in ("canonical", "preconnect")):
                        itens.append((a[k], a, ln, k))
        for h, a, ln, k in itens:
            ctx.n("LINK-01")
            if h.startswith(("mailto:", "tel:", "data:", "#")):
                if h.startswith("#") and len(h) > 1 and h[1:] not in p.ids:
                    ctx.add("LINK-02", "alto", f"Âncora {h} não existe", f"{p.rel}:{ln}")
                continue
            if h.lower().startswith("javascript:"):
                ctx.add("LINK-02", "alto", "Link javascript:", f"{p.rel}:{ln}")
                continue
            u = urlparse(h)
            if u.scheme in ("http", "https") or h.startswith("//"):
                ctx.n("LINK-02")
                if u.scheme == "http":
                    ctx.add("SEC-05", "alto", f"Endereço sem HTTPS: {h}", f"{p.rel}:{ln}", "segurança")
                host = u.netloc or urlparse("https:" + h).netloc
                if host not in cfg["hosts_externos_autorizados"] and host != "servicodados.ibge.gov.br":
                    ctx.add("LINK-03", "medio", f"Host externo fora da lista conhecida: {host}", f"{p.rel}:{ln}")
                if a.get("target") == "_blank" and "noopener" not in a.get("rel", ""):
                    ctx.add("LINK-02", "alto", f"target=_blank sem rel=noopener: {h}", f"{p.rel}:{ln}", "segurança")
                continue
            alvo = resolver(ctx, p, h)
            if not alvo.exists():
                ctx.add("LINK-01", "critico", f"Recurso interno não existe: {h}", f"{p.rel}:{ln}")
            elif "#" in h and alvo.suffix == ".html":
                frag = h.split("#", 1)[1]
                if frag and frag not in ids_por_arquivo.get(alvo, {frag}):
                    ctx.add("LINK-02", "alto", f"Âncora #{frag} não existe em {h.split('#')[0] or p.rel}", f"{p.rel}:{ln}")
            if a.get("target") == "_blank" and "noopener" not in a.get("rel", ""):
                ctx.add("LINK-02", "alto", "target=_blank sem rel=noopener", f"{p.rel}:{ln}", "segurança")


def csp_de(p):
    for m in p.metas:
        if m.get("http-equiv", "").lower() == "content-security-policy":
            return m.get("content", "")
    return None


def v_seguranca(ctx):
    cfg = ctx.cfg["seguranca"]
    for p in ctx.paginas:
        ctx.n("SEC-01")
        csp = csp_de(p)
        if not csp:
            ctx.add("SEC-01", "critico", "Página sem Content-Security-Policy", p.rel, "segurança")
        else:
            dirs = {d.strip().split()[0]: d.strip().split()[1:] for d in csp.split(";") if d.strip()}
            sc = dirs.get("script-src", dirs.get("default-src", ["*"]))
            if "'unsafe-eval'" in csp or "'unsafe-inline'" in sc or "*" in sc or "data:" in sc or any(s.startswith(("http", "//")) for s in sc):
                ctx.add("SEC-01", "critico", "CSP permite script inseguro (unsafe-eval/unsafe-inline/curinga/externo)", p.rel, "segurança")
            if "object-src" not in dirs or "base-uri" not in dirs:
                ctx.add("SEC-01", "alto", "CSP sem object-src ou base-uri", p.rel, "segurança")
            for src in dirs.get("connect-src", []):
                if src.startswith("http") and src not in [c["host"] for c in cfg["conexoes_autorizadas"]]:
                    ctx.add("SEC-02", "critico", f"connect-src permite host não autorizado: {src}", p.rel, "segurança/LGPD")
        for s in p.scripts:
            ctx.n("SEC-02")
            src = s["attrs"].get("src", "")
            if src.startswith(("http", "//")):
                host = urlparse(src if src.startswith("http") else "https:" + src).netloc
                if host not in cfg["scripts_externos_autorizados"]:
                    ctx.add("SEC-02", "critico", f"Script externo não autorizado: {src}", f"{p.rel}:{s['linha']}", "segurança")
            elif not src and s["attrs"].get("type") != "application/ld+json" and s["texto"].strip():
                ctx.add("SEC-02", "alto", "Script inline (a CSP o bloqueia; mova para assets/)", f"{p.rel}:{s['linha']}", "segurança")
        for f in p.forms:
            ctx.n("SEC-04")
            ac = f["attrs"].get("action", "")
            if ac.startswith("http") and not any(ac.startswith(d) for d in cfg["destinos_de_formulario_autorizados"]):
                ctx.add("SEC-04", "critico", f"Formulário envia para destino não autorizado: {ac}", f"{p.rel}:{f['linha']}", "segurança/LGPD")
            if ac.startswith("http://"):
                ctx.add("SEC-04", "critico", "Formulário envia sem HTTPS", p.rel, "segurança")
    # segredos
    pad = [r"AKIA[0-9A-Z]{16}", r"ghp_[A-Za-z0-9]{30,}", r"github_pat_[A-Za-z0-9_]{30,}", r"sb_secret_[A-Za-z0-9_-]{10,}",
           r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----", r"eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}",
           r"(?i)(?:api[_-]?key|secret|token|password|senha)\s*[:=]\s*[\"'][A-Za-z0-9/+_-]{16,}[\"']", r"xox[baprs]-[A-Za-z0-9-]{10,}"]
    for f in ctx.raiz.rglob("*"):
        rel = f.relative_to(ctx.raiz).as_posix()
        if not f.is_file() or rel.startswith(".git/") or f.suffix.lower() in (".png", ".jpg", ".jpeg", ".ttf", ".woff2", ".ico", ".pdf", ".zip", ".whl"):
            continue
        if rel.startswith("tools/vwqs/testes/") or rel == "tools/vwqs/qa.py":
            continue
        ctx.n("SEC-03")
        try:
            txt = f.read_text(encoding="utf-8")
        except Exception:
            continue
        for rx in pad:
            if re.search(rx, txt):
                ctx.add("SEC-03", "critico", "Possível segredo/credencial no repositório", rel, "segurança")
                break
    for f in ctx.raiz.iterdir():
        ctx.n("SEC-05")
        if f.is_file() and any(f.name.endswith(s) or f.name == s for s in cfg["arquivos_proibidos_na_raiz"]):
            ctx.add("SEC-05", "alto", "Arquivo sensível/desnecessário na raiz publicada", f.name, "segurança")
    for nome, c in {**ctx.css, **ctx.js}.items():
        ctx.n("SEC-05")
        for cdn in cfg["cdns_proibidos"]:
            if cdn in c:
                ctx.add("SEC-05", "alto", f"CDN externo ({cdn}); ativos devem ser locais", "assets/" + nome, "segurança/LGPD")
        for m in re.finditer(r"url\(\s*['\"]?(https?://[^)'\" ]+)", c):
            ctx.add("SEC-05", "alto", f"Recurso externo em CSS: {m.group(1)}", "assets/" + nome, "segurança/LGPD")


def v_workflows(ctx):
    wf = ctx.raiz / ".github" / "workflows"
    arquivos = sorted(wf.glob("*.y*ml")) if wf.is_dir() else []
    for f in arquivos:
        ctx.n("SUP-01")
        t = f.read_text(encoding="utf-8")
        rel = f.relative_to(ctx.raiz).as_posix()
        if not re.search(r"^permissions:", t, re.M) and not re.search(r"^\s{4}permissions:", t, re.M):
            ctx.add("SUP-01", "alto", "Workflow sem bloco permissions (usa permissões padrão amplas)", rel, "segurança")
        if re.search(r"permissions:\s*(write-all|read-all)", t):
            ctx.add("SUP-01", "alto", "permissions: write-all/read-all", rel, "segurança")
        if "pull_request_target" in t and re.search(r"github\.event\.pull_request\.head|head_ref", t):
            ctx.add("SUP-01", "critico", "pull_request_target executando código do PR", rel, "segurança")
        elif "pull_request_target" in t:
            ctx.add("SUP-01", "alto", "pull_request_target em uso (revisar)", rel, "segurança")
        if re.search(r"\$\{\{\s*github\.(event\.(pull_request\.(title|body|head\.ref)|issue\.(title|body)|comment\.body)|head_ref)", t):
            ctx.add("SUP-01", "alto", "Entrada não confiável interpolada em workflow (injeção de comando)", rel, "segurança")
        for m in re.finditer(r"uses:\s*([\w.-]+/[\w./-]+)@(\S+)", t):
            ctx.n("SUP-02")
            dono, ref = m.group(1).split("/")[0], m.group(2)
            if re.fullmatch(r"[0-9a-f]{40}", ref):
                continue
            if dono in ("actions", "github"):
                ctx.add("SUP-02", "medio", f"Action oficial por tag ({m.group(1)}@{ref}); fixar por SHA é mais seguro", rel, "boa prática")
            else:
                ctx.add("SUP-02", "alto", f"Action de terceiros sem SHA fixo: {m.group(1)}@{ref}", rel, "segurança")
    ctx.n("SUP-02")
    dep = ctx.raiz / ".github" / "dependabot.yml"
    if not dep.exists() or "github-actions" not in dep.read_text(encoding="utf-8"):
        ctx.add("SUP-02", "alto", "Dependabot não cobre github-actions", ".github/dependabot.yml", "segurança")
    for f in ("package.json", "requirements.txt"):
        if (ctx.raiz / f).exists():
            ctx.add("SUP-02", "medio", f"{f} presente: dependências precisam de lockfile e revisão", f, "boa prática")
    ctx.n("SUP-03")
    man = ctx.dados / "integridade.json"
    if man.exists():
        for rel, h in json.loads(man.read_text())["sha256"].items():
            arq = ctx.raiz / rel
            if arq.exists() and hashlib.sha256(arq.read_bytes()).hexdigest() != h:
                ctx.add("SUP-03", "alto", "Ativo de marca/fonte alterado (confirme autorização e atualize integridade.json)", rel, "marca/segurança")
    else:
        ctx.add("SUP-03", "alto", "dados/integridade.json ausente", "tools/vwqs/dados", "segurança")


def v_lgpd(ctx):
    cfg = ctx.cfg["seguranca"]
    for nome, c in ctx.js.items():
        ctx.n("LGPD-01")
        for api in ("document.cookie", "localStorage", "sessionStorage", "indexedDB"):
            if api in c and not any(a["api"] == api and nome in a.get("arquivos", [nome]) for a in cfg["armazenamento_no_navegador_autorizado"]):
                ctx.add("LGPD-01", "alto", f"Uso de {api} sem finalidade registrada em config.json (classifique: estritamente necessário x análise/marketing)", "assets/" + nome, "LGPD")
        for tr in cfg["rastreadores_proibidos"]:
            if tr in c:
                ctx.add("LGPD-01", "critico", f"Rastreador/analytics detectado ({tr}): exige base legal e aviso antes de publicar", "assets/" + nome, "LGPD")
    for p in ctx.paginas:
        for tr in cfg["rastreadores_proibidos"]:
            if any(tr in (s["attrs"].get("src", "") + s["texto"]) for s in p.scripts):
                ctx.add("LGPD-01", "critico", f"Rastreador/analytics detectado ({tr})", p.rel, "LGPD")
        ctx.n("LGPD-02")
        if p.rel in ("404.html",):
            continue
        if not any(h.rstrip("/").endswith("/privacidade") for h, _, _ in p.links):
            ctx.add("LGPD-02", "alto", "Página sem link para a política de privacidade", p.rel, "LGPD art. 9º (transparência)")
        for f in p.forms:
            fora = getattr(p, "links_fora_do_rodape", [])
            if not any(h.rstrip("/").endswith("/privacidade") for h in f["links"] + fora):
                ctx.add("LGPD-02", "alto", "Formulário sem aviso/link de privacidade na página (dentro do formulário ou no conteúdo, fora do rodapé)", f"{p.rel}:{f['linha']}", "LGPD art. 9º")
    if not (ctx.raiz / "privacidade" / "index.html").exists():
        ctx.add("LGPD-02", "critico", "Página /privacidade/ não existe", "privacidade/index.html", "LGPD")


def cores_css(ctx):
    res = {}
    for nome, c in ctx.css.items():
        sem = re.sub(r"/\*.*?\*/", "", c, flags=re.S)
        for m in re.finditer(r"#[0-9a-fA-F]{3,8}\b", sem):
            res.setdefault(hexnorm(m.group(0)), set()).add(nome)
    return res


CAMPOS_EXCECAO_CANTO = ("seletor", "raio_px", "escopo", "justificativa", "aprovador", "data_aprovacao")
SELETOR_FECHADO = re.compile(r"[.#][\w-]+( [.#][\w-]+)*")  # só classes/ids, sem curingas, vírgulas nem tags soltas


def excecoes_validas(cfg):
    """Devolve (válidas, problemas). Exceção incompleta ou ampla demais NÃO vale."""
    ok, ruins = [], []
    for e in cfg["marca"].get("excecoes_cantos", []):
        faltam = [c for c in CAMPOS_EXCECAO_CANTO if not str(e.get(c, "")).strip()]
        if faltam:
            ruins.append((e, "campos ausentes: " + ", ".join(faltam)))
        elif not SELETOR_FECHADO.fullmatch(e["seletor"]):
            ruins.append((e, "seletor amplo demais (use só classes/ids, sem curingas, vírgulas ou tags)"))
        elif not isinstance(e["raio_px"], (int, float)) or e["raio_px"] <= cfg["marca"]["raio_maximo_px"]:
            ruins.append((e, "raio_px inválido"))
        else:
            ok.append(e)
    return ok, ruins


def excecao_de_canto_vale(ctx, seletor, raio):
    """A exceção vale só para o seletor EXATO e o raio EXATO aprovados; o uso é registrado no relatório."""
    for e in excecoes_validas(ctx.cfg)[0]:
        if seletor == e["seletor"] and raio == f"{e['raio_px']}px":
            ctx.excecoes_cantos_usadas.append({"seletor": seletor, "raio": raio, "origem": "estatico"})
            return True
    return False


def v_marca(ctx):
    for e, motivo in excecoes_validas(ctx.cfg)[1]:
        ctx.add("MARCA-04", "alto", f"Exceção de canto inválida ({e.get('seletor', '?')}): {motivo}", "tools/vwqs/config.json", "governança do protocolo")
    ctx.n("MARCA-04", len(ctx.cfg["marca"].get("excecoes_cantos", [])))
    m = ctx.cfg["marca"]
    ok = {hexnorm(c) for c in m["paleta_oficial"] + m["neutros_e_tons_toleraveis"]}
    ctx.n("MARCA-02", len(ctx.css))
    for cor, arqs in sorted(cores_css(ctx).items()):
        if cor not in ok:
            ctx.add("MARCA-02", "medio", f"Cor fora da paleta e dos tons autorizados: {cor}", ", ".join(sorted(arqs)), "padrão interno")
    for nome, c in ctx.css.items():
        sem = re.sub(r"/\*.*?\*/", "", c, flags=re.S)
        for fam in re.findall(r"font-family\s*:\s*([^;}]+)", sem):
            ctx.n("MARCA-01")
            for f in re.split(r",", fam):
                f = f.strip().strip("'\"").lower()
                if f and f not in m["familias_permitidas"]:
                    ctx.add("MARCA-01", "alto", f"Fonte fora do Manual de Marca: {f}", "assets/" + nome, "Manual de Marca")
        for src in re.findall(r"@font-face\s*{[^}]*?url\(['\"]?([^)'\"]+)", sem):
            if not src.startswith(("http", "data:")) and not (ctx.raiz / src.split("?")[0].lstrip("/")).exists() and not (ctx.raiz / "assets" / src.split("?")[0]).exists():
                ctx.add("MARCA-01", "alto", f"Arquivo de fonte não existe: {src}", "assets/" + nome)
        if "@font-face" in sem and "font-display" not in sem:
            ctx.add("DES-01", "medio", "@font-face sem font-display (risco de texto invisível)", "assets/" + nome, "Core Web Vitals")
        if nome == "identidade.css":
            vistos = set()
            for sel, corpo in re.findall(r"([^{}]+)\{([^{}]*)\}", sem):
                sel = " ".join(sel.split())
                for r in (x.strip() for x in re.findall(r"border-radius\s*:\s*([^;}]+)", corpo)):
                    ctx.n("MARCA-02")
                    nums = [float(x) for x in re.findall(r"(\d+(?:\.\d+)?)px", r)]
                    if r == "50%" or not nums or max(nums) <= m["raio_maximo_px"]:
                        continue
                    if excecao_de_canto_vale(ctx, sel, r):
                        continue
                    if (sel, r) not in vistos:
                        vistos.add((sel, r))
                        ctx.add("MARCA-02", "medio", f"Canto arredondado acima de {m['raio_maximo_px']}px ({r}) em `{sel}`; o máximo da identidade é arredondado até o limite do protocolo", "assets/" + nome, "padrão interno")
        vars_ = dict(re.findall(r"(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\b", sem))
        cinzas = set()
        for v in re.findall(r"(?<![\w-])color\s*:\s*(#[0-9a-fA-F]{3,8}|var\(--[\w-]+\))", sem):
            h = vars_.get(v[4:-1]) if v.startswith("var") else v
            if not h:
                continue
            h = hexnorm(h)
            r_, g_, b_ = (int(h[i:i + 2], 16) for i in (1, 3, 5))
            mx, mn = max(r_, g_, b_), min(r_, g_, b_)
            if 0x33 < mx < 0xE0 and (mx - mn) / mx < 0.30:
                cinzas.add(h)
        for h in sorted(cinzas):
            ctx.add("MARCA-02", "medio", f"Texto em cinza ({h}): perde destaque (regra do dono da marca)", "assets/" + nome, "padrão interno")
    for p in ctx.paginas:
        if p.rel == "404.html":
            continue
        ctx.n("MARCA-01")
        if not any("logo" in a.get("src", "") for a, _ in p.imgs):
            ctx.add("MARCA-01", "alto", "Página sem o logo da Voluen", p.rel, "Manual de Marca")
    home = next((p for p in ctx.paginas if p.rel == "index.html"), None)
    if home and not any(m["slogan"].split(" para ")[0] in re.sub(r"<[^>]+>", "", " ".join(t for _, t, _ in home.headings)) for _ in [0]):
        ctx.add("MARCA-01", "alto", "Slogan oficial não encontrado no título da página inicial", "index.html", "Manual de Marca")


def v_a11y(ctx):
    c = ctx.cfg["contraste"]
    for p in ctx.paginas:
        ctx.n("A11Y-01")
        html_el = p.tags("html")
        if not html_el or not html_el[0][0].get("lang", "").lower().startswith("pt"):
            ctx.add("A11Y-01", "alto", "Elemento html sem lang=pt-BR", p.rel, "WCAG 3.1.1")
        if not p.titulo.strip():
            ctx.add("A11Y-01", "alto", "Página sem <title>", p.rel, "WCAG 2.4.2")
        h1 = [h for h in p.headings if h[0] == 1]
        if len(h1) != 1:
            ctx.add("A11Y-01", "alto", f"A página tem {len(h1)} H1 (esperado: 1)", p.rel, "WCAG 1.3.1/2.4.6")
        nivel = 0
        for n, _, ln in p.headings:
            if nivel and n > nivel + 1:
                ctx.add("A11Y-03", "medio", f"Salto de título H{nivel}→H{n}", f"{p.rel}:{ln}", "WCAG 1.3.1 (técnica)")
            nivel = n
        for a, ln in p.imgs:
            ctx.n("A11Y-01")
            if "alt" not in a:
                ctx.add("A11Y-01", "alto", "Imagem sem atributo alt", f"{p.rel}:{ln}", "WCAG 1.1.1")
            if "width" not in a or "height" not in a:
                ctx.add("DES-01", "medio", "Imagem sem width/height (risco de CLS)", f"{p.rel}:{ln}", "Core Web Vitals")
        for tag, a, ln, envolvido in p.controles:
            ctx.n("A11Y-01")
            if not (envolvido or a.get("id") in p.labels_for or a.get("aria-label") or a.get("aria-labelledby") or a.get("title")):
                ctx.add("A11Y-01", "alto", f"Campo <{tag}> sem rótulo", f"{p.rel}:{ln}", "WCAG 1.3.1/3.3.2/4.1.2")
        for b in p.botoes:
            ctx.n("A11Y-01")
            if not (b["texto"].strip() or b["attrs"].get("aria-label")):
                ctx.add("A11Y-01", "alto", "Botão sem nome acessível", f"{p.rel}:{b['linha']}", "WCAG 4.1.2")
        for t in getattr(p, "links_texto", []):
            if t["tag"] == "a" and not (t["texto"].strip() or t["attrs"].get("aria-label")) and "<img" not in "":
                if not any(a.get("alt") for a, _ in p.imgs):
                    ctx.add("A11Y-01", "alto", "Link sem texto acessível", f"{p.rel}:{t['linha']}", "WCAG 2.4.4/4.1.2")
        tags = {t for t, _, _ in p.el}
        if "main" not in tags or "nav" not in tags:
            ctx.add("A11Y-01", "medio", "Falta landmark <main> ou <nav> (mecanismo de salto de blocos)", p.rel, "WCAG 2.4.1 (técnica ARIA11)")
        if not any(h.startswith("#") and "conte" in h.lower() for h, _, _ in p.links):
            ctx.n("A11Y-03")
            ctx.add("A11Y-03", "baixo", "Sem link 'pular para o conteúdo' (padrão interno; landmarks cobrem o requisito AA)", p.rel, "padrão interno")
    css = " ".join(ctx.css.values())
    ctx.n("A11Y-01")
    for m in re.finditer(r"([^{}]+)\{[^}]*outline\s*:\s*(none|0)\b[^}]*\}", css):
        seletor = m.group(1).strip()
        if ":focus" in seletor and "focus-visible" not in seletor and not re.search(re.escape(seletor.split(",")[0]) + r"[^{]*\{[^}]*(box-shadow|border|background|outline-offset)", css):
            ctx.add("A11Y-01", "alto", f"Foco removido sem alternativa visível: {seletor[:60]}", "assets/*.css", "WCAG 2.4.7")
    ctx.n("A11Y-03")
    if "prefers-reduced-motion" not in css and "animation" in css:
        ctx.add("A11Y-03", "medio", "Animações sem prefers-reduced-motion (padrão interno; WCAG 2.3.3 é AAA)", "assets/*.css", "padrão interno")
    ctx.n("A11Y-02", len(c["pares"]))
    for par in c["pares"]:
        r = razao(par["fg"], par["bg"])
        minimo = c["wcag_texto_grande_e_componentes"] if par.get("grande") else c["wcag_texto_normal"]
        if r < minimo:
            ctx.add("A11Y-02", "alto", f"Contraste {r:.2f}:1 abaixo do mínimo WCAG AA ({minimo}:1): {par['nome']}", "config.json/pares", "WCAG 1.4.3 (obrigatório)")
        elif not par.get("grande") and r < c["padrao_interno_voluen_texto_corrido"]:
            ctx.add("A11Y-02", "baixo", f"Contraste {r:.2f}:1 passa WCAG AA, mas fica abaixo do padrão interno {c['padrao_interno_voluen_texto_corrido']}:1 (não é exigência legal): {par['nome']}", "config.json/pares", "padrão interno")


def v_seo(ctx):
    cfg = ctx.cfg["seo"]
    for g in cfg["arquivos_google_obrigatorios"]:
        ctx.n("SEO-01")
        if not (ctx.raiz / g).exists():
            ctx.add("SEO-01", "critico", "Arquivo de verificação do Google removido (Search Console)", g, "SEO")
    rb = ctx.raiz / "robots.txt"
    ctx.n("SEO-01")
    if not rb.exists():
        ctx.add("SEO-01", "alto", "robots.txt ausente", "robots.txt")
    else:
        t = rb.read_text()
        if re.search(r"(?mi)^\s*Disallow:\s*/\s*$", t):
            ctx.add("SEO-01", "critico", "robots.txt bloqueia o site inteiro", "robots.txt")
        if "sitemap" not in t.lower():
            ctx.add("SEO-01", "medio", "robots.txt sem linha Sitemap", "robots.txt")
    sm = ctx.raiz / "sitemap.xml"
    locs = []
    if not sm.exists():
        ctx.add("SEO-01", "critico", "sitemap.xml ausente", "sitemap.xml")
    else:
        locs = re.findall(r"<loc>([^<]+)</loc>", sm.read_text())
    base = ctx.cfg["site_url"]
    titulos, descs = {}, {}
    for p in ctx.paginas:
        ctx.n("SEO-02")
        url = base + ctx.url_da(p.rel)
        noindex = "noindex" in (p.meta("content", "robots") or "")
        if p.rel != "404.html" and not noindex and url not in locs:
            ctx.add("SEO-01", "alto", "Página indexável fora do sitemap.xml", p.rel)
        t = p.titulo.strip()
        d = p.meta("content", "description") or ""
        if p.rel == "404.html":
            continue
        if not (cfg["titulo_min"] <= len(t) <= cfg["titulo_max"]):
            ctx.add("SEO-02", "alto", f"Título com {len(t)} caracteres (esperado {cfg['titulo_min']}-{cfg['titulo_max']})", p.rel)
        if not (cfg["descricao_min"] <= len(d) <= cfg["descricao_max"]):
            ctx.add("SEO-02", "alto", f"Descrição com {len(d)} caracteres (esperado {cfg['descricao_min']}-{cfg['descricao_max']})", p.rel)
        titulos.setdefault(t, []).append(p.rel)
        descs.setdefault(d, []).append(p.rel)
        can = next((a.get("href") for a, _ in p.tags("link") if a.get("rel") == "canonical"), None)
        if can != url:
            ctx.add("SEO-02", "alto", f"canonical ausente ou diferente de {url}", p.rel)
        for og in ("og:title", "og:description", "og:image"):
            if not p.meta("content", og, "property"):
                ctx.add("SEO-02", "medio", f"Falta {og}", p.rel)
        for s in p.scripts:
            if s["attrs"].get("type") == "application/ld+json":
                try:
                    j = json.loads(s["texto"])
                    if not (j.get("@type") or j.get("@graph")):
                        raise ValueError("sem @type")
                except Exception as e:
                    ctx.add("SEO-02", "alto", f"JSON-LD inválido: {e}", p.rel)
    for t, ps in titulos.items():
        if len(ps) > 1:
            ctx.add("SEO-02", "alto", "Título duplicado entre páginas (canibalização)", ", ".join(ps))
    for d, ps in descs.items():
        if len(ps) > 1:
            ctx.add("SEO-02", "medio", "Descrição duplicada entre páginas", ", ".join(ps))
    for u in locs:
        ctx.n("SEO-02")
        rel = u.replace(base, "").strip("/")
        alvo = ctx.raiz / rel / "index.html" if rel else ctx.raiz / "index.html"
        if not alvo.exists():
            ctx.add("SEO-01", "alto", f"Sitemap lista página inexistente: {u}", "sitemap.xml")


def v_desempenho(ctx):
    b = ctx.cfg["desempenho"]["orcamento_kb"]
    kb = lambda p: p.stat().st_size / 1024
    for p in ctx.paginas:
        ctx.n("DES-01")
        if kb(p.caminho) > b["html_por_pagina"]:
            ctx.add("DES-01", "alto", f"HTML com {kb(p.caminho):.0f} KB (orçamento {b['html_por_pagina']} KB)", p.rel, "Core Web Vitals")
    for tipo, chave, d in (("CSS", "css_total", ctx.css), ("JS", "js_total", ctx.js)):
        ctx.n("DES-01")
        tot = sum(len(v.encode()) for v in d.values()) / 1024
        if tot > b[chave]:
            ctx.add("DES-01", "alto", f"{tipo} total {tot:.0f} KB (orçamento {b[chave]} KB)", "assets/", "Core Web Vitals")
    for f in sorted((ctx.raiz / "img").glob("*")) if (ctx.raiz / "img").is_dir() else []:
        ctx.n("DES-01")
        if kb(f) > b["imagem_unitaria_alto"]:
            ctx.add("DES-01", "alto", f"Imagem com {kb(f):.0f} KB (limite {b['imagem_unitaria_alto']} KB)", "img/" + f.name, "Core Web Vitals")
        elif kb(f) > b["imagem_unitaria_aviso"]:
            ctx.add("DES-01", "medio", f"Imagem com {kb(f):.0f} KB (aviso acima de {b['imagem_unitaria_aviso']} KB)", "img/" + f.name, "Core Web Vitals")
    ttf = sorted(f.name for f in (ctx.raiz / "fontes").glob("*.ttf")) if (ctx.raiz / "fontes").is_dir() else []
    ctx.n("DES-01", len(ttf))
    if ttf:
        ctx.add("DES-01", "baixo", f"{len(ttf)} fontes em TTF; WOFF2 é bem menor (mudança técnica; exige autorização por tocar nos ativos de marca)", "fontes/", "Core Web Vitals")
    fontes = sum(f.stat().st_size for f in (ctx.raiz / "fontes").glob("*")) / 1024 if (ctx.raiz / "fontes").is_dir() else 0
    ctx.n("DES-01")
    if fontes > b["fontes_total"]:
        ctx.add("DES-01", "medio", f"Fontes somam {fontes:.0f} KB (orçamento {b['fontes_total']} KB)", "fontes/")


def v_regressao(ctx):
    inv = ctx.dados / "inventario.json"
    ctx.n("REG-01")
    if not inv.exists():
        ctx.add("REG-01", "critico", "dados/inventario.json ausente (sem ele não há como provar que nada foi perdido)", "tools/vwqs/dados")
        return
    d = json.loads(inv.read_text())
    atuais = {ctx.url_da(p.rel): p for p in ctx.paginas}
    for url in d["paginas"]:
        ctx.n("REG-01")
        if url not in atuais:
            ctx.add("REG-01", "critico", f"Página existente foi removida: {url}", url)
    for url in atuais:
        if url not in d["paginas"] and url != "/404.html":
            ctx.add("REG-01", "baixo", f"Página nova fora do inventário (atualize com --gerar-inventario): {url}", url)
    for rel in d["arquivos_obrigatorios"]:
        ctx.n("REG-01")
        if not (ctx.raiz / rel).exists():
            ctx.add("REG-01", "critico", f"Arquivo obrigatório ausente: {rel}", rel)
    home = atuais.get("/")
    if home:
        menu = [h for h, _, _ in home.links]
        for url in d["menu"]:
            ctx.n("REG-01")
            if url not in menu:
                ctx.add("REG-01", "critico", f"Item de menu/link principal removido: {url}", "/")
    for url, frases in d["frases_obrigatorias"].items():
        p = atuais.get(url)
        if not p:
            continue
        txt = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", p.caminho.read_text(encoding="utf-8")))
        for fr in frases:
            ctx.n("REG-01")
            if fr not in txt:
                ctx.add("REG-01", "critico", f"Frase obrigatória sumiu: “{fr}”", url)
    for url, links in d["links_obrigatorios"].items():
        p = atuais.get(url)
        for h in links:
            ctx.n("REG-01")
            if p and h not in [x for x, _, _ in p.links]:
                ctx.add("REG-01", "critico", f"Link obrigatório removido: {h}", url)
    for url, campos in d["formularios"].items():
        p = atuais.get(url)
        if not p:
            continue
        nomes = [c for f in p.forms for c in f["campos"]]
        for c in campos:
            ctx.n("REG-01")
            if c not in nomes:
                ctx.add("REG-01", "critico", f"Campo de formulário removido: {c}", url)


def v_conteudo(ctx):
    cfg = ctx.cfg["conteudo"]
    for p in ctx.paginas:
        txt = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", p.caminho.read_text(encoding="utf-8"))).lower()
        for pad in cfg["afirmacoes_proibidas"]:
            ctx.n("CONT-01")
            for m in re.finditer(pad, txt):
                antes = txt[max(0, m.start() - 45):m.start()]
                if re.search(r"\b(não|nao|sem|nunca|ainda não|nem)\b", antes):
                    continue
                ctx.add("CONT-01", "critico", f"Afirmação proibida/não comprovada: “{m.group(0)}”", p.rel, "regra do dono (credibilidade)")
        for r in cfg["revisar_conteudo"]:
            ctx.n("CONT-02")
            if r["texto"] in txt:
                ctx.add("CONT-02", r["severidade"], f"“{r['texto']}”: {r['motivo']}", p.rel)


def v_governanca(ctx):
    ctx.n("GOV-01")
    arq = ctx.dados / "excecoes.json"
    ctx.dispensas, ctx.dispensas_invalidas = [], []
    if not arq.exists():
        return
    hoje = ctx.hoje
    for e in json.loads(arq.read_text()).get("dispensas", []):
        faltam = [k for k in ("id", "justificativa", "aprovador", "prazo") if not str(e.get(k, "")).strip()]
        try:
            prazo = datetime.date.fromisoformat(e.get("prazo", ""))
        except Exception:
            prazo = None
        if faltam or not prazo:
            ctx.dispensas_invalidas.append((e, "campos obrigatórios ausentes ou prazo inválido: " + ", ".join(faltam or ["prazo"])))
        elif prazo < hoje:
            ctx.dispensas_invalidas.append((e, f"prazo vencido em {prazo.isoformat()}"))
        else:
            ctx.dispensas.append(e)
    for e, motivo in ctx.dispensas_invalidas:
        ctx.add("GOV-01", "alto", f"Dispensa inválida de {e.get('id', '?')}: {motivo}", "tools/vwqs/dados/excecoes.json", "governança")


VERIFICADORES = [v_build, v_codigo, v_links, v_seguranca, v_workflows, v_lgpd, v_marca, v_a11y, v_seo, v_desempenho, v_regressao, v_conteudo, v_governanca]


# ---------------------------------------------------------------- execução
def aplicar_dispensas(ctx):
    for a in ctx.achados:
        a["dispensado"] = None
        if a["id"] == "GOV-01":
            continue
        for e in ctx.dispensas:
            if e["id"] == a["id"] and e.get("escopo", "") in a["onde"]:
                if a["severidade"] == "critico":
                    ctx.add("GOV-01", "alto", f"Dispensa de {a['id']} ignorada: problema crítico não pode ser dispensado", "excecoes.json", "governança")
                else:
                    a["dispensado"] = e
    return ctx


def carregar_json(p):
    return json.loads(pathlib.Path(p).read_text(encoding="utf-8"))


def run(raiz, dados=None, hoje=None, navegador=None, cfg=None):
    raiz = pathlib.Path(raiz).resolve()
    cfg = cfg or carregar_json(AQUI / "config.json")
    dados = pathlib.Path(dados) if dados else raiz / "tools" / "vwqs" / "dados"
    ctx = Ctx(raiz, cfg, dados)
    ctx.hoje = hoje or datetime.datetime.now(datetime.timezone.utc).date()
    ctx.navegador_executado = False
    ctx.excecoes_cantos_nav = {}
    for v in VERIFICADORES:
        v(ctx)
    if navegador:
        nav = carregar_json(navegador)
        ctx.navegador_executado = True
        ctx.navegador_meta = nav.get("meta", {})
        ctx.excecoes_cantos_nav = nav.get("meta", {}).get("excecoes_de_canto_aplicadas", {})
        for k, n in nav.get("executados", {}).items():
            ctx.n(k, n)
        ctx.achados += nav.get("achados", [])
    aplicar_dispensas(ctx)
    return ctx


def veredito(ctx):
    bloqueantes = [a for a in ctx.achados if a["severidade"] in ("critico", "alto") and not a.get("dispensado")]
    return not bloqueantes, bloqueantes


def git_info(raiz):
    def g(*a):
        try:
            return subprocess.run(["git", *a], cwd=raiz, capture_output=True, text=True).stdout.strip()
        except Exception:
            return ""
    sha = g("rev-parse", "HEAD")
    sujo = bool(g("status", "--porcelain"))
    return (sha[:12] + (" + alterações não commitadas" if sujo else "")) if sha else "indisponível (sem git)"


LIMITES = [
    "Verificação estática e de laboratório: não substitui teste manual com leitor de tela (NVDA/VoiceOver), navegação só por teclado nem revisão jurídica.",
    "Contraste sobre gradiente/imagem não é calculado automaticamente; os pares da marca são avaliados por valor e, no navegador, apenas sobre fundo sólido.",
    "WCAG 2.2 AA tem critérios que exigem julgamento humano (por exemplo 2.4.11 foco não obscurecido, 3.3.7 entrada redundante, 3.2.6 ajuda consistente); aqui são verificados só os automatizáveis.",
    "Desempenho: LCP/CLS medidos em laboratório (máquina de desenvolvimento, sem condição real de rede/aparelho). Métricas de usuários reais (CrUX/Search Console) NÃO são coletadas por este protocolo.",
    "SEO: valida a estrutura técnica; não mede ranking, indexação real nem canibalização com dados do Search Console.",
    "LGPD: detecta coleta e rastreadores técnicos; a adequação jurídica (base legal, texto da política, encarregado) exige revisão humana.",
    "Cadeia de dependências: verifica os workflows e arquivos do repositório; não consulta bases de vulnerabilidades externas nem as configurações da conta GitHub (proteção de branch, secret scanning), que dependem de ajuste manual/plano.",
    "Disponibilidade em produção (monitor.py) só pode ser verificada em execução com acesso à internet.",
]


def relatorio(ctx, raiz):
    aprovado, bloq = veredito(ctx)
    por = {s: [a for a in ctx.achados if a["severidade"] == s] for s in SEVS}
    L = []
    L.append(f"# Relatório VWQS {ctx.cfg['versao_protocolo']} — {'APROVADO' if aprovado else 'REPROVADO'}")
    L.append("")
    L.append(f"- **Data (UTC):** {datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M')}")
    L.append(f"- **Commit analisado:** {git_info(raiz)}")
    L.append(f"- **Protocolo:** {ctx.cfg['nome']} versão {ctx.cfg['versao_protocolo']} (config sha256 {hashlib.sha256((AQUI / 'config.json').read_bytes()).hexdigest()[:10]})")
    L.append(f"- **Páginas analisadas:** {len(ctx.paginas)}")
    L.append(f"- **Verificação de navegador (resoluções/capturas/LCP):** {'executada — ' + json.dumps(ctx.navegador_meta, ensure_ascii=False) if ctx.navegador_executado else 'NÃO EXECUTADA nesta rodada'}")
    L.append("")
    L.append("## Resumo por gravidade")
    L.append("| Gravidade | Total | Sem dispensa | Efeito |")
    L.append("|---|---|---|---|")
    efeito = {"critico": "bloqueia sempre", "alto": "bloqueia, salvo dispensa válida", "medio": "registrado", "baixo": "registrado"}
    for s in reversed(SEVS):
        L.append(f"| {NOME_SEV[s]} | {len(por[s])} | {len([a for a in por[s] if not a.get('dispensado')])} | {efeito[s]} |")
    L.append("")
    L.append("## Verificações executadas")
    L.append("| ID | Categoria | Itens inspecionados | Problemas | Origem |")
    L.append("|---|---|---|---|---|")
    for id, meta in CHECKS.items():
        n = ctx.exec.get(id)
        achados = [a for a in ctx.achados if a["id"] == id]
        if n is None and meta["origem"] == "navegador":
            L.append(f"| {id} | {meta['categoria']} | — | — | navegador: NÃO EXECUTADA |")
        else:
            L.append(f"| {id} | {meta['categoria']} | {n or 0} | {len(achados)} | {meta['origem']} |")
    L.append("")
    L.append("## Problemas encontrados")
    for s in reversed(SEVS):
        if not por[s]:
            continue
        L.append(f"### {NOME_SEV[s]} ({len(por[s])})")
        for a in por[s]:
            disp = f" — **dispensado** por {a['dispensado']['aprovador']} até {a['dispensado']['prazo']}: {a['dispensado']['justificativa']}" if a.get("dispensado") else ""
            L.append(f"- `{a['id']}` {a['mensagem']} — `{a['onde']}` — *{a['norma']}*{disp}")
        L.append("")
    if not any(por.values()):
        L.append("Nenhum problema encontrado pelas verificações executadas.")
        L.append("")
    L.append("## Exceções aprovadas (separadas dos apontamentos)")
    validas = excecoes_validas(ctx.cfg)[0]
    if validas:
        for e in validas:
            est = sum(1 for u in ctx.excecoes_cantos_usadas if u["seletor"] == e["seletor"])
            nav_ = ctx.excecoes_cantos_nav.get(e["seletor"], 0) if ctx.navegador_executado else "não executado nesta rodada"
            L.append(f"- Canto de {e['raio_px']}px em `{e['seletor']}`, aprovado por {e['aprovador']} em {e['data_aprovacao']}. Escopo: {e['escopo']} Justificativa: {e['justificativa']} Aplicações nesta rodada: estático {est}, navegador {nav_}.")
    else:
        L.append("Nenhuma exceção de canto ativa.")
    L.append("")
    L.append("## Dispensas")
    if ctx.dispensas:
        for e in ctx.dispensas:
            L.append(f"- `{e['id']}` válida até {e['prazo']}, aprovada por {e['aprovador']}: {e['justificativa']}")
    else:
        L.append("Nenhuma dispensa ativa.")
    L.append("")
    L.append("## Correções necessárias para aprovar")
    if bloq:
        for a in bloq:
            L.append(f"- [{NOME_SEV[a['severidade']]}] {a['id']}: {a['mensagem']} ({a['onde']})")
    else:
        L.append("Nenhuma. (Aprovação significa que as verificações listadas passaram, não conformidade integral.)")
    L.append("")
    L.append("## Limitações desta verificação")
    for l in LIMITES:
        L.append(f"- {l}")
    return "\n".join(L) + "\n"


def gerar_inventario(raiz, dados):
    ctx = Ctx(raiz, carregar_json(AQUI / "config.json"), dados)
    atuais = {ctx.url_da(p.rel): p for p in ctx.paginas}
    home = atuais["/"]
    inv = {
        "paginas": sorted(u for u in atuais),
        "arquivos_obrigatorios": ["CNAME", "robots.txt", "sitemap.xml", "favicon-32.png", "apple-touch-icon.png", "logo-branco.svg", "logo-cor.svg", "og-voluen-v2.jpg"] + ctx.cfg["seo"]["arquivos_google_obrigatorios"],
        "menu": sorted({h for h, _, _ in home.links if h.startswith("/") and h.count("/") <= 2 and h != "/" and "#" not in h}),
        "frases_obrigatorias": {"/": [ctx.cfg["marca"]["slogan"].split(" para ")[0], "Voluen Alerta", "Protótipo funcional em fase de validação"]},
        "links_obrigatorios": {"/": ["https://imperatriz.voluen.com.br/"]},
        "formularios": {u: sorted({c for f in p.forms for c in f["campos"]}) for u, p in atuais.items() if p.forms},
    }
    dados.mkdir(parents=True, exist_ok=True)
    (dados / "inventario.json").write_text(json.dumps(inv, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return inv


def gerar_integridade(raiz, dados):
    arqs = [p for p in list((raiz / "fontes").glob("*")) + [raiz / n for n in ("logo-branco.svg", "logo-cor.svg", "favicon-32.png", "apple-touch-icon.png", "og-voluen-v2.jpg")] if p.exists()]
    man = {"sha256": {p.relative_to(raiz).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(arqs)}}
    dados.mkdir(parents=True, exist_ok=True)
    (dados / "integridade.json").write_text(json.dumps(man, indent=2) + "\n", encoding="utf-8")


def comparar(base, pr):
    b, p = carregar_json(base), carregar_json(pr)
    ordem = {s: i for i, s in enumerate(SEVS)}
    erros = []
    for id, m in b["checks"].items():
        if id not in p["checks"]:
            erros.append(f"verificação removida: {id}")
        elif ordem[p["checks"][id]["severidade_max"]] < ordem[m["severidade_max"]]:
            erros.append(f"gravidade rebaixada em {id}: {m['severidade_max']} -> {p['checks'][id]['severidade_max']}")
    if p["config"]["resolucoes"] != b["config"]["resolucoes"] and set(b["config"]["resolucoes"]) - set(p["config"]["resolucoes"]):
        erros.append("resoluções de teste removidas")
    for k in ("wcag_texto_normal", "wcag_texto_grande_e_componentes"):
        if p["config"]["contraste"][k] < b["config"]["contraste"][k]:
            erros.append(f"limite WCAG afrouxado: {k}")
    return erros


def listar():
    cfg = carregar_json(AQUI / "config.json")
    return {"versao": cfg["versao_protocolo"], "checks": CHECKS,
            "config": {"resolucoes": cfg["resolucoes"], "contraste": cfg["contraste"]}}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--site", default=str(AQUI.parent.parent))
    ap.add_argument("--dados")
    ap.add_argument("--saida")
    ap.add_argument("--json")
    ap.add_argument("--navegador")
    ap.add_argument("--listar", action="store_true")
    ap.add_argument("--comparar", nargs=2, metavar=("BASE", "PR"))
    ap.add_argument("--gerar-inventario", action="store_true")
    ap.add_argument("--gerar-integridade", action="store_true")
    a = ap.parse_args()
    raiz = pathlib.Path(a.site).resolve()
    dados = pathlib.Path(a.dados) if a.dados else raiz / "tools" / "vwqs" / "dados"
    if a.listar:
        print(json.dumps(listar(), ensure_ascii=False, indent=1))
        return 0
    if a.comparar:
        erros = comparar(*a.comparar)
        for e in erros:
            print("CRÍTICO (protocolo enfraquecido):", e)
        print("Protocolo preservado." if not erros else "")
        return 1 if erros else 0
    if a.gerar_inventario:
        gerar_inventario(raiz, dados)
        print("inventario.json atualizado")
        return 0
    if a.gerar_integridade:
        gerar_integridade(raiz, dados)
        print("integridade.json atualizado")
        return 0
    ctx = run(raiz, dados, navegador=a.navegador)
    rel = relatorio(ctx, raiz)
    if a.saida:
        pathlib.Path(a.saida).write_text(rel, encoding="utf-8")
    if a.json:
        pathlib.Path(a.json).write_text(json.dumps({"achados": ctx.achados, "excecoes_cantos_usadas": ctx.excecoes_cantos_usadas}, ensure_ascii=False, indent=1, default=str))
    print(rel)
    return 0 if veredito(ctx)[0] else 1


if __name__ == "__main__":
    sys.exit(main())
