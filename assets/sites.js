/* Voluen Sites: demos conceituais, estágio responsivo, simulador e método. Sem dependências. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('rm');
var WA='https://wa.me/559981816552';
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---- demonstrações conceituais (marcas fictícias, sem preços, sem clientes reais) ---- */
var P=[
{id:'gastro',seg:'Restaurantes e gastronomia',nome:'Brasa do Sertão',slug:'brasa-do-sertao',conc:'Rústico contemporâneo: fogo baixo, panela de ferro e mesa posta.',obj:'Levar o visitante da fome ao pedido ou à reserva em poucos toques.',idn:['#1B1511', '#F4EBDA', '#C4481A', '#C39A55'],fn:'Fraunces + DM Sans',desc:'Cozinha regional servida com cuidado de alta gastronomia. Cardápio com pedido simulado e reserva de mesa.',feats:['Cardápio por categorias', 'Pedido para o WhatsApp (simulado)', 'Reserva de mesa (simulada)', 'Galeria'],
 c:['#3A1A0E','#7A2E12','#F2B66D'],art:'radial-gradient(circle at 28% 38%,var(--c3) 0 13%,transparent 14%),radial-gradient(circle at 64% 58%,rgba(255,255,255,.22) 0 21%,transparent 22%),radial-gradient(120% 90% at 78% 18%,var(--c2),var(--c1))',
 h:'Sabores do sertão, à mesa.',p:'Carnes, cuscuz e receitas de família em um ambiente acolhedor.',cta:'Reservar mesa',lista:'Cardápio',
 it:[['Carne de sol','Acompanha macaxeira e vinagrete.'],['Baião de dois','Receita da casa, com queijo coalho.'],['Moqueca de peixe','Leite de coco e pimentões frescos.'],['Cuscuz recheado','Opção para o café ou o jantar.']]},
{id:'clinica',seg:'Clínicas e consultórios',nome:'Clínica Vida Plena',slug:'clinica-vida-plena',conc:'Saúde cuidada por inteiro: calma, clareza e acessibilidade, sem a estética de hospital.',obj:'Transformar a dúvida de quem procura atendimento em uma consulta marcada.',idn:['#6F8B7C', '#F4EEE4', '#B8673F', '#24302A'],fn:'Newsreader + IBM Plex Sans',desc:'Clínica multiprofissional com tom acolhedor, especialidades organizadas e agendamento em três passos.',feats:['Especialidades interativas', 'Agendamento em 3 passos (simulado)', 'Texto ampliável e alto contraste', 'Perguntas frequentes'],
 c:['#0E4D5A','#177C86','#CFF3EE'],art:'radial-gradient(circle at 70% 30%,rgba(255,255,255,.6) 0 9%,transparent 10%),radial-gradient(circle at 30% 70%,var(--c3) 0 18%,transparent 19%),linear-gradient(145deg,var(--c2),var(--c1))',
 h:'Cuidado com tempo e atenção.',p:'Consultas e acompanhamento em um só lugar, com agendamento simples.',cta:'Agendar consulta',lista:'Especialidades',
 it:[['Clínica geral','Avaliação e acompanhamento.'],['Nutrição','Planos alimentares individuais.'],['Psicologia','Atendimento acolhedor.'],['Fisioterapia','Reabilitação e prevenção.']]},
{id:'escritorio',seg:'Escritórios e empresas',nome:'Norte Advisory',slug:'norte-advisory',conc:'Editorial e sóbrio: autoridade construída por clareza, não por promessa.',obj:'Conseguir a primeira reunião de diagnóstico com donos e gestores.',idn:['#0E1116', '#F4F1EA', '#B07040', '#6A6F78'],fn:'Playfair Display + IBM Plex Sans',desc:'Consultoria com composição editorial, tipografia de revista e uma autoavaliação qualitativa simulada.',feats:['Autoavaliação em 5 perguntas (simulada)', 'Índice lateral de navegação', 'Áreas de atuação', 'Perspectivas'],
 c:['#0B1F3A','#1E3F6B','#C9D6E8'],art:'linear-gradient(90deg,rgba(255,255,255,.12) 0 2px,transparent 2px) 0 0/22% 100%,radial-gradient(circle at 75% 30%,var(--c3) 0 10%,transparent 11%),linear-gradient(160deg,var(--c2),var(--c1))',
 h:'Clareza para decisões importantes.',p:'Consultoria e assessoria com atuação próxima e transparente.',cta:'Falar com a equipe',lista:'Áreas de atuação',
 it:[['Consultoria empresarial','Diagnóstico e planejamento.'],['Assessoria contratual','Apoio na análise de contratos.'],['Gestão e processos','Organização do dia a dia.'],['Capacitação','Treinamento para equipes.']]},
{id:'loja',seg:'Lojas e comércio eletrônico',nome:'Casa Linha',slug:'casa-linha',conc:'Arquitetura contemporânea: matéria, luz e ritmo, com poucas peças bem escolhidas.',obj:'Fazer o visitante montar uma lista e pedir orçamento de ambiente.',idn:['#F5F2EC', '#8A6A4B', '#161412', '#EAE5DB'],fn:'Instrument Serif + Manrope',desc:'Catálogo em formato de revista de arquitetura, com filtros por ambiente e material e lista para orçamento.',feats:['Filtros por ambiente e material', 'Lista de desejos', 'Pedido de orçamento (simulado)', 'Ambientes em capítulos'],
 c:['#2B2B33','#4A3F5E','#F4D9C6'],art:'radial-gradient(circle at 35% 40%,var(--c3) 0 16%,transparent 17%),radial-gradient(circle at 68% 62%,rgba(255,255,255,.28) 0 12%,transparent 13%),linear-gradient(150deg,var(--c2),var(--c1))',
 h:'Peças que transformam a casa.',p:'Decoração e utilidades selecionadas, com envio para todo o Brasil.',cta:'Ver coleção',lista:'Coleções',
 it:[['Sala','Mantas, almofadas e luminárias.'],['Cozinha','Utensílios que combinam.'],['Quarto','Texturas para descansar.'],['Presentes','Ideias para todas as ocasiões.']]},
{id:'imobiliaria',seg:'Imobiliárias',nome:'Horizonte Imóveis',slug:'horizonte-imoveis',conc:'Informação organizada e fotografia grande: o imóvel é o protagonista.',obj:'Levar o interessado da busca à visita agendada.',idn:['#11333B', '#EDE5D2', '#D2692D', '#F7F3EA'],fn:'Sora + Manrope',desc:'Vitrine imobiliária com busca, filtros, página do imóvel com galeria e agendamento de visita. Imóveis fictícios.',feats:['Busca com filtros e ordenação', 'Página do imóvel com galeria', 'Agendamento de visita (simulado)', 'Valores e imóveis fictícios'],
 c:['#14343F','#2E6A7A','#E6D8B8'],art:'linear-gradient(180deg,transparent 58%,rgba(0,0,0,.25) 58%),linear-gradient(90deg,var(--c3) 0 16%,transparent 16%) 18% 40%/30% 40% no-repeat,linear-gradient(90deg,rgba(255,255,255,.7) 0 100%) 54% 28%/22% 52% no-repeat,linear-gradient(160deg,var(--c2),var(--c1))',
 h:'O lugar certo para o seu próximo capítulo.',p:'Casas e apartamentos para morar ou investir, com acompanhamento de perto.',cta:'Ver imóveis',lista:'Imóveis',
 it:[['Casa com quintal','Espaço para a família crescer.'],['Apartamento central','Perto de tudo.'],['Terreno residencial','Pronto para construir.'],['Sala comercial','Para começar seu negócio.']]},
{id:'beleza',seg:'Beleza e estética',nome:'Ateliê Lume',slug:'atelie-lume',conc:'Ateliê autoral: arcos, materiais e detalhes no lugar de excesso decorativo.',obj:'Facilitar o primeiro agendamento de quem ainda não conhece o espaço.',idn:['#5B2A36', '#EBD6CD', '#FBF6F1', '#B08D5B'],fn:'Playfair Display + Jost',desc:'Ateliê autoral, delicado e tátil, com serviços em carrossel, galeria de detalhes e agendamento simples.',feats:['Serviços em carrossel', 'Galeria de detalhes', 'Agendamento (simulado)', 'Texto sem excesso'],
 c:['#4B2A3F','#8A4F6E','#F6DDE6'],art:'radial-gradient(circle at 50% 42%,var(--c3) 0 20%,transparent 21%),radial-gradient(circle at 50% 42%,rgba(255,255,255,.3) 0 32%,transparent 33%),linear-gradient(150deg,var(--c2),var(--c1))',
 h:'Realce o que há de melhor em você.',p:'Tratamentos e cuidados pessoais em um espaço pensado para o seu bem-estar.',cta:'Agendar horário',lista:'Serviços',
 it:[['Cabelo','Corte, cor e tratamento.'],['Unhas','Cuidado e acabamento.'],['Estética facial','Limpeza e hidratação.'],['Sobrancelhas','Design e finalização.']]},
{id:'servicos',seg:'Prestadores de serviços',nome:'Prime Reparos',slug:'prime-reparos',conc:'Direto e confiável: leitura em cinco segundos, botões grandes e cor de obra.',obj:'Gerar pedidos de orçamento qualificados pelo WhatsApp.',idn:['#1E2227', '#F2B705', '#FFFFFF', '#F1F2F3'],fn:'Archivo + IBM Plex Sans',desc:'Prestação de serviços com comunicação direta: escolha o serviço e peça o orçamento em quatro toques.',feats:['Orçamento guiado em 4 perguntas (simulado)', 'Serviços por categoria', 'Barra fixa no celular', 'Perguntas frequentes'],
 c:['#10304F','#0B4DA2','#FFD479'],art:'repeating-linear-gradient(135deg,rgba(255,255,255,.08) 0 14px,transparent 14px 28px),radial-gradient(circle at 70% 35%,var(--c3) 0 11%,transparent 12%),linear-gradient(150deg,var(--c2),var(--c1))',
 h:'Resolvemos hoje o que atrapalha você.',p:'Manutenção residencial e comercial com atendimento organizado e rápido.',cta:'Pedir orçamento',lista:'Serviços',
 it:[['Elétrica','Instalação e reparos.'],['Hidráulica','Vazamentos e manutenção.'],['Pintura','Acabamento caprichado.'],['Pequenas obras','Reformas pontuais.']]}
];
function ms(p,live,pg){
 var nav=['Início',p.lista,'Contato'];
 var n='<div class="ms-n"><b>'+esc(p.nome)+'</b><span class="ms-l">'+nav.map(function(t,i){return live?'<button type="button" data-pg="'+i+'"'+(i===(pg||0)?' aria-current="true"':'')+'>'+esc(t)+'</button>':'<span class="ms-i"'+(i===0?' aria-current="true"':'')+'>'+esc(t)+'</span>'}).join('')+'</span>'+(live?'<button type="button" class="ms-b" data-pg="2">'+esc(p.cta)+'</button>':'<span class="ms-b">'+esc(p.cta)+'</span>')+'</div>';
 var home='<div class="ms-pg on" data-i="0"><div class="ms-h"><div><h3>'+esc(p.h)+'</h3><p>'+esc(p.p)+'</p><span class="ms-b">'+esc(p.cta)+'</span></div><div class="ms-a"></div></div><div class="ms-c">'+p.it.slice(0,3).map(function(x){return '<div><div class="ms-t"></div><h4>'+esc(x[0])+'</h4><p>'+esc(x[1])+'</p></div>'}).join('')+'</div></div>';
 var lista='<div class="ms-pg" data-i="1"><div class="ms-lt"><h3>'+esc(p.lista)+'</h3>'+p.it.map(function(x){return '<div><div class="ms-t"></div><div><h5>'+esc(x[0])+'</h5><p>'+esc(x[1])+'</p></div></div>'}).join('')+'</div></div>';
 var ct='<div class="ms-pg" data-i="2"><div class="ms-ct"><h3>Fale com a gente</h3><p>Demonstração conceitual: este formulário não envia nada.</p><i>Seu nome</i><i>Seu contato</i><i>Como podemos ajudar?</i><button type="button" data-dm="1">'+esc(p.cta)+'</button></div></div>';
 var el=document.createElement('div');el.className='ms';el.style.cssText='--c1:'+p.c[0]+';--c2:'+p.c[1]+';--c3:'+p.c[2]+';--art:'+p.art;
 el.innerHTML=n+home+lista+ct+'<div class="ms-ft">'+esc(p.nome)+' · demonstração conceitual da Voluen Sites</div>';
 if(!live)el.setAttribute('inert','');
 return el}
/* escala o mini-site: ele é desenhado na largura real do aparelho e reduzido para caber */
var ro=window.ResizeObserver?new ResizeObserver(function(es){es.forEach(function(e){fit(e.target)})}):null;
function fit(scr){var f=$('.sx-if',scr);if(f){var w=parseFloat(scr.dataset.v)||1280,k=scr.clientWidth/w;if(!k)return;f.style.width=w+'px';f.style.height=(scr.clientHeight/k)+'px';f.style.transform='scale('+k+')';return}var m=$('.ms',scr);if(!m)return;var w2=parseFloat(scr.dataset.v)||1280,k2=scr.clientWidth/w2;if(!k2)return;m.style.setProperty('--w',w2+'px');m.style.setProperty('--k',k2)}
function mount(scr,p,v,live){scr.dataset.v=v;scr.textContent='';var im=new Image();im.className='sx-im';im.alt='';im.decoding='async';im.loading='lazy';im.src='/demos/'+p.slug+'/preview-'+(v<500?'mob':'desk')+'.jpg';scr.appendChild(im)}

/* ---- hero: aparelhos ---- */
var hd=$('#sxHd');
if(hd){$$('.sx-d',hd).forEach(function(d,i){var s=document.createElement('div');s.className='sx-scr';d.appendChild(s);mount(s,P[+d.dataset.hp],[1280,390,820][i]||1280,false)});
 var tk=0;hd.parentNode.addEventListener('pointermove',function(e){if(rm||tk)return;tk=1;requestAnimationFrame(function(){tk=0;var r=hd.getBoundingClientRect();hd.style.setProperty('--px',((e.clientX-r.left)/r.width-.5).toFixed(2));hd.style.setProperty('--py',((e.clientY-r.top)/r.height-.5).toFixed(2))})},{passive:true})}

/* ---- Showcase: vitrine única (projeto + aparelho), carrega só a demo selecionada ---- */
var dev=$('#sxDev'),scr=$('#sxScr'),stage=$('#sxStage'),cap=$('#sxCap'),url=$('#sxUrl'),mode=matchMedia('(max-width:620px)').matches?'pho':'desk',pi=0,vivo=false,ativo=false,fresh=0;
var MODS={desk:{w:760,r:.625,v:1280,n:'Computador'},tab:{w:400,r:1.33,v:820,n:'Tablet'},pho:{w:250,r:2.05,v:390,n:'Smartphone'}};
var TIPO={gastro:'Restaurante',clinica:'Site institucional',escritorio:'Site institucional',loja:'Catálogo digital',imobiliaria:'Catálogo digital',beleza:'Landing page',servicos:'Landing page'};
function tam(){if(!scr)return;var m=MODS[mode],avail=Math.max(200,stage.clientWidth-(innerWidth<700?24:0)-28),w=Math.min(m.w,avail);scr.style.width=w+'px';scr.style.height=Math.round(w*m.r)+'px';scr.dataset.v=m.v;fit(scr)}
function poster(p){var im=new Image();im.className='sx-im';im.alt='';im.decoding='async';im.src='/demos/'+p.slug+'/preview-'+(mode==='pho'?'mob':'desk')+'.jpg';return im}
function desativa(){if(!ativo)return;ativo=false;scr.classList.remove('on');scr.style.overflow=''}
function carrega(){var p=P[pi],tk=++fresh;ativo=false;scr.classList.remove('on','ok');scr.textContent='';scr.appendChild(poster(p));
 var hit=document.createElement('button');hit.type='button';hit.className='sc-hit';hit.innerHTML='<span>'+(matchMedia('(pointer:coarse)').matches?'Toque':'Clique')+' para navegar na demonstração</span>';
 hit.setAttribute('aria-label','Ativar a navegação na demonstração de '+p.nome);scr.appendChild(hit);
 if(vivo){var f=document.createElement('iframe');f.className='sx-if';f.title=p.nome+' (demonstração conceitual)';f.setAttribute('loading','lazy');f.addEventListener('load',function(){if(tk===fresh){scr.classList.add('ok')}});f.src='/demos/'+p.slug+'/index.html';scr.insertBefore(f,hit);fit(scr)}}
function mostra(i){pi=i;var p=P[i];
 $$('#scTabs button').forEach(function(b,k){b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});
 var inf=$('#scInfo');inf.classList.remove('in');void inf.offsetWidth;
 $('#scSeg').textContent=p.seg;$('#scNome').textContent=p.nome;$('#scDesc').textContent=p.desc;
 $('#scFt').innerHTML=p.feats.map(function(f){return '<li>'+esc(f)+'</li>'}).join('');
 $('#scGo').href='/demos/'+p.slug+'/';
 url.textContent=p.nome.toLowerCase().replace(/\s+/g,'-')+'.exemplo (demonstração)';
 cap.textContent=MODS[mode].n+'. A demonstração é real e navegável; o layout se reorganiza para esta tela.';
 inf.classList.add('in');carrega()}
if(dev){
 var tb=$('#scTabs');
 tb.innerHTML=P.map(function(p,i){return '<button type="button" role="tab" aria-selected="false" tabindex="-1" data-i="'+i+'">'+esc(p.nome)+'</button>'}).join('');
 tb.addEventListener('click',function(e){var b=e.target.closest('button');if(b)mostra(+b.dataset.i)});
 tb.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!k)return;e.preventDefault();var n=(pi+k+P.length)%P.length;mostra(n);tb.children[n].focus()});
 $$('button',$('#sxDv')).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===mode);if(b.dataset.m==='desk')b.className='sc-dk'});dev.dataset.m=mode;
 $('#sxDv').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;mode=b.dataset.m;dev.dataset.m=mode;$$('button',this).forEach(function(x){x.setAttribute('aria-pressed',x===b)});ativo=false;scr.classList.remove('on');tam();var im=$('.sx-im',scr);if(im)im.src=poster(P[pi]).src;cap.textContent=MODS[mode].n+'. O layout se reorganiza de verdade para esta tela.'});
 scr.addEventListener('click',function(e){if(e.target.closest('.sc-hit')){ativo=true;scr.classList.add('on');scr.style.overflow='visible';var f=$('.sx-if',scr);if(f)f.focus()}});
 dev.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')desativa()});
 document.addEventListener('pointerdown',function(e){if(!dev.contains(e.target))desativa()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ativo){desativa();var h=$('.sc-hit',scr);if(h)h.focus()}});
 $('#scReq').addEventListener('click',function(){var p=P[pi];S.tipo=TIPO[p.id]||'Projeto personalizado';S.extra='Algo parecido com a demonstração '+p.nome;S.passo=1;draw();$('#simulador').scrollIntoView({behavior:rm?'auto':'smooth'})});
 if(ro)ro.observe(scr);tam();mostra(0);
 var sec=$('#projetos');if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();vivo=true;carrega()}},{threshold:.25});io.observe(sec)}else{vivo=true;carrega()}
 addEventListener('resize',function(){clearTimeout(tam._t);tam._t=setTimeout(tam,120)})}

/* ---- bento ---- */
var B=[
['Sites institucionais','Apresentam a empresa com clareza e passam confiança desde o primeiro acesso.','Site institucional','norte-advisory','Site institucional de consultoria'],
['Landing pages','Uma página, uma oferta, um próximo passo.','Landing page','prime-reparos','Página de captação de orçamentos'],
['Cardápios digitais','Pratos, categorias e pedido pelo WhatsApp.','Restaurante','brasa-do-sertao','Cardápio digital de restaurante'],
['Catálogos digitais','Seus produtos organizados e fáceis de consultar.','Catálogo digital','horizonte-imoveis','Catálogo digital com busca e filtros'],
['Lojas virtuais','Vitrine e compra em um caminho simples.','Loja virtual','casa-linha','Vitrine de loja virtual'],
['Redesign de sites','Renovamos o que já existe, mantendo o que funciona.','Projeto personalizado','clinica-vida-plena','Site de clínica redesenhado'],
['Sites personalizados','Quando o seu caso pede algo sob medida.','Projeto personalizado','atelie-lume','Site personalizado de ateliê'],
['Manutenção e evolução digital','Ajustes, atualizações e novos recursos depois que o site está no ar.','Projeto personalizado','','']];
var bn=$('#sxBn');
if(bn){bn.innerHTML=B.map(function(b,i){var f=b[3]?'<img src="/demos/'+b[3]+'/preview-desk.jpg" alt="'+esc(b[4]+' (projeto conceitual)')+'" width="1280" height="800" loading="lazy" decoding="async">':'<i aria-hidden="true"></i>';return '<article class="sx-bt'+(b[3]?'':' sx-bk')+' rv'+(i%4?' d'+(i%4):'')+'"><div class="sx-bf">'+f+'</div><div class="sx-bc"><b>'+('0'+(i+1))+'</b><h3>'+esc(b[0])+'</h3><p>'+esc(b[1])+'</p><button type="button" data-tp="'+esc(b[2])+'" data-ob="'+esc(b[0])+'"'+(i===7?' data-ft="Manutenção mensal"':'')+'>Simular este projeto</button></div></article>'}).join('');
 bn.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.tipo=b.dataset.tp;S.extra=b.dataset.ob;if(b.dataset.ft)S.rec[b.dataset.ft]=1;S.passo=1;draw();$('#simulador').scrollIntoView({behavior:rm?'auto':'smooth'})})}

/* ---- simulador ---- */
var T=['Site institucional','Landing page','Restaurante','Loja virtual','Catálogo digital','Projeto personalizado'];
var E=['Página única','Até 5 páginas','Até 10 páginas','Mais de 10 páginas','Ainda não sei'];
var R=['Integração com WhatsApp','Agendamento online','Painel administrativo','Pagamentos online','Blog','Formulários de contato','Catálogo de produtos','Cardápio digital','Integrações personalizadas','Manutenção mensal'];
var S={passo:0,tipo:'',estr:'',rec:{},nome:'',seg:'',resp:'',cont:'',obj:'',info:'',extra:'',err:{}};
var sim=$('#sxSim');
var TIT=['Qual é o tipo de projeto?','Qual estrutura você imagina?','Quais recursos fazem sentido?','Conte sobre o seu negócio','Revise o seu briefing'];
var SUB=['Escolha o que mais se aproxima do que você precisa.','Uma estimativa já ajuda. Se estiver em dúvida, marque "Ainda não sei".','Marque quantos quiser. Você pode pular esta etapa.','Usaremos isso para preparar a conversa. Campos com * são obrigatórios.','Confira as respostas. Você pode editar qualquer parte antes de abrir o WhatsApp.'];
function recs(){return R.filter(function(r){return S.rec[r]})}
function valida(){var e={},t=function(v){return String(v||'').trim()};
 if(t(S.nome).length<2)e.nome='Informe o nome da empresa.';
 if(t(S.resp).length<2)e.resp='Informe o nome do responsável.';
 var c=t(S.cont),dg=c.replace(/\D/g,'');if(!(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)||(dg.length>=10&&dg.length<=13&&!/[a-z]/i.test(c))))e.cont='Use um e-mail válido ou telefone com DDD.';
 if(t(S.obj).length<5)e.obj='Descreva em poucas palavras o objetivo do projeto.';
 S.err=e;return !Object.keys(e).length}
function msg(){var l=['Olá, Voluen! Quero conversar sobre um projeto de site.','','Tipo de projeto: '+S.tipo+(S.extra?' ('+S.extra+')':''),'Estrutura: '+S.estr,'Recursos: '+(recs().join(', ')||'ainda não defini'),'Empresa: '+S.nome,'Segmento: '+(S.seg||'não informado'),'Responsável: '+S.resp,'Contato: '+S.cont,'Objetivo: '+S.obj];
 if(S.info.trim())l.push('Informações adicionais: '+S.info.trim());l.push('','(Briefing montado no simulador do site da Voluen.)');return l.join('\n')}
function opt(arr,sel,k){return '<div class="sx-op" role="group">'+arr.map(function(a,i){return '<button type="button" data-k="'+k+'" data-v="'+esc(a)+'" aria-pressed="'+(k==='rec'?!!S.rec[a]:sel===a)+'">'+esc(a)+'</button>'}).join('')+'</div>'}
function fld(id,rot,val,extra,tag){var er=S.err[id];var h='<label class="'+(extra||'')+'">'+rot+(tag==='ta'?'<textarea':'<input')+' data-f="'+id+'" '+(tag==='ta'?'':'value="'+esc(val)+'" ')+'aria-invalid="'+!!er+'"'+(er?' aria-describedby="e-'+id+'"':'')+(id==='cont'?' autocomplete="email" inputmode="email"':'')+(id==='nome'?' autocomplete="organization"':'')+(id==='resp'?' autocomplete="name"':'')+(tag==='ta'?'>'+esc(val)+'</textarea>':'>')+(er?'<span class="sx-er" id="e-'+id+'">'+er+'</span>':'')+'</label>';return h}
function draw(foco){
 if(!sim)return;var p=S.passo,h='<div class="sx-pg"><span>Passo '+(p+1)+' de 5</span><div class="sx-pb" role="progressbar" aria-label="Progresso do simulador" aria-valuemin="1" aria-valuemax="5" aria-valuenow="'+(p+1)+'"><i style="width:'+((p+1)*20)+'%"></i></div></div><div class="sx-stp"><h3 tabindex="-1" id="sxH">'+TIT[p]+'</h3><p>'+SUB[p]+'</p>';
 if(p===0)h+=opt(T,S.tipo,'tipo');
 if(p===1)h+=opt(E,S.estr,'estr');
 if(p===2)h+=opt(R,'','rec');
 if(p===3)h+='<div class="sx-fd">'+fld('nome','Nome da empresa *',S.nome)+fld('seg','Segmento',S.seg)+fld('resp','Nome do responsável *',S.resp)+fld('cont','Contato (e-mail ou telefone com DDD) *',S.cont)+fld('obj','Objetivo do projeto *',S.obj,'w2','ta')+fld('info','Informações adicionais',S.info,'w2','ta')+'</div>';
 if(p===4){var L=[['Tipo',S.tipo+(S.extra?' · '+S.extra:''),0],['Estrutura',S.estr,1],['Recursos',recs().join(', ')||'Ainda não defini',2],['Empresa',S.nome+(S.seg?' · '+S.seg:''),3],['Responsável',S.resp,3],['Contato',S.cont,3],['Objetivo',S.obj+(S.info.trim()?'\n'+S.info.trim():''),3]];
  h+='<dl class="sx-sm">'+L.map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1]).replace(/\n/g,'<br>')+'</dd><button type="button" data-ed="'+r[2]+'" aria-label="Editar '+r[0]+'">Editar</button></div>'}).join('')+'</dl>'}
 h+='</div><div class="sx-nv">'+(p>0?'<button type="button" class="btn vl" data-nav="-1"><span>← Voltar</span></button>':'');
 if(p<4)h+='<button type="button" class="btn pri" data-nav="1"'+((p===0&&!S.tipo)||(p===1&&!S.estr)?' disabled':'')+'><span>'+(p===3?'Revisar resumo':p===2?(recs().length?'Continuar':'Pular esta etapa'):'Continuar')+'</span></button>';
 else h+='<a class="btn pri" id="sxWa" href="'+WA+'?text='+encodeURIComponent(msg())+'" target="_blank" rel="noopener"><span>Abrir WhatsApp com a mensagem</span></a><button type="button" class="btn lg sx-gl" data-cp="1"><span>Copiar resumo</span></button><button type="button" class="btn vl" data-rs="1"><span>Recomeçar</span></button>';
 h+='</div>'+(p===4?'<p class="sx-ok" id="sxOk" role="status">Nada foi enviado ainda. O WhatsApp abre com a mensagem pronta e ela só segue quando você tocar em enviar.</p>':'');
 sim.innerHTML=h;if(foco!==false){var t=$('#sxH');t&&t.focus({preventScroll:true})}}
if(sim){
 sim.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){var k=b.dataset.k,v=b.dataset.v;if(k==='rec'){S.rec[v]=!S.rec[v];b.setAttribute('aria-pressed',!!S.rec[v]);var c=$('[data-nav="1"] span',sim);if(c)c.textContent=recs().length?'Continuar':'Pular esta etapa'}else{S[k]=v;if(k==='tipo')S.extra='';$$('[data-k="'+k+'"]',sim).forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('[data-nav="1"]',sim).disabled=false}return}
  if(b.dataset.nav){var d=+b.dataset.nav;if(d>0&&S.passo===3&&!valida()){draw(false);var er=$('[aria-invalid=true]',sim);er&&er.focus();return}S.passo=Math.max(0,Math.min(4,S.passo+d));draw();return}
  if(b.dataset.ed){S.passo=+b.dataset.ed;draw();return}
  if(b.dataset.rs){S.passo=0;S.tipo=S.estr=S.extra='';S.rec={};draw();return}
  if(b.dataset.cp){var ok=$('#sxOk');(navigator.clipboard?navigator.clipboard.writeText(msg()):Promise.reject()).then(function(){ok.textContent='Resumo copiado. Nada foi enviado.'},function(){ok.textContent='Não foi possível copiar automaticamente. Use o botão do WhatsApp.'})}});
 sim.addEventListener('input',function(e){var f=e.target.dataset.f;if(f)S[f]=e.target.value});
 draw(false)}

/* ---- método: linha acompanha a rolagem ---- */
var tl=$('#sxTl');
if(tl){var st=$$('.sx-st',tl),tk2=0;
 function lin(){tk2=0;var r=tl.getBoundingClientRect(),vh=innerHeight,p=Math.max(0,Math.min(1,(vh*.6-r.top)/r.height));tl.style.setProperty('--p',p.toFixed(3));
  st.forEach(function(s){var q=s.getBoundingClientRect();s.classList.toggle('on',q.top<vh*.72)})}
 addEventListener('scroll',function(){if(!tk2){tk2=1;requestAnimationFrame(lin)}},{passive:true});addEventListener('resize',lin);lin()}
})();
