/* Voluen: menu e faixa das frentes, iguais em todas as páginas. */
(function(){
'use strict';
var R=document.documentElement;
/* o HTML já vem pronto para funcionar sem animação (sem-gl, sem3d). Com o código no ar, essas classes saem e a classe js entra;
   se o código da página falhar, tudo volta e o conteúdo continua inteiro na tela */
R.className='js';
function mostraTudo(){R.className='sem-gl sem3d'}
addEventListener('error',function(e){var s=e.target;if(s&&s.tagName==='SCRIPT'||e.filename&&document.readyState!=='complete')mostraTudo()},true);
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
