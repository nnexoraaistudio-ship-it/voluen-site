(function(){
var E=[
{n:"Clínica geral",d:"Avaliação, exames de rotina e acompanhamento contínuo. É a porta de entrada para as demais especialidades.",img:"img/maos.jpg",a:"Consulta de exemplo, sem diagnósticos ou condutas específicas."},
{n:"Nutrição",d:"Planos alimentares individuais, orientação para rotina e acompanhamento de metas.",img:"img/nutri.jpg",a:""},
{n:"Psicologia",d:"Escuta acolhedora e sigilo. Atendimento presencial, com horários reservados.",img:"img/lobby.jpg",a:""},
{n:"Fisioterapia",d:"Reabilitação, prevenção de lesões e orientação de exercícios.",img:"img/fisio.jpg",a:""}];
var $=function(s){return document.querySelector(s)};
function lista(i){$('#el').innerHTML=E.map(function(x,k){return '<li role="presentation"><button role="tab" type="button" aria-selected="'+(k===i)+'" data-e="'+k+'">'+x.n+'</button></li>'}).join('');
 var x=E[i];$('#ep').innerHTML='<img src="'+x.img+'" width="1600" height="1067" alt="'+x.n+'" loading="lazy"><div><h3>'+x.n+'</h3><p>'+x.d+'</p><button class="btn" type="button" data-ag="'+i+'">Agendar em '+x.n+'</button></div>'}
document.addEventListener('click',function(e){var a=e.target.closest('[data-e]'),b=e.target.closest('[data-ag]');if(a)lista(+a.dataset.e);if(b){sel.e=+b.dataset.ag;passo=1;wz();location.hash='#agendar'}});
var sel={},passo=0,d0=new Date();
function dias(){var r=[],d=new Date();while(r.length<5){d.setDate(d.getDate()+1);if(d.getDay()>0&&d.getDay()<6)r.push(new Date(d))}return r}
function fmt(d){return d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})}
function wz(){var h='',st=document.querySelectorAll('.st i');st.forEach(function(i,k){i.classList.toggle('on',k<=passo)});$('#wr').classList.remove('on');
 if(passo===0){h='<h3>1. Qual especialidade?</h3><div class="op">'+E.map(function(x,k){return '<button type="button" aria-pressed="'+(sel.e===k)+'" data-s="'+k+'">'+x.n+'</button>'}).join('')+'</div>'}
 if(passo===1){h='<h3>2. Qual dia?</h3><div class="op">'+dias().map(function(d,k){return '<button type="button" data-d="'+k+'" aria-pressed="'+(sel.d===k)+'">'+fmt(d)+'</button>'}).join('')+'</div>'}
 if(passo===2){h='<h3>3. Qual horário?</h3><div class="op">'+['08h30','09h30','10h30','14h00','15h30','16h30'].map(function(t){return '<button type="button" data-h="'+t+'">'+t+'</button>'}).join('')+'</div>'}
 $('#wz').innerHTML=h}
document.addEventListener('click',function(e){var s=e.target.closest('[data-s]'),d=e.target.closest('[data-d]'),h=e.target.closest('[data-h]');
 if(s){sel.e=+s.dataset.s;passo=1;wz()}
 if(d){sel.d=+d.dataset.d;passo=2;wz()}
 if(h){var r=$('#wr');r.textContent='Resumo (simulado): '+E[sel.e].n+', '+fmt(dias()[sel.d])+' às '+h.dataset.h+'. Nada foi enviado.';r.classList.add('on');$('#wz').innerHTML='<h3>Pronto.</h3><div class="op"><button type="button" id="rs">Refazer</button></div>'}
 if(e.target.id==='rs'){sel={};passo=0;wz()}});
$('#a1').onclick=function(){var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);document.documentElement.style.setProperty('--fs',on?'20px':'17px')};
$('#a2').onclick=function(){var on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);var r=document.documentElement.style;if(on){r.setProperty('--suave','#26302A');r.setProperty('--areia','#FFFFFF');r.setProperty('--areia2','#F0F0F0')}else{r.removeProperty('--suave');r.removeProperty('--areia');r.removeProperty('--areia2')}};
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(n){io.observe(n)});
lista(0);wz();
})();

;(function(){document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});document.querySelectorAll('[data-nada]').forEach(function(b){b.addEventListener('click',function(){b.textContent='Demonstração: nada foi enviado'})})})();
