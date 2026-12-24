(function(){
'use strict';
var mq=matchMedia('(prefers-reduced-motion: reduce)');
function mov(){return !mq.matches&&!document.body.classList.contains('rm')}
/* grão (gerado em canvas, sem arquivo externo) */
(function(){var c=document.createElement('canvas');c.width=c.height=160;var x=c.getContext('2d'),im=x.createImageData(160,160);for(var i=0;i<im.data.length;i+=4){var v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);var u='url('+c.toDataURL()+')';document.querySelectorAll('.grao').forEach(function(g){g.style.backgroundImage=u})})();
/* navegação: recolhe ao rolar para baixo, volta ao rolar para cima */
(function(){var nv=document.querySelector('.fnav'),ult=scrollY,tk=false;if(!nv)return;
 addEventListener('scroll',function(){if(tk)return;tk=true;requestAnimationFrame(function(){tk=false;var y=scrollY,d=y-ult;nv.classList.toggle('rolou',y>40);if(Math.abs(d)<6)return;
  var painel=document.getElementById('sheet');if(painel&&painel.classList.contains('on'))return;
  nv.classList.toggle('oculta',d>0&&y>240);ult=y})},{passive:true})})();
/* passo a passo: da ideia à solução */
(function(){
 var svg=document.getElementById('met-svg'),btns=[].slice.call(document.querySelectorAll('.passos button')),leg=document.getElementById('met-leg');if(!svg||!btns.length)return;
 var NS='http://www.w3.org/2000/svg',W=400,H=330;
 function R(a,b){return a}
 /* três disposições: pontos soltos (ideia), grade (dados organizados), interface (solução) */
 var sc=[[60,70],[330,50],[120,230],[300,250],[210,110],[40,170],[360,160],[160,40],[260,300],[90,290],[340,300],[200,200],[270,60],[30,40]];
 var gr=[];for(var i=0;i<14;i++){gr.push([70+(i%5)*65,86+Math.floor(i/5)*62])}
 var ui=[[130,26,140,280,28],[146,44,108,14,7],[146,72,108,34,10],[146,114,108,34,10],[146,156,108,34,10],[146,208,108,36,18],[146,254,108,10,5]];
 var N=14,nodes=[];
 for(i=0;i<N;i++){var e=document.createElementNS(NS,'rect');e.setAttribute('class','nd');svg.appendChild(e);nodes.push(e)}
 var anel=document.createElementNS(NS,'circle');anel.setAttribute('cx',200);anel.setAttribute('cy',165);anel.setAttribute('r',146);anel.setAttribute('fill','none');anel.setAttribute('stroke','#2BB3E6');anel.setAttribute('stroke-width','1.5');anel.setAttribute('stroke-dasharray','6 8');anel.style.transition='opacity .8s';anel.style.opacity=0;svg.appendChild(anel);
 var cur=0,tgt=0,raf=0,wrap=document.getElementById('metwrap'),atual=-1;
 function frame(p){
  var a=Math.min(1,p/.5),b=Math.max(0,(p-.5)/.5),ea=a*a*(3-2*a),eb=b*b*(3-2*b);
  for(var k=0;k<N;k++){
   var s=sc[k],g=gr[k],x,y,w,h,r;
   x=s[0]+(g[0]-s[0])*ea;y=s[1]+(g[1]-s[1])*ea;w=h=10+ea*26;r=5+ea*(-1);
   if(k<ui.length){var u=ui[k];x=x+(u[0]-x)*eb;y=y+(u[1]-y)*eb;w=w+(u[2]-w)*eb;h=h+(u[3]-h)*eb;r=r+(u[4]-r)*eb}
   else{var ax=k%2?70:330,ay=70+(k-7)*30;x=x+(ax-x)*eb;y=y+(ay-y)*eb;w=h=w+(8-w)*eb;r=Math.min(5,w/2)}
   var e=nodes[k];e.setAttribute('x',x.toFixed(1));e.setAttribute('y',y.toFixed(1));e.setAttribute('width',Math.max(2,w).toFixed(1));e.setAttribute('height',Math.max(2,h).toFixed(1));e.setAttribute('rx',Math.max(1,Math.min(r,Math.min(w,h)/2)).toFixed(1));
   if(k===0){e.setAttribute('fill','rgba(255,255,255,'+(eb*.7)+')');e.setAttribute('stroke','rgba(11,77,162,'+(.28+eb*.55)+')')}
   else{e.setAttribute('fill',(k<ui.length&&eb>.5)?'rgba(43,179,230,'+(.18+.34*eb*(k%2?.7:1))+')':'rgba(11,77,162,.14)');e.setAttribute('stroke','rgba(11,77,162,'+(.3+.4*eb)+')')}
   e.setAttribute('stroke-width','1.5')}
 }
 function loop(){raf=0;var d=tgt-cur;if(Math.abs(d)<.002){cur=tgt;frame(cur);return}cur+=d*(mov()?.14:1);frame(cur);raf=requestAnimationFrame(loop)}
 var NOMES=['Ideia solta','Contexto','Dados organizados','Oportunidade validada','Primeira versão','Versão testada','Em uso','Ciclo contínuo'];
 function marca(n){if(n===atual)return;atual=n;btns.forEach(function(b,i){b.setAttribute('aria-current',i===n)});anel.style.opacity=n===7?1:0;if(leg){leg.firstElementChild.textContent='Etapa '+(n+1)+' · '+NOMES[n];leg.lastElementChild.textContent=n<3?'ideia':n<6?'em construção':'solução'}}
 function prog(){var r=wrap.getBoundingClientRect(),tot=r.height-innerHeight*.9;var p=Math.max(0,Math.min(1,(-(r.top-104))/Math.max(1,tot)));return p}
 function atualiza(){var p=prog();tgt=p;marca(Math.min(7,Math.round(p*7)));if(!raf)raf=requestAnimationFrame(loop)}

 frame(1);anel.style.opacity=1;if(leg){leg.firstElementChild.textContent='Da ideia à solução';leg.lastElementChild.textContent='ciclo contínuo'}btns.forEach(function(b){b.removeAttribute('aria-current');b.tabIndex=-1;b.setAttribute('aria-disabled','true')});

})();
})();

(function(){if(!document.documentElement.classList.contains('intro'))return;setTimeout(function(){document.documentElement.classList.remove('intro');scrollTo(0,0)},1300)})();

