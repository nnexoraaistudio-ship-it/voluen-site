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

ONDA = "M0 80V44C120 6 240 6 360 44S600 82 720 44 840 6 960 44 1200 82 1320 44 1380 20 1440 44V80Z"
LINHA = "M0 44C120 6 240 6 360 44S600 82 720 44 840 6 960 44 1200 82 1320 44 1380 20 1440 44 1560 6 1680 6 1800 44 2040 82 2160 44 2280 6 2400 6 2520 44 2760 82 2880 44"
def divisor():
    a = f'<svg viewBox="0 0 2880 80" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="f" d="{ONDA}"/><path class="f" transform="translate(1440 0)" d="{ONDA}"/><path class="l" d="{LINHA}"/></svg>'
    b = f'<svg viewBox="0 0 2880 80" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="l2" transform="translate(-360 -12)" d="{LINHA}"/></svg>'
    return '<div class="vsm-ond" aria-hidden="true">' + a + b + '</div>'

sinal_lado = '<svg class="vsm-sinal" id="vsm-sinal" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<path d="{arco(30,170,r)}" pathLength="1" style="--a:0"/>' for r in (34, 66, 98, 130, 162)) + '<circle cx="30" cy="170" r="8"/></svg>'
sinal_alerta = '<svg class="vsm-al-sinal" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<path style="--i:{i}" d="{arco(40,160,r)}"/>' for i, r in enumerate((30, 58, 86, 114, 142))) + '<circle cx="40" cy="160" r="8"/></svg>'

g_pesq = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" style="--ox:50px;--oy:150px">' + "".join(f'<path class="ar" style="--i:{i};--ox:50px;--oy:150px" d="{arco(50,150,r)}"/>' for i, r in enumerate((34, 62, 90, 118, 146))) + '<circle class="ci" cx="50" cy="150" r="8"/></svg>'
nos = [(40, 60), (100, 36), (160, 70), (60, 130), (130, 124), (166, 160)]
lig = [(0, 1), (1, 2), (0, 3), (1, 4), (2, 4), (3, 4), (4, 5), (2, 5)]
g_conh = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<line class="tr" x1="{nos[a][0]}" y1="{nos[a][1]}" x2="{nos[b][0]}" y2="{nos[b][1]}"/>' for a, b in lig) + "".join(f'<path class="fl" pathLength="1" style="animation-delay:{-i*.45:.2f}s" d="M{nos[a][0]} {nos[a][1]}L{nos[b][0]} {nos[b][1]}"/>' for i, (a, b) in enumerate(lig)) + "".join(f'<circle class="no" cx="{x}" cy="{y}" r="5"/>' for x, y in nos) + '<circle class="ci" cx="130" cy="124" r="8"/></svg>'
g_eng = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<rect class="pl a" style="--i:{i}" x="{40+i*0}" y="{44+i*38}" width="120" height="26" rx="2"/>' for i in range(4)) + '<path class="tr" d="M100 20V180"/><path class="fl" pathLength="1" d="M100 20V180"/><circle class="ci" cx="100" cy="100" r="7"/></svg>'
g_inov = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + "".join(f'<circle class="an" style="--i:{i}" cx="100" cy="100" r="30"/>' for i in range(4)) + '<circle class="tr" cx="100" cy="100" r="30"/><circle class="ci" cx="100" cy="100" r="10"/></svg>'

h1 = '<h1 id="vsm-h1">Tecnologia e inteligência para resolver <b>problemas reais.</b></h1>'

html = f'''<div class="vsm">

<section id="imersao" class="vsm-capa" aria-labelledby="vsm-h1">
  <div class="vsm-palco" id="vsm-palco" aria-hidden="true">
    <svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" focusable="false"><g fill="none" stroke-linecap="round"><path stroke="#7FD8F5" stroke-opacity=".35" stroke-width="1.5" d="M0 560C300 480 520 640 760 540S1160 440 1440 520"/><path stroke="#7FD8F5" stroke-opacity=".25" stroke-width="1.5" d="M0 610C320 540 560 690 800 590S1180 510 1440 570"/><path stroke="#2BB3E6" stroke-opacity=".5" stroke-width="2" d="M0 520C280 440 500 600 740 500S1140 400 1440 470"/>{"".join(f'<path stroke="#2BB3E6" stroke-opacity="{.55-i*.09:.2f}" stroke-width="{7-i}" d="{arco(980,580,r)}"/>' for i, r in enumerate((150, 250, 350, 450, 550)))}</g><circle cx="980" cy="580" r="10" fill="#2BB3E6"/></svg>
    <canvas id="vsm-ondas"></canvas>
  </div>
  <div class="vsm-luz" aria-hidden="true"></div>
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
  <div class="c3-trilho" id="c3-trilho">
    <div class="c3-pin" id="c3-pin">
      <canvas class="c3-cv" id="c3-cv" aria-hidden="true"></canvas>
      <div class="wrap c3-ui">
        <div class="c3-topo">
          <p class="vsm-cap"><span>03</span>Inteligência e engenharia</p>
          <h2 id="vsm-h2-eng" class="c3-titulo">Do conhecimento<br>à transformação.</h2>
          <p class="c3-lead">Quatro capacidades sustentam tudo o que construímos. Cada uma delas segue o mesmo princípio da marca: um sinal que sai de um ponto e se conecta ao que está ao redor.</p>
        </div>
        <ol class="c3-lista" aria-label="Capacidades da Voluen">
          <li class="c3-p" id="c3-p1"><figure class="c3-fig"><img src="/media/cap03/pesquisa.jpg" width="1280" height="720" loading="lazy" alt="Feixe de fibras ópticas de luz convergindo para um ponto de leitura, ilustrando a escuta de sinais."></figure><div><span class="vsm-n">Pesquisa</span><h3>Escutar antes de construir.</h3><p>Estudamos o problema com quem convive com ele, antes de escrever a primeira linha de código.</p></div></li>
          <li class="c3-p" id="c3-p2"><figure class="c3-fig"><img src="/media/cap03/conhecimento.jpg" width="1280" height="720" loading="lazy" alt="Pontos de luz dispersos que se organizam em uma superfície de dados estruturada."></figure><div><span class="vsm-n">Conhecimento</span><h3>Relato vira dado.</h3><p>Organizamos o que as pessoas sabem em informação estruturada, que pode ser medida, comparada e acompanhada.</p></div></li>
          <li class="c3-p" id="c3-p3"><figure class="c3-fig"><img src="/media/cap03/engenharia.jpg" width="1280" height="720" loading="lazy" alt="Arquitetura digital em camadas de vidro óptico, com fluxos de informação atravessando portas de acesso controlado."></figure><div><span class="vsm-n">Engenharia</span><h3>Segurança desde o desenho.</h3><p>Plataformas pensadas com segurança e privacidade desde o início, coletando o mínimo necessário e explicando o uso.</p></div></li>
          <li class="c3-p" id="c3-p4"><figure class="c3-fig"><img src="/media/cap03/inovacao.jpg" width="1280" height="720" loading="lazy" alt="Uma ideia que vira estrutura e depois um protótipo funcional em vidro, com mapa e alertas."></figure><div><span class="vsm-n">Inovação</span><h3>Protótipo antes de escala.</h3><p>Construímos protótipos funcionais e os validamos com pessoas reais antes de ampliar o que entregamos.</p></div></li>
        </ol>
        <div class="c3-rail" role="group" aria-label="Navegar pelas capacidades">
          <a class="c3-r" href="#c3-p1" style="--f:0"><i></i><b>01</b><span>Pesquisa</span></a>
          <a class="c3-r" href="#c3-p2" style="--f:0"><i></i><b>02</b><span>Conhecimento</span></a>
          <a class="c3-r" href="#c3-p3" style="--f:0"><i></i><b>03</b><span>Engenharia</span></a>
          <a class="c3-r" href="#c3-p4" style="--f:0"><i></i><b>04</b><span>Inovação</span></a>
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
      {sinal_alerta}
    </div>
    <figure class="vsm-filme" id="vsm-filme">
      <div class="vsm-moldura" id="vsm-moldura"><div class="vsm-tela-v">
        <video controls preload="none" playsinline poster="/media/alerta-filme-poster.jpg" width="1280" height="720" aria-describedby="vsm-filme-txt">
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
  <canvas class="c7-cv" id="c7-cv" aria-hidden="true"></canvas>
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
