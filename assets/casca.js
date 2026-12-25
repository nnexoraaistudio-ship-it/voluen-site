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
var solta,livre=new Promise(function(r){solta=r}),V=window.Voluen={chegou:chegou};
function respira(){return new Promise(function(r){setTimeout(r,0)})}
V.vez=function(){return livre.then(respira)};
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
V.mostra=function(){R.classList.add('cena-ok')};
/* devolve o programa já preparado; se houve erro, avisa quem chamou */
V.programa=function(g,v,f){var p=feitos.get(g).get(v+f);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p)||'programa de vídeo');return p};
/* ao parar o mouse num link do site, o endereço já começa a ser buscado: o clique não espera a internet */
function adianta(){var ja={};document.addEventListener('mouseover',function(e){var a=e.target.closest&&e.target.closest('a[href]');
 if(!a||a.origin!==location.origin||a.pathname===location.pathname||/^\/demos\//.test(a.pathname)||a.target==='_blank'||ja[a.pathname])return;
 ja[a.pathname]=1;var l=document.createElement('link');l.rel='prefetch';l.href=a.pathname;document.head.appendChild(l)},{passive:true})}
/* com a página já parada, traz os quadros das frentes para a troca seguinte */
addEventListener('load',function(){V.vez().then(function(){setTimeout(function(){var c=navigator.connection;if(c&&(c.saveData||/2g/.test(c.effectiveType)))return;adianta();
 ['inicio','cidades','empresas','sites','sob-medida'].forEach(function(n){var l=document.createElement('link');l.rel='prefetch';l.as='image';l.href='/img/quadros/'+n+(innerWidth<861?'-m':'')+'.webp';document.head.appendChild(l)})},1500)})});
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
