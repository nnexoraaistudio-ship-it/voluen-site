(function(){
var WA="5599000000000";/* EXEMPLO: trocar pelo WhatsApp real da cliente */
var M={"Pratos da casa": [["Panelada", "Feita devagar na panela de ferro, com pirão e arroz.", 38, 1], ["Carne de sol com macaxeira", "Manteiga de garrafa e cebola roxa.", 42, 1], ["Baião de dois", "Feijão-verde, queijo coalho e coentro.", 28, 0], ["Frango caipira assado", "Com arroz, vinagrete e farofa.", 34, 0], ["Feijão tropeiro", "Torresmo, couve e ovo.", 30, 0]], "Acompanhamentos": [["Arroz branco", "Soltinho, feito na hora.", 8, 0], ["Farofa da casa", "Com bacon e cebola.", 9, 0], ["Vinagrete", "Tomate, cebola e coentro.", 7, 0], ["Macaxeira cozida", "Com manteiga de garrafa.", 10, 0]], "Sobremesas": [["Doce de leite com queijo", "Sobremesa de herança.", 12, 0], ["Bolo de rolo", "Fatia fina, recheio generoso.", 10, 0]], "Bebidas": [["Suco da fruta do dia", "Natural.", 9, 0], ["Refrigerante lata", "", 7, 0], ["Água mineral", "", 4, 0]]};
var $=function(s){return document.querySelector(s)};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function brl(n){return 'R$ '+n.toFixed(2).replace('.',',')}
function wa(t){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(t)}
function links(){document.querySelectorAll('[data-wa]').forEach(function(a){var t=a.getAttribute('data-wa');if(t)a.href=wa(t)})}
links();
var mb=$('#mb'),nv=$('#nv');mb.addEventListener('click',function(){var o=nv.classList.toggle('on');mb.setAttribute('aria-expanded',o)});
var dest=$('#dest');
if(dest){var h='';M['Pratos da casa'].filter(function(x){return x[3]}).forEach(function(x,i){h+='<article class="card"><img src="img/'+(i?'prato':'mesa-farta')+'.jpg" width="900" height="600" loading="lazy" alt="'+esc(x[0])+' (foto ilustrativa)"><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p><strong>'+brl(x[2])+'</strong></article>'});dest.innerHTML=h}
if(!$('#abas'))return;
var cart={},tab=Object.keys(M)[0],P={};
Object.keys(M).forEach(function(k){M[k].forEach(function(x){P[x[0]]=x[2]})});
function abas(){var h='';Object.keys(M).forEach(function(k){h+='<button role="tab" type="button" aria-selected="'+(k===tab)+'" data-t="'+esc(k)+'">'+esc(k)+'</button>'});$('#abas').innerHTML=h}
function lista(){var h='';M[tab].forEach(function(x){var q=cart[x[0]]||0;h+='<li><div><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p><strong>'+brl(x[2])+'</strong></div><div class="qt">'+(q?'<button type="button" data-m="'+esc(x[0])+'" aria-label="Diminuir">−</button><span>'+q+'</span>':'')+'<button type="button" class="mais" data-p="'+esc(x[0])+'" aria-label="Adicionar '+esc(x[0])+'">'+(q?'+':'Adicionar')+'</button></div></li>'});$('#lista').innerHTML=h}
function soma(){var n=0,t=0;for(var k in cart){n+=cart[k];t+=cart[k]*P[k]}return[n,t]}
function barra(){var s=soma();$('#sq').textContent=s[0]+(s[0]===1?' item':' itens')+' · '+brl(s[1]);$('#sacola').hidden=!s[0];if(!s[0])$('#gaveta').hidden=true}
function resumo(){var h='',s=soma();for(var k in cart)h+='<li><span>'+cart[k]+'x '+esc(k)+'</span><span>'+brl(cart[k]*P[k])+'</span></li>';$('#pl').innerHTML=h;$('#tt').textContent=brl(s[1]);msg()}
function msg(){var t='Olá! Gostaria de fazer um pedido:\n',s=soma(),e=document.querySelector('input[name=ent]:checked').value;
for(var k in cart)t+='• '+cart[k]+'x '+k+'\n';t+='\nTotal: '+brl(s[1])+'\n'+e;
if(e==='Entrega'&&$('#end').value)t+=': '+$('#end').value;if($('#nome').value)t+='\nNome: '+$('#nome').value;if($('#obs').value)t+='\nObs.: '+$('#obs').value;$('#env').href=wa(t)}
document.addEventListener('click',function(e){var t=e.target.closest('[data-t]'),m=e.target.closest('[data-m]'),p=e.target.closest('[data-p]');
if(t){tab=t.dataset.t;abas();lista()}
if(p){cart[p.dataset.p]=(cart[p.dataset.p]||0)+1;lista();barra();if(!$('#gaveta').hidden)resumo()}
if(m){var k=m.dataset.m;cart[k]--;if(cart[k]<=0)delete cart[k];lista();barra();if(!$('#gaveta').hidden)resumo()}});
$('#abrir').onclick=function(){resumo();$('#gaveta').hidden=false};
$('#fechar').onclick=function(){$('#gaveta').hidden=true};
document.querySelectorAll('#gaveta input').forEach(function(i){i.addEventListener('input',function(){$('#endl').hidden=document.querySelector('input[name=ent]:checked').value!=='Entrega';msg()})});
abas();lista();
})();
