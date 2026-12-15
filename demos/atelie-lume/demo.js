(function(){
var $=function(s){return document.querySelector(s)};
$('#cs').addEventListener('click',function(e){var b=e.target.closest('button');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')});
$('#cp').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;this.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})});
$('#fm').addEventListener('submit',function(){var s=[].map.call($('#cs').querySelectorAll('[aria-pressed=true]'),function(b){return b.textContent}),p=$('#cp').querySelector('[aria-pressed=true]'),o=$('#fo');
 o.textContent='Resumo (simulado): '+(s.length?s.join(', '):'serviço a escolher')+', período '+(p?p.textContent.toLowerCase():'a combinar')+', em nome de '+($('#fn').value||'visitante')+'. Nada foi enviado.';o.classList.add('on')});
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(n){io.observe(n)});
})();

;(function(){document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});document.querySelectorAll('[data-nada]').forEach(function(b){b.addEventListener('click',function(){b.textContent='Demonstração: nada foi enviado'})})})();
