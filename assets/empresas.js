// Placas de vidro em WebGL2. Cada placa refrata uma cópia pequena do que está atrás dela:
// a cópia tem 1/4 do tamanho, então o custo por quadro é baixo.
{
const GRADE=18,PERF=6,MAX=9,PEQ=.25;
const TR=`uniform vec2 m;uniform float r,t,K;uniform mat3 R;uniform vec3 T;uniform vec4 J;`;
const VS=`#version 300 es
in vec2 s;in vec2 d;in vec2 f;${TR}out vec2 p;out vec3 n,v;
void main(){vec2 q=s*(m-r)+d*(r-t+t*f.x);p=q;vec3 w=R*vec3(q,t*f.y)+T;n=R*normalize(vec3(d*f.x,f.y)+vec3(0,0,1e-4));v=vec3(0,0,K)-w;float z=K-w.z;gl_Position=vec4(w.x*J.x*K+J.z*z,w.y*J.y*K+J.w*z,(z-.3)/40.*z,z);}`;
const AMB=`vec3 amb(vec3 d){float a=dot(d,normalize(vec3(-.5,.75,.5))),b=dot(d,normalize(vec3(.85,.1,.35)));return vec3(.30,.60,1.)*(.35+.5*d.y)+vec3(1.2,1.35,1.5)*smoothstep(.76,.93,a)+vec3(.2,.75,1.3)*smoothstep(.8,.97,b);}
float sd(vec2 q,vec2 b,float r){q=abs(q)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}`;
const FS=`#version 300 es
precision highp float;in vec2 p;in vec3 n,v;out vec4 o;uniform vec2 m,res;uniform float r,borda,mixT,mix1,tempo,cont,claro,tipo;uniform int k;uniform sampler2D atras,atlas,tela,tela2;uniform vec4 rec;
${AMB}
void main(){vec3 N=normalize(n),V=normalize(v);vec2 u=gl_FragCoord.xy/res;float dd=-sd(p,m,r);vec2 g=p/m;float e=exp(-dd*15.);
vec2 dob=N.xy*.03-normalize(p+1e-4)*e*.075;if(tipo>.5)dob.x+=sin(p.x*170.)*.0035;
vec2 px=1.4/vec2(textureSize(atras,0));float l=mix(1.5,.4,e);vec3 at=(textureLod(atras,u+dob,l).rgb*2.+textureLod(atras,u+dob+px*vec2(1,1),l).rgb+textureLod(atras,u+dob+px*vec2(-1,1),l).rgb+textureLod(atras,u+dob+px*vec2(1,-1),l).rgb+textureLod(atras,u+dob-px,l).rgb)/6.;
float gg=clamp(.5+.42*g.y+.16*g.x,0.,1.);vec3 ti=mix(vec3(.02,.20,.62),vec3(.16,.52,.98),gg);vec3 c=mix(at,ti,mix(.66,.44,gg)*(1.-.45*e));
float q=1.-max(dot(N,V),0.);float fr=.04+.96*q*q*q*q*q;c=mix(c,amb(reflect(-V,N)),clamp(fr*.6,0.,.8));
float va=fract((p.x+p.y*.55)*.22-tempo*.05+float(k)*.11);c+=vec3(.5,.8,1.)*.10*smoothstep(.36,.5,va)*smoothstep(.64,.5,va);
c+=vec3(.16,.62,1.)*(exp(-dd*22.)*.55+exp(-dd*7.)*.16)*borda;
c=mix(c,vec3(.975,.985,1.),claro*smoothstep(0.,.02,dd));
if(cont>.01){vec2 w=g*.5+.5;vec2 cel=(vec2(float(k%4),float(k/4))+vec2(w.x,1.-w.y))/vec2(4,3);vec4 x=texture(atlas,cel,-1.);c=mix(c,x.rgb/max(x.a,.02),x.a*cont);}
if(mixT>.003){vec2 w=g*.5+.5,q=vec2(w.x,1.-w.y)*rec.zw+rec.xy;c=mix(c,mix(texture(tela,q).rgb,texture(tela2,q).rgb,mix1),mixT*mix(1.,smoothstep(0.,.025,dd),min(borda,1.)));}
c=mix(c,vec3(.80,.95,1.),smoothstep(.016,0.,dd)*clamp((.55+.4*N.y-.2*N.x)*borda,0.,1.));c+=amb(N)*(1.-abs(N.z))*.16*borda;o=vec4(c,1);}`;
// janela: a placa vira passagem para uma cena real (cadeiras ou recepção)
const FJ=`#version 300 es
precision highp float;in vec2 p;in vec3 n,v;out vec4 o;uniform vec2 m,res;uniform float r,alfa,sol,lar,tempo;uniform int modo;uniform sampler2D foto,mk;uniform vec4 a;
${AMB}
vec3 cad(){vec2 u=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y),p=a.xy+u*a.zw;vec3 c=texture(foto,p).rgb;float x=p.x*1.5,y=p.y,cd=texture(mk,p).r;
float k=x-y/.68+cd*.05,d=k-sol,pen=.012+.05*(1.-smoothstep(.2,.9,y));float m=smoothstep(-.27-pen,-.27+pen,d)*(1.-smoothstep(.27-pen,.27+pen,d));m*=1.-.75*smoothstep(.022+pen*.5,.014,abs(d+.02));
float g=smoothstep(-.72-pen,-.72+pen,d)*(1.-smoothstep(-.40-pen,-.40+pen,d));
vec3 so=c*vec3(.20,.36,.70)+vec3(0.,.008,.04),pa=c*mix(vec3(.26,.43,.75),vec3(.44,.60,.88),smoothstep(.15,.8,y)),lz=mix(pa,c*vec3(1.12,1.13,1.14)+.02,cd);
float ge=exp(-pow((x-(sol+1.294))/.5,2.))*smoothstep(.3,.9,y);so*=1.+.5*ge;vec3 z=mix(so,lz,m);return mix(z,mix(pa,c*.62,cd),g*.45*(1.-m));}
void main(){vec3 N=normalize(n),V=normalize(v);float dd=-sd(p,m,r);vec3 c;if(modo==0)c=cad();else{vec2 q=vec2(p.x/m.x*.5+.5,.5-p.y/m.y*.5);q=(q-.5)*.90+.5+V.xy*vec2(-.05,.04);c=texture(foto,a.xy+q*a.zw).rgb;c=mix(c,c*vec3(.78,.93,1.16),.6);}
c=mix(c,vec3(.80,.95,1.),(smoothstep(.018,0.,dd)*(.55+.4*N.y))*lar);c+=vec3(.16,.62,1.)*exp(-dd*20.)*.35*lar;c+=amb(N)*(1.-abs(N.z))*.14*lar;o=vec4(c,alfa);}`;
const FV=`#version 300 es
in vec2 s;out vec2 u;void main(){u=s*.5+.5;gl_Position=vec4(s,0,1);}`;
// fundo: branco com um campo de luz azul; a borda do campo acende
const FF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec2 res,mo;uniform float tempo;uniform vec3 lin,lin2;
vec3 campo(vec2 q,float a){vec3 c=mix(vec3(.03,.31,.80),vec3(.012,.07,.22),smoothstep(0.,.95,a));float t=tempo;
c+=vec3(.02,.17,.38)*exp(-3.2*length(q-vec2(.42+.16*sin(t*.23),.10+.18*cos(t*.19))));c+=vec3(.02,.30,.42)*exp(-4.5*length(q-vec2(.05+.25*sin(t*.17+2.),-.42+.10*cos(t*.27))));
float f=fract(a*1.35-t*.018);c+=vec3(.05,.22,.42)*smoothstep(0.,.004,f)*exp(-f*5.)*.55*smoothstep(.02,.2,a);c+=vec3(.05,.22,.35)*exp(-5.*length(q-mo*vec2(res.x/res.y,1.)*.5));return c;}
void main(){vec2 q=vec2((u.x-.5)*res.x/res.y,u.y-.5);float a=dot(q,lin.xy)-lin.z,b=dot(q,lin2.xy)-lin2.z;float w=1.5/res.y;
vec3 ge=vec3(.953,.965,.98);ge=mix(ge,vec3(.80,.90,1.),.75*exp(min(a,0.)*5.5));ge=mix(ge,vec3(.80,.90,1.),.75*exp(min(b,0.)*5.5));
float d=max(a,b);vec3 c=mix(ge,campo(q,max(a,b)),smoothstep(-w,w,d));c+=vec3(.45,.85,1.)*(exp(-max(d,0.)*46.)*.75)*step(-w,d);c=mix(c,vec3(1),exp(-abs(d)*300.)*.8);
float ru=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.2)))*43758.5)-.5;o=vec4(c+ru/255.*1.5,1);}`;
const SV=`#version 300 es
in vec2 s;${TR}uniform float ex;out vec2 p;void main(){p=s*(m+ex)+t*0.+r*0.;vec3 w=R*vec3(p,0)+T;float z=K-w.z;gl_Position=vec4(w.x*J.x*K+J.z*z,w.y*J.y*K+J.w*z,(z-.3)/40.*z,z);}`;
const SF=`#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform vec2 m;uniform float ex,f;void main(){vec2 q=abs(p)-m+.2;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.2;float a=1.-smoothstep(-ex*.8,ex*.86,d);o=vec4(.01,.10,.32,a*a*f);}`;
const rot=(x,y,z)=>{const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
  return[c*e,a*f+b*d*e,b*f-a*d*e,-c*f,a*e-b*d*f,b*e+a*d*f,d,-b*c,a*c]};
class Vidro{
  constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!g)throw Error('sem webgl2');
    this.P=this.prog(VS,FS);this.W=this.prog(VS,FJ);this.F=this.prog(FV,FF);this.S=this.prog(SV,SF);
    const v=[],ix=[],an=[];for(let c=0;c<4;c++)for(let i=0;i<=GRADE;i++)an.push([c,(c*90+90*i/GRADE)*Math.PI/180]);
    const A=an.length,sg=[[1,1],[-1,1],[-1,-1],[1,-1]];
    for(let j=0;j<=PERF;j++){const h=(-90+180*j/PERF)*Math.PI/180;for(const[c,q]of an)v.push(...sg[c],Math.cos(q),Math.sin(q),Math.cos(h),Math.sin(h))}
    for(let j=0;j<PERF;j++)for(let i=0;i<A;i++){const a=j*A+i,b=j*A+(i+1)%A;ix.push(a,b,a+A,b,b+A,a+A)}
    for(let i=1;i<A-1;i++){ix.push(0,i+1,i);const z=PERF*A;ix.push(z,z+i,z+i+1)}
    this.n=ix.length;const buf=(t,d)=>{const x=g.createBuffer();g.bindBuffer(t,x);g.bufferData(t,d,g.STATIC_DRAW)};
    const malha=(P,d,at,st)=>{const a=g.createVertexArray();g.bindVertexArray(a);buf(g.ARRAY_BUFFER,new Float32Array(d));at.forEach((k,i)=>{const l=g.getAttribLocation(P.p,k);if(l>=0){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,st,i*8)}});return a};
    const pl=P=>{const a=malha(P,v,['s','d','f'],24);buf(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix));return a};this.vP=pl(this.P);this.vW=pl(this.W);
    const qd=[-1,-1,1,-1,-1,1,1,1];this.vF=malha(this.F,qd,['s'],0);this.vS=malha(this.S,qd,['s'],0);
    this.tx=Array.from({length:6},()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));return t});
    g.useProgram(this.P.p);['atras','atlas','tela','tela2'].forEach((k,i)=>g.uniform1i(this.P.u[k],i));g.useProgram(this.W.p);g.uniform1i(this.W.u.foto,4);g.uniform1i(this.W.u.mk,5);
    this.q=1;this.w=0}
  prog(v,f){const g=this.g,p=Voluen.programa(g,v,f);const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name;u[n]=g.getUniformLocation(p,n)}return{p,u}}
  async foto(i,src){const m=await createImageBitmap(await(await fetch(src)).blob(),{premultiplyAlpha:'premultiply'});await(this.fila=(this.fila||Promise.resolve()).then(Voluen.vez));const g=this.g,T=g.TEXTURE_2D;g.activeTexture(g.TEXTURE0+7);g.bindTexture(T,this.tx[i]);g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,m);g.generateMipmap(T);g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(T,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(T,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);const x=g.getExtension('EXT_texture_filter_anisotropic');if(x)g.texParameterf(T,x.TEXTURE_MAX_ANISOTROPY_EXT,4);m.close()}
  mede(cw,ch){const g=this.g,c=this.cv,T=g.TEXTURE_2D,d=Math.min(devicePixelRatio||1,1.5)*this.q,w=Math.max(8,Math.round(cw*d)),h=Math.max(8,Math.round(ch*d));if(w===this.w&&h===this.h)return;
    this.w=c.width=w;this.h=c.height=h;const pw=this.pw=Math.max(4,Math.round(cw*PEQ)),ph=this.ph=Math.max(4,Math.round(ch*PEQ));if(this.lw===pw&&this.lh===ph)return;this.lw=pw;this.lh=ph;
    this.cp?.forEach(t=>g.deleteTexture(t));if(this.fb)g.deleteFramebuffer(this.fb);g.activeTexture(g.TEXTURE0+7);
    const nova=n=>{const t=g.createTexture();g.bindTexture(T,t);g.texStorage2D(T,n,g.RGBA8,pw,ph);g.texParameteri(T,g.TEXTURE_MIN_FILTER,n>1?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(T,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(T,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t};
    this.cp=Array.from({length:MAX+1},(_,i)=>nova(i<MAX?4:1));this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,T,this.cp[MAX],0);g.bindFramebuffer(g.FRAMEBUFFER,null)}
  geo(U,p,dx=0,dy=0,dz=0){const g=this.g;g.uniform2f(U.m,p.w/2,p.h/2);g.uniform1f(U.r,Math.min(p.r,p.h/2,p.w/2));g.uniform1f(U.t,Math.min(.03,p.r));g.uniformMatrix3fv(U.R,false,p.R);g.uniform3f(U.T,p.x+dx,p.y+dy,p.z+dz);g.uniform4fv(U.J,this.J);g.uniform1f(U.K,this.K)}
  passada(ord,o,w,h,peq){const g=this.g;g.viewport(0,0,w,h);let U=this.F.u;
    if(!o.cheia){g.disable(g.BLEND);g.disable(g.CULL_FACE);g.useProgram(this.F.p);g.bindVertexArray(this.vF);g.uniform2f(U.res,w,h);g.uniform2f(U.mo,o.mx,-o.my);g.uniform1f(U.tempo,o.t);g.uniform3fv(U.lin,o.lin);g.uniform3fv(U.lin2,o.lin2);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
    ord.forEach((p,i)=>{
      if(p.so>.01){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.disable(g.CULL_FACE);g.useProgram(this.S.p);g.bindVertexArray(this.vS);U=this.S.u;this.geo(U,p,.04,-.15,-.1);g.uniform1f(U.ex,.34);g.uniform1f(U.f,p.so);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
      g.enable(g.CULL_FACE);
      if(p.jan<.999){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.cp[i]);if(peq){g.copyTexSubImage2D(g.TEXTURE_2D,0,0,0,0,0,w,h);g.generateMipmap(g.TEXTURE_2D)}
        g.disable(g.BLEND);g.useProgram(this.P.p);g.bindVertexArray(this.vP);U=this.P.u;this.geo(U,p);g.uniform2f(U.res,w,h);g.uniform1f(U.tempo,o.t);g.uniform1i(U.k,p.k);g.uniform1f(U.tipo,p.tipo);g.uniform1f(U.cont,p.cont);g.uniform1f(U.claro,p.claro);g.uniform1f(U.mixT,p.tela);g.uniform1f(U.mix1,o.lado);g.uniform4fv(U.rec,p.rec||o.rec);g.uniform1f(U.borda,p.borda??1);g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0)}
      if(p.jan>.003){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.useProgram(this.W.p);g.bindVertexArray(this.vW);U=this.W.u;this.geo(U,p);g.uniform2f(U.res,w,h);g.uniform1f(U.alfa,p.jan);g.uniform1i(U.modo,p.modo);g.uniform1f(U.lar,o.cheia?0:1);g.uniform1f(U.sol,o.sol);g.uniform4fv(U.a,p.modo?o.foto:o.cad);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,this.tx[p.modo?3:4]);g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,this.tx[5]);g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0)}})}
  // o mundo tem 2 unidades de altura na tela; cx e cy (px) dizem onde fica o centro da perspectiva
  desenha(pl,o){const g=this.g,{cw,ch}=o,K=this.K=7;this.mede(cw,ch);this.J=[ch/cw,1,o.cx/cw*2-1,1-o.cy/ch*2];
    const ord=pl.filter(p=>p.vis!==false&&K-p.z>.6).sort((a,b)=>(a.ordem??a.z)-(b.ordem??b.z)).slice(-MAX);for(const p of ord)p.R=rot(p.rx,p.ry,p.rz);
    [0,1,2].forEach(k=>{g.activeTexture(g.TEXTURE1+k);g.bindTexture(g.TEXTURE_2D,this.tx[k])});
    if(!o.cheia){g.bindFramebuffer(g.FRAMEBUFFER,this.fb);this.passada(ord,o,this.pw,this.ph,true)}
    g.bindFramebuffer(g.FRAMEBUFFER,null);this.passada(ord,o,this.w,this.h,false);this.cw=cw;this.ch=ch}
  tela(p){const z=this.K-p.z,J=this.J;return[((p.x*J[0]*this.K/z+J[2])+1)/2*this.cw,(1-(p.y*this.K/z+J[3]))/2*this.ch]}
}
Vidro.rot=rot;Vidro.desenhos=[[VS,FS],[VS,FJ],[FV,FF],[SV,SF]];window.Vidro=Vidro;
}
{
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sua=t=>(t=lim(t),t*t*(3-2*t)),R=document.documentElement;
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
R.classList.add('js');

/* textos */
$$('[data-split]').forEach(h=>{h.innerHTML=h.textContent.trim().split(/\s+/).map((w,i)=>`<span class="p" style="--i:${i}">${w}</span>`).join(' ')});
const ver=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');ver.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'});
$$('[data-split],.r').forEach(e=>ver.observe(e));

/* ponteiro com inércia, em -1..1 da janela */
const M={x:0,y:0,tx:0,ty:0,px:-1e4,py:-1e4,toque:true};
addEventListener('pointermove',e=>{M.toque=e.pointerType!=='mouse';M.px=e.clientX;M.py=e.clientY;M.tx=e.clientX/innerWidth*2-1;M.ty=e.clientY/innerHeight*2-1},{passive:true});
document.addEventListener('pointerleave',()=>{M.px=M.py=-1e4});

const REC=[['Agenda por profissional','Dia e semana, com marcar, remarcar, cancelar e registrar falta.'],['Confirmação no WhatsApp','Mensagem ao marcar e lembrete antes da consulta.'],['Agendamento online','Um link para o Instagram e o WhatsApp: o paciente escolhe um horário livre.'],['Pacientes e histórico','Consultas, faltas e pagamentos de cada pessoa em um só lugar.'],['Lista de espera','Cancelou? A vaga pode ser oferecida a quem espera.'],['Financeiro simples','Controle do que já foi pago, com cobrança por Pix.'],['Dias e feriados','Você define quando atende. Fechou um dia, os pacientes são avisados.'],['Painel do dono','Faltas, dinheiro perdido e horários mais vazios, num só lugar.']];

/* A página inteira é uma cena só: as mesmas oito placas de vidro atravessam todas as partes. */
const cv=$('#cv'),tri=$('#trilho'),pal=$('#palco'),cns=$$('.cn'),mao=$('#mao'),agd=$('#agd'),fimS=$('#contato'),a4=$('#a4'),hh=$('#hh'),lis=$$('#cads li'),CAD=[.221,.501,.778];
const TIPO=[0,1,0,2,0,1,0,2].map(x=>x===1?1:0);
const nova=(k,i)=>({k,i,tipo:TIPO[i],x:0,y:0,z:0,rx:0,ry:0,rz:0,w:1,h:1.33,r:.15,cont:1,claro:0,tela:0,jan:0,modo:0,so:.3,vis:true,f:0,o:0});
const P=REC.map((_,i)=>nova(i,i)),F=[8,9,10].map((k,i)=>nova(k,i*2));
const G=nova(7,0);G.cont=0;G.vis=false;
const passa=(s,a,b)=>sua((s-a)/(b-a));
// duração de cada texto, em telas de rolagem: entra, entrou, sai, saiu
const T=[[-2,-1,.30,.75],[.92,1.22,3.12,3.42],[3.72,4.08,5.42,5.75],[5.70,6.02,9.60,9.86],[9.88,10.22,12.0,12.24],[12.32,12.67,99,100]];
const A0=6.3,PASSO=.49;
const rec=$('#rec');rec.innerHTML=REC.map(([a,b],i)=>`<li${i?'':' class="on"'}><button type="button" aria-label="${a}"></button><p>${b}</p></li>`).join('');
const recs=$$('li',rec),bots=$$('button',rec);bots.forEach((b,i)=>b.onclick=()=>scrollTo({top:D.t0+(A0+PASSO*i)*D.H,behavior:calmo?'auto':'smooth'}));
const vb=$$('.vira button');let lado=0,ladoV=0,giro=1;vb.forEach((b,i)=>b.onclick=()=>{if(i===lado)return;lado=i;giro=0;vb.forEach((x,j)=>x.setAttribute('aria-pressed',i===j))});

/* medidas: só ao carregar e ao mudar o tamanho da janela */
const D={};
const doc=(el,ate)=>{let x=0,y=0,e=el;while(e&&e!==ate){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return{x,y,w:el.offsetWidth,h:el.offsetHeight}};
const mede=()=>{D.cw=cv.clientWidth;D.ch=cv.clientHeight;D.H=pal.offsetHeight;D.t0=doc(tri).y;D.fim=D.t0+tri.offsetHeight-D.H;D.max=(D.fim-D.t0)/D.H;D.mob=innerWidth<=820;D.agd=doc(agd,pal);D.a4=doc(a4);D.con=doc(fimS);D.asp=D.cw/D.ch;D.doc=R.scrollHeight;
  const iw=D.iw=Math.max(D.cw,D.ch*1.5)*(D.mob?.9:1.04);D.ih=iw/1.5;const lg=D.lg=Math.min(270,iw*.25);lis.forEach(l=>l.style.width=lg+'px')};
const muda2=new ResizeObserver(()=>mede());
const X=p=>(p-D.cw/2)/(D.ch/2),Y=p=>(D.H/2-p)/(D.ch/2);

/* posições das placas em cada momento */
const leque=(i,t,ab,s)=>{const m=D.mob,E=m?Math.min(.50,D.asp*1.08):.76,u=1-i/7*2,e=1-Math.pow(1-lim(ab*1.6-(7-i)*.085),4),q=P[i],f=q.f;
  const cx=m?0:D.asp*.50,cy=m?-.63:-.07,larg=m?D.asp*.62:Math.min(.68,D.asp*.36);
  return{x:cx+mix(D.asp*.9+i*.1,u*larg*(1+s*.7)+q.o,e)+M.x*.04*u,y:cy+(u*(m?.30:.36)+f*.10+Math.sin(t*.55+i*.62)*.028)*(m?.75:1)-mix(.5,0,e)+s*u*.4,z:u*.8+f*.2,rx:-.10+M.y*.06,ry:mix(-1.5,-.72+f*.36+M.x*.09,e),rz:.20-f*.10,w:.97*E,h:1.3*E,so:.32+.15*f,r:.14}};
const desfile=(i,f,t)=>{const m=D.mob,s=i-f,u=lim(-s,0,1.4),b=Math.max(s,0),k=lim(b),h=m?Math.min(1.12,D.asp*2.05):1.5,re=Math.sin(t*.6+i)*.012;
  return{x:(m?-.05:D.asp*.33)+b*(m?.13:.27)-u*.22,y:(m?-.42:-.09)+b*(m?.075:.115)-u*u*2.6+re,z:-b*.5+u*1.0,rx:.03-u*.8+M.y*.05,ry:mix(-.28,-.56,k)+M.x*.12,rz:k*.05+u*.22,w:h*.75,h,so:.4,r:.15}};
// a tela do sistema: tamanho, centro e inclinação; as oito placas são os oito pedaços dela
const telaT=vg=>{const m=D.mob,w=m?D.asp*1.86:Math.min(D.asp*1.13,2.5),h=m?w*1.05:w/1.6;return{x:m?0:D.asp*.40,y:m?-.36:-.05,z:0,rx:.03+M.y*.04,ry:-.12+M.x*.08+vg,rz:0,w,h,so:.5,r:.07}};
const macia=t=>(t=lim(t),t*t*t*(t*(t*6-15)+10));
// leva um ponto do plano da tela para o mundo, para tudo girar como uma peça só
const noPlano=(q,ox,oy,oz)=>{const r=Vidro.rot(q.rx,q.ry,q.rz);return{x:q.x+r[0]*ox+r[3]*oy+r[6]*oz,y:q.y+r[1]*ox+r[4]*oy+r[7]*oz,z:q.z+r[2]*ox+r[5]*oy+r[8]*oz}};
// lugar de cada placa na tela: a que já está à frente ocupa o começo da fila de baixo
const LUG=[0,1,2,3,5,6,7,4];
const peca=(i,q,junta,t)=>{const n=LUG[i],c=n%4-1.5,l=.5-(n>>2),m=D.mob,cw=q.w/4,ch=q.h/2,g=1-junta,al=m?cw*.93/.75:ch*.93,op=l*mix(m?al*1.09:ch*1.0,ch,junta);
  return{...noPlano(q,c*cw*(1+.03*g),op,0),rx:q.rx,ry:q.ry+g*c*-.045,rz:0,w:mix(cw*.93,cw,junta),h:mix(al,ch,junta),so:.38*g,r:mix(m?.035:.06,.012,junta)}};
const sala=()=>{const m=D.mob;return m?{x:0,y:-.42,z:0,rx:0,ry:-.06+M.x*.04,rz:0,w:D.asp*1.84,h:.92,so:.45,r:.09}:{x:D.asp*.47,y:-.06,z:0,rx:M.y*.03,ry:-.13+M.x*.07,rz:0,w:D.asp*.98,h:1.52,so:.5,r:.12}};
const CH=['x','y','z','rx','ry','rz','w','h','so','r'];
const une=(a,b,t)=>{const o={};for(const c of CH)o[c]=mix(a[c],b[c],t);return o};

const V={s:null,v:0,ab:0,at:-1,mi:-1,cn:[]};
const quadroCena=(t,dt)=>{
  const sy=scrollY,al=lim((sy-D.t0)/D.H,0,D.max);
  if(V.s===null||calmo){V.s=al;V.v=0}else{const w=12;let r=dt;while(r>0){const h=Math.min(r,.008);V.v+=(w*w*(al-V.s)-2*w*V.v)*h;V.s+=V.v*h;r-=h}}
  const S=V.s,m=D.mob,a=D.asp,sobe=Math.max(0,sy-D.fim),up=2*sobe/D.ch;V.ab=calmo?1:Math.min(1,V.ab+dt*.6);
  // textos
  cns.forEach((c,i)=>{const[e0,e1,s0,s1]=T[i],en=passa(S,e0,e1),sa=passa(S,s0,s1),o=en*(1-sa),k=Math.round(o*500)/500;if(V.cn[i]===k&&(k===0||k===1))return;V.cn[i]=k;c.style.opacity=k;c.style.visibility=k>0?'visible':'hidden';c.style.transform=k===1?'none':`translate3d(0,${((1-en)*46-sa*46).toFixed(2)}px,0)`;c.classList.toggle('at',k>.6)});
  if(S>3.9&&S<5.8&&!V.conv){V.conv=true;comeca()}
  const mu=passa(S,3.6,4.2)*(1-passa(S,5.4,5.95));mao.style.transform=`translate3d(${m?0:-M.x*8}px,${((1-mu)*D.H*1.05+(m?0:M.y*6+6)).toFixed(2)}px,0)`;
  // placa sob o mouse
  const lista=S<1.2?P:sy+D.H>D.con.y?F:null;let per=-1,dm=1e9;if(lista&&!M.toque&&V.J){for(const p of lista){if(p.vis===false)continue;const q=V.g.tela(p),d=Math.hypot(M.px-q[0],(M.py-q[1])*(lista===P?.45:.8));if(d<dm){dm=d;per=p.i}}if(dm>(lista===P?120:190)||M.px<D.cw*.4)per=-1}
  const kf=1-Math.exp(-dt*7);P.forEach((p,i)=>{const k=per<0||lista!==P?0:Math.exp(-((i-per)**2)/1.1),l=per<0||lista!==P?0:Math.sign(per-i)*(i>per?.03:.08)*(1-k);p.f=mix(p.f,k,kf);p.o=mix(p.o,l,kf)});
  const abre=passa(S,.30,1.12),fecha=passa(S,3.28,4.08),vai=passa(S,5.42,6.12),sl=passa(S,12.02,12.77);
  let e=lim((S-A0)/PASSO,0,7);const f=e-Math.sin(e*6.2832)/6.2832*.72;const at=Math.round(f);
  if(V.at!==at){V.at=at;recs.forEach((l,i)=>l.classList.toggle('on',i===at))}
  if(V.cn[3]>0)bots.forEach((b,i)=>b.style.setProperty('--k',lim(e-i+1).toFixed(3)));
  giro=Math.min(1,giro+dt*1.05);if(giro>=.5)ladoV=lado;const gs=sua(giro),vg=giro<1?(gs<.5?gs*Math.PI:(gs-1)*Math.PI):0;
  const cheio={x:0,y:Y(D.ch/2),z:0,rx:0,ry:0,rz:0,w:2*a*1.16,h:2.32,so:0,r:.14},g=D.agd,pain={x:X(g.x+g.w/2),y:Y(g.y+g.h/2),z:0,rx:0,ry:0,rz:0,w:g.w/D.ch*2,h:g.h/D.ch*2,so:.42,r:m?.05:.075};
  let cheia=false;
  P.forEach((p,i)=>{let q;p.vis=true;p.jan=p.claro=p.tela=0;p.cont=1;p.modo=0;p.borda=1;p.rec=null;p.ordem=undefined;
    if(S<3.28){q=leque(i,t,V.ab,abre);
      if(i===0){p.jan=passa(S,.45,.92);q=une(q,cheio,abre);q.z=mix(q.z,.0,abre)+Math.sin(abre*3.1416)*.5;p.cont=1-passa(S,.35,.7);cheia=abre>.995}
      else{q.x+=abre*abre*(i%2?1.2:-.6)*(1+i*.12);q.z-=abre*2.2;p.vis=abre<.995}}
    else if(S<9.72){const d=desfile(i,f,t);
      if(i===0){q=une(cheio,pain,fecha);p.jan=1-passa(S,3.72,4.02);p.claro=passa(S,3.7,3.98)*(1-passa(S,5.45,5.75));cheia=fecha<.003;p.cont=passa(S,5.55,5.85);
        if(vai>0){q=une(q,d,vai);q.z+=Math.sin(vai*3.1416)*.35}}
      else{q=d;const c=passa(S,5.12+i*.05,5.95+i*.05);q.x+=(1-c)*(2*a+.8);q.ry-=(1-c)*.7;q.y-=(1-c)*.3;p.vis=c>0}
      if(i-f<-1.25)p.vis=false}
    else{// as filas entram pela direita, uma placa atrás da outra, sem nunca se cruzarem
      const n=LUG[i],c=n%4,l=n>>2,mm=sua((S-(i===7?9.72:9.76+c*.045+(l?0:.10)))/(i===7?.62:.80)),j=macia((S-10.84)/.46),tq=telaT(vg),pq=peca(i,tq,j,t);
      if(i===7)q=une(desfile(7,7,t),pq,mm);else{q=pq;const g=1-mm;q.x+=g*(D.asp*(m?2.1:1.36)+c*.24);q.ry-=Math.sin(mm*3.1416)*.16+g*.2;q.z+=g*.1}
      p.ordem=-10+i*.01;
      p.tela=passa(S,10.80+c*.035,11.10+c*.035);p.cont=1-p.tela;p.borda=1-passa(S,11.12,11.34);
      const x=ladoV&&m?[.2167,.10,.489,.821]:m?[.2167,.178,.489,.821]:[0,0,1,1];p.rec=[x[0]+x[2]*c/4,x[1]+x[3]*l/2,x[2]/4,x[3]/2];
      p.vis=S<11.36&&(i===7||mm>.002)}
    Object.assign(p,q);p.y+=up});
  // a tela inteira assume no instante em que os pedaços já estão encostados
  G.vis=S>11.28;if(G.vis){let q=telaT(vg);const u=passa(S,11.36,11.60);q.so=.5*passa(S,11.28,11.52);q.r=mix(.012,.07,u);G.borda=u+.9*Math.sin(3.1416*passa(S,11.36,11.90));G.jan=0;G.modo=0;G.tela=1;if(S<11.36)Object.assign(q,noPlano(q,0,0,-.012));
    if(sl>0){const r=sl<.5?sl*3.1416:(sl-1)*3.1416,w=une(q,sala(),sl);w.ry=mix(q.ry,sala().ry,sl)+r;w.z+=Math.sin(sl*3.1416)*.4;q=w;if(sl>=.5){G.jan=1;G.modo=1;G.tela=0}}
    Object.assign(G,q);G.y+=up}
  if(up>2.3)G.vis=false;
  // cartões do final
  const topo4=D.con.y-sy;if(topo4<D.ch){const b=D.a4,n=passa(D.H-topo4,D.H*.25,D.H*1.0);F.forEach((p,i)=>{p.vis=true;const u=i-1,k=lista===F&&per===i*2?1:0;p.f=mix(p.f,k,kf);const c=sua(lim(n*1.5-i*.25)),fl=Math.sin(t*.6+i*1.3)*.018;
      if(m){p.w=215/D.ch*2;p.h=p.w/.75;p.x=X(b.x+b.w/2)+u*(i%2?1:-1)*0+(i===1?.09:-.07);p.y=Y(b.y-sy+b.h*(i+.5)/3)+fl;p.ry=(i===1?-.16:.14);p.rz=(i===1?-.04:.035)}
      else{const w=Math.min(b.w/3*.93,b.h*.75*1.02,330)/D.ch*2;p.w=w;p.h=w/.75;p.x=X(b.x+b.w/2)+u*w*1.07+(1-c)*(1-u)*.25+M.x*.02;p.y=Y(b.y-sy+b.h/2)-u*-.05+fl+p.f*.05-(1-c)*.6;p.ry=-.20+p.f*.2+M.x*.08-(1-c)*.6;p.rz=.03*(1-p.f)}
      p.z=p.f*.25;p.rx=M.y*.05;p.r=.10;p.so=.5})}else F.forEach(p=>p.vis=false);
  // campo de luz: a linha entre o branco e o azul nunca para de se mover
  const K=m?[[0,.10],[1.2,-.2],[3.3,-.2],[4.1,-.05],[5.6,-.05],[6.3,-.09],[9.8,-.12],[10.7,-.02],[12.0,-.02],[12.8,.04]]:[[0,.12],[1.2,-.1],[3.3,.0],[4.1,.27],[5.5,.25],[6.4,-.02],[9.7,.03],[10.25,-.14],[10.85,-.14],[11.5,.13],[12.0,.16],[12.8,.27]];
  let of=K.at(-1)[1];for(let i=0;i<K.length-1;i++)if(S<K[i+1][0]){of=mix(K[i][1],K[i+1][1],passa(S,K[i][0],K[i+1][0]));break}
  const an=(m?-1.22:-.21)+Math.sin(S*.9)*.05+Math.sin(t*.2)*.012,nx=Math.cos(an),ny=Math.sin(an);of+=(1-sua(V.ab*1.3))*(m?.8:.8*a)+sua(sobe/(D.H*.8))*(m?1.5:1.9*a)+Math.sin(t*.27)*.006;
  const a2=-1.38,o2=(D.con.y-sy)/D.ch-.5+(m?.02:.0),lin2=[Math.cos(a2),Math.sin(a2),o2*-Math.sin(a2)];
  // sala de espera: a luz do sol passa de cadeira em cadeira
  const e2=lim((S-1.20)/.65,0,2.999),n2=Math.min(2,Math.floor(e2)),po=S<1.20?mix(-1,0,sua((S-.7)/.5)):Math.min(2,n2+sua((e2-n2-.3)/.7)),i0=Math.min(1,Math.floor(Math.max(0,po))),cen=po<0?CAD[0]:mix(CAD[i0],CAD[i0+1],po-i0),{iw,ih,cw,ch}=D;
  const ox=lim((m?cen:mix(.5,cen,.5))*iw-cw/2,0,Math.max(0,iw-cw)),oy=ih-ch,cx=po<0?CAD[0]+po*.55:cen;
  if(V.cn[1]>0){const ac=po<-.35?-1:Math.round(Math.max(0,po));lis.forEach((l,i)=>{l.style.transform=`translate3d(${(CAD[i]*iw-ox-D.lg/2).toFixed(1)}px,${(ih*.765-oy-26).toFixed(1)}px,0) translateY(-100%)`;l.classList.toggle('on',i===ac)});const mi=Math.round(passa(S,1.2,3.0)*50);if(V.mi!==mi){V.mi=mi;hh.textContent='15:'+String(mi).padStart(2,'0')}}
  const pw=sala(),ra=pw.w/pw.h,fo=ra<1.5?[(m?.5:.55)-ra/3,0,ra/1.5,1]:[0,(1-1.5/ra)/2,1,1.5/ra];
  V.g.desenha([...P,G,...F],{cw,ch,cx:cw/2,cy:D.H/2,mx:M.x,my:M.y,t,lin:[nx,ny,of],lin2,cheia,sol:cx*1.5-.88/.68+Math.sin(t*.25)*.012,cad:[ox/iw,oy/ih,cw/iw,ch/ih],foto:fo,lado:ladoV,rec:m?(ladoV?[.2167,.10,.489,.821]:[.2167,.178,.489,.821]):[0,0,1,1]});V.J=true};
/* 3. conversa e agenda */
const gr=$('#gr'),msg=$('#msg'),rsp=$('#rsp'),avs=$('#avs'),como=$('#s3'),DIA={t:'ter 15/12',q:'qua 16/12',s:'qui 17/12'};
const LIN=['08:00','08:30','09:00','09:30','10:30'],EV={t0:['Joana Online','A confirmar','vc'],t1:['Cláudio Santos','A confirmar'],t2:['Helena Barros','A confirmar'],t3:['Vinícius Prado','A confirmar'],q0:['Marcos Vieira','Confirmada','ok'],q1:['Cláudio Santos','A confirmar'],q2:['Fernanda Lopes','A confirmar'],s3:['Rafael Dias','A confirmar']};
const OP={A:['t4','A) ter 15/12 10h30','terça-feira, 15/12, às 10h30'],B:['q3','B) qua 16/12 9h30','quarta-feira, 16/12, às 9h30'],C:['s0','C) qui 17/12 8h','quinta-feira, 17/12, às 8h']};
let vez=0;const esp=(f,ms)=>{const v=vez;setTimeout(()=>{if(v===vez)f()},calmo?Math.min(ms,250):ms)};
const diz=(tx,eu)=>{const p=document.createElement('p');p.textContent=tx;if(eu)p.className='eu';msg.append(p);msg.scrollTo({top:1e5,behavior:calmo?'auto':'smooth'})};
const opc=l=>{rsp.replaceChildren(...l.map(([tx,f])=>{const b=document.createElement('button');b.type='button';b.textContent=tx;b.onclick=()=>f(b);return b}));msg.scrollTop=1e5};
const conta=(a,b)=>{$('#n1').textContent=a;$('#n2').textContent=b};
const monta=()=>{gr.innerHTML='<span class="h"></span>'+Object.values(DIA).map(d=>`<span class="h">${d}</span>`).join('')+LIN.map((h,i)=>{const c=i===1||i===2?' so-d':'';return`<span class="t${c}">${h}</span>`+Object.keys(DIA).map(d=>{const e=EV[d+i];return`<div class="cel${c}" data-c="${d+i}">${e?`<div class="ev ${e[2]||''}"><b>${e[0]}</b>${e[1]}</div>`:''}</div>`}).join('')}).join('')};
const joana=()=>$('.vc',gr),situa=(cl,tx)=>{const j=joana();j.classList.remove('ok','re','pul');void j.offsetWidth;j.classList.add('pul');if(cl)j.classList.add(cl);j.lastChild.textContent=tx};
// a resposta sai do celular e chega ao horário na agenda
const voa=(de,para,tx,fim)=>{const s=como.getBoundingClientRect(),a=de.getBoundingClientRect(),b=para.getBoundingClientRect();if(calmo){fim();return}const v=document.createElement('span');v.className='voa';v.textContent=tx;como.append(v);const c=v.getBoundingClientRect(),x0=a.left-s.left,y0=a.top-s.top,x1=b.left-s.left+b.width/2-c.width/2,y1=b.top-s.top+b.height/2-c.height/2;
  const q=[];for(let i=0;i<=24;i++){const k=i/24,e=sua(k);q.push({transform:`translate(${mix(x0,x1,e)}px,${mix(y0,y1,e)-Math.sin(k*Math.PI)*90}px) scale(${1+.12*Math.sin(k*Math.PI)-.35*e*e})`,opacity:k>.94?0:1})}v.animate(q,{duration:850,easing:'linear'}).onfinish=()=>{v.remove();fim()}};
const novo=['Recomeçar',()=>comeca()];
const comeca=()=>{vez++;monta();msg.replaceChildren();rsp.replaceChildren();conta(10,36);avs.textContent='Joana marcou para terça, às 8h.';
  esp(()=>diz('Olá, Joana! Sua consulta com Dra. Ana Lima está marcada para terça-feira, 15/12, às 8h.'),300);
  esp(()=>{diz('Lembrete: sua consulta com a Dra. Ana Lima é amanhã, às 8h.\n\nResponda 1 para confirmar ou 2 para remarcar.');avs.textContent='Lembrete enviado. Aguardando a resposta de Joana.';opc([['1 · Confirmar',b=>conf(b)],['2 · Remarcar',b=>rem(b)]])},2300)};
const conf=b=>{const v=vez;voa(b,joana(),'1',()=>{if(v!==vez)return;situa('ok','Confirmada');conta(11,35);avs.textContent='Joana confirmou. Ninguém precisou ligar.'});rsp.replaceChildren();diz('1',1);esp(()=>{diz('Confirmado! Esperamos você na terça-feira, 15/12, às 8h.');opc([novo])},1500)};
const rem=b=>{const v=vez;voa(b,joana(),'2',()=>{if(v!==vez)return;situa('re','Quer remarcar');avs.textContent='Joana quer remarcar. Os horários livres foram enviados.'});rsp.replaceChildren();diz('2',1);esp(()=>{diz('Sem problemas. Estes são os horários livres com Dra. Ana Lima:\n\nA) terça-feira, 15/12, 10h30\nB) quarta-feira, 16/12, 9h30\nC) quinta-feira, 17/12, 8h\n\nResponda A, B ou C.');opc(Object.entries(OP).map(([k,o])=>[o[1],x=>muda(k,x)]))},1500)};
const muda=(k,b)=>{const v=vez,[c,,dia]=OP[k],de=$('[data-c=t0]',gr),pa=$(`[data-c=${c}]`,gr);voa(b,joana(),k,()=>{if(v!==vez)return;const j=joana(),r0=j.getBoundingClientRect(),vg=document.createElement('button');vg.type='button';vg.className='vaga';vg.textContent='Vaga livre: oferecer';vg.onclick=()=>{vg.disabled=true;vg.textContent='Oferecida à lista de espera';avs.textContent='A vaga de terça, às 8h, foi oferecida a quem está na lista de espera.'};
    pa.append(j);j.classList.remove('re','pul');j.lastChild.textContent='A confirmar';const r1=j.getBoundingClientRect();if(!calmo)j.animate([{transform:`translate(${r0.left-r1.left}px,${r0.top-r1.top}px)`},{transform:'none'}],{duration:900,easing:'cubic-bezier(.3,1.25,.4,1)'});de.prepend(vg);avs.textContent='Joana mudou. A vaga das 8h abriu: toque nela para oferecer.'});
  rsp.replaceChildren();diz(k,1);esp(()=>{diz(`Pronto! Sua consulta agora é ${dia}.`);opc([novo])},1700)};
monta();
/* laço único */
let ant=performance.now(),tt=0,lento=0,nq=0,ruim=0;
const quadro=ag=>{const bruto=(ag-ant)/1000,dt=Math.min(.05,Math.max(0,bruto));ant=ag;if(!calmo){tt+=dt;const k=1-Math.exp(-dt*5);M.x=mix(M.x,M.tx,k);M.y=mix(M.y,M.ty,k)}
  quadroCena(tt,dt);
  // se o aparelho não acompanha, a nitidez do fundo diminui para o movimento continuar liso
  if(bruto<.12){nq++;lento+=bruto;if(nq===24){ruim=lento/nq>.021?ruim+1:0;if(ruim>1&&V.g.q>.5){V.g.q=Math.max(.5,V.g.q*.8);ruim=0}nq=lento=0}}
  requestAnimationFrame(quadro)};
(async()=>{try{await Voluen.vez();const g=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!g)throw Error('sem webgl2');
  await Voluen.programas(g,Vidro.desenhos);V.g=new Vidro(cv);if(Voluen.chegou){tt=2.5;V.ab=1}await Promise.all(['camadas.webp','agenda-semana.jpg','agenda-painel.jpg','recepcao.jpg','cadeiras.jpg','cadeiras-m.jpg'].map((f,i)=>V.g.foto(i,'/img/empresas/'+f)));await document.fonts?.ready;await Voluen.vez();mede();muda2.observe(document.body);muda2.observe(pal);ant=performance.now();requestAnimationFrame(t=>{quadro(t);cv.classList.add('pr');Voluen.mostra()})}
catch(x){console.error(x);R.classList.add('sem-gl');const oz=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){oz.disconnect();comeca()}},{threshold:.35});oz.observe($('#s3'))}})();
}
