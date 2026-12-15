(function(){
var P=[
{n:"Tábua e louças de mesa",a:"Cozinha",m:"Madeira",img:"madeira.jpg"},
{n:"Xícaras artesanais",a:"Mesa",m:"Cerâmica",img:"ceramica.jpg"},
{n:"Jogo de vasos texturizados",a:"Sala",m:"Cerâmica",img:"vasos.jpg"},
{n:"Bandeja com vaso de espiga",a:"Sala",m:"Madeira",img:"detalhe.jpg"},
{n:"Cama baixa em madeira",a:"Quarto",m:"Madeira",img:"quarto.jpg"},
{n:"Espelhos de fibra natural",a:"Sala",m:"Fibras",img:"hero.jpg"}];
var fa='Todos',fm='Todos',L={};
var $=function(s){return document.querySelector(s)};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function chips(){var A=['Todos','Sala','Cozinha','Mesa','Quarto'],M=['Todos','Madeira','Cerâmica','Fibras'];
 $('#fl').innerHTML=A.map(function(x){return '<button type="button" aria-pressed="'+(fa===x)+'" data-a="'+x+'">'+(x==='Todos'?'Ambiente: todos':x)+'</button>'}).join('')+'<span class="sep"></span>'+M.map(function(x){return '<button type="button" aria-pressed="'+(fm===x)+'" data-m="'+x+'">'+(x==='Todos'?'Material: todos':x)+'</button>'}).join('')}
function grid(){var v=P.filter(function(p){return(fa==='Todos'||p.a===fa)&&(fm==='Todos'||p.m===fm)});
 $('#pg').innerHTML=v.map(function(p){return '<article class="pr"><div class="im"><img src="img/'+p.img+'" width="1600" height="1067" loading="lazy" alt="'+esc(p.n)+'"></div><div class="m"><div><h3>'+esc(p.n)+'</h3><small>'+p.a+' · '+p.m+'</small></div><button class="hb" type="button" aria-label="Adicionar à lista: '+esc(p.n)+'" aria-pressed="'+!!L[p.n]+'" data-p="'+esc(p.n)+'">'+(L[p.n]?'✓':'+')+'</button></div></article>'}).join('');
 $('#vz').style.display=v.length?'none':'block'}
function cnt(){$('#oc').textContent=Object.keys(L).length}
function dl(){var k=Object.keys(L);$('#dl').innerHTML=k.length?k.map(function(n){return '<li><span>'+esc(n)+'</span><button type="button" data-r="'+esc(n)+'" aria-label="Remover">×</button></li>'}).join(''):'<li>Nenhuma peça ainda.</li>'}
function open(v){$('#dr').classList.toggle('on',v);$('#vl').classList.toggle('on',v);$('#dr').setAttribute('aria-hidden',!v);if(v)dl()}
document.addEventListener('click',function(e){var a=e.target.closest('[data-a]'),m=e.target.closest('[data-m]'),p=e.target.closest('[data-p]'),r=e.target.closest('[data-r]');
 if(a){fa=a.dataset.a;chips();grid()}if(m){fm=m.dataset.m;chips();grid()}
 if(p){var n=p.dataset.p;if(L[n])delete L[n];else L[n]=1;grid();cnt()}
 if(r){delete L[r.dataset.r];dl();grid();cnt()}});
$('#ob').onclick=function(){open(true)};$('#oc2').onclick=function(){open(true)};$('#dx').onclick=function(){open(false)};$('#vl').onclick=function(){open(false)};
addEventListener('keydown',function(e){if(e.key==='Escape')open(false)});
$('#ds').onclick=function(){var k=Object.keys(L),o=$('#do');o.textContent='Resumo (simulado) para '+($('#dn').value||'visitante')+', ambiente '+($('#da').value||'a definir')+': '+(k.length?k.join(', '):'sem peças marcadas')+'. Nada foi enviado.';o.classList.add('on')};
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(n){io.observe(n)});
chips();grid();
})();

;(function(){document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});document.querySelectorAll('[data-nada]').forEach(function(b){b.addEventListener('click',function(){b.textContent='Demonstração: nada foi enviado'})})})();
