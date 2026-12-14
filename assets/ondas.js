/* Voluen: momentos imersivos. Linguagem da seção "O futuro não se espera. Se constrói.":
   azul institucional e azul-noite em profundidade, luz ciano ambiente, ondas luminosas em camadas,
   pontos de luz discretos e grão. Canvas 2D, pausa fora da tela, quadro estático com movimento reduzido. */
(function(){
'use strict';
var TAU=Math.PI*2,sin=Math.sin,min=Math.min,max=Math.max;
function rng(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function lerp(a,b,t){return a+(b-a)*t}
var mq=matchMedia('(prefers-reduced-motion: reduce)'),mob=matchMedia('(max-width:820px)');
var Q=window.VLQ||{tier:'alta',on:function(){}};
var parado=function(){return mq.matches||document.body.classList.contains('rm')||Q.tier==='baixa'};
var all=[];
function Ond(cv,o){
  o=o||{};var ctx=cv.getContext('2d'),sec=cv.parentElement,W=0,H=0,pr=1,vis=false,raf=0,ult=0,t0=performance.now(),R=rng(o.seed||7),ond=[],fl=[];
  var NB=mob.matches?7:(o.nb||12),base=o.base!=null?o.base:.5,gx=o.gx!=null?o.gx:.78,gy=o.gy!=null?o.gy:.62,veil=o.veil||'left',pm={x:gx,y:gy,ax:gx,ay:gy};
  for(var k=0;k<NB;k++)ond.push({y:base+k*(o.gap||.04),a:.05+k*.007,f:1.2+k*.17,ph:R()*TAU,v:.07+k*.011});
  for(k=0;k<(mob.matches?14:28);k++)fl.push({w:R()*(NB-1)|0,q:R(),v:.025+R()*.05});
  function dim(){var r=sec.getBoundingClientRect();pr=min(devicePixelRatio||1,Q.tier==='alta'?1.5:1);W=Math.max(2,Math.round(r.width*pr));H=Math.max(2,Math.round(r.height*pr));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}}
  function yy(w,xn,t){return H*w.y+sin(xn*w.f*Math.PI+w.ph+t*w.v)*H*w.a+sin(xn*w.f*2.3*Math.PI-t*w.v*1.4)*H*w.a*.35}
  function glow(x,y,r,c,a){var g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+c+','+a+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
  function quadroOndas(t){
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    var bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#05224B');bg.addColorStop(.5,'#072B5A');bg.addColorStop(1,'#0A3F85');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    var lx=lerp(gx*W,pm.ax*W,.35),ly=lerp(gy*H,pm.ay*H,.25);
    glow(lx,ly,max(W,H)*.62,'60,150,215',.26);glow(lx,ly,max(W,H)*.3,'140,200,235',.09);
    ctx.globalCompositeOperation='lighter';
    var N=mob.matches?50:80,pts=[],i,xn,y;
    for(k=0;k<NB;k++){var w=ond[k],ys=[],fr=k/(NB-1);ctx.beginPath();
      for(i=0;i<=N;i++){xn=i/N;y=yy(w,xn,t);ys.push(y);if(i)ctx.lineTo(xn*W,y);else ctx.moveTo(0,y)}
      pts.push(ys);ctx.strokeStyle='rgb(145,200,235)';ctx.globalAlpha=.07+.36*fr;ctx.lineWidth=(.8+fr*1.5)*pr;ctx.stroke();
      ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();var fg=ctx.createLinearGradient(0,H*(w.y-.1),0,H);fg.addColorStop(0,'rgba(26,127,203,'+(.06+.06*fr)+')');fg.addColorStop(1,'rgba(11,77,162,0)');ctx.fillStyle=fg;ctx.globalAlpha=1;ctx.fill()}
    for(i=0;i<fl.length;i++){var f=fl[i],q=(t*f.v+f.q)%1,ix=q*N,i0=ix|0,fx=ix-i0,ys2=pts[f.w],py=lerp(ys2[i0],ys2[min(N,i0+1)],fx),px=q*W,e=min(1,q*8)*(1-min(1,max(0,(q-.9)*10)));
      glow(px,py,(3+f.w/NB*3)*pr,'255,255,255',.85*e);glow(px,py,15*pr,'70,160,220',.38*e)}
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    if(veil){var vg=ctx.createLinearGradient(0,0,W,0);var m=mob.matches;
      if(veil==='left'){vg.addColorStop(0,m?'rgba(5,30,66,.6)':'rgba(5,30,66,.8)');vg.addColorStop(.6,m?'rgba(5,30,66,.4)':'rgba(5,30,66,.28)');vg.addColorStop(1,'rgba(5,30,66,0)')}
      else{vg.addColorStop(0,'rgba(5,30,66,0)');vg.addColorStop(.35,m?'rgba(5,30,66,.4)':'rgba(5,30,66,.28)');vg.addColorStop(1,m?'rgba(5,30,66,.6)':'rgba(5,30,66,.8)')}
      ctx.fillStyle=vg;ctx.fillRect(0,0,W,H)}
  }
  var modo=o.modo||'ondas';function quadro(t){(modo==='sinal'?quadroSinal:modo==='rede'?quadroRede:quadroOndas)(t)}
  var nos=[],NN=mob.matches?30:58;
  if(modo==='rede'){for(k=0;k<NN;k++)nos.push({x:R(),y:R(),fx:.04+R()*.08,fy:.04+R()*.08,px:R()*TAU,py:R()*TAU,r:1+R()*1.6})}
  var pul=[];if(modo==='rede'){for(k=0;k<8;k++)pul.push({a:R()*NN|0,b:R()*NN|0,q:R(),v:.12+R()*.15})}
  function fundo(){var bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#05224B');bg.addColorStop(.5,'#072B5A');bg.addColorStop(1,'#0A3F85');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
  function veu(){if(!veil)return;var vg=ctx.createLinearGradient(0,0,W,0),m=mob.matches;if(veil==='left'){vg.addColorStop(0,m?'rgba(5,30,66,.6)':'rgba(5,30,66,.78)');vg.addColorStop(.6,m?'rgba(5,30,66,.4)':'rgba(5,30,66,.25)');vg.addColorStop(1,'rgba(5,30,66,0)')}else{vg.addColorStop(0,'rgba(5,30,66,0)');vg.addColorStop(.4,m?'rgba(5,30,66,.4)':'rgba(5,30,66,.25)');vg.addColorStop(1,m?'rgba(5,30,66,.6)':'rgba(5,30,66,.78)')}ctx.fillStyle=vg;ctx.fillRect(0,0,W,H)}
  /* sinal: arcos que se expandem a partir de um ponto, como o sinal da logomarca */
  function quadroSinal(t){
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;fundo();
    var sx=gx*W,sy=gy*H,lx=lerp(sx,pm.ax*W,.25),ly=lerp(sy,pm.ay*H,.2);
    glow(sx,sy,max(W,H)*.55,'60,150,215',.26);glow(sx,sy,max(W,H)*.2,'160,215,245',.16);
    ctx.globalCompositeOperation='lighter';
    var NR=mob.matches?7:11,R0=Math.hypot(W,H)*.95,ang=-2.36+sin(t*.12)*.1,half=.95;
    for(var i=0;i<NR;i++){var q=((t*.06+i/NR)%1),r=q*q*.35*R0+q*.65*R0,al=Math.sin(Math.PI*Math.min(1,q*1.15))*.95;
      ctx.beginPath();ctx.arc(sx,sy,r,ang-half,ang+half);ctx.strokeStyle='rgb(150,205,240)';ctx.globalAlpha=Math.min(1,al*.9);ctx.lineWidth=(1.6+q*4)*pr;ctx.lineCap='round';ctx.stroke();
      ctx.beginPath();ctx.arc(sx,sy,r+6*pr,ang-half*.7,ang+half*.7);ctx.globalAlpha=al*.35;ctx.lineWidth=(4+q*14)*pr;ctx.strokeStyle='rgb(70,150,215)';ctx.stroke();
      var pa=ang+Math.sin(t*.4+i)*half*.8;glow(sx+Math.cos(pa)*r,sy+Math.sin(pa)*r,(4+q*5)*pr,'255,255,255',al*.9)}
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;glow(sx,sy,18*pr,'255,255,255',.9);veu()}
  /* rede: pontos de dados que se conectam */
  function quadroRede(t){
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;fundo();
    glow(W*.25,H*.7,max(W,H)*.6,'60,150,215',.22);
    var P=[],i,j;for(i=0;i<nos.length;i++){var n=nos[i];P.push([(n.x+sin(t*n.fx+n.px)*.05)*W,(n.y*.8+.1+sin(t*n.fy+n.py)*.05)*H])}
    ctx.globalCompositeOperation='lighter';ctx.lineWidth=pr;var D=Math.min(W,H)*(mob.matches?.42:.26);
    for(i=0;i<P.length;i++)for(j=i+1;j<P.length;j++){var d=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);if(d<D){ctx.globalAlpha=(1-d/D)*.6;ctx.strokeStyle='rgb(150,205,240)';ctx.beginPath();ctx.moveTo(P[i][0],P[i][1]);ctx.lineTo(P[j][0],P[j][1]);ctx.stroke()}}
    ctx.globalAlpha=1;for(i=0;i<P.length;i++){glow(P[i][0],P[i][1],(6+nos[i].r*3.5)*pr,'210,235,255',.9)}
    for(i=0;i<pul.length;i++){var pp=pul[i],q=(t*pp.v+pp.q)%1,A=P[pp.a],B=P[pp.b];if(Math.hypot(A[0]-B[0],A[1]-B[1])<D){var e=Math.sin(Math.PI*q);glow(lerp(A[0],B[0],q),lerp(A[1],B[1],q),9*pr,'255,255,255',.9*e)}}
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;veu()}
  function laco(now){raf=0;if(!vis||document.hidden)return;if(now-ult>=(Q.tier==='alta'?30:45)){ult=now;pm.ax+=(pm.x-pm.ax)*.06;pm.ay+=(pm.y-pm.ay)*.06;quadro((now-t0)/1000)}if(!parado())raf=requestAnimationFrame(laco)}
  function go(){if(!raf&&vis)raf=requestAnimationFrame(laco)}
  var self={refaz:function(){dim();quadro(parado()?7:(performance.now()-t0)/1000);go()}};
  dim();quadro(7);
  if('ResizeObserver' in window)new ResizeObserver(function(){self.refaz()}).observe(sec);
  new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){if(parado())quadro(7);else go()}},{rootMargin:'80px'}).observe(sec);
  sec.addEventListener('pointermove',function(e){var r=sec.getBoundingClientRect();pm.x=max(.1,min(.95,(e.clientX-r.left)/r.width));pm.y=max(.2,min(.9,(e.clientY-r.top)/r.height))},{passive:true});
  document.addEventListener('visibilitychange',go);
  all.push(self);return self;
}
document.querySelectorAll('canvas[data-ondas]').forEach(function(c){Ond(c,JSON.parse(c.dataset.ondas||'{}'))});
var _rm=false;new MutationObserver(function(){var n=document.body.classList.contains('rm');if(n!==_rm){_rm=n;all.forEach(function(a){a.refaz()})}}).observe(document.body,{attributes:true,attributeFilter:['class']});
mq.addEventListener&&mq.addEventListener('change',function(){all.forEach(function(a){a.refaz()})});
Q.on(function(){all.forEach(function(a){a.refaz()})});
window.ONDAS={refaz:function(){all.forEach(function(a){a.refaz()})}};
})();
