/* Voluen: menu e faixa das frentes, iguais em todas as páginas. */
(function(){
'use strict';
var R=document.documentElement;
/* o HTML já vem pronto para funcionar sem animação (sem-gl, sem3d). Com o código no ar, essas classes saem e a classe js entra;
   se o código da página falhar, tudo volta e o conteúdo continua inteiro na tela */
/* veio de outra página do site? Então a cena continua, em vez de recomeçar a entrada */
var chegou=!!document.referrer&&document.referrer.indexOf(location.origin+'/')===0;
R.className=chegou?'js chegou':'js';
function mostraTudo(){R.className='sem-gl sem3d'}
addEventListener('error',function(e){var s=e.target;if(s&&s.tagName==='SCRIPT'||e.filename&&document.readyState!=='complete')mostraTudo()},true);
/* ---- passagem entre páginas ----
   A cena 3D da página nova só começa a ser montada depois que a passagem termina, em partes curtas, para o movimento não travar.
   Voluen.vez(): espera a passagem acabar e devolve a vez ao navegador. Voluen.programas(): prepara os desenhos da placa de vídeo sem parar a página. */
/* a página aberta primeiro é a casa; no computador, as outras entram por cima dela (ver "troca contínua") */
var casa=window,dentro=false;try{if(window.top!==window&&window.top.Voluen){casa=window.top;dentro=true}}catch(e){}
var solta,livre=new Promise(function(r){solta=r}),V=window.Voluen={chegou:chegou};
function respira(){return new Promise(function(r){setTimeout(r,0)})}
V.vez=function(){return livre.then(respira).then(function(){return casa.Voluen.passando})};
function visivel(){requestAnimationFrame(function(){setTimeout(solta,0)});setTimeout(solta,1500)}
if('onpagereveal' in window)addEventListener('pagereveal',function(e){var t=e.viewTransition;if(t){t.finished.then(solta,solta);setTimeout(solta,1500)}else visivel()},{once:true});
else document.addEventListener('DOMContentLoaded',visivel);
var feitos=new WeakMap();
V.programas=function(g,lista){
 var ex=g.getExtension('KHR_parallel_shader_compile'),m=feitos.get(g);if(!m)feitos.set(g,m=new Map());
 var ps=lista.map(function(l){var p=g.createProgram();[g.VERTEX_SHADER,g.FRAGMENT_SHADER].forEach(function(t,i){var s=g.createShader(t);g.shaderSource(s,l[i]);g.compileShader(s);g.attachShader(p,s)});
  (l[2]||[]).forEach(function(a,i){g.bindAttribLocation(p,i,a)});g.linkProgram(p);m.set(l[0]+l[1],p);return p});
 return new Promise(function(r){(function olha(){if(!ex||g.isContextLost()||ps.every(function(p){return g.getProgramParameter(p,ex.COMPLETION_STATUS_KHR)}))r();else setTimeout(olha,16)})()}).then(V.vez)};
/* a cena de verdade está na tela: o quadro parado pode sair */
V.mostra=function(){R.classList.add('cena-ok');if(V.pronta)V.pronta()};
/* devolve o programa já preparado; se houve erro, avisa quem chamou */
V.programa=function(g,v,f){var p=feitos.get(g).get(v+f);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p)||'programa de vídeo');return p};
/* ao parar o mouse num link do site, o endereço já começa a ser buscado: o clique não espera a internet */
function adianta(){var ja={};document.addEventListener('mouseover',function(e){var a=e.target.closest&&e.target.closest('a[href]');
 if(!a||a.origin!==location.origin||a.pathname===location.pathname||/^\/demos\//.test(a.pathname)||a.target==='_blank'||ja[a.pathname])return;
 if(casa.Voluen.prepara(a.href))return;
 ja[a.pathname]=1;var l=document.createElement('link');l.rel='prefetch';l.href=a.pathname;document.head.appendChild(l)},{passive:true})}
/* com a página já parada, traz os quadros das frentes para a troca seguinte */
if(!dentro)addEventListener('load',function(){V.vez().then(function(){setTimeout(function(){var c=navigator.connection;if(c&&(c.saveData||/2g/.test(c.effectiveType)))return;adianta();
 ['inicio','cidades','empresas','sites','sob-medida'].forEach(function(n){var l=document.createElement('link');l.rel='prefetch';l.as='image';l.href='/img/quadros/'+n+(innerWidth<861?'-m':'')+'.webp';document.head.appendChild(l)})},1500)})});
/* ---- troca contínua (computador) ----
   A página seguinte é montada por trás, com a atual ainda em movimento, e aparece por cima quando está pronta: nada para na tela.
   Cada página fica viva numa moldura do próprio site; a que não está à vista dorme e não gasta o aparelho.
   No celular, sem JavaScript ou se algo falhar, vale o link comum. */
var dorme=false,espera=[],num=0,tocam=new Set(),raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window),toca=HTMLMediaElement.prototype.play;
window.requestAnimationFrame=function(f){if(!dorme)return raf(f);espera.push([--num,f]);return num};
window.cancelAnimationFrame=function(n){if(n<0)espera=espera.filter(function(x){return x[0]!==n});else caf(n)};
HTMLMediaElement.prototype.play=function(){tocam.add(this);return toca.apply(this,arguments)};
V.dorme=function(v){if(v===dorme)return;dorme=v;
 if(v)tocam.forEach(function(m){m._para=!m.paused;if(m._para)m.pause()});
 else{tocam.forEach(function(m){if(m._para){m._para=false;var p=toca.call(m);if(p)p.catch(function(){})}});var l=espera;espera=[];l.forEach(function(x){raf(x[1])})}};
V.passando=null;
V.prepara=function(){return false};
var PAGS=/^\/(|sobre\/|como-pensamos\/|seguranca\/|contato\/|institucional\/|privacidade\/|solucoes\/((cidades|empresas|sites|sob-medida)\/)?)$/;
function clique(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
 if(a.origin===location.origin&&a.pathname===location.pathname&&a.search===location.search&&a.hash)return;
 if(a.origin===location.origin&&PAGS.test(a.pathname)&&casa.Voluen.vai(a.href)){e.preventDefault();return}
 if(dentro)a.target='_top'}
addEventListener('click',clique);
if(dentro)R.classList.add('dentro');
else(function(){
 var amplo=matchMedia('(hover:hover) and (pointer:fine) and (min-width:861px)'),calmo=matchMedia('(prefers-reduced-motion:reduce)'),mem=navigator.deviceMemory||8,forte=mem>=8&&(navigator.hardwareConcurrency||4)>=4,teto=forte?6:3;
 function chave(u){u=new URL(u,location.origin);return u.pathname+u.search}
 var base={k:chave(location.href),w:window,y:0,ok:Promise.resolve(),pronto:true,titulo:document.title},atual=base,pags=new Map([[base.k,base]]),alto=1,depois=null,mexeu=0;
 function tempo(ms){return new Promise(function(r){setTimeout(r,ms)})}
 function quadros(w){return Promise.race([new Promise(function(r){w.requestAnimationFrame(function(){w.requestAnimationFrame(r)})}),tempo(120)])}
 function vigia(p,v){if(p.w&&p.w.Voluen&&p.w.Voluen.dorme)p.w.Voluen.dorme(!v)}
 function descansa(p){clearTimeout(p.sono);p.sono=setTimeout(function(){if(p!==atual&&p!==V.indo)vigia(p,false)},p.cena?400:3500)}
 function abre(k){
  var p=pags.get(k);if(p){pags.delete(k);pags.set(k,p);return p}
  var velhas=[...pags.values()].filter(function(x){return x!==base&&x!==atual&&x!==V.indo});while(velhas.length>=teto-1){var v=velhas.shift();v.f.remove();pags.delete(v.k)}
  var f=document.createElement('iframe');p={k:k,f:f,y:0};pags.set(k,p);f.className='moldura';f.inert=true;f.setAttribute('aria-hidden','true');f.title='Voluen';f.src=k;
  p.ok=new Promise(function(certo,erro){
   var n=0;(function olha(){var w=f.contentWindow,d;try{d=w&&w.document}catch(e){return erro(e)}
    if(d&&w.location.href!=='about:blank'&&d.readyState!=='loading'&&d.body){
     if(!w.Voluen||!w.Voluen.dorme)return erro(Error('página sem a casca'));
     p.w=w;p.titulo=f.title=d.title;w.Voluen.pronta=function(){p.cena=true;descansa(p)};if(d.documentElement.classList.contains('cena-ok'))p.cena=true;
     var q=d.querySelector('.quadro'),u=q&&w.getComputedStyle(q).backgroundImage.match(/url\("?([^")]+)/),im=new Image();if(u)im.src=u[1];
     Promise.race([Promise.all([d.fonts.ready,u?im.decode().catch(function(){}):0]),tempo(700)]).then(function(){return quadros(w)}).then(function(){p.pronto=true;certo()});descansa(p);return}
    if(++n>400)return erro(Error('demorou'));setTimeout(olha,20)})()});
  p.ok.catch(function(){f.remove();pags.delete(k)});
  R.appendChild(f);return p}
 function rola(p,y){p.w.scrollTo({top:y,behavior:'instant'})}
 /* ao encostar o mouse num link, a página já acorda no começo */
 function topo(p){if(p.w&&p!==atual&&p.w.scrollY){vigia(p,true);rola(p,0);descansa(p)}}
 V.prepara=function(u){if(!amplo.matches&&atual===base)return false;var k=chave(u);if(!PAGS.test(new URL(k,location.origin).pathname))return false;if(k!==atual.k)topo(abre(k));return true};
 function cobre(v){/* a barra de rolagem da casa some só quando ela já está coberta */
  if(v){var l=innerWidth-R.clientWidth;R.style.paddingRight=l+'px';R.classList.add('coberta')}else{R.classList.remove('coberta');R.style.paddingRight=''}}
 function ativa(p,v){var el=p.f||document.body;el.inert=!v;if(p.f){if(v)p.f.removeAttribute('aria-hidden');else p.f.setAttribute('aria-hidden','true')}}
 function anima(el,a,b){if(calmo.matches){el.style.opacity=b;return Promise.resolve()}
  var n=el.animate([{opacity:a},{opacity:b}],{duration:460,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});return Promise.race([n.finished,tempo(1200)]).then(function(){el.style.opacity=b;n.cancel()})}
 function troca(p,volta,hash){
  var de=atual,fim;V.indo=p;V.passando=new Promise(function(r){fim=r});
  return p.ok.then(function(){
   if(!volta){history.pushState({v:1},'',p.k+(hash||''))}
   de.y=de.w.scrollY;if(p===base)cobre(false);
   if(hash){var alvo=p.w.document.getElementById(decodeURIComponent(hash.slice(1)));if(alvo)alvo.scrollIntoView({behavior:'instant'})}else{var y=volta?p.y:0;if(Math.abs(p.w.scrollY-y)>1)rola(p,y);else if(p.cena||p===base)return/* o último quadro já está na tela: começa agora */}
   vigia(p,true);return quadros(p.w)}).then(function(){
   atual=p;document.title=p.titulo;ativa(p,true);
   /* a que chega acorda com a passagem já andando; a que sai para quando quase não se vê mais */
   setTimeout(function(){vigia(p,true)},40);setTimeout(function(){vigia(de,false)},220);
   if(p.f){p.f.style.zIndex=1e6+(++alto);return anima(p.f,0,1)}return anima(de.f,1,0)}).then(function(){
   ativa(de,false);if(de.f)de.f.style.opacity=0;if(p.f&&de===base)cobre(true);
   p.w.focus()})
  .then(function(){V.indo=V.passando=null;fim();if(depois){var d=depois;depois=null;pede(d[0],d[1])}},function(){V.indo=V.passando=null;fim();location.assign(p.k+(hash||''));if(volta)location.reload()})}
 function pede(u,volta){var x=new URL(u,location.origin),k=x.pathname+x.search;if(V.passando){depois=[u,volta];return}if(k===atual.k){if(!volta)atual.w.scrollTo({top:0,behavior:calmo.matches?'instant':'smooth'});return}troca(abre(k),volta,x.hash)}
 V.vai=function(u){if(!amplo.matches&&atual===base)return false;pede(u,false);return true};
 addEventListener('popstate',function(){if(chave(location.href)!==atual.k)pede(location.href,true)});
 V.mexeu=function(){mexeu=performance.now()};
 /* com a pessoa parada, as frentes vão sendo montadas uma a uma */
 if(forte)addEventListener('load',function(){var c=navigator.connection;if(!amplo.matches||c&&(c.saveData||/2g/.test(c.effectiveType)))return;
  var fila=['/solucoes/cidades/','/solucoes/empresas/','/solucoes/sites/','/solucoes/sob-medida/','/'].filter(function(k){return k!==base.k});
  (function segue(){if(!fila.length)return;if(V.passando||document.hidden||performance.now()-mexeu<900||performance.now()<3500){setTimeout(segue,300);return}
   var k=fila.shift();if(pags.has(k)){segue();return}var p=abre(k);p.ok.then(function(){var n=0;(function ve(){if(p.cena||++n>25)setTimeout(segue,500);else setTimeout(ve,200)})()},segue)})()});
})();
['wheel','keydown','pointerdown','pointermove'].forEach(function(n){addEventListener(n,function(){if(casa.Voluen.mexeu)casa.Voluen.mexeu()},{passive:true})});
document.addEventListener('DOMContentLoaded',function(){
 var bt=document.getElementById('menu-btn'),menu=document.getElementById('menu-m'),nav=document.getElementById('nav'),faixa=document.querySelector('.eco div'),rolado;
 if(!bt||!menu)return;
 function abre(v){menu.classList.toggle('ab',v);bt.setAttribute('aria-expanded',v);bt.setAttribute('aria-label',v?'Fechar menu':'Abrir menu')}
 bt.addEventListener('click',function(){abre(!menu.classList.contains('ab'))});
 menu.addEventListener('click',function(e){if(e.target.closest('a'))abre(false)});
 document.addEventListener('pointerdown',function(e){if(!nav.contains(e.target))abre(false)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('ab')){abre(false);bt.focus()}});
 nav.addEventListener('focusout',function(e){if(e.relatedTarget&&!nav.contains(e.relatedTarget))abre(false)});
 function rola(){var r=scrollY>70;if(r!==rolado){rolado=r;R.classList.toggle('rolou',r)}}
 addEventListener('scroll',rola,{passive:true});rola();
 /* no celular, a faixa abre já na frente em que a pessoa está */
 var aqui=faixa.querySelector('[aria-current]');if(aqui)faixa.scrollLeft=aqui.offsetLeft-(faixa.clientWidth-aqui.offsetWidth)/2;
});
})();
