#!/usr/bin/env node
// VWQS - checagem de navegador (Playwright). Uso:
//   NODE_PATH=$(npm root -g) node tools/vwqs/navegador.js --saida n.json --capturas pasta
// Sobe um servidor local estático, testa 6 resoluções e grava achados no formato do qa.py.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const { decidirCanto } = require('./excecoes.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const RAIZ = path.resolve(arg('site', path.join(__dirname, '..', '..')));
const SAIDA = arg('saida', 'vwqs-navegador.json');
const CAP = arg('capturas', 'vwqs-capturas');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const LARG = CFG.resolucoes;
const MEDIDAS = LARG.filter(w => CFG.resolucoes_com_captura_completa.includes(w)); // toque, contraste, cantos, LCP/CLS
const achados = [], exec = {}, excecoesAplicadas = {};
const n = (id, q = 1) => { exec[id] = (exec[id] || 0) + q; };
const add = (id, severidade, mensagem, onde, norma = 'boa prática') => achados.push({ id, severidade, mensagem, onde, norma });

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.xml': 'application/xml', '.txt': 'text/plain' };
const servidor = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(RAIZ, p);
  if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

function paginas() {
  const out = [];
  (function ler(d, rel) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (['.git', 'tools', '.github', 'node_modules', '_site', 'fontes', 'img', 'assets'].includes(e.name) && !rel) continue;
      if (e.isDirectory()) ler(path.join(d, e.name), rel + e.name + '/');
      else if (e.name === 'index.html') out.push('/' + rel);
    }
  })(RAIZ, '');
  return out.sort();
}

const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const razao = (a, b) => { let x = lum(a), y = lum(b); if (x < y) [x, y] = [y, x]; return (x + 0.05) / (y + 0.05); };

(async () => {
  await new Promise(r => servidor.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + servidor.address().port;
  const navegador = await chromium.launch();
  const pags = paginas();
  fs.mkdirSync(CAP, { recursive: true });
  let capturas = 0;
  for (const w of LARG) {
    const mobile = w <= 768;
    const ctx = await navegador.newContext({ viewport: { width: w, height: w <= 390 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: w <= 390, hasTouch: w <= 390 });
    for (const url of pags) {
      const page = await ctx.newPage();
      const erros = [];
      page.on('pageerror', e => erros.push('exceção: ' + e.message));
      page.on('console', m => { if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) erros.push('console: ' + m.text()); });
      page.on('requestfailed', r => { if (r.url().startsWith(base)) erros.push('recurso local falhou: ' + r.url().replace(base, '')); });
      page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) erros.push(`HTTP ${r.status()}: ${r.url().replace(base, '')}`); });
      const medir = MEDIDAS.includes(w);
      if (medir) {
        await page.addInitScript(() => {
          window.__vw = { lcp: 0, cls: 0 };
          new PerformanceObserver(l => { for (const e of l.getEntries()) window.__vw.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vw.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
        });
        if (mobile) { const c = await ctx.newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 }); }
      }
      await page.goto(base + url, { waitUntil: 'load' });
      await page.waitForTimeout(medir ? 2500 : 800);
      const onde = `${url} @${w}px`;
      // NAV-01: rolagem horizontal
      n('NAV-01');
      const ov = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      if (ov.sw > ov.iw + 1) add('NAV-01', 'alto', `Rolagem horizontal (conteúdo ${ov.sw}px > janela ${ov.iw}px)`, onde, 'WCAG 1.4.10 (reflow)');
      n('NAV-02');
      [...new Set(erros)].slice(0, 3).forEach(e => add('NAV-02', 'alto', e, onde));
      if (medir) {
        const vw = await page.evaluate(() => window.__vw);
        n('NAV-04');
        const L = CFG.desempenho.laboratorio;
        if (vw.lcp > L.lcp_ms_alto) add('NAV-04', 'alto', `LCP de laboratório ${Math.round(vw.lcp)} ms (limite ${L.lcp_ms_alto} ms; ${mobile ? 'CPU 4x + rede ~1,6 Mbps' : 'sem limitação'})`, onde, 'Core Web Vitals (laboratório)');
        else if (vw.lcp > L.lcp_ms_medio) add('NAV-04', 'medio', `LCP de laboratório ${Math.round(vw.lcp)} ms (próximo do limite)`, onde, 'Core Web Vitals (laboratório)');
        if (vw.cls > L.cls_alto) add('NAV-04', 'alto', `CLS de laboratório ${vw.cls.toFixed(3)} (limite ${L.cls_alto})`, onde, 'Core Web Vitals (laboratório)');
        else if (vw.cls > L.cls_medio) add('NAV-04', 'medio', `CLS de laboratório ${vw.cls.toFixed(3)}`, onde, 'Core Web Vitals (laboratório)');
        exec['_lab'] = (exec['_lab'] || []).concat([[onde, Math.round(vw.lcp), +vw.cls.toFixed(3)]]);
        // força as animações de entrada terminarem antes das medidas de cor
        await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
        await page.waitForTimeout(1500);
        // NAV-03: alvos de toque
        n('NAV-03');
        const alvos = await page.evaluate(() => {
          const res = { wcag: [], interno: [] };
          const lista = [];
          for (const el of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary')) {
            const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
            if (!r.width || !r.height || cs.visibility === 'hidden' || el.closest('[hidden]') || el.getAttribute('aria-hidden') === 'true' || (el.tabIndex === -1 && el.tagName === 'INPUT')) continue;
            const bloco = el.closest('p,li,dd,figcaption');
            const emLinha = el.tagName === 'A' && bloco && (bloco.textContent.length - el.textContent.length) > 20; // exceção WCAG 2.5.8: alvo em linha no texto
            lista.push({ el, r, emLinha, txt: (el.textContent || el.getAttribute('aria-label') || el.name || el.tagName).trim().slice(0, 30) });
          }
          const cruza = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
          for (const t of lista) {
            if (t.r.width >= 24 && t.r.height >= 24) { if ((t.r.width < 44 || t.r.height < 44) && !t.emLinha && t.el.tagName !== 'A') res.interno.push(t.txt); continue; }
            if (t.emLinha) continue;
            // exceção de espaçamento (WCAG 2.5.8): quadrado de 24 px centrado no alvo não pode tocar outro alvo
            const cx = t.r.left + t.r.width / 2, cy = t.r.top + t.r.height / 2;
            const q = { left: cx - 12, right: cx + 12, top: cy - 12, bottom: cy + 12 };
            const toca = lista.some(o => o !== t && (cruza(q, o.r) || (o.r.width < 24 || o.r.height < 24) && cruza(q, { left: o.r.left + o.r.width / 2 - 12, right: o.r.left + o.r.width / 2 + 12, top: o.r.top + o.r.height / 2 - 12, bottom: o.r.top + o.r.height / 2 + 12 })));
            if (toca) res.wcag.push(t.txt);
          }
          return res;
        });
        if (alvos.wcag.length) add('NAV-03', 'alto', `${alvos.wcag.length} alvo(s) menor(es) que 24x24 px: ${[...new Set(alvos.wcag)].slice(0, 5).join(' | ')}`, onde, 'WCAG 2.5.8 (obrigatório AA)');
        if (alvos.interno.length && mobile) add('NAV-03', 'baixo', `${alvos.interno.length} controle(s) com menos de 44 px (padrão interno): ${[...new Set(alvos.interno)].slice(0, 5).join(' | ')}`, onde, 'padrão interno');
        // NAV-05: contraste computado em fundos sólidos
        n('NAV-05');
        const cs = await page.evaluate(() => {
          const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).map(Number); return { c: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
          const falhas = {}; let avaliados = 0, ignorados = 0;
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const vistos = new Set();
          while (walker.nextNode()) {
            const t = walker.currentNode; if (!t.textContent.trim()) continue;
            const el = t.parentElement; if (vistos.has(el)) continue; vistos.add(el);
            const st = getComputedStyle(el); const r = el.getBoundingClientRect();
            if (!r.width || st.visibility === 'hidden' || st.display === 'none' || el.closest('[hidden]') || el.closest('svg')) continue;
            let fg = parse(st.color); if (!fg) continue;
            let bg = null, grad = false;
            for (let a = el; a; a = a.parentElement) {
              const s = getComputedStyle(a);
              if (s.backgroundImage && s.backgroundImage !== 'none') { grad = true; break; }
              const b = parse(s.backgroundColor);
              if (b && b.a > 0.99) { bg = b.c; break; }
            }
            if (grad || !bg) { ignorados++; continue; }
            const mix = fg.c.map((v, i) => Math.round(v * fg.a + bg[i] * (1 - fg.a)));
            avaliados++;
            const size = parseFloat(st.fontSize), bold = parseInt(st.fontWeight) >= 700;
            const grande = size >= 24 || (size >= 18.66 && bold);
            falhas[mix.join() + '|' + bg.join() + '|' + (grande ? 1 : 0)] = falhas[mix.join() + '|' + bg.join() + '|' + (grande ? 1 : 0)] || { mix, bg, grande, amostra: (el.className ? el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0] : el.tagName.toLowerCase()) + ': ' + t.textContent.trim().slice(0, 25), n: 0 };
            falhas[mix.join() + '|' + bg.join() + '|' + (grande ? 1 : 0)].n++;
          }
          return { falhas: Object.values(falhas), avaliados, ignorados };
        });
        exec['NAV-05'] += cs.avaliados;
        for (const f of cs.falhas) {
          const r = razao(f.mix, f.bg);
          if (r < (f.grande ? 3 : 4.5)) add('NAV-05', 'alto', `Contraste ${r.toFixed(2)}:1 (mín. ${f.grande ? 3 : 4.5}:1) em “${f.amostra}” (${f.n} trecho(s))`, onde, 'WCAG 1.4.3 (obrigatório AA)');
          else if (!f.grande && r < CFG.contraste.padrao_interno_voluen_texto_corrido && f.n > 0) { /* padrão interno é avaliado por par no qa.py; aqui só falhas WCAG */ }
        }
        exec['_contraste_ignorados'] = (exec['_contraste_ignorados'] || 0) + cs.ignorados;
        // MARCA-03: cantos efetivos
        n('MARCA-03');
        const EXC = CFG.marca.excecoes_cantos || [];
        const brutos = await page.evaluate((exc) => {
          const out = [];
          for (const el of document.querySelectorAll('body *')) {
            const s = getComputedStyle(el); const r = parseFloat(s.borderTopLeftRadius);
            if (r > 0 && s.borderTopLeftRadius.indexOf('%') < 0) {
              const k = el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '');
              out.push({ k, r, v: s.borderTopLeftRadius, casa: exc.map(e => el.matches(e.seletor)) });
            }
          }
          return out;
        }, EXC);
        const raios = {};
        for (const b of brutos) {
          const d = decidirCanto(b.r, b.casa, EXC, CFG.marca.raio_maximo_px);
          if (d.tipo === 'achado') raios[b.k] = b.v;
          else if (d.tipo === 'excecao') { const sel = EXC[d.indice].seletor; excecoesAplicadas[sel] = (excecoesAplicadas[sel] || 0) + 1; }
        }
        Object.entries(raios).slice(0, 6).forEach(([k, v]) => add('MARCA-03', 'medio', `Canto arredondado efetivo ${v} em ${k} (acima do limite de cantos arredondados da identidade)`, onde, 'padrão interno'));
      }
      // capturas de evidência (sem repetir: home em todas as larguras; demais só em 390 e 1440)
      if (url === '/' || MEDIDAS.includes(w)) {
        await page.evaluate(() => { document.querySelectorAll('.rv').forEach(e => e.classList.add('ok')); const nv = document.getElementById('nav'); if (nv) nv.style.position = 'static'; });
        await page.waitForTimeout(500);
        const nome = (url === '/' ? 'inicio' : url.replace(/\//g, '')) + '-' + w + '.png';
        await page.screenshot({ path: path.join(CAP, nome), fullPage: true });
        capturas++;
      }
      // NAV-06: funções
      if (w === 390 && url === '/') {
        n('NAV-06');
        const btn = await page.$('#menu-btn');
        if (!btn) add('NAV-06', 'alto', 'Botão de menu móvel não encontrado', onde);
        else { await btn.click(); await page.waitForTimeout(300); const ab = await page.getAttribute('#menu-btn', 'aria-expanded'); const vis = await page.isVisible('#menu-m'); if (ab !== 'true' || !vis) add('NAV-06', 'alto', 'Menu móvel não abre ao tocar no botão', onde, 'funcionalidade existente'); }
      }
      if (w === 1440 && url === '/') {
        n('NAV-06');
        const links = await page.$$eval('#nav ul a', as => as.filter(a => a.offsetParent).length);
        if (links < 4) add('NAV-06', 'alto', `Menu desktop mostra só ${links} links visíveis`, onde, 'funcionalidade existente');
      }
      if (url === '/contato/' && (w === 390 || w === 1440)) {
        n('NAV-06');
        const f = await page.$('#formulario');
        if (!f) add('NAV-06', 'critico', 'Formulário de contato não encontrado', onde, 'funcionalidade existente');
        else {
          const valido = await page.evaluate(() => document.getElementById('formulario').checkValidity());
          const obrig = await page.$$eval('#formulario [required]', e => e.length);
          if (valido || obrig < 3) add('NAV-06', 'critico', 'Formulário aceita envio vazio (validação ausente)', onde, 'funcionalidade existente');
        }
      }
      await page.close();
    }
    await ctx.close();
  }
  await navegador.close(); servidor.close();
  const mapa = new Map();
  for (const a of achados) { const k = a.id + '|' + a.severidade + '|' + a.mensagem; if (!mapa.has(k)) mapa.set(k, { ...a, ondes: [] }); mapa.get(k).ondes.push(a.onde); }
  const unicos = [...mapa.values()].map(a => { const o = a.ondes; delete a.ondes; a.onde = o.slice(0, 3).join('; ') + (o.length > 3 ? ` (+${o.length - 3} páginas/larguras)` : ''); return a; });
  const lab = exec['_lab'] || []; const ign = exec['_contraste_ignorados'] || 0;
  delete exec['_lab']; delete exec['_contraste_ignorados'];
  fs.writeFileSync(SAIDA, JSON.stringify({
    meta: { resolucoes: LARG, paginas: pags.length, capturas, lab_lcp_cls: lab, contraste_trechos_nao_avaliados_por_gradiente_ou_imagem: ign, perfil_mobile_lab: 'CPU 4x, rede ~1,6 Mbps/150 ms', capturas_em: CAP, excecoes_de_canto_aplicadas: excecoesAplicadas },
    executados: exec, achados: unicos
  }, null, 1));
  console.log(`navegador: ${pags.length} páginas × ${LARG.length} resoluções, ${capturas} capturas, ${unicos.length} achados (únicos)`);
})().catch(e => { console.error(e); process.exit(2); });
