/* Voluen Liquid Glass: o "o" da logomarca em vidro líquido 3D.
   Geometria tirada do vetor oficial (logo-branco.svg), normalizada pelo raio externo do anel (=1):
   anel 1,00 / 0,62 · ponto central r 0,292 · sinal: arco de raio 1,418, largura 0,285, de 20° a 70°.
   WebGL puro, sem biblioteca. Fundo e refração são desenhados no mesmo shader. */
(function(){
'use strict';
var VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
var FS=`precision highp float;
uniform vec2 uRes;uniform float uT;uniform vec2 uM;uniform vec2 uC;uniform float uQ;uniform float uSc;uniform float uMob;uniform float uNight;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ext(float d2,float z,float h,float r){vec2 w=vec2(d2+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float sdArc(vec2 p,vec2 sc,float ra,float rb){p.x=abs(p.x);return ((sc.y*p.x>sc.x*p.y)?length(p-sc*ra):abs(length(p)-ra))-rb;}
vec3 CW;float YAW,PIT;
float map(vec3 p){
  p-=CW;p.y-=.045*sin(uT*.7);p/=uSc;
  p.xz*=rot(YAW);p.yz*=rot(PIT);
  float ring=ext(abs(length(p.xy)-.81)-.19,p.z,.22,.14);
  float dt=ext(length(p.xy)-.292,p.z,.2,.17);
  vec2 q=p.xy*rot(.785398);
  float arc=ext(sdArc(q,vec2(.4226,.9063),1.418,.1425),p.z,.2,.11);
  return min(min(ring,dt),arc)*uSc;
}
vec3 nrm(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
/* fundo: branco, gelo e azul, sem linhas */
vec3 bg(vec2 w){
  float asp=uRes.x/uRes.y;
  vec2 s=w/1.89;
  float d=mix((s.x/asp)*.55+(-s.y)*.34,(s.x/asp)*.25+s.y*.62-.15,uMob);
  float t=smoothstep(-.6,1.25,d);
  vec3 gelo=vec3(.74,.84,.93),claro=vec3(.50,.65,.85),suave=vec3(.27,.46,.76),azul=vec3(.06,.31,.64),noite=vec3(.035,.17,.36);
  vec3 c=mix(gelo,claro,smoothstep(.05,.45,t));
  c=mix(c,suave,smoothstep(.32,.68,t));
  c=mix(c,azul,smoothstep(.62,.95,t));
  c=mix(c,noite,smoothstep(.85,1.25,t)*.7);
  vec3 n1=vec3(.03,.17,.37),n2=vec3(.015,.09,.22),n3=vec3(.01,.05,.13);
  float tn=smoothstep(-.7,1.1,d);
  vec3 cn=mix(n1,n2,smoothstep(.2,.7,tn));cn=mix(cn,n3,smoothstep(.6,1.,tn));
  c=mix(c,cn,min(uNight,1.));
  if(uNight>1.5){
    vec2 sc=uC*2.0;vec2 q=s-sc;
    vec3 base=vec3(.082,.239,.439);
    vec3 prof=vec3(.024,.118,.251),interm=vec3(.086,.302,.537),inst=vec3(.043,.302,.635),luz=vec3(.702,.855,1.);
    c=base;
    c=mix(c,prof,smoothstep(.15,1.5,length((s-vec2(-.8*asp,-.6))*vec2(.65,1.0))));
    c=mix(c,prof,.55*smoothstep(.55,1.7,length((s-vec2(.1*asp,.95))*vec2(.8,1.0))));
    c=mix(c,interm,.85*exp(-length((s-vec2(.45*asp,.05))*vec2(.7,.95))*1.05));
    c=mix(c,inst,.55*exp(-length((q-vec2(-.18,-.20))*vec2(.6,.8))*1.5));
    c+=luz*.16*exp(-length(q*vec2(1.0,1.25))*3.6);
    return c;
  }
  vec2 g=mix(vec2(.5*asp,.05),vec2(0.,.35),uMob);
  c+=vec3(.36,.66,.88)*mix(.20,.24,uNight)*exp(-length(s-g)*1.2);
  c+=vec3(.95,.98,1.)*.10*(1.-uNight)*exp(-length(s-vec2(-.7*asp,.9))*1.2);
  return c;
}
vec3 envRefl(vec3 r){
  float h=r.y*.5+.5;
  vec3 c=mix(vec3(.55,.75,.95),vec3(1.),h);
  if(uNight>1.5)c=mix(vec3(.24,.44,.72),vec3(.92,.97,1.),h*h)*1.0;
  c+=vec3(1.)*pow(max(dot(r,normalize(vec3(-.5,.8,.6))),0.),22.)*1.4;
  c+=vec3(.55,.88,1.)*pow(max(dot(r,normalize(vec3(.85,-.15,.5))),0.),9.)*.5;
  return c;
}
vec3 bgRay(vec3 o,vec3 d){float t=(-2.6-o.z)/min(d.z,-.02);return bg(o.xy+d.xy*t);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  CW=vec3(uC*2.33,0.);
  YAW=sin(uT*.33)*.62+uM.x*.38;PIT=-.1+sin(uT*.27)*.07+uM.y*.22;
  vec3 ro=vec3(0.,0.,4.2),rd=normalize(vec3(uv,-1.8));
  vec3 base=bgRay(ro,rd);
  float t=0.,dm=9.;bool hit=false;
  for(int i=0;i<110;i++){if(float(i)>uQ)break;float d=map(ro+rd*t);dm=min(dm,d);if(d<.0009){hit=true;break;}t+=d*.88;if(t>9.)break;}
  if(!hit&&dm<.0035&&t<9.)hit=true;
  vec3 col=base;
  if(hit){
    vec3 p=ro+rd*t,n=nrm(p);
    float fr=pow(1.-max(dot(n,-rd),0.),3.);
    vec3 res=vec3(0.);
    vec3 rin=refract(rd,n,1./1.45);
    vec3 pi=p+rin*.02;
    for(int j=0;j<48;j++){float d=-map(pi);if(d<.004)break;pi+=rin*max(d,.014);}
    vec3 n2=-nrm(pi);
    float thick=length(pi-p);
    float ior[3];ior[0]=1.45;ior[1]=1.47;ior[2]=1.49;
    for(int k=0;k<3;k++){
      vec3 ri=refract(rin,n2,ior[k]);
      if(dot(ri,ri)<.01)ri=reflect(rin,n2);
      res[k]=bgRay(pi,normalize(ri))[k];
    }
    vec3 tint=vec3(.76,.87,.99);
    float ab=1.-exp(-thick*1.4);
    res=mix(res,res*tint*1.05+vec3(.0,.02,.04),ab*.35);
    vec3 refl=envRefl(reflect(rd,n));
    col=mix(res,refl,clamp(fr*mix(.55,1.05,step(1.5,uNight))+mix(.04,.12,step(1.5,uNight)),0.,1.));
    col+=pow(max(dot(reflect(rd,n),normalize(vec3(-.5,.8,.6))),0.),80.)*1.1;
    col=mix(col,vec3(.05,.34,.74),pow(1.-max(dot(n,-rd),0.),4.)*mix(.32,.08,step(1.5,uNight)));
    col+=vec3(.55,.8,1.)*pow(1.-max(dot(n,-rd),0.),5.)*mix(.12,.42,step(1.5,uNight));
    if(uNight>1.5)col+=vec3(.70,.855,1.)*(.10+.16*ab);
  }else{
    float g=exp(-dm*8.);
    col+=vec3(.043,.3,.64)*.06*g;
    vec2 sp=uv-uC*.95-vec2(.0,-.36);
    col*=1.-.14*exp(-(sp.x*sp.x*.8+sp.y*sp.y*10.)*5.);
    col+=vec3(.17,.7,.9)*.05*exp(-(sp.x*sp.x*1.5+sp.y*sp.y*26.)*5.);
  }
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
  if(uNight>1.5)col=mix(col,vec3(.024,.118,.251),smoothstep(-.15,-.50,uv.y)*(1.-step(.5,float(hit))*0.));
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
function init(cv,o){
  o=o||{};var Q=window.VLQ||{tier:'alta',on:function(){}};if(Q.tier==='baixa'){cv.classList.add('sem-gl');return null}
  var gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!gl){cv.classList.add('sem-gl');return null}
  function sh(t,s){var h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}return h}
  var v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,FS);if(!v||!f){cv.classList.add('sem-gl');return null}
  var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);gl.useProgram(pr);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var U={};['uRes','uT','uM','uC','uQ','uSc','uMob','uNight'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  var mq=matchMedia('(prefers-reduced-motion: reduce)'),mob=matchMedia('(max-width:820px)');
  var fixo=/[?&]hq/.test(location.search),q=1,vis=true,aba=false,morto=false,uma=false,lastR=0,m=[0,0],mt=[0,0],raf=0,lastT=0,slow=0,tempo=o.t0||3;
  function size(){var r=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,Q.tier==='media'?.85:(mob.matches?1:1.1))*q;cv.width=Math.max(2,Math.round(r.width*dpr));cv.height=Math.max(2,Math.round(r.height*dpr));gl.viewport(0,0,cv.width,cv.height)}
  function draw(now){
    raf=0;if(!vis||aba||morto)return;if(Q.tier==='media'&&!fixo&&!uma&&now-lastR<30){raf=requestAnimationFrame(draw);return}lastR=now;
    var dt=now-lastT;lastT=now;if(!fixo&&dt>34&&q>.6){slow++;if(slow>8){q=Math.max(.6,q-.1);slow=0;size()}}else slow=Math.max(0,slow-1);
    if(!mq.matches&&!o.parado)tempo+=Math.min(dt,50)/1000;
    mt[0]+=(m[0]-mt[0])*.04;mt[1]+=(m[1]-mt[1])*.04;
    var w=cv.width,h=cv.height,asp=w/h,mobv=mob.matches;
    gl.uniform2f(U.uRes,w,h);gl.uniform1f(U.uT,tempo);gl.uniform2f(U.uM,mt[0],mt[1]);
    gl.uniform2f(U.uC,mobv?0:Math.min(.42,asp*(o.cx!=null?o.cx:.21)),mobv?(o.my!=null?o.my:.33):(o.cy!=null?o.cy:.02));
    gl.uniform1f(U.uSc,(mobv?.33:.62)*(o.sc||1));gl.uniform1f(U.uMob,mobv?1:0);gl.uniform1f(U.uNight,+(o.noite||0));gl.uniform1f(U.uQ,Q.tier==='media'?36:(mobv?44:60));
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(!mq.matches&&!o.parado&&!uma)raf=requestAnimationFrame(draw);
  }
  function congelar(){morto=false;uma=true;draw(performance.now());try{cv.style.backgroundImage='url('+cv.toDataURL('image/jpeg',.85)+')';cv.style.backgroundSize='cover';cv.style.backgroundPosition='50% 50%'}catch(e){}morto=true;cancelAnimationFrame(raf);raf=0;var x=gl.getExtension('WEBGL_lose_context');x&&x.loseContext()}
  Q.on(function(t){if(t==='baixa')congelar();else{size();go()}});
  function go(){if(!raf&&!morto)raf=requestAnimationFrame(draw)}
  addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();m[0]=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1));m[1]=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1))},{passive:true});
  new ResizeObserver(function(){size();go()}).observe(cv);
  new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){lastT=performance.now();go()}}).observe(cv);
  document.addEventListener('visibilitychange',function(){aba=document.hidden;if(!aba)go()});
  size();go();return {redraw:go};
}
window.VLGO={init:init};
})();
