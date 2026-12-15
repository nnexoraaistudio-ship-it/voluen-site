(function(){
var I=[
{n:"Casa com piscina e varanda",t:"Casa",b:"Residencial Aurora",q:4,a:320,v:1850000,vg:2,img:["piscina","hero"]},
{n:"Casa térrea com jardim",t:"Casa",b:"Jardim Horizonte",q:3,a:210,v:980000,vg:2,img:["terrea"]},
{n:"Sobrado em madeira e vidro",t:"Casa",b:"Parque das Acácias",q:4,a:280,v:1420000,vg:3,img:["sobrado"]},
{n:"Apartamento de 3 quartos",t:"Apartamento",b:"Centro Novo",q:3,a:118,v:720000,vg:2,img:["sala","cozinha"]},
{n:"Chácara com piscina e pomar",t:"Chácara",b:"Zona rural (fictícia)",q:5,a:4000,v:2300000,vg:6,img:["chacara","aereo"]}];
var $=function(s){return document.querySelector(s)};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function brl(v){return 'R$ '+v.toLocaleString('pt-BR')}
function list(){var t=$('#ft').value,q=+$('#fq').value,v=+$('#fv').value,o=$('#fo').value;
 var r=I.map(function(x,k){x.k=k;return x}).filter(function(x){return(t==='Todos'||x.t===t)&&x.q>=q&&(!v||x.v<=v)});
 if(o==='1')r.sort(function(a,b){return a.v-b.v});if(o==='2')r.sort(function(a,b){return b.v-a.v});
 $('#gl').innerHTML=r.map(function(x){return '<button type="button" class="im rv on" data-k="'+x.k+'"><div class="f"><img src="img/'+x.img[0]+'.jpg" width="1600" height="1067" loading="lazy" alt="'+esc(x.n)+'"><b>'+x.t+'</b><i>fictício</i></div><div class="b"><h3>'+esc(x.n)+'</h3><div class="l">'+esc(x.b)+'</div><ul><li><b>'+x.q+'</b> quartos</li><li><b>'+x.a.toLocaleString("pt-BR")+'</b> m²</li><li><b>'+x.vg+'</b> vagas</li></ul><div class="v">'+brl(x.v)+'<small>valor fictício, ilustrativo</small></div></div></button>'}).join('');
 $('#vz').style.display=r.length?'none':'block';$('#ct').textContent=r.length+(r.length===1?' imóvel fictício':' imóveis fictícios')}
['#ft','#fq','#fv','#fo'].forEach(function(s){$(s).addEventListener('change',list)});
function days(){var r=[],d=new Date();while(r.length<6){d.setDate(d.getDate()+1);r.push(d.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit'}))}return r}
function open(k){var x=I[k];$('#mb').innerHTML='<div class="gal"><button class="xx" type="button" id="xx" aria-label="Fechar">×</button><img id="gm" src="img/'+x.img[0]+'.jpg" width="1600" height="1067" alt="'+esc(x.n)+'"><div class="th">'+x.img.map(function(m,i){return '<button type="button" aria-pressed="'+(i===0)+'" data-i="'+m+'" aria-label="Foto '+(i+1)+'"><img src="img/'+m+'.jpg" width="160" height="107" alt=""></button>'}).join('')+'</div></div><div class="inf"><h3>'+esc(x.n)+'</h3><div class="l">'+esc(x.b)+' · '+x.t+' · imóvel fictício</div><div class="fh"><div><b>'+x.q+'</b>quartos</div><div><b>'+x.a.toLocaleString("pt-BR")+' m²</b>área</div><div><b>'+x.vg+'</b>vagas</div><div><b>'+brl(x.v)+'</b>valor fictício</div></div><form id="vf" onsubmit="return false"><label for="vd" class="sim">Dia da visita</label><select id="vd">'+days().map(function(d){return '<option>'+d+'</option>'}).join('')+'</select><select id="vh" aria-label="Horário"><option>9h</option><option>10h30</option><option>14h</option><option>16h</option></select><input id="vn" placeholder="Seu nome" autocomplete="name" aria-label="Seu nome"><button class="btn" type="submit">Agendar visita</button><div class="out" id="vo" role="status"></div><p class="sim">Agendamento simulado. Nada é enviado.</p></form></div>';
 $('#md').classList.add('on');
 $('#vf').addEventListener('submit',function(){var o=$('#vo');o.textContent='Resumo (simulado): visita a "'+x.n+'" em '+$('#vd').value+', às '+$('#vh').value+', em nome de '+($('#vn').value||'visitante')+'. Nada foi enviado.';o.classList.add('on')})}
document.addEventListener('click',function(e){var c=e.target.closest('[data-k]'),th=e.target.closest('[data-i]');
 if(c)open(+c.dataset.k);
 if(th){$('#gm').src='img/'+th.dataset.i+'.jpg';document.querySelectorAll('.th button').forEach(function(b){b.setAttribute('aria-pressed',b===th)})}
 if(e.target.id==='xx'||e.target.id==='md')$('#md').classList.remove('on')});
addEventListener('keydown',function(e){if(e.key==='Escape')$('#md').classList.remove('on')});
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(n){io.observe(n)});
list();
})();

;(function(){document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});document.querySelectorAll('[data-nada]').forEach(function(b){b.addEventListener('click',function(){b.textContent='Demonstração: nada foi enviado'})})})();
