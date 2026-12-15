(function(){
var Q=[
 {q:"Como as decisões costumam ser tomadas hoje?",o:["Quase tudo passa por uma pessoa","Há reuniões, mas sem registro","Há rotina e responsáveis definidos"],t:["decisões concentradas em poucas pessoas","decisões discutidas, mas pouco registradas","decisões com rotina definida"]},
 {q:"Como está o controle financeiro?",o:["Misturado com as contas pessoais","Existe planilha, atualizada às vezes","Há fluxo de caixa e acompanhamento"],t:["finanças da empresa e pessoais misturadas","controle financeiro irregular","controle financeiro organizado"]},
 {q:"Os processos estão escritos?",o:["Estão na cabeça de quem faz","Alguns estão documentados","A maioria está documentada"],t:["conhecimento dependente de pessoas","processos parcialmente documentados","processos documentados"]},
 {q:"Os papéis entre sócios ou gestores estão claros?",o:["Não conversamos sobre isso","Combinamos, mas não registramos","Estão combinados e registrados"],t:["papéis entre sócios ainda não conversados","papéis combinados informalmente","papéis combinados e registrados"]},
 {q:"Existe um plano para os próximos 12 meses?",o:["Ainda não","Tenho ideias, sem prioridades","Sim, com metas e responsáveis"],t:["ausência de plano","plano informal","plano estruturado"]}];
var $=function(s){return document.querySelector(s)},i=0,r=[];
function show(){if(i>=Q.length){$('#pb').style.width='100%';$('#qb').innerHTML='<div class="sum"><h3>Resumo (exemplo)</h3><ul>'+r.map(function(k,n){return '<li>'+Q[n].t[k]+'</li>'}).join('')+'</ul><p style="margin-top:16px;color:var(--cinza)">Em uma conversa real, estes pontos viram a pauta da primeira reunião.</p><p style="margin-top:18px"><button class="btn o" type="button" id="rr">Refazer</button></p></div>';return}
 $('#pb').style.width=(i/Q.length*100)+'%';var q=Q[i];$('#qb').innerHTML='<h3>'+(i+1)+'/'+Q.length+'. '+q.q+'</h3><div class="op">'+q.o.map(function(t,k){return '<button type="button" data-k="'+k+'">'+t+'</button>'}).join('')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(b){r.push(+b.dataset.k);i++;show()}if(e.target.id==='rr'){i=0;r=[];show()}});
var ls=document.querySelectorAll('#rl a'),ss=['visao','atuacao','perspectivas','diagnostico','contato'].map(function(x){return document.getElementById(x)});
function sp(){var y=scrollY+200,c=0;ss.forEach(function(s,k){if(s&&s.offsetTop<=y)c=k});ls.forEach(function(a,k){a.classList.toggle('on',k===c)})}
addEventListener('scroll',sp,{passive:true});sp();show();
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(n){io.observe(n)});
})();

;(function(){document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});document.querySelectorAll('[data-nada]').forEach(function(b){b.addEventListener('click',function(){b.textContent='Demonstração: nada foi enviado'})})})();
