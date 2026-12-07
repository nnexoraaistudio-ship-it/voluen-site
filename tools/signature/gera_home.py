#!/usr/bin/env python3
"""Gera tools/paginas/inicio.html (home Signature Motion). Conteúdos institucionais preservados.
Arcos de sinal: geometria do símbolo oficial (setor de 20° a 70°, pontas arredondadas)."""
import math, pathlib
OUT = pathlib.Path(__file__).resolve().parents[1] / "paginas" / "inicio.html"

def arco(cx, cy, r):
    a1, a2 = math.radians(70), math.radians(20)
    sx, sy = cx + r*math.cos(a1), cy - r*math.sin(a1)
    ex, ey = cx + r*math.cos(a2), cy - r*math.sin(a2)
    return f'M{sx:.1f} {sy:.1f}A{r} {r} 0 0 1 {ex:.1f} {ey:.1f}'

def palavras(txt, i0=0):
    return " ".join(f'<span class="mw" style="--i:{i0+i}"><span>{w}</span></span>' for i, w in enumerate(txt.split()))

import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ondas import DEFS_ONDA, divisor  # geometria compartilhada das transições

sinal_lado = '<svg class="vsm-sinal" id="vsm-sinal" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<path d="{arco(30,170,r)}" pathLength="1" style="--a:0"/>' for r in (34, 66, 98, 130, 162)) + '<circle cx="30" cy="170" r="8"/></svg>'

g_pesq = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" style="--ox:50px;--oy:150px">' + "".join(f'<path class="ar" style="--i:{i};--ox:50px;--oy:150px" d="{arco(50,150,r)}"/>' for i, r in enumerate((34, 62, 90, 118, 146))) + '<circle class="ci" cx="50" cy="150" r="8"/></svg>'
nos = [(40, 60), (100, 36), (160, 70), (60, 130), (130, 124), (166, 160)]
lig = [(0, 1), (1, 2), (0, 3), (1, 4), (2, 4), (3, 4), (4, 5), (2, 5)]
g_conh = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<line class="tr" x1="{nos[a][0]}" y1="{nos[a][1]}" x2="{nos[b][0]}" y2="{nos[b][1]}"/>' for a, b in lig) + "".join(f'<path class="fl" pathLength="1" style="animation-delay:{-i*.45:.2f}s" d="M{nos[a][0]} {nos[a][1]}L{nos[b][0]} {nos[b][1]}"/>' for i, (a, b) in enumerate(lig)) + "".join(f'<circle class="no" cx="{x}" cy="{y}" r="5"/>' for x, y in nos) + '<circle class="ci" cx="130" cy="124" r="8"/></svg>'
g_eng = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<rect class="pl a" style="--i:{i}" x="{40+i*0}" y="{44+i*38}" width="120" height="26" rx="2"/>' for i in range(4)) + '<path class="tr" d="M100 20V180"/><path class="fl" pathLength="1" d="M100 20V180"/><circle class="ci" cx="100" cy="100" r="7"/></svg>'
g_inov = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<circle class="an" style="--i:{i}" cx="100" cy="100" r="30"/>' for i in range(4)) + '<circle class="tr" cx="100" cy="100" r="30"/><circle class="ci" cx="100" cy="100" r="10"/></svg>'

h1 = '<h1 id="vsm-h1">Tecnologia e inteligência para resolver <b>problemas reais.</b></h1>'

html = f'''<div class="vsm">
{DEFS_ONDA}

<section id="imersao" class="vsm-capa" aria-labelledby="vsm-h1">
  <div class="vsm-palco" id="vsm-palco" aria-hidden="true">
    <svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" focusable="false"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#7FD8F5" stroke-opacity="0.10" stroke-width="1.0" d="M-40 274 L20 263 L80 260 L140 265 L200 274 L260 282 L320 286 L380 285 L440 280 L500 276 L560 275 L620 281 L680 293 L740 308 L800 323 L860 335 L920 343 L980 347 L1040 347 L1100 344 L1160 337 L1220 325 L1280 309 L1340 290 L1400 274 L1460 263"/><path stroke="#7FD8F5" stroke-opacity="0.14" stroke-width="1.1" d="M-40 307 L20 297 L80 296 L140 302 L200 312 L260 321 L320 327 L380 327 L440 324 L500 321 L560 321 L620 326 L680 337 L740 351 L800 364 L860 374 L920 380 L980 382 L1040 381 L1100 376 L1160 368 L1220 356 L1280 340 L1340 323 L1400 307 L1460 297"/><path stroke="#7FD8F5" stroke-opacity="0.17" stroke-width="1.2" d="M-40 341 L20 333 L80 333 L140 340 L200 351 L260 362 L320 369 L380 370 L440 368 L500 365 L560 365 L620 371 L680 380 L740 392 L800 403 L860 412 L920 416 L980 416 L1040 414 L1100 408 L1160 400 L1220 387 L1280 372 L1340 355 L1400 341 L1460 333"/><path stroke="#7FD8F5" stroke-opacity="0.21" stroke-width="1.4" d="M-40 377 L20 370 L80 371 L140 379 L200 391 L260 403 L320 410 L380 413 L440 412 L500 409 L560 410 L620 414 L680 423 L740 433 L800 442 L860 448 L920 451 L980 450 L1040 446 L1100 440 L1160 431 L1220 419 L1280 405 L1340 389 L1400 377 L1460 370"/><path stroke="#7FD8F5" stroke-opacity="0.24" stroke-width="1.5" d="M-40 414 L20 408 L80 411 L140 420 L200 432 L260 444 L320 453 L380 456 L440 455 L500 453 L560 453 L620 457 L680 464 L740 472 L800 479 L860 484 L920 485 L980 483 L1040 478 L1100 472 L1160 463 L1220 451 L1280 438 L1340 424 L1400 414 L1460 408"/><path stroke="#7FD8F5" stroke-opacity="0.28" stroke-width="1.6" d="M-40 451 L20 448 L80 451 L140 461 L200 474 L260 486 L320 495 L380 499 L440 498 L500 496 L560 495 L620 498 L680 503 L740 510 L800 516 L860 519 L920 518 L980 515 L1040 510 L1100 504 L1160 495 L1220 485 L1280 473 L1340 461 L1400 451 L1460 448"/><path stroke="#7FD8F5" stroke-opacity="0.31" stroke-width="1.7" d="M-40 490 L20 488 L80 493 L140 503 L200 516 L260 528 L320 537 L380 541 L440 540 L500 538 L560 537 L620 538 L680 542 L740 547 L800 551 L860 553 L920 551 L980 548 L1040 542 L1100 536 L1160 528 L1220 519 L1280 508 L1340 498 L1400 490 L1460 488"/><path stroke="#7FD8F5" stroke-opacity="0.35" stroke-width="1.8" d="M-40 530 L20 529 L80 535 L140 545 L200 558 L260 570 L320 579 L380 582 L440 581 L500 579 L560 577 L620 577 L680 580 L740 583 L800 586 L860 587 L920 584 L980 580 L1040 575 L1100 569 L1160 562 L1220 554 L1280 545 L1340 536 L1400 530 L1460 529"/><path stroke="#7FD8F5" stroke-opacity="0.38" stroke-width="2.0" d="M-40 571 L20 571 L80 577 L140 588 L200 600 L260 612 L320 620 L380 623 L440 622 L500 618 L560 616 L620 615 L680 617 L740 619 L800 621 L860 620 L920 618 L980 613 L1040 608 L1100 603 L1160 597 L1220 590 L1280 582 L1340 575 L1400 571 L1460 571"/></g></svg>
    <video id="vsm-ondas" class="vsm-vid" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-d="/media/abertura/linhas-desktop.mp4" data-m="/media/abertura/linhas-celular.mp4"></video>
  </div>
  <div class="vsm-veu" aria-hidden="true"></div>
  <div class="wrap vsm-capa-in">
    <p class="vsm-sobre">Empresa brasileira de tecnologia · Imperatriz, Maranhão</p>
    {h1}
    <p class="vsm-sub">Desenvolvemos soluções tecnológicas a partir da compreensão de problemas reais, transformando conhecimento em resultados para pessoas, organizações e cidades.</p>
    <div class="vsm-acoes"><a class="vsm-b vsm-b1" href="/sobre/">Conheça a Voluen</a><a class="vsm-b vsm-b2" href="#alerta">Ver o Voluen Alerta</a></div>
  </div>
  <button type="button" class="vsm-mov" id="vsm-mov" aria-pressed="false"><span class="vsm-mov-i" aria-hidden="true"></span><span class="vsm-mov-t">Pausar movimento</span></button>
  <a class="vsm-desce" href="#proposito" aria-label="Ir para o capítulo 2, Propósito"><span></span></a>
</section>

<section id="proposito" class="vsm-sec vsm-gelo" aria-labelledby="vsm-h2-prop">
  {divisor()}
  <div class="wrap vsm-g">
    <div class="vsm-lado"><p class="vsm-cap"><span>02</span>Propósito</p>{sinal_lado}</div>
    <div class="vsm-col">
      <h2 id="vsm-h2-prop" class="vsm-grande vsm-palavras">Primeiro entendemos o problema. Depois construímos a tecnologia.</h2>
      <div class="vsm-duas">
        <p>Em muitos casos, o que falta a uma cidade ou a uma organização não é tecnologia: é informação organizada. Quem vive o problema sabe onde ele acontece. Quem precisa decidir raramente recebe isso de forma estruturada, confiável e a tempo.</p>
        <p>A Voluen existe para fechar esse intervalo. Estudamos o problema com quem convive com ele, transformamos o que aprendemos em dados e só então desenhamos a plataforma. Tecnologia é o meio, não o ponto de partida.</p>
      </div>
      <a class="vsm-seta" href="/sobre/">Conheça nossa história e nossos princípios</a>
      <ol class="vsm-lista" aria-label="Problemas que buscamos resolver">
        <li class="vsm-rv"><span>01</span><h3>Relatos que não viram dados</h3><p>Moradores, equipes e instituições percebem os problemas todos os dias, mas o que sabem fica em conversas, mensagens e memória. Sem registro estruturado, não há como medir nem priorizar.</p></li>
        <li class="vsm-rv"><span>02</span><h3>Decisões sem visão do conjunto</h3><p>Um ponto isolado parece pequeno. Visto no mapa, ao longo do tempo, ele mostra um padrão. Falta quem organize essa visão para quem decide.</p></li>
        <li class="vsm-rv"><span>03</span><h3>Processos que não se conectam</h3><p>Quem avisa, quem confere e quem age costumam trabalhar em sistemas e rotinas separados. Conectar essas pontas reduz retrabalho e dá transparência a quem espera uma resposta.</p></li>
      </ol>
    </div>
  </div>
</section>

<section id="engenharia" class="vsm-sec vsm-azul c3" aria-labelledby="vsm-h2-eng">
  {divisor()}
      <div class="wrap c3-ui">
        <div class="c3-topo">
          <p class="vsm-cap"><span>03</span>Inteligência e engenharia</p>
          <h2 id="vsm-h2-eng" class="c3-titulo">Do conhecimento<br>à transformação.</h2>
          <p class="c3-lead">Quatro capacidades sustentam tudo o que construímos. Cada uma delas segue o mesmo princípio da marca: um sinal que sai de um ponto e se conecta ao que está ao redor.</p>
        </div>
        <div class="c3e-lista">
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="hg"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".95"/><stop offset=".35" stop-color="#F2B544" stop-opacity=".75"/><stop offset=".7" stop-color="#E5533D" stop-opacity=".28"/><stop offset="1" stop-color="#E5533D" stop-opacity="0"/></radialGradient><filter id="bl"><feGaussianBlur stdDeviation="3"/></filter></defs></svg>


<div class="c3e c3e-1" data-rv>
 <div class="tx"><div class="num">01</div><div class="ey">Pesquisa</div><h3 class="c3e-h">Escutar antes de construir.</h3>
  <p class="t">Estudamos o problema com quem convive com ele, antes de escrever a primeira linha de código.</p>
  <p class="meta" style="margin-top:clamp(18px,2vw,36px)">FIG. 01 · REGISTRO DE CAMPO<br>Via urbana alagada, Imperatriz (MA)</p></div>
 <div class="foto"><div class="pl"><img loading="lazy" decoding="async" width="1080" height="810" src="/media/cap03e/foto-rua.jpg" alt="Rua de Imperatriz alagada durante uma chuva forte, com um carro atravessando a água."></div>
  <div class="tag" style="left:30%;top:72%"><i></i><b>água cobrindo a via</b></div>
  <div class="tag" style="left:55%;top:53%"><i></i><b>tráfego segue passando</b></div>
  <div class="tag" style="left:66%;top:24%"><i></i><b>postes e fiação ao nível da rua</b></div>
  <div class="loc"><svg viewBox="0 0 400 500" class="mini"></svg></div>
  <div class="nota"><q>Toda chuva forte a água sobe nesse trecho.</q><span>Relato de morador · ilustrativo</span></div>
 </div>
</div>

<div class="c3e c3e-2" data-rv>
 <div class="mapa"><svg class="base" id="mp" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"></svg>
  <svg class="lin" style="left:0;top:0;width:100%;height:100%" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M40 69.5 L51 63" stroke="#F2B544" stroke-width=".25" fill="none" vector-effect="non-scaling-stroke"/></svg><div class="call" style="left:51%;top:56%"><span><b>5 avisos</b>no mesmo ponto crítico<br>raio de 250 m · Bacuri</span></div>
  <div class="ficha" style="left:7%;bottom:7%"><span class="d" style="background:#2563EB"></span><div><b>Alagamento</b><small>Bacuri · 03/12/2026</small></div><em>● Recebida</em></div>
 </div>
 <div class="tx"><div class="num">02</div><div class="ey">Conhecimento</div><h3 class="c3e-h">Relato vira dado.</h3>
  <p class="t">Organizamos o que as pessoas sabem em informação estruturada, que pode ser medida, comparada e acompanhada.</p>
  <p class="meta" style="margin-top:clamp(18px,2vw,36px)">FIG. 02 · DE REGISTROS A PONTOS CRÍTICOS<br>Mapa ilustrativo · dados sintéticos</p></div>
</div>

<div class="c3e c3e-3" data-rv>
 <div class="num">03</div>
 <div class="head"><div class="ey">Engenharia</div><h3 class="c3e-h">Segurança desde o desenho.</h3>
  <p class="t">Plataformas pensadas com segurança e privacidade desde o início, coletando o mínimo necessário e explicando o uso.</p></div>
 <div class="cod"><div class="bar"><i></i><i></i><i></i><span style="margin-left:10px">src/lib/imagem.js</span></div>
<pre><span class="l f"><span class="n">96</span>    <span class="k">for</span> (<span class="k">const</span> lado <span class="k">of</span> [max, <span class="v">1280</span>, <span class="v">1024</span>, <span class="v">800</span>]) {{</span><span class="l f"><span class="n">97</span>      <span class="k">const</span> escala = Math.<span class="fn">min</span>(<span class="v">1</span>, lado / Math.<span class="fn">max</span>(img.largura, img.altura))</span><span class="l"><span class="n">99</span>      c.width = Math.<span class="fn">max</span>(<span class="v">1</span>, Math.<span class="fn">round</span>(img.largura * escala))</span><span class="l"><span class="n">100</span>      c.height = Math.<span class="fn">max</span>(<span class="v">1</span>, Math.<span class="fn">round</span>(img.altura * escala))</span><span class="l"><span class="n">101</span>      <span class="k">const</span> ctx = c.<span class="fn">getContext</span>(<span class="s">'2d'</span>)</span><span class="l h"><span class="n">105</span><span class="cut">      <span class="k">try</span> {{ ctx.<span class="fn">drawImage</span>(img.fonte, <span class="v">0</span>, <span class="v">0</span>, c.width, c.height) }} <span class="k">catch</span> (e) {{ motivos.<span class="fn">push</span>(<span class="s">'desenho:'</span> + <span class="fn">msg</span>(e)); <span class="k">continue</span> }}</span><span class="nt" style="top:50%;transform:translateY(-50%)">foto redesenhada no próprio aparelho</span></span><span class="l"><span class="n">106</span>      <span class="k">for</span> (<span class="k">const</span> q <span class="k">of</span> [qualidade, <span class="v">0.65</span>, <span class="v">0.5</span>]) {{</span><span class="l"><span class="n">107</span>        <span class="k">const</span> blob = <span class="k">await</span> <span class="fn">paraBlob</span>(c, q)</span><span class="l h"><span class="n">108</span>        <span class="k">if</span> (blob &amp;&amp; blob.size &gt; <span class="v">0</span> &amp;&amp; blob.size &lt;= <span class="v">LIMITE_BYTES</span>) {{<span class="nt" style="top:50%;transform:translateY(-50%)">limite de tamanho do envio</span></span><span class="l f"><span class="n">109</span>          <span class="k">return</span> {{ blob, previa: <span class="fn">previaDe</span>(c) || URL.<span class="fn">createObjectURL</span>(blob) }}</span><span class="l f"><span class="n">113</span>    }}</span></pre>
 </div>
 <div class="rod"><div class="ficha" style="position:static"><span class="d" style="background:#0B4DA2"></span><div><b>Nenhum dado pessoal é obrigatório.</b><small>Texto real da tela “Registrar um problema”</small></div></div><p class="meta">Trecho real e público do front-end do Voluen Alerta.<br>Não contém segredos, chaves nem dados de pessoas.</p></div>
</div>

<div class="c3e c3e-4" data-rv>
 <div class="head"><div class="num">04</div><div class="ey">Inovação</div><h3 class="c3e-h">Protótipo antes de escala.</h3>
  <p class="t">Construímos protótipos funcionais e os validamos com pessoas reais antes de ampliar o que entregamos.</p>
  <p class="meta" style="margin-top:clamp(18px,2vw,36px)">FIG. 04 · DA IDEIA AO PRODUTO<br>v0 estrutura → v0.1 protótipo (23/11) → app em validação</p></div>
 <div class="tri">
  <div class="et e1"><figure><img loading="lazy" decoding="async" width="1170" height="2532" src="/media/cap03e/app-wireframe.jpg" alt="Estrutura em linhas da tela de registro do Voluen Alerta."><span class="an" style="top:5%">cabeçalho</span><span class="an" style="top:20%">aviso de emergência</span><span class="an" style="top:43%">passo 1 de 5</span><span class="an" style="top:70%">tipo do problema</span></figure><div class="lb"><b>Estrutura</b>Wireframe da tela de registro</div><svg class="seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg></div>
  <div class="et e2"><figure><img loading="lazy" decoding="async" width="510" height="960" src="/media/cap03e/proto-crop.jpg" alt="Primeiro protótipo navegável do Voluen Alerta, com mapa ilustrativo de Imperatriz."></figure><div class="lb"><b>Protótipo v0.1</b>Navegável · 23/11/2026</div><svg class="seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg></div>
  <div class="et e3"><figure><img loading="lazy" decoding="async" width="1170" height="2532" src="/media/cap03e/app-registrar.jpg" alt="Aplicativo atual do Voluen Alerta, tela de registro."></figure><div class="lb"><b>Aplicativo em validação</b>Registro em 5 passos · hoje</div></div>
 </div>
</div>


        </div>
      </div>
</section>

<section id="alerta" class="vsm-sec vsm-escuro vsm-alerta" aria-labelledby="vsm-h2-alerta">
  {divisor()}
  <div class="wrap">
    <p class="vsm-cap"><span>04</span>Tecnologia aplicada</p>
    <div class="vsm-al-topo">
      <div>
        <h2 id="vsm-h2-alerta" class="vsm-titulo vsm-rv">Voluen Alerta</h2>
        <p class="vsm-selo">Protótipo funcional em fase de validação</p>
        <p class="vsm-lead vsm-rv">Plataforma para registrar, conferir e acompanhar problemas de alagamento e drenagem urbana. Começamos por Imperatriz, no Maranhão, porque é onde conhecemos o problema de perto.</p>
        <p class="vsm-nota">Ainda estamos validando a solução. Não temos contratos nem resultados a divulgar.</p>
        <div class="vsm-acoes"><a class="vsm-b vsm-b1" href="/solucoes/voluen-alerta/">Ver a solução</a><a class="vsm-b vsm-b2" href="https://imperatriz.voluen.com.br/">Abrir o protótipo</a></div>
      </div>
    </div>
    <figure class="vsm-filme" id="vsm-filme">
      <div class="vsm-moldura" id="vsm-moldura"><div class="vsm-tela-v">
        <video controls preload="none" playsinline poster="/media/alerta-filme-poster.jpg" width="1920" height="1080" aria-describedby="vsm-filme-txt">
          <source src="/media/alerta-filme.webm" type="video/webm" /><source src="/media/alerta-filme.mp4" type="video/mp4" />
          Seu navegador não reproduz vídeo. Leia a descrição abaixo.
        </video>
      </div></div>
      <figcaption>Filme de apresentação (30 segundos, com narração em português e legendas na imagem). Usa o ambiente de demonstração do Voluen Alerta, com dados fictícios. O vídeo e o som só começam quando você aperta o play.</figcaption>
      <details class="vsm-det"><summary>Descrição do filme em texto</summary><div id="vsm-filme-txt">
        <p><b>0 a 8 s.</b> Uma cidade sob chuva, à noite. Em seguida, a paisagem vira uma rede digital de pontos e conexões. Texto na tela: "Sua cidade enfrenta desafios todos os dias. Mas e se a tecnologia pudesse ajudar a compreendê-los melhor?"</p>
        <p><b>8 a 10 s.</b> Revelação do celular com a tela inicial do Voluen Alerta, protótipo em fase de validação.</p>
        <p><b>10 a 16 s.</b> Registro de uma ocorrência no celular: pode ser anônimo, leva menos de 2 minutos e cada aviso ganha um protocolo.</p>
        <p><b>16 a 20 s.</b> As ocorrências aparecem no mapa, com filtros por tipo e situação, e podem ser acompanhadas por protocolo, no celular e no computador.</p>
        <p><b>20 a 30 s.</b> Encerramento com a identidade visual, o slogan "Tecnologia e inteligência para resolver problemas reais.", o endereço imperatriz.voluen.com.br e o aviso "Protótipo em validação, dados demonstrativos".</p>
      </div></details>
    </figure>
    <div class="vsm-dev" id="vsm-dev">
      <figure class="vsm-tela"><div class="vsm-barra" aria-hidden="true"><i></i><i></i><i></i><span>imperatriz.voluen.com.br</span></div><img src="/img/alerta-vitrine-mapa.jpg" width="1915" height="1197" loading="lazy" decoding="async" alt="Tela do Voluen Alerta com o mapa de calor das ocorrências e filtros por tipo de problema" /></figure>
      <figure class="vsm-fone"><img src="/img/alerta-vitrine-celular.jpg" width="780" height="1688" loading="lazy" decoding="async" alt="Tela inicial do Voluen Alerta no celular, com o convite para registrar um problema" /></figure>
    </div>
    <p class="vsm-leg">Capturas ilustrativas do app, com dados de exemplo.</p>
  </div>
</section>

<section id="metodologia" class="vsm-sec vsm-branco" aria-labelledby="vsm-h2-met">
  {divisor()}
  <div class="wrap vsm-met-g">
    <div class="vsm-met-fixo">
      <p class="vsm-cap"><span>05</span>Metodologia</p>
      <h2 id="vsm-h2-met" class="vsm-titulo">Do problema à evolução, em cinco movimentos.</h2>
      <p class="vsm-lead">Abordagem em validação, aplicada ao Voluen Alerta e ajustada a cada aprendizado.</p>
      <a class="vsm-seta" href="/como-pensamos/">Como pensamos, em detalhe</a>
    </div>
    <ol class="vsm-passos" id="vsm-passos">
      <li><span class="vsm-pn">01</span><h3>Identificação do problema</h3><p>Começamos ouvindo quem vive a situação e delimitando o que realmente precisa ser resolvido.</p></li>
      <li><span class="vsm-pn">02</span><h3>Pesquisa e diagnóstico</h3><p>Levantamos dados, fontes oficiais e soluções existentes para entender o contexto antes de propor qualquer coisa.</p></li>
      <li><span class="vsm-pn">03</span><h3>Validação</h3><p>Testamos a hipótese com protótipos e conversas, antes de investir em escala.</p></li>
      <li><span class="vsm-pn">04</span><h3>Desenvolvimento</h3><p>Construímos em ciclos curtos, com segurança e qualidade verificadas a cada entrega.</p></li>
      <li><span class="vsm-pn">05</span><h3>Evolução</h3><p>Medimos, corrigimos e ampliamos com base no que aprendemos.</p></li>
    </ol>
  </div>
</section>

<section id="confianca" class="vsm-sec vsm-gelo vsm-conf" aria-labelledby="vsm-h2-conf">
  {divisor()}
  <div class="wrap">
    <p class="vsm-cap"><span>06</span>Confiança institucional</p>
    <h2 id="vsm-h2-conf" class="vsm-titulo vsm-rv">Dizer o que somos e o que ainda não somos.</h2>
    <div class="vsm-princ">
      <div class="vsm-rv"><h3>Responsabilidade</h3><p>Dizemos em que estágio estamos. Não divulgamos clientes, contratos ou resultados que não existem, e não declaramos certificações.</p></div>
      <div class="vsm-rv"><h3>Segurança</h3><p>Coletamos o mínimo necessário e explicamos o uso. <a href="/seguranca/">Veja como tratamos segurança e privacidade.</a></p></div>
      <div class="vsm-rv"><h3>Qualidade</h3><p>O site segue um padrão interno de qualidade, com verificações automatizadas de acessibilidade, desempenho e segurança antes de cada publicação.</p></div>
      <div class="vsm-rv"><h3>Governança</h3><p>Estamos estruturando as regras de decisão e de responsabilidade da empresa. O que for formalizado será publicado aqui.</p></div>
    </div>
  </div>
</section>

<section id="conexao" class="vsm-sec c7" aria-labelledby="vsm-h2-fim">
  {divisor()}
  <canvas class="c7-cv" id="c7-cv" aria-hidden="true"></canvas><div class="c7-grao" aria-hidden="true"></div>
  <div class="wrap c7-in">
    <p class="vsm-cap"><span>07</span>Conexão</p>
    <h2 id="vsm-h2-fim" class="c7-t"><span class="c7-l1">O futuro não se espera.</span> <b class="c7-l2">Se constrói.</b></h2>
    <p class="c7-lead">Se você enfrenta um problema que informação organizada pode ajudar a resolver, vamos conversar. Respondemos pelo e-mail ou pelo formulário.</p>
    <div class="c7-acoes"><a class="c7-b c7-b1" href="/contato/"><span>Fale conosco</span><i aria-hidden="true"></i></a><a class="c7-b c7-b2" href="mailto:contato@voluen.com.br"><span>contato@voluen.com.br</span><i aria-hidden="true"></i></a></div>
  </div>
</section>
<div class="vsm-trilho" role="navigation" aria-label="Capítulos da página inicial"><ol>
<li><a href="#imersao"><span>01</span>Início</a></li>
<li><a href="#proposito"><span>02</span>Propósito</a></li>
<li><a href="#engenharia"><span>03</span>Inteligência e engenharia</a></li>
<li><a href="#alerta"><span>04</span>Tecnologia aplicada</a></li>
<li><a href="#metodologia"><span>05</span>Metodologia</a></li>
<li><a href="#confianca"><span>06</span>Confiança</a></li>
<li><a href="#conexao"><span>07</span>Conexão</a></li>
</ol></div>
</div>
'''
OUT.write_text(html, encoding="utf-8")
print("ok", len(html))
