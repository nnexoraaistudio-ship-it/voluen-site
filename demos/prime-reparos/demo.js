(function(){
var $=function(s){return document.querySelector(s)};
var S=[
{h:"Qual serviço você precisa?",o:["Elétrica","Hidráulica","Pintura","Pequenas obras"]},
{h:"Onde será o serviço?",o:["Casa","Apartamento","Loja ou sala comercial"]},
{h:"Para quando?",o:["Urgente, hoje","Nesta semana","Sem pressa"]},
{h:"Qual é a situação?",o:["Algo parou de funcionar","Instalação nova","Manutenção preventiva"]}];
var r=[],i=0;
function show(){var st='<div class="st">'+S.map(function(_,k){return '<i class="'+(k<=i?'on':'')+'"></i>'}).join('')+'</div>';
 if(i>=S.length){var t='Olá! Gostaria de um orçamento (simulação).\n• Serviço: '+r[0]+'\n• Local: '+r[1]+'\n• Prazo: '+r[2]+'\n• Situação: '+r[3];
  $('#mb').innerHTML='<button class="x" type="button" data-c aria-label="Fechar">×</button><h3>Pronto</h3>'+'<div class="st">'+S.map(function(){return '<i class="on"></i>'}).join('')+'</div>'+'<p>Em um site real, esta mensagem abriria o WhatsApp da empresa. Aqui é só uma simulação.</p><pre>'+t+'</pre><button class="btn" type="button" id="cp">Copiar texto</button> <button class="btn d" type="button" id="rf">Refazer</button><p class="sim">Nada foi enviado.</p>';return}
 $('#mb').innerHTML='<button class="x" type="button" data-c aria-label="Fechar">×</button><h3>'+S[i].h+'</h3>'+st+'<div class="op">'+S[i].o.map(function(o,k){return '<button type="button" data-o="'+k+'">'+o+'</button>'}).join('')+'</div><p class="sim">Orçamento guiado simulado.</p>'}
function open(pre){r=[];i=0;if(pre){r[0]=pre;i=1}$('#md').classList.add('on');show()}
document.addEventListener('click',function(e){var q=e.target.closest('[data-q]'),o=e.target.closest('[data-o]');
 if(q)open(q.dataset.q||'');
 if(o){r[i]=S[i].o[+o.dataset.o];i++;show()}
 if(e.target.closest('[data-c]')||e.target.id==='md')$('#md').classList.remove('on');
 if(e.target.id==='rf')open('');
 if(e.target.id==='cp'){var t=document.querySelector('#mb pre').textContent;if(navigator.clipboard)navigator.clipboard.writeText(t);e.target.textContent='Copiado (simulação)'}});
addEventListener('keydown',function(e){if(e.key==='Escape')$('#md').classList.remove('on')});
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{threshold:.1});
document.querySelectorAll('.rv').forEach(function(n){io.observe(n)});
})();

;(function(){document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});document.querySelectorAll('[data-nada]').forEach(function(b){b.addEventListener('click',function(){b.textContent='Demonstração: nada foi enviado'})})})();
