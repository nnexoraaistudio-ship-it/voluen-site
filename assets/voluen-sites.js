/* Voluen Sites, novo modelo. Sem dependências. */
(function(){
'use strict';
document.documentElement.classList.add('js');
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
var DEMO='/demos/',WA='https://wa.me/559981816552';
var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var lim=function(v,a,b){return v<a?a:v>b?b:v},mix=function(a,b,t){return a+(b-a)*t};
var fase=function(v,a,b){var t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---- conteúdo ---- */
var P=[
['brasa-do-sertao','Brasa do Sertão','Restaurantes','Cozinha regional com cardápio, pedido simulado e reserva de mesa.',['Cardápio por categorias','Pedido para o WhatsApp (simulado)','Reserva de mesa (simulada)'],'Restaurante'],
['horizonte-imoveis','Horizonte Imóveis','Imobiliárias','Vitrine com busca, filtros e página de cada imóvel. Imóveis e valores fictícios.',['Busca com filtros','Página do imóvel com galeria','Agendamento de visita (simulado)'],'Catálogo digital'],
['clinica-vida-plena','Clínica Vida Plena','Clínicas','Tom acolhedor, especialidades organizadas e agendamento em três passos.',['Especialidades interativas','Agendamento em 3 passos (simulado)','Texto ampliável e alto contraste'],'Site institucional'],
['casa-linha','Casa Linha','Lojas','Catálogo com jeito de revista, filtros e lista para pedir orçamento.',['Filtros por ambiente e material','Lista de desejos','Pedido de orçamento (simulado)'],'Catálogo digital'],
['norte-advisory','Norte Advisory','Escritórios','Consultoria com composição editorial e uma autoavaliação simulada.',['Autoavaliação em 5 perguntas (simulada)','Áreas de atuação','Índice lateral de navegação'],'Site institucional'],
['atelie-lume','Ateliê Lume','Beleza','Ateliê autoral e delicado, com serviços, galeria e agendamento simples.',['Serviços em carrossel','Galeria de detalhes','Agendamento (simulado)'],'Landing page'],
['prime-reparos','Prime Reparos','Serviços','Comunicação direta: escolha o serviço e peça o orçamento em quatro toques.',['Orçamento guiado (simulado)','Serviços por categoria','Barra fixa no celular'],'Landing page']];
var B=[
['Sites institucionais','Apresentam a empresa com clareza e passam confiança desde o primeiro acesso.','Site institucional','norte-advisory-d'],
['Landing pages','Uma página, uma oferta, um próximo passo.','Landing page','prime-reparos-d'],
['Cardápios digitais','Pratos, categorias e pedido pelo WhatsApp.','Restaurante','brasa-do-sertao-m'],
['Catálogos digitais','Produtos organizados e fáceis de consultar.','Catálogo digital','horizonte-imoveis-d'],
['Lojas virtuais','Vitrine e compra em um caminho simples.','Loja virtual','casa-linha-d'],
['Redesign de sites','Renovamos o que já existe, mantendo o que funciona.','Projeto personalizado','clinica-vida-plena-d'],
['Sites personalizados','Quando o seu caso pede algo sob medida.','Projeto personalizado','atelie-lume-d'],
['Manutenção e evolução','Ajustes, atualizações e novos recursos depois que o site está no ar.','Projeto personalizado','']];
var D=[
['Design personalizado','Nada de modelo pronto: cada site parte da sua marca.','<path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.500L2 2l3.500 14.500L13 18l5-5z"/><path d="m2 2 7.600 7.600"/><circle cx="11" cy="11" r="2"/>'],
['Experiência intuitiva','Quem visita encontra o que procura sem esforço.','<path d="m3 3 7 18 2.500-7.500L20 11z"/><path d="m14 14 6 6"/>'],
['Desenvolvimento responsivo','Pensado para celular, tablet e computador.','<rect x="2" y="4" width="15" height="11" rx="2"/><path d="M7 19h5"/><rect x="15" y="9" width="7" height="12" rx="2" fill="#051227"/>'],
['Performance','Páginas leves, com atenção ao tempo de carregamento.','<path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 14 4-5"/>'],
['Segurança desde a concepção','Boas práticas aplicadas desde o início do projeto.','<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'],
['Estrutura preparada para SEO','Base técnica organizada para buscadores.','<circle cx="11" cy="11" r="7"/><path d="m21 21-4.500-4.500"/>'],
['Integrações inteligentes','WhatsApp, formulários e outros recursos, conforme a necessidade.','<path d="M21 12a8.500 8.500 0 0 1-12.500 7.500L3 21l1.600-5.300A8.500 8.500 0 1 1 21 12z"/>'],
['Evolução contínua','O site pode crescer junto com o seu negócio.','<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>']];

$('#bento').innerHTML=B.map(function(b,i){
 var im=b[3]?'<img src="/img/sites/'+b[3]+'.webp" alt="" loading="lazy" decoding="async">':'<i></i>';
 return '<article class="cx r b'+i+'" style="--d:'+(i%4*.08)+'s"><div class="v" aria-hidden="true">'+im+(i===5?im:'')+'</div><div class="t"><h3>'+b[0]+'</h3><p>'+b[1]+'</p><span class="ir" aria-hidden="true">Simular este projeto</span></div><button type="button" data-i="'+i+'">Simular: '+b[0]+'</button></article>'}).join('');
$('#dfs').innerHTML=D.map(function(d,i){return '<li class="cx r" style="--d:'+(i%4*.09)+'s"><svg viewBox="0 0 24 24" aria-hidden="true">'+d[2]+'</svg><h3>'+d[0]+'</h3><p>'+d[1]+'</p></li>'}).join('');
document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.bt,.seta,.cx');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});

/* ---- vidro: cada peça recebe uma lâmina; no Chrome/Edge a borda da lâmina funciona como lente ---- */
var lenteOk=!!(navigator.userAgentData&&navigator.userAgentData.brands.some(function(b){return b.brand==='Chromium'}))&&!matchMedia('(pointer:coarse)').matches;
var defs=null,nl=0,medeL=window.ResizeObserver?new ResizeObserver(function(es){es.forEach(function(e){clearTimeout(e.target._t);e.target._t=setTimeout(function(){curva(e.target)},160)})}):null;
function vidro(sel){$$(sel).forEach(function(e){if(e.querySelector(':scope>.lam'))return;e.classList.add('vd');var l=document.createElement('i');l.className='lam';l.setAttribute('aria-hidden','true');e.insertBefore(l,e.firstChild);if(lenteOk&&medeL&&!e.matches('.t,#menu,.dfs li,.barra,#sim .bt,.ficha .bt'))medeL.observe(l)})}
function curva(l){var w=l.offsetWidth,h=l.offsetHeight;if(!w||!h||!l.isConnected||l._m===w+'x'+h)return;l._m=w+'x'+h;
 var q=Math.min(1,520/w),cw=Math.max(2,Math.round(w*q)),chh=Math.max(2,Math.round(h*q)),c=document.createElement('canvas');c.width=cw;c.height=chh;
 var x=c.getContext('2d'),im=x.createImageData(cw,chh),R=Math.min(parseFloat(getComputedStyle(l).borderTopLeftRadius)||0,w/2,h/2),bz=Math.min(26,h*.42),n=0;
 for(var j=0;j<chh;j++)for(var i=0;i<cw;i++){var px=(i+.5)/q-w/2,py=(j+.5)/q-h/2,qx=Math.abs(px)-w/2+R,qy=Math.abs(py)-h/2+R,ox=Math.max(qx,0),oy=Math.max(qy,0),o=Math.hypot(ox,oy),d=-(o+Math.min(Math.max(qx,qy),0)-R),nx,ny;
  if(o>0){nx=ox/o;ny=oy/o}else if(qx>qy){nx=1;ny=0}else{nx=0;ny=1}
  var k=lim(1-d/bz,0,1);k=k*k;im.data[n++]=128-127*k*nx*(px<0?-1:1);im.data[n++]=128-127*k*ny*(py<0?-1:1);im.data[n++]=128;im.data[n++]=255}
 x.putImageData(im,0,0);
 if(!defs){var sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('width',0);sv.setAttribute('height',0);sv.style.position='absolute';sv.setAttribute('aria-hidden','true');document.body.appendChild(sv);defs=sv}
 var id=l._id||(l._id='lente'+(++nl)),old=document.getElementById(id);if(old)old.remove();
 var t=document.createElement('div');t.innerHTML='<svg><filter id="'+id+'" x="0" y="0" width="'+w+'" height="'+h+'" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="'+c.toDataURL()+'" x="0" y="0" width="'+w+'" height="'+h+'" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="'+Math.min(70,h*.9).toFixed(0)+'" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
 defs.appendChild(t.querySelector('filter'));l.style.setProperty('--lente','url(#'+id+')')}
vidro('.nav,#menu,.barra,.bt,.seta,.abas-v,.bento .t,.dfs li,#sim');

/* ---- títulos palavra a palavra ---- */
$$('[data-split]').forEach(function(h){var t=h.textContent;h.setAttribute('aria-label',t);
 h.innerHTML=t.split(' ').map(function(w,i){return '<span class="p" aria-hidden="true" style="--i:'+i+'">'+esc(w)+'</span>'}).join(' ')});
$('h1').style.setProperty('--b','.35s');
var ver=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');ver.unobserve(e.target)}})},{rootMargin:'0px 0px -9% 0px'});
$$('[data-split],.r').forEach(function(e){ver.observe(e)});

/* ---- menu ---- */
var menu=$('#menu'),hamb=$('#hamb');
function abre(v){menu.classList.toggle('ab',v);hamb.setAttribute('aria-expanded',v);hamb.setAttribute('aria-label',v?'Fechar menu':'Abrir menu')}
hamb.onclick=function(){abre(!menu.classList.contains('ab'))};
document.addEventListener('click',function(e){if(!e.target.closest('#hamb'))abre(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')abre(false)});
var atual=new IntersectionObserver(function(es){es.forEach(function(e){var a=$('#menu a[href="#'+e.target.id+'"]');if(a)a.classList.toggle('on',e.isIntersecting)})},{rootMargin:'-50% 0px -49% 0px'});
$$('main section[id]').forEach(function(s){atual.observe(s)});

/* ---- roda de projetos ---- */
var roda=$('#roda'),abas=$('#abas'),ficha=$('#ficha'),N=P.length,alvo=0,pos=0,sel=-1,arr=null,livre=true,naTela=false,largura=0;
var retrato=matchMedia('(max-width:700px)');
// as capas só baixam depois do resto da página, ou quando a roda está chegando
var perto=false;
function fotos(){perto=true;$$('img[data-src]',roda).forEach(function(im){im.src=im.dataset.src;im.removeAttribute('data-src')})}
new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();fotos()}},{rootMargin:'900px 0px'}).observe(roda);
addEventListener('load',fotos);
function capas(){roda.innerHTML=P.map(function(p,i){var s=retrato.matches?'m':'d';return '<figure class="pj" data-i="'+i+'"><div class="q"><img data-src="/img/sites/'+p[0]+'-'+s+'.webp" alt="Demonstração '+esc(p[1])+'" decoding="async"></div><div class="c"><img data-src="/img/sites/'+p[0]+'-m.webp" alt="" decoding="async"></div></figure>'}).join('');sel=-1;medeRoda();if(perto)fotos()}
function medeRoda(){var q=$('.pj');largura=q.offsetWidth;roda.style.setProperty('--qh',q.offsetHeight+'px')}
abas.innerHTML=P.map(function(p,i){return '<button type="button" aria-pressed="false" data-i="'+i+'">'+p[2]+'</button>'}).join('')+'<i class="lente" aria-hidden="true"></i>';
abas.insertBefore(abas.lastChild,abas.firstChild);
var modn=function(i){return ((i%N)+N)%N};
function escolhe(){var i=modn(Math.round(alvo));if(i===sel)return;sel=i;var p=P[i];
 $$('.pj',roda).forEach(function(c,k){c.classList.toggle('on',k===i)});
 $$('button',abas).forEach(function(b,k){b.setAttribute('aria-pressed',k===i);if(k===i)abas.scrollTo({left:b.offsetLeft-(abas.clientWidth-b.offsetWidth)/2,behavior:calmo?'auto':'smooth'})});
 ficha.innerHTML='<div><h3>'+p[1]+'</h3><p>'+p[3]+'</p></div><ul>'+p[4].map(function(f){return '<li>'+f+'</li>'}).join('')+'</ul><div class="bts"><a class="bt azul" href="'+DEMO+p[0]+'/" target="_blank" rel="noopener">Navegar na demonstração</a><button type="button" class="bt linha" id="igual">Quero um parecido</button></div>';lente();vidro('.ficha .bt')}
function vai(i){livre=false;var d=modn(i-Math.round(alvo));if(d>N/2)d-=N;alvo=Math.round(alvo)+d;escolhe()}
function lente(){var b=$('[aria-pressed=true]',abas),l=$('.lente',abas);if(b){l.style.width=b.offsetWidth+'px';l.style.transform='translateX('+b.offsetLeft+'px)'}}
$('#ant').onclick=function(){vai(modn(sel-1))};$('#prox').onclick=function(){vai(modn(sel+1))};
function posiciona(){$$('.pj',roda).forEach(function(c,i){var d=modn(i-pos);if(d>N/2)d-=N;var a=Math.abs(d),s=d<0?-1:1,k=Math.min(a,1),m=retrato.matches;
 var x=s*(k*(m?.74:.66)+Math.max(a-1,0)*.36)*largura,z=-k*(m?130:300)-Math.max(a-1,0)*200;
 c.style.transform='translate3d('+x.toFixed(1)+'px,0,'+z.toFixed(1)+'px) rotateY('+(-s*k*(m?20:34)).toFixed(2)+'deg)';
 c.style.opacity=lim(2.9-a,0,1).toFixed(3);c.style.zIndex=20-Math.round(a*4);c.style.visibility=a>2.9?'hidden':'visible';c.style.filter=k>.02?'brightness('+(1-k*.45).toFixed(2)+')':''})}
abas.onclick=function(e){var b=e.target.closest('button');if(b)vai(+b.dataset.i)};
roda.onkeydown=function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){e.preventDefault();vai(modn(sel+k))}};
roda.onpointerdown=function(e){if(e.button)return;livre=false;arr={x:e.clientX,p:alvo,m:0,t:e.target.closest('.pj'),v:0,u:e.clientX}};
addEventListener('pointermove',function(e){if(!arr)return;var d=e.clientX-arr.x;arr.m=Math.max(arr.m,Math.abs(d));arr.v=arr.v*.6+(e.clientX-arr.u)*.4;arr.u=e.clientX;alvo=arr.p-d/(largura*.7);escolhe()},{passive:true});
function solta(e){if(!arr)return;var a=arr;arr=null;if(a.m<6&&e.type==='pointerup'){alvo=Math.round(a.p);if(a.t)vai(+a.t.dataset.i);return}alvo=Math.round(alvo-lim(a.v/26,-.6,.6));escolhe()}
addEventListener('pointerup',solta);addEventListener('pointercancel',solta);
new IntersectionObserver(function(e){naTela=e[0].isIntersecting},{threshold:.5}).observe(roda);
if(!calmo)setInterval(function(){if(livre&&naTela&&!document.hidden&&!roda.matches(':hover,:focus')){alvo=Math.round(alvo)+1;escolhe()}},5200);
retrato.addEventListener('change',capas);capas();escolhe();

/* ---- simulador ---- */
var S={passo:0,tipo:'',estr:'',rec:{},nome:'',seg:'',resp:'',cont:'',obj:'',info:'',extra:'',err:{}},sim=$('#sim');
var T=['Site institucional','Landing page','Restaurante','Loja virtual','Catálogo digital','Projeto personalizado'],
E=['Página única','Até 5 páginas','Até 10 páginas','Mais de 10 páginas','Ainda não sei'],
R=['Integração com WhatsApp','Agendamento online','Painel administrativo','Pagamentos online','Blog','Formulários de contato','Catálogo de produtos','Cardápio digital','Integrações personalizadas','Manutenção mensal'],
TIT=[['Qual é o tipo de projeto?','Escolha o que mais se aproxima do que você precisa.'],['Qual estrutura você imagina?','Uma estimativa já ajuda. Em dúvida, marque “Ainda não sei”.'],['Quais recursos fazem sentido?','Marque quantos quiser. Você pode pular esta etapa.'],['Conte sobre o seu negócio','Campos com * são obrigatórios.'],['Revise o seu briefing','Você pode editar qualquer parte antes de abrir o WhatsApp.']];
var recs=function(){return R.filter(function(r){return S.rec[r]})};
function valida(){var e={},t=function(k){return S[k].trim()},c=t('cont'),n=c.replace(/\D/g,'');
 if(t('nome').length<2)e.nome='Informe o nome da empresa.';if(t('resp').length<2)e.resp='Informe o nome do responsável.';
 if(!(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)||(n.length>=10&&n.length<=13&&!/[a-z]/i.test(c))))e.cont='Use um e-mail válido ou telefone com DDD.';
 if(t('obj').length<5)e.obj='Descreva em poucas palavras o objetivo.';S.err=e;return !Object.keys(e).length}
function msg(){var l=['Olá, Voluen! Quero conversar sobre um projeto de site.','','Tipo de projeto: '+S.tipo+(S.extra?' ('+S.extra+')':''),'Estrutura: '+S.estr,'Recursos: '+(recs().join(', ')||'ainda não defini'),'Empresa: '+S.nome,'Segmento: '+(S.seg||'não informado'),'Responsável: '+S.resp,'Contato: '+S.cont,'Objetivo: '+S.obj];
 if(S.info.trim())l.push('Informações adicionais: '+S.info.trim());l.push('','(Briefing montado no simulador do site da Voluen.)');return l.join('\n')}
function ops(a,k){return '<div class="ops'+(k==='rec'?' dup':'')+'">'+a.map(function(v){return '<button type="button" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(k==='rec'?!!S.rec[v]:S[k]===v)+'">'+v+'</button>'}).join('')+'</div>'}
function cp(k,r,l,ta,ac){var er=S.err[k],a=' id="c-'+k+'" data-f="'+k+'" aria-invalid="'+!!er+'"'+(er?' aria-describedby="e-'+k+'"':'')+(ac?' autocomplete="'+ac+'"':'');
 return '<label class="'+(l?'l2':'')+'">'+r+(ta?'<textarea'+a+'>'+esc(S[k])+'</textarea>':'<input'+a+' value="'+esc(S[k])+'">')+(er?'<em id="e-'+k+'">'+er+'</em>':'')+'</label>'}
function desenha(foco){var p=S.passo,h='<span>Passo '+(p+1)+' de 5</span><div class="prog"><i style="width:'+Math.max(0,p*20)+'%"></i></div><div class="et"><h3 tabindex="-1">'+TIT[p][0]+'</h3><p class="sub">'+TIT[p][1]+'</p>';
 if(p===0)h+=(S.extra?'<p class="sub">Você escolheu: '+esc(S.extra)+'</p>':'')+ops(T,'tipo');if(p===1)h+=ops(E,'estr');if(p===2)h+=ops(R,'rec');
 if(p===3)h+='<div class="cps">'+cp('nome','Nome da empresa *',0,0,'organization')+cp('seg','Segmento')+cp('resp','Seu nome *',0,0,'name')+cp('cont','E-mail ou telefone com DDD *')+cp('obj','Objetivo do projeto *',1,1)+cp('info','Informações adicionais',1,1)+'</div>';
 if(p===4)h+='<dl class="res">'+[['Tipo',S.tipo+(S.extra?' · '+S.extra:''),0],['Estrutura',S.estr,1],['Recursos',recs().join(', ')||'Ainda não defini',2],['Empresa',S.nome+(S.seg?' · '+S.seg:''),3],['Responsável',S.resp,3],['Contato',S.cont,3],['Objetivo',S.obj+(S.info.trim()?'\n'+S.info.trim():''),3]].map(function(r){return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd><button type="button" data-ed="'+r[2]+'" aria-label="Editar '+r[0]+'">Editar</button></div>'}).join('')+'</dl>';
 h+='</div><div class="nvg">'+(p?'<button type="button" class="bt linha" data-n="-1">Voltar</button>':'');
 h+=p<4?'<button type="button" class="bt azul" data-n="1"'+((p===0&&!S.tipo)||(p===1&&!S.estr)?' disabled':'')+'>'+(p===3?'Revisar resumo':p===2&&!recs().length?'Pular etapa':'Continuar')+'</button>':'<button type="button" class="bt linha" data-cp="1">Copiar</button><a class="bt azul" href="'+WA+'?text='+encodeURIComponent(msg())+'" target="_blank" rel="noopener">Abrir no WhatsApp</a>';
 h+='</div>'+(p===4?'<p class="st" role="status">Nada foi enviado ainda. A mensagem só segue quando você tocar em enviar no WhatsApp.</p>':'');
 var lam=$('.lam',sim);sim.innerHTML=h;if(lam)sim.insertBefore(lam,sim.firstChild);vidro('#sim .bt');requestAnimationFrame(function(){requestAnimationFrame(function(){var i=$('.prog i',sim);if(i)i.style.width=(p+1)*20+'%'})});
 if(foco){var t=$('h3',sim);t.focus({preventScroll:true});if(sim.getBoundingClientRect().top<0)sim.scrollIntoView({behavior:calmo?'auto':'smooth'})}}
sim.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
 if(d.k){if(d.k==='rec'){S.rec[d.v]=!S.rec[d.v];b.setAttribute('aria-pressed',S.rec[d.v]);$('[data-n="1"]',sim).lastChild.nodeValue=recs().length?'Continuar':'Pular etapa'}
  else{S[d.k]=d.v;$$('[data-k]',sim).forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('[data-n="1"]',sim).disabled=false}}
 else if(d.n){if(d.n==='1'&&S.passo===3&&!valida()){desenha();$('[aria-invalid=true]',sim).focus();return}S.passo=lim(S.passo+ +d.n,0,4);desenha(1)}
 else if(d.ed){S.passo=+d.ed;desenha(1)}
 else if(d.cp){var s=$('.st',sim);(navigator.clipboard?navigator.clipboard.writeText(msg()):Promise.reject()).then(function(){s.textContent='Resumo copiado. Nada foi enviado.'},function(){s.textContent='Não foi possível copiar. Use o botão do WhatsApp.'})}});
sim.addEventListener('input',function(e){var f=e.target.dataset.f;if(!f)return;S[f]=e.target.value;if(S.err[f]){delete S.err[f];e.target.setAttribute('aria-invalid',false);var m=$('#e-'+f);if(m)m.remove()}});
desenha();
function leva(tipo,extra){S.tipo=tipo;S.extra=extra;S.passo=1;desenha();$('#simulador').scrollIntoView({behavior:calmo?'auto':'smooth'})}
$('#bento').onclick=function(e){var b=e.target.closest('button');if(!b)return;var i=+b.dataset.i;if(i===7)S.rec['Manutenção mensal']=true;leva(B[i][2],B[i][0])};
ficha.onclick=function(e){if(e.target.closest('#igual'))leva(P[sel][5],'parecido com a demonstração '+P[sel][1])};

/* ---- anel de luz: um só, atrás da página toda; muda de lugar e forma com a rolagem ---- */
var cv=$('#luz'),gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'}),U={},prog;
var FS='precision highp float;uniform vec2 res;uniform vec2 c;uniform float R,I,t,arco,ecl,giro,esc,seda,chao,aur,rol;'
+'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'
+'float estrela(vec2 g,float lim1){vec2 c0=floor(g),q=fract(g)-.5;float r0=h(c0);vec2 o=(vec2(h(c0+7.1),h(c0+3.7))-.5)*.7;float br=step(lim1,r0)*(.35+.65*h(c0+1.3));return br*(.6+.4*sin(t*(.6+r0*2.)+r0*40.))*exp(-dot(q-o,q-o)*1500.);}'
+'void main(){vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec2 p=(f-c)/esc;float d=length(p),r=R/esc;vec2 n=p/max(d,1e-4);'
+'float a=abs(atan(n.x,n.y))/3.14159;'                                   /* 0 embaixo, 1 em cima */
+'float m=smoothstep(arco+.02,arco-.12,a);'
+'float lado=smoothstep(.12,.62,a);'
+'vec2 L=vec2(cos(giro),sin(giro));float fl=pow(max(dot(n,L),0.),2.5);'
+'float forca=mix(mix(.55,1.5,lado),.25+1.9*fl,ecl)*m;'
+'float e=d-r;float gr=mix(mix(.0022,.011,lado),mix(.0015,.012,fl),ecl);'
+'float nucleo=gr/(abs(e)+gr);nucleo=pow(nucleo,1.7);'
+'float fora=exp(-max(e,0.)*mix(5.2,3.6,ecl*fl))*step(0.,e);float dentro=exp(-max(-e,0.)*mix(13.,7.,ecl))*step(e,0.);'
+'vec3 azul=vec3(.03,.27,.78),cia=vec3(.17,.70,.95);'
+'vec3 col=vec3(.008,.036,.098)*(1.-.35*smoothstep(0.,1.2,d));'
/* seda: dobras de luz que saem do anel, com vales escuros entre elas */
+'vec3 ultra=vec3(.06,.13,.86),gelo=vec3(.62,.86,1.);'
+'float ex=max(e,0.);float on=ex*21.*(1.-.25*ex)+2.6*(n.y-.9)*smoothstep(0.,.25,ex)+1.5*ex*sin(p.x*3.1+t*.22)+(1.3*sin(p.x*2.3+t*.16)+.9*sin(p.y*3.3-t*.13))*smoothstep(0.,.3,ex);'
+'float dob=.5+.5*cos(on);dob=pow(dob,2.6);float cai=exp(-ex*2.1)*step(0.,e);float vinco=pow(.5+.5*cos(on+.55),26.);'
+'float sd=seda*m*mix(1.,.35+fl,ecl);'
+'col+=sd*cai*(ultra*(.06+.85*dob)+cia*dob*dob*.30*exp(-ex*1.6)+gelo*pow(dob,5.)*.16*lado*exp(-ex*1.2)+gelo*vinco*.36*exp(-ex*1.2));'
/* cúpula escura no fundo do anel, como um planeta nascendo */
+'vec2 pc=p-vec2(0.,r*1.02);float dc=length(pc)-r*.52;col+=seda*(1.-ecl)*step(e,0.)*(ultra*exp(-abs(dc)*(dc>0.?22.:9.))*.34+cia*exp(-abs(dc)*150.)*.22)*smoothstep(0.,-.3,pc.y);'
+'col+=forca*(azul*fora*mix(.95,.2,seda)+azul*dentro*.6+cia*exp(-abs(e)*26.)*.55+vec3(.86,.97,1.)*nucleo*1.15);'
/* fios de luz que ondulam junto do anel */
+'float fio=0.;for(int i=0;i<4;i++){float k=float(i);float o=.035+.03*k+.03*sin(a*(5.+k)+t*(.35+.09*k)+k*1.7)*lado;float g=abs(e+o*(.3+lado));fio+=.0013/(g+.0024)*(.55-.1*k);}'
+'col+=cia*fio*m*lado*(1.-ecl)*.8;'
/* cometa que percorre o anel */
+'float an=atan(n.y,n.x),ca=t*.55;float df=mod(ca-an,6.28318);float ras=exp(-df*2.4)*smoothstep(0.,.16,df);float ec=e+r*.13+.05*sin(t*.4);'
+'col+=(cia*exp(-abs(ec)*60.)*.9+vec3(1.)*exp(-abs(ec)*420.))*ras*m*(1.-.75*ecl)*.75;'
/* clarão do eclipse */
+'vec2 q=p-L*r;col+=ecl*m*(azul*exp(-length(q*vec2(1.,1.))*4.)*1.5+cia*exp(-length(q)*11.)*.8+vec3(.9,.98,1.)*exp(-length(q)*30.)*.6);'
/* interior escuro para o texto */
+'col=mix(vec3(.008,.036,.098),col,I);'
+'vec2 s0=(f-.5*res)/esc;'
/* aurora: faixas largas e lentas na diagonal, com linhas verticais finas */
+'if(aur>.01){vec2 q2=vec2(s0.x*.93-s0.y*.36,s0.y*.93+s0.x*.36);float y1=q2.y-.10+.13*sin(q2.x*2.1+t*.13)+.05*sin(q2.x*4.7-t*.17),y2=q2.y+.30+.10*sin(q2.x*1.6-t*.10+2.),y3=q2.y-.46+.09*sin(q2.x*2.6+t*.12+4.);'
+'float te=.62+.38*sin(q2.x*3.1+t*.2+sin(q2.y*6.));'
+'float b1=exp(-pow(abs(y1)/(y1>0.?.30:.055),2.)),b2=exp(-pow(abs(y2)/(y2>0.?.34:.07),2.)),b3=exp(-pow(abs(y3)/(y3>0.?.26:.05),2.));'
+'col+=aur*(ultra*(b1*.55+b2*.62*(1.2-te)+b3*.5)+cia*(b1*b1*.30*te+b2*b2*.14+b3*b3*.2)+gelo*exp(-abs(y1)*70.)*.16*te);'
+'float vx=abs(fract(f.x/res.x*7.)-.5);col+=aur*azul*smoothstep(.4965,.4995,vx)*.55*(1.-f.y/res.y);}'
/* chão: grade em perspectiva que anda na direção de quem olha */
+'if(chao>.01){float yy=f.y/res.y-.70;if(yy>0.){float z=.16/(yy+.012);vec2 g=vec2(s0.x*z*2.6,z*1.7+t*.12);vec2 l=abs(fract(g)-.5);float wx=1.7/esc*z*2.6,wy=1.7/res.y*z*z*10.6;float lx=(1.-smoothstep(0.,wx,.5-l.x))*(1.-smoothstep(.12,.4,wx)),ly=(1.-smoothstep(0.,wy,.5-l.y))*(1.-smoothstep(.12,.4,wy));float lo=smoothstep(0.,.13,yy);'
+'col+=chao*((ultra*1.2+cia*.35)*pow(yy/.30,2.)*.55+(cia*.8+gelo*.2)*max(lx,ly)*lo*.5);}'
+'col+=chao*ultra*exp(-abs(yy)*9.)*.35*exp(-s0.x*s0.x*1.6);}'
/* estrelas em duas profundidades, que se movem menos que a página */
+'float ek=esc/res.y;float st=estrela(vec2(s0.x,s0.y)*ek*15.+vec2(0.,rol*1.2),.88)+estrela(vec2(s0.x,s0.y)*ek*9.+vec2(3.7,rol*1.7),.93);'
+'col+=vec3(.75,.88,1.)*st*(1.-smoothstep(.15,.7,col.b))*.9;'
+'col=1.-exp(-col*1.25);col+=(h(f+t)-.5)/200.;gl_FragColor=vec4(col,1.);}';
if(gl){var mk=function(ty,s){var o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o};
 prog=gl.createProgram();gl.attachShader(prog,mk(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(prog,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);
 if(gl.getProgramParameter(prog,gl.LINK_STATUS)){gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var lp=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  ['res','c','R','I','t','arco','ecl','giro','esc','seda','chao','aur','rol'].forEach(function(n){U[n]=gl.getUniformLocation(prog,n)})}else gl=null}
cv.addEventListener('webglcontextlost',function(){gl=null});

/* pontos da viagem do anel: [rolagem, x, y, raio, intensidade, eclipse] em frações da tela */
var W=0,H=0,K=1,pts=[],qual=1,M={};
function topo(e){return e.getBoundingClientRect().top+scrollY}
function mede(){W=innerWidth;H=innerHeight;medeRoda();lente();tamanho();
 var cel=W<700,sm=W<=960,g=function(id){var e=$(id),y=topo(e);return {y:y,f:y+e.offsetHeight-H}};
 var pa=g('#palco'),pr=g('#projetos'),so=g('#solucoes'),me=g('#metodo'),di=g('#diferenciais'),si=g('#simulador'),fi=g('#contato');
 M={pa:pa,me:me};var hh=$('#topo').offsetHeight,Rh=cel?Math.max(W*.86,H*.36):lim(W*.36,H*.5,H*.86),rp=cel?W*.62:Math.min(W*.40,H*.72),re=cel?W*.44:Math.min(W*.235,H*.41);
 pts=[[0,.5,(hh*.86-Rh)/H,Rh,1,0],[pa.y,.5,.5,rp,.85,0],[pa.y+(pa.f-pa.y)*.45,.5,.5,rp,.6,0],[pa.y+(pa.f-pa.y)*.72,.5,.5,cel?W*.5:H*.44,1,.0],[pa.f,.5,.5,cel?W*.5:H*.44,1,0],
 [pr.y,.5,cel?.78:.62,cel?W*.7:W*.42,.55,0],[pr.f,.5,.55,cel?W*.7:W*.42,.45,0],
 [so.y,.5,1.55,W*.9+300,.5,0],[so.f,.5,1.5,W*.9+300,.35,0],
 [me.y,cel?.62:.27,.5,re,cel?.5:1,1],[me.f,cel?.62:.27,.5,re,cel?.55:1,1],
 [di.y,.5,cel?-.2:.5-W*.62/H,cel?W*.95:W*.62,.8,0],[Math.max(di.f,di.y+1),.5,cel?-.4:.42-W*.62/H,cel?W*.95:W*.62,.4,0],
 [si.y,sm?.5:.72,.5,sm?W*.8:W*.262,sm?.4:.9,.3],[Math.max(si.f,si.y+1),sm?.5:.72,.5,sm?W*.8:W*.262,sm?.4:.9,.3],
 [fi.y,.5,cel?.44:.46,cel?W*.62:lim(W*.33,H*.44,H*.6),1,0]];
 /* seda, chão e aurora em cada parada */
 var fu=[[1,0,0],[1,0,0],[0.8,0,0],[0.8,0.7,0],[0.7,1,0],[0.7,0.3,0.2],[0.6,0,0.4],[0.3,0,1],[0.3,0,1],[0.7,0,0.1],[0.7,0,0.1],[0.9,0,0.35],[0.5,0,0.9],[0.8,0.5,0.2],[0.8,0.8,0.1],[1,1,0]];pts.forEach(function(q,k){q.push(fu[k][0],fu[k][1],fu[k][2])});
 for(var i=1;i<pts.length;i++)if(pts[i][0]<=pts[i-1][0])pts[i][0]=pts[i-1][0]+1}
function tamanho(){K=Math.min(1,1500/W)*qual;var nw=Math.round(W*K),nh=Math.round(H*K);if(cv.width===nw&&cv.height===nh)return;cv.width=nw;cv.height=nh;if(gl)gl.viewport(0,0,cv.width,cv.height)}
function anel(y){var i=1;while(i<pts.length-1&&y>pts[i][0])i++;var a=pts[i-1],b=pts[i],t=lim((y-a[0])/(b[0]-a[0]),0,1);t=t*t*(3-2*t);return a.map(function(v,k){return mix(v,b[k],t)})}

/* ---- palco: computador vira celular ---- */
var jan=$('#janela'),imD=$('#imD'),imM=$('#imM'),bar=$('.barra'),tela=$('#tela'),f1=$('#f1'),f2=$('#f2'),g1=$('#g1'),g2=$('#g2');
function palco(y){var a=M.pa,cel=W<700;if(y>a.f+H*1.1){return}
 var ch=lim(1-(a.y-y)/Math.min(a.y||1,H),0,1),q=lim((y-a.y)/(a.f-a.y),0,1);
 var WD=cel?W*.91:Math.min(1120,W*.88),HD=cel?Math.min(H*.4,300):Math.min(H*.66,640),HM=cel?Math.min(H*.68,W*1.62):Math.min(H*.72,700),WM=HM*(cel?.52:.485);
 var v=fase(q,.44,.64),w=mix(WD,WM,v),h=mix(HD,HM,v),bh=cel?30:40;
 var chE=1-Math.pow(1-ch,2),des=(H-HD)/2+(cel?0:H*.05),ty=mix(-(des)+14,cel?0:H*.05,chE);ty=mix(ty,cel?H*.07:H*.005,v);
 jan.style.width=w.toFixed(1)+'px';jan.style.height=h.toFixed(1)+'px';jan.style.borderRadius=mix(cel?16:20,HM*.062,v)+'px';
 jan.style.transform='translate3d(0,'+ty.toFixed(1)+'px,0) rotateX('+(mix(26,0,chE)).toFixed(2)+'deg) rotateY('+(Math.sin(v*Math.PI)*-24).toFixed(2)+'deg) scale('+mix(.94,1,chE).toFixed(3)+')';
 bar.style.height=bh+'px';bar.style.transform='translateY('+(-bh*fase(v,.3,.8))+'px)';var bv=bh*(1-fase(v,.3,.8));
 var hD=WD*4700/1440,hM=WM*6282/700,qd=fase(q,.06,.46),qm=fase(q,.62,.97);
 imD.style.width=WD+'px';imD.style.transform='translate3d(-50%,'+(bv-qd*Math.min(hD-HD,HD*(cel?2.6:2.55))).toFixed(1)+'px,0)';imD.style.opacity=1-fase(v,.35,.7);
 imM.style.width=WM+'px';imM.style.transform='translate3d(-50%,'+(bv-qm*Math.min(hM-HM,HM*2.15)).toFixed(1)+'px,0)';imM.style.opacity=fase(v,.3,.65);
 f1.style.opacity=fase(ch,.75,1)*(1-fase(q,.38,.46));f2.style.opacity=fase(q,.6,.68);
 var s=1-fase(q,.56,.72);g1.style.opacity=g2.style.opacity=1-s;g1.style.transform='translate3d('+(-s*160)+'px,-60%,0)';g2.style.transform='translate3d('+(s*160)+'px,-60%,0)';
 g1.style.right=g2.style.left='calc(50% + '+(WM/2+W*.045)+'px)'}

/* ---- método ---- */
var passos=$$('#passos li');
function metodo(){var m=H*.5,p=0;passos.forEach(function(l){var r=l.getBoundingClientRect(),d=(r.top+r.height/2-m)/r.height;l.classList.toggle('on',Math.abs(d)<.5||false);p+=lim(.5-d,0,1)});return p/passos.length}

/* ---- laço único ---- */
var ys=scrollY,met=0,ini=performance.now(),ant=ini,lentos=0,qd=0,sujo=true;
function quadro(agora){requestAnimationFrame(quadro);if(document.hidden)return;
 var dt=Math.min(agora-ant,60);ant=agora;var k=calmo?1:1-Math.exp(-dt/90);
 if(calmo&&!sujo&&Math.abs(ys-scrollY)<.5&&Math.abs(alvo-pos)<.001)return;sujo=false;
 ys+=(scrollY-ys)*k;if(Math.abs(scrollY-ys)<.2)ys=scrollY;
 palco(ys);
 if(Math.abs(alvo-pos)>.0005||quadro.r!==largura){pos+=(alvo-pos)*(calmo?1:1-Math.exp(-dt/(arr?50:170)));quadro.r=largura;posiciona()}
 met+=(metodo()-met)*k;
 if(gl){var s=anel(ys),t=calmo?3.2:(agora-ini)/1000,ab=calmo?1:1-Math.pow(1-lim((t-.15)/2.1,0,1),3),e=s[5];
  gl.uniform2f(U.res,cv.width,cv.height);gl.uniform2f(U.c,s[1]*cv.width,s[2]*cv.height);gl.uniform1f(U.R,s[3]*K*mix(.86,1,ab));gl.uniform1f(U.esc,Math.min(Math.max(W,700),H*1.25)*K);
  gl.uniform1f(U.I,s[4]);gl.uniform1f(U.t,t);gl.uniform1f(U.ecl,e);gl.uniform1f(U.seda,s[6]*lim(t/2.6-.1,0,1));gl.uniform1f(U.chao,s[7]);gl.uniform1f(U.aur,s[8]);gl.uniform1f(U.rol,ys/H);
  gl.uniform1f(U.arco,mix(ab*1.16,1.16,lim(ys/H,0,1)));
  gl.uniform1f(U.giro,mix(-3.5,-.35,met));gl.drawArrays(gl.TRIANGLES,0,3);
  /* aparelho lento: reduz a resolução só da luz */
  if(!calmo&&++qd>40&&qual>.4){lentos=lentos*.95+dt*.05;if(lentos>25){qual*=.75;if(qual<.6)document.documentElement.classList.add('leve');lentos=16;qd=0;tamanho()}}}}
var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){if(innerWidth!==W||Math.abs(innerHeight-H)>120)mede();sujo=true},120)});
addEventListener('load',function(){mede();sujo=true});if(document.fonts)document.fonts.ready.then(mede);
new ResizeObserver(function(){clearTimeout(rz);rz=setTimeout(function(){mede();sujo=true},150)}).observe($('main'));
addEventListener('scroll',function(){sujo=true},{passive:true});
mede();requestAnimationFrame(quadro);
})();
