/* Abertura só na primeira visita desta área (localStorage, chave versionada). Sem storage: não exibe. */
(function(){var h=document.documentElement,s=document.currentScript,a=s&&s.getAttribute('data-area');if(!a)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches||/semintro/.test(location.search))return;
var k='voluen:intro:v1:'+a;try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1');if(localStorage.getItem(k)!=='1')return}catch(e){return}
h.classList.add('intro')})();
