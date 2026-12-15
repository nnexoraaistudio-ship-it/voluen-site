(function(){
var M={
"Pratos da casa":[
 {n:"Moqueca de peixe na panela de ferro",d:"Leite de coco, pimentões e coentro. Acompanha pirão e arroz.",img:"img/hero.jpg",t:"Assinatura"},
 {n:"Frango caipira assado",d:"Assado devagar, servido com arroz, vinagrete e farofa.",img:"img/frango.jpg",t:"Domingo"},
 {n:"Prato da casa",d:"Arroz, salada fresca, legumes e a carne do dia na brasa.",img:"img/prato.jpg",t:"Todos os dias"},
 {n:"Carne de sol com macaxeira",d:"Manteiga de garrafa e cebola roxa."},
 {n:"Baião de dois cremoso",d:"Queijo coalho, feijão-verde e coentro."},
 {n:"Feijão tropeiro",d:"Torresmo, couve e ovo."}],
"Acompanhamentos":[
 {n:"Arroz branco",d:"Soltinho, feito na hora."},{n:"Farofa da casa",d:"Com bacon e cebola."},{n:"Vinagrete",d:"Tomate, cebola e coentro."},{n:"Pirão de peixe",d:"Do caldo da moqueca."},{n:"Banana frita",d:"Na manteiga."},{n:"Macaxeira cozida",d:"Com manteiga de garrafa."}],
"Sobremesas":[
 {n:"Doce de leite com queijo",d:"Prato de herança da casa."},{n:"Bolo de rolo",d:"Fatia fina e recheio generoso."},{n:"Cocada cremosa",d:"Coco fresco e leite condensado."},{n:"Sorvete de cupuaçu",d:"Bola única, sem açúcar extra."}],
"Bebidas":[
 {n:"Suco da fruta do dia",d:"Natural, sem açúcar."},{n:"Limonada com hortelã",d:"Jarra para a mesa."},{n:"Caldo de cana",d:"Gelado, com limão."},{n:"Café coado",d:"Servido ao fim do almoço."}]};
var cart={},tab=Object.keys(M)[0];
var $=function(s){return document.querySelector(s)};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tabs(){var h='';Object.keys(M).forEach(function(k){h+='<button role="tab" type="button" aria-selected="'+(k===tab)+'" data-t="'+esc(k)+'">'+esc(k)+'</button>'});$('#tabs').innerHTML=h}
function btn(n){var q=cart[n]||0;return '<button class="add'+(q?' on':'')+'" type="button" data-n="'+esc(n)+'" aria-label="Adicionar '+esc(n)+'">'+(q?'Adicionado ('+q+')':'Adicionar')+'</button>'}
function view(){var it=M[tab],d='',l='';
 it.forEach(function(x){if(x.img)d+='<article class="dc"><img src="'+x.img+'" width="600" height="450" loading="lazy" alt="'+esc(x.n)+'"><div><small>'+esc(x.t)+'</small><h3>'+esc(x.n)+'</h3><p>'+esc(x.d)+'</p>'+btn(x.n)+'</div></article>';else l+='<li><div><h4>'+esc(x.n)+'</h4><p>'+esc(x.d)+'</p></div>'+btn(x.n)+'</li>'});
 $('#dest').innerHTML=d;$('#dest').style.display=d?'':'none';$('#lista').innerHTML=l}
function total(){var n=0;for(var k in cart)n+=cart[k];return n}
function bar(){var n=total();$('#bt').textContent=n+(n===1?' item':' itens');$('#bar').classList.toggle('has',n>0)}
function pedido(){var h='',tx='Olá! Gostaria de fazer um pedido (simulação):\n';
 for(var k in cart){h+='<li><span>'+esc(k)+'</span><span><button type="button" data-m="'+esc(k)+'" aria-label="Diminuir">−</button> '+cart[k]+' <button type="button" data-p="'+esc(k)+'" aria-label="Aumentar">+</button></span></li>';tx+='• '+cart[k]+'x '+k+'\n'}
 $('#pl').innerHTML=h||'<li>Nenhum item ainda.</li>';$('#px').textContent=tx+'\nRetirada ou entrega a combinar.'}
document.addEventListener('click',function(e){var t=e.target.closest('[data-t]'),a=e.target.closest('[data-n]'),m=e.target.closest('[data-m]'),p=e.target.closest('[data-p]');
 if(t){tab=t.dataset.t;tabs();view()}
 if(a){cart[a.dataset.n]=(cart[a.dataset.n]||0)+1;view();bar()}
 if(m){var k=m.dataset.m;cart[k]--;if(cart[k]<=0)delete cart[k];pedido();view();bar()}
 if(p){cart[p.dataset.p]++;pedido();view();bar()}});
$('#bo').onclick=function(){pedido();$('#pd').classList.add('on')};
$('#pf').onclick=function(){$('#pd').classList.remove('on')};
$('#pd').addEventListener('click',function(e){if(e.target===this)this.classList.remove('on')});
$('#pc').onclick=function(){var t=$('#px').textContent;if(navigator.clipboard)navigator.clipboard.writeText(t);this.textContent='Copiado (simulação)'};
$('#fr').addEventListener('submit',function(){var o=$('#fo'),d=$('#fd').value,n=$('#fn').value||'visitante';var dt=d?d.split('-').reverse().join('/'):'data a escolher';
 o.textContent='Resumo (simulado): mesa para '+$('#fp').value+' em '+dt+' às '+$('#fh').value+', em nome de '+n+'. Nada foi enviado.';o.classList.add('on')});
window.addEventListener('scroll',function(){$('#nav').classList.toggle('s',scrollY>60)},{passive:true});
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(n){io.observe(n)});
tabs();view();
var d=new Date();d.setDate(d.getDate()+1);$('#fd').min=d.toISOString().slice(0,10);
})();

;(function(){document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});document.querySelectorAll('[data-nada]').forEach(function(b){b.addEventListener('click',function(){b.textContent='Demonstração: nada foi enviado'})})})();
