#!/usr/bin/env python3
"""VWQS - monitoramento de produção (somente biblioteca padrão; gratuito via GitHub Actions).

Verifica: disponibilidade, certificado SSL, páginas do sitemap, app do Voluen Alerta,
canais de contato (formulário e e-mail) e e-mail do domínio (MX, se `dig` existir).
Uso: python3 tools/vwqs/monitor.py [--base https://voluen.com.br]
Saída 1 se houver falha crítica (a Action falha e o GitHub avisa por e-mail quem editou o agendamento).
"""
import argparse, datetime, os, re, shutil, socket, ssl, subprocess, sys, time, urllib.request
from urllib.parse import urlparse

SLOGAN = "Tecnologia e inteligência"
APP = "https://imperatriz.voluen.com.br/"


def baixar(url, tentativas=3, timeout=15):
    ultimo = None
    for i in range(tentativas):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "VWQS-monitor/1.0"})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.status, r.read().decode("utf-8", errors="replace"), r.geturl()
        except urllib.error.HTTPError as e:
            return e.code, "", url
        except Exception as e:  # rede instável: tenta de novo antes de alarmar
            ultimo = e
            time.sleep(2 * (i + 1))
    return 0, str(ultimo), url


def dias_certificado(host):
    ctx = ssl.create_default_context()
    with socket.create_connection((host, 443), timeout=15) as s, ctx.wrap_socket(s, server_hostname=host) as t:
        fim = datetime.datetime.strptime(t.getpeercert()["notAfter"], "%b %d %H:%M:%S %Y %Z")
    return (fim - datetime.datetime.utcnow()).days


def verificar(base, checar_ssl=True, checar_app=True, checar_mx=True):
    res = []  # (nivel, mensagem)  nivel: ok | aviso | critico
    st, corpo, _ = baixar(base + "/")
    if st != 200:
        res.append(("critico", f"Página inicial indisponível (status {st})"))
        return res
    res.append(("ok", "Página inicial responde 200"))
    if SLOGAN not in corpo:
        res.append(("critico", "Página inicial no ar, mas sem o slogan esperado (conteúdo errado ou página de erro)"))
    if checar_ssl:
        host = urlparse(base).netloc
        try:
            d = dias_certificado(host)
            res.append(("critico" if d < 7 else "aviso" if d < 21 else "ok", f"Certificado SSL expira em {d} dias"))
        except Exception as e:
            res.append(("critico", f"Falha ao validar o certificado SSL: {e}"))
    st, sm, _ = baixar(base + "/sitemap.xml")
    urls = re.findall(r"<loc>([^<]+)</loc>", sm) if st == 200 else []
    if not urls:
        res.append(("critico", f"sitemap.xml indisponível ou vazio (status {st})"))
    for u in urls:
        caminho = urlparse(u).path
        s, _, _ = baixar(base + caminho)
        res.append(("ok" if s == 200 else "critico", f"{caminho or '/'} -> {s}"))
    st, contato, _ = baixar(base + "/contato/")
    if st == 200:
        if 'id="formulario"' not in contato or "wa.me" not in contato:
            res.append(("critico", "Formulário de contato (WhatsApp) ausente na página de contato"))
        if "contato@voluen.com.br" not in contato:
            res.append(("aviso", "E-mail contato@voluen.com.br não aparece na página de contato"))
    if checar_app:
        s, _, _ = baixar(APP)
        res.append(("ok" if s == 200 else "aviso", f"App Voluen Alerta ({APP}) -> {s}"))
    if checar_mx and shutil.which("dig"):
        out = subprocess.run(["dig", "+short", "MX", "voluen.com.br"], capture_output=True, text=True, timeout=20).stdout.strip()
        res.append(("ok" if out else "critico", "MX do domínio (e-mail): " + (out.replace("\n", "; ") or "AUSENTE")))
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="https://voluen.com.br")
    a = ap.parse_args()
    local = a.base.startswith("http://")
    res = verificar(a.base.rstrip("/"), checar_ssl=not local, checar_app=not local, checar_mx=not local)
    linhas = [f"# Monitoramento VWQS — {datetime.datetime.now(datetime.timezone.utc):%Y-%m-%d %H:%M} UTC", ""]
    marca = {"ok": "OK", "aviso": "AVISO", "critico": "FALHA"}
    linhas += [f"- **{marca[n]}** {m}" for n, m in res]
    txt = "\n".join(linhas)
    print(txt)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8").write(txt + "\n")
    return 1 if any(n == "critico" for n, _ in res) else 0


if __name__ == "__main__":
    sys.exit(main())
