/* Voluen Cidades. As ruas de Imperatriz (OpenStreetMap, via Overture) chegam num arquivo de dados;
   se ele faltar ou não houver WebGL2, a página segue com texto, imagens e formulário. */
fetch('/img/cidades/ruas.bin').then(function(r){return r.ok?r.arrayBuffer():null}).catch(function(){return null}).then(async function(RUAS){'use strict';
var vez=Voluen.vez;await vez();
/* desenhos da chuva na lente: declarados aqui para serem preparados junto com os do mapa */
var VB=`#version 300 es
in vec2 p;in vec4 a;in vec4 b;uniform vec2 T;out vec2 q;flat out vec4 k;flat out vec2 L;
void main(){vec2 c=p*2.-1.;k=b;if(b.z<.5){q=c;L=vec2(0);vec2 x=a.xy+c*vec2(b.x,b.x*b.y);gl_Position=vec4(x.x/T.x*2.-1.,1.-x.y/T.y*2.,0,1);}
 else{vec2 d=a.zw-a.xy;float l=length(d);d=l>.01?d/l:vec2(0,1);vec2 n=vec2(-d.y,d.x);float r=b.x*1.3;vec2 x=a.xy+d*(c.x>0.?l+r:-r)+n*c.y*r;q=vec2(c.x>0.?l+r:-r,c.y*r);L=vec2(l,b.x);gl_Position=vec4(x.x/T.x*2.-1.,1.-x.y/T.y*2.,0,1);}}`,FB=`#version 300 es
precision highp float;in vec2 q;flat in vec4 k;flat in vec2 L;out vec4 o;
void main(){if(k.z<.5){float r=length(q);float a=clamp((1.-r)*3.53,0.,1.)*k.w;o=vec4((q*.5+.5)*a,0.,a);}
 else{float d=length(q-vec2(clamp(q.x,0.,L.x),0.));o=vec4(1.-smoothstep(L.y*.72,L.y*1.28,d))*k.w;}}`,
FCe=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D tS,tV;uniform float uX;uniform vec2 uCv;
void main(){vec2 u=q*.5+.5;vec3 a=vec3(0),b=a;if(uX<.999)a=textureLod(tS,u,0.).rgb;if(uX>.001)b=texture(tV,(vec2(u.x,1.-u.y)-.5)*uCv+.5).rgb*vec3(.88,.95,1.05);o=vec4(mix(a,b,uX),1);}`,
FF=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D tS,tV,tC,tG,tP,tL;uniform float uX,uN,uK,uA;uniform vec2 uCv,uPx;
vec3 vi(vec2 u){vec3 a=vec3(0),b=a;if(uX<.999)a=textureLod(tS,u,0.).rgb;if(uX>.001)b=texture(tV,(vec2(u.x,1.-u.y)-.5)*uCv+.5).rgb*vec3(.88,.95,1.05);return mix(a,b,uX);}
vec3 bor(vec2 u,float f){vec3 c=vec3(0);for(int i=0;i<8;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/8.);c+=textureLod(tC,u+vec2(cos(a)/uA,sin(a))*(.042*f)*r,f*4.1).rgb;}return c/8.;}
void main(){vec2 u=q*.5+.5;float m=texture(tL,u).a;
 vec2 g=vec2(texture(tL,u+vec2(uPx.x*3.,0)).a-texture(tL,u-vec2(uPx.x*3.,0)).a,texture(tL,u+vec2(0,uPx.y*3.)).a-texture(tL,u-vec2(0,uPx.y*3.)).a);
 float k=smoothstep(.1,.8,m)*uX,f=clamp(max(uN,uK*(1.-k)),0.,1.);vec2 v=u+g*.012*uK;
 vec3 c=f>.01?bor(v,f):vec3(0);if(f<.2)c=mix(vi(v),c,smoothstep(.01,.2,f));
 float cz=dot(c,vec3(.3,.5,.2));c=mix(c,mix(c,vec3(cz),.25)*.74+vec3(.085,.14,.23),f);
 c+=vec3(.6,.8,1.)*max(0.,dot(g,vec2(-.5,.7)))*.14*uK;
 vec4 d=texture(tP,u),e=texture(tG,u);d=e+d*(1.-e.a);
 if(d.a>.02&&uK>.01){vec2 n=d.rg/d.a*2.-1.;float r=length(n),a=smoothstep(.42,.72,d.a)*smoothstep(uK*1.15,uK*1.15-.22,r);vec3 x=textureLod(tC,u+n*vec2(-.07,.11),2.4).rgb;
  x*=1.3-.6*smoothstep(.45,1.,r)*(.6-.4*n.y);x+=vec3(.8,.93,1.)*pow(max(0.,1.-length(n-vec2(-.35,-.45))*2.2),2.)*.7;c=mix(c,x,a);}
 float y=1.-u.y;c*=1.-(smoothstep(.35,1.,y)*(1.-u.x*.55)*.55+smoothstep(.16,0.,y)*.35)*uX;
 o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1);}`,
FCor=`#version 300 es
precision mediump float;uniform float c;out vec4 o;void main(){o=vec4(c);}`;
/* Mundo: o redemoinho que se desfaz e vira o mapa de Imperatriz (WebGL2, sem bibliotecas).
   É montado em partes curtas, com uma pausa entre elas, para a troca de página não travar */
await (async function(){'use strict';
var cv=document.getElementById('mundo'),gl=RUAS&&cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
var M=window.MUNDO={ok:!!gl,f:1,luz:1,calor:0,ruas:0,varre:0,eye:[0,-6,3],alvo:[0,0,0],fov:42,sx:0,sy:0,t:0,gira:0,pontos:[],escuro:0,alfaP:0,borda:[2.6,7.4],q:0,j:0,morros:[],mx:0,my:0,gl:gl};
if(!gl){document.documentElement.classList.add('sem-gl');return}
var COM=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 uE,uX,uY,uZ;uniform vec4 uV;uniform vec2 uR;uniform vec2 uW;uniform float uQ,uJ;uniform vec4 uM[6];uniform float uPk;uniform int uNO;uniform float uF,uT,uG,uC,uL,uS,uK;uniform vec4 uO[6];
uniform sampler2D tN,tH,tM;
const float R=6.2;
float ns(vec2 p){return textureLod(tN,p,0.).r;}
float aneis(vec2 p){float h=0.;for(int i=0;i<uNO;i++){vec4 o=uO[i];float a=uT-o.z;if(a<0.||a>4.)continue;float d=distance(p,o.xy),fr=a*1.5;h+=o.w*sin((d-fr)*9.)*exp(-abs(d-fr)*2.6)*exp(-a*1.3)*smoothstep(0.,.15,a);}return h;}
float calor(vec2 p){return textureLod(tH,(p+R)/(2.*R),0.).r;}
float altd(vec2 p,bool fino){float r=length(p),h=0.;
 if(uF>.002){float l=log(r+.22),a=atan(p.y,p.x)/6.2831853;float arm=a+l*.42;
  float n=ns(vec2(arm*1.+uG,l*.16+uG*1.1))-.5,m=ns(vec2(arm*3.+uG*2.,l*.22+uG*1.7+.37))-.5,k=fino?ns(vec2(arm*8.+uG*3.,l*.3+uG*2.3+.71))-.5:0.;
  float am=smoothstep(.55,2.1,r)*(1.-smoothstep(5.,11.,r)*.7);
  h+=uF*(-2.7/(1.+r*r*1.25)+.62*exp(-(r-2.7)*(r-2.7)*.55)+am*(n*1.2+m*.2+k*.03));}
 if(uC>.002)h+=uC*calor(p)*.85;
 if(uNO>0)h+=aneis(p);return h;}
float alt(vec2 p){return altd(p,true);}
vec2 torce(vec2 p,float f){float r=length(p),a=f*f*7./(r+.7);float c=cos(a),s=sin(a);return mat2(c,s,-s,c)*p;}
`;
var FS=COM+`in vec2 q;out vec4 o;
/* camadas: curvas de nivel empilhadas, com luz saindo por baixo de cada uma */
float campo(vec2 p){float f=0.;for(int i=0;i<6;i++){vec4 m=uM[i];vec2 d=(p-m.xy)/m.z;f+=m.w*exp(-dot(d,d));}return f;}
vec3 camadas(vec3 base,vec2 q){float asp=uR.x/uR.y,px=2./uR.y;vec2 p=vec2(q.x*asp,q.y);p+=(vec2(ns(p*.11+vec2(uT*.006,.2)),ns(p*.11+vec2(.6,uT*.005)))-.5)*.34;
 float f=campo(p),e=.006;vec2 g=vec2(campo(p+vec2(e,0))-f,campo(p+vec2(0,e))-f)/e;float gl=max(length(g),.05);vec2 n=-g/gl;
 float lz=.5+.5*dot(n,normalize(vec2(-.62,.78)))*smoothstep(0.,.9,length(g));vec3 c=mix(base,mix(vec3(.004,.014,.045),base*.55,uJ),1.);c+=vec3(.0,.05,.2)*smoothstep(-.1,.16,f)*(1.-uJ);
 for(int i=0;i<7;i++){float k=float(i)/6.,L=.15+float(i)*.135,d=(f-L)/gl,m=smoothstep(-px*.8,px*.8,d);if(d<-.4||uPk<L)break;m*=smoothstep(0.,.09,uPk-L);
  float s=clamp((f-L)/.135,0.,1.);vec3 a=mix(vec3(.006,.04,.17),vec3(.01,.27,.92),k*k*.5+k*.5),b=mix(vec3(.01,.16,.62),vec3(.16,.78,1.),k*k*.75+k*.25);
  vec3 fi=mix(a,b,s*s*(.45+.55*lz))*(.62+.5*lz);if(i==6)fi=mix(vec3(.03,.4,.95),vec3(.45,.9,1.),smoothstep(0.,.45,f-L));
  c=mix(c,fi,m*(1.-uJ*.9));
  float l=exp(-d*d/(px*px*1.7)),h=exp(-abs(d)*26.)*.16;c+=mix(vec3(.12,.45,.9),vec3(.75,.95,1.),lz*lz)*(l*(.16+.84*lz*lz)+h*lz*lz)*(.45+.55*k+.3*uJ)*smoothstep(0.,.09,uPk-L);}
 return c;}
void main(){vec2 s=(q-uV.zw)*uV.xy;vec3 rd=normalize(uX*s.x+uY*s.y-uZ),ro=uE,bg=mix(vec3(.004,.016,.05),vec3(.008,.035,.105),uL*.6);
 float topo=uF>.002?1.5:(uC>.002?1.1:.12);vec3 col=bg;
 if(rd.z<-.004&&(uQ<.999||uJ>.001)){float t=max(0.,(topo-ro.z)/rd.z),t1=(-3.*uF-.05-ro.z)/rd.z;bool ac=true;
  if(uF>.002||uC>.002){float tp=t,lim=min(t1,t+26.);ac=false;for(int i=0;i<56;i++){vec3 p=ro+rd*t;float g=p.z-altd(p.xy,false);if(g<0.){ac=true;break;}if(t>lim)break;tp=t;t+=max(.014+t*.002,g*.56);}
   float a=tp,b=t;for(int i=0;i<5;i++){float m=(a+b)*.5;vec3 p=ro+rd*m;if(p.z<alt(p.xy))b=m;else a=m;}t=b;}
  else t=-ro.z/rd.z;
  vec3 p=ro+rd*t;float r=length(p.xy),e=.012+t*.0016;float h=alt(p.xy);
  vec3 N=normalize(vec3(h-alt(p.xy+vec2(e,0)),h-alt(p.xy+vec2(0,e)),e));
  vec3 V=-rd,F=reflect(rd,N);float fr=pow(1.-max(dot(N,V),0.),3.);
  /* agua */
  vec3 ag=vec3(0);
  if(uF>.002){float d1=dot(F,normalize(vec3(-.55,.75,.5))),d2=dot(F,normalize(vec3(.75,.25,.62))),d3=dot(F,normalize(vec3(.1,-.6,.8)));
   float cx=smoothstep(.35,.98,d1),cy=smoothstep(.55,.99,d2);
   float fundo=smoothstep(.25,1.9,r);
   ag=vec3(.004,.02,.075)+vec3(.012,.12,.52)*fundo*(.18+.82*smoothstep(-.7,.9,N.y*-.7+N.x*.6+.15));
   ag+=vec3(.02,.36,.95)*cx*cx*(.35+.65*fundo)+vec3(.05,.55,.95)*cy*.55*fundo;
   ag+=vec3(.62,.86,1.05)*(pow(max(d1,0.),26.)*1.15+pow(max(d2,0.),60.)*1.1+pow(max(d3,0.),90.)*.7)*(.25+.75*fundo);
   ag+=fr*vec3(.03,.22,.6)*fundo;
   ag*=1.-smoothstep(uW.x,uW.y,r);ag=mix(bg,ag,1.-smoothstep(uW.y*.6,uW.y,r));}
  /* chao: casas, rio */
  vec3 ch=bg;vec2 w=torce(p.xy,uF);vec2 uv=vec2((w.x+R)/(2.*R),(R-w.y)/(2.*R));
  if(uF<.98){float bd=smoothstep(R,R*.72,max(abs(w.x),abs(w.y)));vec3 m=texture(tM,uv).rgb;float hc=uC>.002?calor(p.xy)*uC:0.;
   float lz=max(dot(N,normalize(vec3(-.5,.4,.75))),0.);
   ch+=bd*(vec3(.06,.24,.58)*m.r*1.25*uL+vec3(.012,.07,.22)*m.b*1.5*uL);
   float ra=ns(w*1.1+vec2(uT*.015,-uT*.03)),rb=ns(w*vec2(1.7,1.3)+vec2(-uT*.025,-uT*.012)+.4);
   float br=pow(1.-min(1.,abs(ra-rb)*5.),5.)*(1.-smoothstep(5.,13.,t)*.8);
   ch=mix(ch,mix(vec3(.01,.12,.38),vec3(.02,.27,.62),smoothstep(.3,.7,ns(w*.12-vec2(0,uT*.01))))+vec3(.1,.45,.8)*br*.22,bd*m.g*(.35+.65*uL));
   ch+=hc*(vec3(.0,.16,.42)+vec3(.02,.5,.85)*hc+vec3(.7,.75,.55)*hc*hc*hc)*(.35+.9*lz);
   ch+=vec3(.5,.9,1.)*pow(max(dot(F,normalize(vec3(.3,.6,.7))),0.),24.)*min(1.,abs(aneis(p.xy))*14.+hc*.5)*.8;
   float vr=length(p.xy)-uS;ch+=vec3(.1,.6,.95)*exp(-vr*vr*26.)*.5*step(.01,uS)*(1.-smoothstep(5.,8.,uS));
   ch=mix(ch,bg,smoothstep(9.,17.,t)*.75);}
  if(ac)col=mix(ch,ag,smoothstep(0.,.75,uF));}
 if(uQ>.001)col=mix(col,camadas(col,q),uQ);
 col*=1.-uK;
 col=col/(1.+max(col-.72,0.)*.55);
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 o=vec4(col,1);}`;
var VQ=`#version 300 es
in vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,0,1);}`;
var PROJ=`vec4 pj(vec3 w){vec3 d=w-uE;float z=-dot(d,uZ);return vec4(dot(d,uX)/uV.x+uV.z*z,dot(d,uY)/uV.y+uV.w*z,0.,z);}`;
var VL=COM+PROJ+`in vec2 c;in vec4 s;in vec2 k;uniform float uA;out vec4 v;out vec2 z;
vec3 mapa(vec2 m){float a=length(m);m=torce(m,-uF);return vec3(m,alt(m)+.006);}
void main(){vec2 a=s.xy*R,b=s.zw*R;vec4 A=pj(mapa(a)),B=pj(mapa(b));float cl=k.x;
 if(A.w<.06||B.w<.06){gl_Position=vec4(2,2,2,1);return;}
 vec2 pa=A.xy/A.w,pb=B.xy/B.w,d=(pb-pa)*uR;float L=length(d);d=L>.001?d/L:vec2(1,0);vec2 n=vec2(-d.y,d.x);
 float w=mix(A.w,B.w,c.x),esc=uR.y/(w*uV.y*2.);float lg=(cl>4.5?.02:cl>3.5?.026:cl>2.5?.02:cl>1.5?.014:.008)*esc;float px=max(lg,.55)+1.;
 vec2 pos=mix(pa,pb,c.x)*uR+n*c.y*2.*px+d*(c.x*2.-1.)*(cl>4.5?.35:px*.4);
 float q=length(mix(a,b,c.x));
 v=vec4(cl,c.y,min(1.,lg/.55),smoothstep(6.1,4.6,q)*(1.-smoothstep(9.,19.,w)*.7));z=vec2(k.y*65.535+c.x*distance(a,b),px);
 gl_Position=vec4(pos/uR,0,1);}`;
var FL=COM+`in vec4 v;in vec2 z;uniform float uA;out vec4 o;
void main(){float e=abs(v.y)*z.y*2.,al=1.-smoothstep(z.y-1.,z.y+.4,e),ha=exp(-e*e/(z.y*z.y)*1.6)*.35;
 vec3 c=v.x>4.5?vec3(.1,.72,1.):v.x>2.5?vec3(.35,.72,1.):v.x>1.5?vec3(.16,.5,.95):vec3(.07,.3,.72);
 float f=v.x>4.5?.65+1.1*pow(.5+.5*sin(z.x*9.-uT*2.4),6.):v.x>2.5?.5+.9*pow(.5+.5*sin(z.x*5.-uT*1.6),14.):1.;
 float a=(al+ha*step(1.5,v.x))*uA*v.w*f*mix(.35,1.,v.z);o=vec4(c*a,0.);}`;
var VP=COM+PROJ+`in vec2 c;in vec4 s;in vec4 k;uniform float uA,uB;uniform vec2 uD;out vec2 u;out vec4 v;
/* s: x y nasc fase | k: tipo conferido foco apaga */
void main(){u=c*vec2(2.,1.);u.x=c.x*2.-1.;float a=uT-s.z;float cai=clamp(a/.75,0.,1.);cai*=cai;float h=alt(s.xy);
 if(uB<.5){vec4 P=pj(vec3(s.xy,h+.02+(1.-cai)*2.6));if(P.w<.06||a<0.){gl_Position=vec4(2,2,2,1);return;}
  float es=clamp(uR.y/(P.w*uV.y*2.)*.075,5.*uD.x,15.*uD.x)*(1.+k.z*.7)*3.;gl_Position=vec4(P.xy/P.w+u*es/uR*2.,0,1);}
 else{vec2 g=s.xy+u*.62;vec4 P=pj(vec3(g,h+.012));if(P.w<.06||a<.7){gl_Position=vec4(2,2,2,1);return;}gl_Position=vec4(P.xy/P.w,0,1);}
 v=vec4(k.y,k.z,a,k.w*(uB<.5?smoothstep(0.,.2,a):1.));}`;
var FP=COM+`in vec2 u;in vec4 v;uniform float uA,uB;out vec4 o;
void main(){float d=length(u);if(uB<.5){float r=d*3.;float ds=1.-smoothstep(.8,.92,r),mi=1.-smoothstep(.56,.68,r),nu=1.-smoothstep(.2,.32,r);
  float ch=mix(ds-mi*.94+nu*.9,max(mi*.96,(ds-mi)*.3),v.x);vec3 c=mix(vec3(.75,.9,1.),mix(vec3(.17,.74,1.),vec3(1.),.25+.75*mi),v.x);
  float g=exp(-d*d*7.)*.55;o=vec4(c*ch+vec3(.08,.5,.95)*g,ds*.9)*v.w*uA;}
 else{float f=fract((v.z-.7)*.42),an=exp(-pow((d-f)*14.,2.))*(1.-f),g=exp(-d*d*16.)*.3;o=vec4(vec3(.2,.75,1.)*(an*(.35+v.y*.8)+g),0.)*v.w*uA*step(d,1.);}}`;
var FC=`#version 300 es
precision mediump float;in vec2 q;uniform sampler2D t;uniform vec4 z;out vec4 o;void main(){o=texture(t,min((q*.5+.5)*z.xy,z.zw));}`;
await Voluen.programas(gl,[[VQ,FS,['p']],[VL,FL,['c','s','k']],[VP,FP,['c','s','k']],[VQ,FC,['p']],[VB,FB,['p','a','b']],[VQ,FCe,['p']],[VQ,FF,['p']],[VQ,FCor,['p']]]);
function prog(v,f){var p=Voluen.programa(gl,v,f); var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return{p:p,u:u}}
var pA=prog(VQ,FS),pL=prog(VL,FL),pP=prog(VP,FP);await vez();
function buf(d,uso){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,uso||gl.STATIC_DRAW);return b}
var bQ=buf(new Float32Array([-1,-1,3,-1,-1,3])),bC=buf(new Float32Array([0,-1,1,-1,0,1,1,1]));
/* ruas */
var by=new Uint8Array(RUAS),n=by.length,i;
var i16=new Int16Array(by.buffer),NS=n/12;M.nos=[];for(i=0;i<NS;i++){var cl=i16[i*6+4],X=i16[i*6]/32767*6.2,Y=i16[i*6+1]/32767*6.2;if(cl<5&&cl>0)M.nos.push([X,Y,cl]);else if(cl===5)M.nos.push([X,Y,5])}
var bS=buf(by);
var va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,bQ);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
var vl=gl.createVertexArray();gl.bindVertexArray(vl);gl.bindBuffer(gl.ARRAY_BUFFER,bC);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ARRAY_BUFFER,bS);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.SHORT,true,12,0);gl.vertexAttribDivisor(1,1);
gl.disableVertexAttribArray(2);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,false,12,8);gl.vertexAttribDivisor(2,1);
var bP=buf(new Float32Array(8*96),gl.DYNAMIC_DRAW),vp=gl.createVertexArray(),dP=new Float32Array(8*96);gl.bindVertexArray(vp);
gl.bindBuffer(gl.ARRAY_BUFFER,buf(new Float32Array([0,-1,1,-1,0,1,1,1])));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ARRAY_BUFFER,bP);[1,2].forEach(function(a){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,32,(a-1)*16);gl.vertexAttribDivisor(a,1)});gl.bindVertexArray(null);
/* texturas */
function tex(un,w){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+un);gl.bindTexture(gl.TEXTURE_2D,t);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,w],[gl.TEXTURE_WRAP_T,w]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p[0],p[1])});return t}
async function ruido(S){var o=new Float32Array(S*S),sd=7,rnd=function(){sd=(sd*16807)%2147483647;return sd/2147483647};
 for(var q of [[4,.55],[8,.28],[16,.12],[32,.05]]){let c=q[0],g=[];for(var i=0;i<c*c;i++){var a=rnd()*6.283;g.push([Math.cos(a),Math.sin(a)])}
  for(var y=0;y<S;y++)for(var x=0;x<S;x++){var u=x/S*c,v=y/S*c,x0=u|0,y0=v|0,fx=u-x0,fy=v-y0,d=function(i,j){var k=g[((y0+j)%c)*c+(x0+i)%c];return k[0]*(fx-i)+k[1]*(fy-j)},s=function(t){return t*t*t*(t*(t*6-15)+10)},sx=s(fx),sy=s(fy);
   var a=d(0,0)+(d(1,0)-d(0,0))*sx,b=d(0,1)+(d(1,1)-d(0,1))*sx;o[y*S+x]+=q[1]*(a+(b-a)*sy)*1.35}await vez()}for(i=0;i<o.length;i++)o[i]+=.5;return o}
var gr=await ruido(256);tex(0,gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,256,256,0,gl.RED,gl.FLOAT,gr);
var HC=96,ht=new Float32Array(HC*HC);tex(1,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,HC,HC,0,gl.RED,gl.FLOAT,ht);
tex(2,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0]));
/* o chão é decodificado fora da linha principal; só o envio para a placa de vídeo acontece aqui */
var im=new Image();im.onload=async function(){var g=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),innerWidth<800?1280:2560),s=im;try{await im.decode();s=await createImageBitmap(im,{resizeWidth:g,resizeHeight:g})}catch(e){}await vez();gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,s);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);M.suja=1};im.src='/img/cidades/chao.webp';
/* relevo do calor: soma suave dos pontos visiveis; anda devagar ate o alvo */
var alvoH=new Float32Array(HC*HC),andaH=0;
M.esquenta=function(){alvoH.fill(0);M.pontos.forEach(function(p){if(!p.v)return;var gx=(p.x+6.2)/12.4*HC,gy=(p.y+6.2)/12.4*HC,ra=9;for(var y=Math.max(0,gy-ra|0);y<Math.min(HC,gy+ra+1);y++)for(var x=Math.max(0,gx-ra|0);x<Math.min(HC,gx+ra+1);x++){var d=(x+.5-gx)*(x+.5-gx)+(y+.5-gy)*(y+.5-gy);alvoH[y*HC+x]+=.36*Math.exp(-d/10)}});for(var i=0;i<alvoH.length;i++)alvoH[i]=1.15*(1-Math.exp(-alvoH[i]*1.15));andaH=1};
var on=[],io=0;for(i=0;i<6;i++)on.push([0,0,-99,0]);
M.onda=function(x,y,a,at){on[io]=[x,y,M.t+(at||0),a];io=(io+1)%6};
/* camera */
var W=1,H=1,D=1,qual=1,teto=1,cam={},mor=new Float32Array(24),pico=0;function alto(x,y){var f=0;M.morros.forEach(function(m){f+=m[3]*Math.exp(-((x-m[0])*(x-m[0])+(y-m[1])*(y-m[1]))/m[2]/m[2])});return f}
function nrm(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}function crs(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function camera(){var z=nrm([M.eye[0]-M.alvo[0],M.eye[1]-M.alvo[1],M.eye[2]-M.alvo[2]]),x=nrm(crs([0,0,1],z)),y=crs(z,x),t=Math.tan(M.fov*Math.PI/360),k=innerWidth/innerHeight;cam={x:x,y:y,z:z,vx:t*(k<1?Math.max(k,.62):k),vy:t*(k<1?Math.max(k,.62)/k:1)}}
M.proj=function(x,y,z){var d=[x-M.eye[0],y-M.eye[1],(z||0)-M.eye[2]],dt=function(a){return d[0]*a[0]+d[1]*a[1]+d[2]*a[2]},w=-dt(cam.z);return{x:(dt(cam.x)/cam.vx/w+M.sx)*.5*innerWidth+innerWidth/2,y:innerHeight/2-(dt(cam.y)/cam.vy/w+M.sy)*.5*innerHeight,w:w}};
M.pega=function(px,py){var a=((px/innerWidth)*2-1-M.sx)*cam.vx,b=(1-(py/innerHeight)*2-M.sy)*cam.vy,r=[0,1,2].map(function(i){return cam.x[i]*a+cam.y[i]*b-cam.z[i]});if(r[2]>-.02)return null;var t=-M.eye[2]/r[2];return[M.eye[0]+r[0]*t,M.eye[1]+r[1]*t]};
M.tam=function(){D=Math.min(window.devicePixelRatio||1,innerWidth<800?1.5:1.5)*teto;W=Math.round(innerWidth*D);H=Math.round(cv.clientHeight*D);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}};
/* agua em resolucao menor, linhas em resolucao cheia */
var fb=gl.createFramebuffer(),tF=tex(3,gl.CLAMP_TO_EDGE),fw=0,fh=0;
var pC=prog(VQ,FC);
function uni(p,h){gl.useProgram(p.p);var u=p.u;gl.uniform3fv(u.uE,M.eye);gl.uniform3fv(u.uX,cam.x);gl.uniform3fv(u.uY,cam.y);gl.uniform3fv(u.uZ,cam.z);gl.uniform4f(u.uV,cam.vx,cam.vy,M.sx,M.sy);gl.uniform2f(u.uR,W,H);gl.uniform2f(u.uW,M.borda[0],M.borda[1]);gl.uniform1f(u.uF,M.f);gl.uniform1f(u.uQ,M.q);gl.uniform1f(u.uJ,M.j);if(u.uM){gl.uniform4fv(u.uM,mor);gl.uniform1f(u.uPk,pico)}gl.uniform1f(u.uT,M.t);gl.uniform1f(u.uG,M.gira%64);gl.uniform1f(u.uC,M.calor);gl.uniform1f(u.uL,M.luz);gl.uniform1f(u.uS,M.varre);gl.uniform1f(u.uK,M.escuro);
 var a=new Float32Array(24),k=0;on.forEach(function(o){if(o[3]>0&&M.t-o[2]<4&&M.t>=o[2]){a.set(o,k*4);k++}});gl.uniform1i(u.uNO,k);if(u.uO)gl.uniform4fv(u.uO,a);gl.uniform1i(u.tN,0);gl.uniform1i(u.tH,1);gl.uniform1i(u.tM,2)}
M.desenha=function(dest){camera();if(gl.isContextLost())return;dest=dest||null;pico=0;M.morros.forEach(function(m,i){mor.set(m,i*4);var x=m[0],y=m[1],p=.12,b=alto(x,y);for(var n=0;n<14;n++){var s=0;[[p,0],[-p,0],[0,p],[0,-p]].forEach(function(d){var v=alto(x+d[0],y+d[1]);if(!s&&v>b){b=v;x+=d[0];y+=d[1];s=1}});if(!s)p*=.5}pico=Math.max(pico,b)});
 if(andaH>.002){andaH*=.95;for(var i=0;i<ht.length;i++)ht[i]+=(alvoH[i]-ht[i])*.07;gl.activeTexture(gl.TEXTURE1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,HC,HC,gl.RED,gl.FLOAT,ht)}
 /* parte pesada em tela menor; a escala cai aos poucos se o aparelho nao acompanhar, sem recriar nada */
 var pesa=(M.f>.002||M.calor>.002)&&M.q<.999,pe=pesa?.74*qual:1,w=W,h=H;gl.disable(gl.BLEND);
 if(pesa){var mw=Math.ceil(W*.74),mh=Math.ceil(H*.74);w=Math.round(W*pe);h=Math.round(H*pe);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tF);
  if(mw!==fw||mh!==fh){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,mw,mh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tF,0);fw=mw;fh=mh}
  gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb)}else gl.bindFramebuffer(gl.FRAMEBUFFER,dest);gl.viewport(0,0,w,h);
 uni(pA);gl.uniform2f(pA.u.uR,W,H);gl.bindVertexArray(va);gl.drawArrays(gl.TRIANGLES,0,3);
 if(pesa){gl.bindFramebuffer(gl.FRAMEBUFFER,dest);gl.viewport(0,0,W,H);gl.bindTexture(gl.TEXTURE_2D,tF);gl.useProgram(pC.p);gl.uniform1i(pC.u.t,3);gl.uniform4f(pC.u.z,w/fw,h/fh,(w-.5)/fw,(h-.5)/fh);gl.drawArrays(gl.TRIANGLES,0,3)}
 if(M.ruas>.01){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);uni(pL);gl.uniform1f(pL.u.uA,M.ruas*(1-M.escuro));gl.bindVertexArray(vl);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NS)}
 var ls=M.pontos;if(M.alfaP>.01&&ls.length){var N=Math.min(96,ls.length);for(i=0;i<N;i++){var p=ls[i];p.a+=((p.v?1:0)-p.a)*.12;p.c+=((p.ok?1:0)-p.c)*.12;p.f+=((p.foco?1:0)-p.f)*.1;dP.set([p.x,p.y,p.n,0,p.t,p.c,p.f,p.a],i*8)}
  gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.bufferSubData(gl.ARRAY_BUFFER,0,dP);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);uni(pP);gl.uniform1f(pP.u.uA,M.alfaP);gl.uniform2f(pP.u.uD,D,0);gl.bindVertexArray(vp);
  gl.uniform1f(pP.u.uB,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,N);gl.uniform1f(pP.u.uB,0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,N)}};
M.alto=function(){return cv.clientHeight};
/* ritmo: media dos ultimos quadros decide a escala da parte pesada */
var med=16,cont=0;M.ritmo=function(ms){if(ms>900)return;med+=(Math.min(ms,120)-med)*.06;if(++cont<24)return;if(med>19.5&&qual>.5){qual=Math.max(.5,qual-(med>30?.16:.07));cont=0}else if(med>24&&teto>.7){teto=Math.max(.66,teto-.17);cont=0;M.tam()}};
M.estado=function(){return{qual:qual,teto:teto,med:med}};M.va=va;M.tam();M.dim=function(){return[W,H,cv.clientHeight]};M.prog=prog;M.VQ=VQ;M.tex=tex;
})().catch(function(e){console.warn(e);window.MUNDO.ok=false;document.documentElement.classList.add('sem-gl')});await vez();
/* Chuva na lente: roda na mesma placa e no mesmo quadro que o mapa, sem copiar imagem entre telas */
(function(){'use strict';
var M=window.MUNDO,gl=M.gl,V=window.VIDRO={ok:!!gl&&M.ok,mexeu:0,x:0,n:0,g:0};if(!V.ok)return;
var U=5,uS=U,uV=U+1,uC=U+2,uP=U+3,uL=U+4,uG=U+5;
/* pincel: gota (modo 0) ou traco macio (modo 1), em pixels da folha de gotas */
var pB=M.prog(VB,FB);
var pCe=M.prog(M.VQ,FCe);
var pF=M.prog(M.VQ,FF);
function folha(un,w,h,mip,t){t=t||{t:gl.createTexture(),f:gl.createFramebuffer()};gl.activeTexture(gl.TEXTURE0+un);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x,mip?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE)});
 gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);t.w=w;t.h=h;return t}
/* video da rua */
var vt=gl.createTexture();gl.activeTexture(gl.TEXTURE0+uV);gl.bindTexture(gl.TEXTURE_2D,vt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([20,40,70]));[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p[0],p[1])});
var vd=document.createElement('video');vd.muted=vd.loop=vd.playsInline=true;vd.preload='none';vd.src=innerWidth<800?'/media/cidades/rua-m.mp4':'/media/cidades/rua.mp4';
var rz=1.778,novo=false,rv=!!vd.requestVideoFrameCallback;function sobe(s){gl.activeTexture(gl.TEXTURE0+uV);gl.bindTexture(gl.TEXTURE_2D,vt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,s)}
if(rv)(function c(){vd.requestVideoFrameCallback(function(){novo=true;c()})})();
var im=new Image();im.onload=function(){im.decode().catch(function(){}).then(vez).then(function(){rz=im.width/im.height;sobe(im)})};im.src='/img/cidades/rua.jpg';
/* gotas */
var MAX=4096,dA=new Float32Array(MAX*8),nA=0,buA=gl.createBuffer(),vao=gl.createVertexArray();gl.bindVertexArray(vao);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ARRAY_BUFFER,buA);gl.bufferData(gl.ARRAY_BUFFER,dA.byteLength,gl.DYNAMIC_DRAW);[1,2].forEach(function(a){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,32,(a-1)*16);gl.vertexAttribDivisor(a,1)});gl.bindVertexArray(null);
function poe(x0,y0,x1,y1,r,k,m,al){if(nA<MAX){dA.set([x0,y0,x1,y1,r,k,m,al],nA*8);nA++}}
function risca(fo,modo){if(!nA)return;gl.bindFramebuffer(gl.FRAMEBUFFER,fo.f);gl.viewport(0,0,fo.w,fo.h);gl.useProgram(pB.p);gl.uniform2f(pB.u.T,w,h);gl.enable(gl.BLEND);if(modo)gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);else gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.bindBuffer(gl.ARRAY_BUFFER,buA);gl.bufferSubData(gl.ARRAY_BUFFER,0,dA,0,nA*8);gl.bindVertexArray(vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nA);gl.disable(gl.BLEND);nA=0}
var w=0,h=0,es=.75,gs=[],passos=[],fS,fC,fP,fL,fG,tw=0,th=0,seca=0,mi=0,R=Math.random;
V.tela=function(){var d=M.dim(),W=d[0],H=d[1];if(W!==tw||H!==th){tw=W;th=H;fS=folha(uS,W,H,false,fS);var c=Math.min(1,960/Math.max(W,H));fC=folha(uC,Math.round(W*c),Math.round(H*c),true,fC);
  var nw=Math.round(innerWidth*es),nh=Math.round(d[2]*es);if(nw!==w||nh!==h){w=nw;h=nh;fP=folha(uP,w,h,false,fP);fL=folha(uL,w,h,false,fL);fG=folha(uG,w,h,false,fG);gs=[];
   for(var i=0,n=Math.min(MAX-1,w*h/330);i<n;i++)poe(R()*w,R()*h,0,0,.8+Math.pow(R(),5)*7,1+R()*.2,0,1);risca(fP);for(i=0;i<w*h/16000;i++)gs.push({x:R()*w,y:R()*h,r:5+R()*9,v:0,e:R()*4})}}return fS.f};
V.passa=function(x0,y0,x1,y1,r){x0*=es;x1*=es;y0*=es;y1*=es;r*=es;passos.push([x0,y0,x1,y1,r]);
 gs=gs.filter(function(g){var dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1,k=Math.max(0,Math.min(1,((g.x-x0)*dx+(g.y-y0)*dy)/L));return Math.hypot(g.x-x0-dx*k,g.y-y0-dy*k)>r});
 if(R()<.3&&gs.length<160)gs.push({x:x1+(R()-.5)*r*1.6,y:y1+r*.95,r:4+R()*7,v:0,e:R()*1.5})};
V.desenha=function(dt){V.tela();gl.activeTexture(gl.TEXTURE0+15);
 /* limpeza: tracos da mao e das gotas que escorrem */
 var i,rast=[];mi+=dt*w*.23;while(mi>1){mi--;poe(R()*w,R()*h,0,0,.8+Math.pow(R(),4)*4,1.1,0,1)}
 if(R()<dt*13&&gs.length<150)gs.push({x:R()*w,y:R()*h*.8-20,r:3,v:0,e:1+R()*3,m:6+R()*9});
 gs.forEach(function(g){if(g.m&&g.r<g.m)g.r+=dt*7;g.e-=dt;if(g.e<0){g.v+=((g.e%1.7<-1.2?.15:1)*g.r*17-g.v)*Math.min(1,dt*3.5);var y=g.y,x=g.x;g.y+=g.v*dt;g.x+=Math.sin(g.y*.05+g.r*9)*g.v*dt*.09;g.r-=g.v*dt*.007;rast.push([x,y-1,g.x,g.y,g.r]);if(R()<dt*g.v*.045)poe(g.x+(R()-.5)*2,g.y-g.r*2.4,0,0,1+R()*g.r*.3,1.2,0,1)}});
 gs=gs.filter(function(g){return g.y<h+30&&g.r>2});risca(fP);
 rast.forEach(function(a){poe(a[0],a[1],a[2],a[3],a[4]*.75,1,1,1)});passos.forEach(function(a){poe(a[0],a[1],a[2],a[3],a[4]*1.02,1,1,1)});risca(fP,1);
 rast.forEach(function(a){poe(a[0],a[1],a[2],a[3],a[4]*.45,1,1,.16)});passos.forEach(function(a){poe(a[0],a[1],a[2],a[3],a[4],1,1,1)});risca(fL);passos=[];
 seca+=dt;if(seca>.1){seca=0;gl.bindFramebuffer(gl.FRAMEBUFFER,fL.f);gl.viewport(0,0,w,h);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(pCor.p);gl.uniform1f(pCor.u.c,3/255);gl.bindVertexArray(M.va);gl.drawArrays(gl.TRIANGLES,0,3);gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,fG.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gs.forEach(function(g){poe(g.x,g.y,0,0,g.r,1.1+Math.min(.7,g.v/170),0,1)});risca(fG);
 if(!vd.paused&&vd.readyState>1&&(novo||!rv)){novo=false;rz=vd.videoWidth/vd.videoHeight;sobe(vd)}
 var a=tw/th,cx=a<rz?a/rz:1,cy=a<rz?1:rz/a;function com(p){gl.useProgram(p.p);var u=p.u;gl.uniform1i(u.tS,uS);gl.uniform1i(u.tV,uV);gl.uniform1f(u.uX,V.x);gl.uniform2f(u.uCv,cx,cy);return u}
 gl.bindVertexArray(M.va);gl.bindFramebuffer(gl.FRAMEBUFFER,fC.f);gl.viewport(0,0,fC.w,fC.h);com(pCe);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0+uC);gl.bindTexture(gl.TEXTURE_2D,fC.t);gl.generateMipmap(gl.TEXTURE_2D);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,tw,th);var u=com(pF);gl.uniform1i(u.tC,uC);gl.uniform1i(u.tG,uG);gl.uniform1i(u.tP,uP);gl.uniform1i(u.tL,uL);gl.uniform1f(u.uN,V.n);gl.uniform1f(u.uK,V.g);gl.uniform1f(u.uA,a);gl.uniform2f(u.uPx,1/w,1/h);gl.drawArrays(gl.TRIANGLES,0,3)};
var pCor=M.prog(M.VQ,FCor);
V.toca=function(s){if(s&&vd.paused){var r=vd.play();r&&r.catch(function(){})}else if(!s&&!vd.paused)vd.pause()};
var cv=document.getElementById('vidroC'),ux=null,uy;cv.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'&&!e.pressure)return;var x=e.clientX,y=e.clientY;if(ux!==null&&Math.hypot(x-ux,y-uy)<300){V.passa(ux,uy,x,y,e.pointerType==='mouse'?46:38);V.mexeu+=Math.hypot(x-ux,y-uy)}ux=x;uy=y},{passive:true});
cv.addEventListener('pointerdown',function(e){ux=e.clientX;uy=e.clientY;V.passa(ux,uy,ux,uy,44)});['pointerleave','pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(e){if(n==='pointerup'&&e.pointerType==='mouse')return;ux=null})});
})();
(function(){'use strict';
var $=function(s){return document.querySelector(s)},$$=function(s){return[].slice.call(document.querySelectorAll(s))},M=window.MUNDO,V=window.VIDRO;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,cel=innerWidth<861;
function cl(x,a,b){return x<a?a:x>b?b:x}function li(x,a,b){return cl((x-a)/(b-a),0,1)}function ss(x,a,b){x=li(x,a,b);return x*x*(3-2*x)}function mx(a,b,t){return a+(b-a)*t}function m3(a,b,t){return a.map(function(v,i){return mx(v,b[i],t)})}
/* avisos de exemplo, sempre em ruas do mapa */
var TP=['Alagamento','Bueiro ou boca de lobo entupido','Riacho ou canal transbordando','Lixo ou entulho no canal','Rua sem escoamento','Outro problema de drenagem'];
var sd=11,rnd=function(){sd=(sd*16807)%2147483647;return sd/2147483647},pts=M.pontos,meu=null,tipo=0,filtro={0:1,1:1,2:1,3:1,4:1,5:1};
if(M.ok){var ruas=M.nos.filter(function(n){return n[2]<5}),centros=[[-1.7,1.9],[-.75,-.35],[.95,-1.1],[1.75,.75],[.2,-1.95],[-1.05,3.1]];
 for(var i=0;i<38;i++){var c=centros[i%6],a=rnd()*6.283,r=(i<30?.55:1.7)*Math.sqrt(rnd()),X=c[0]+Math.cos(a)*r,Y=c[1]+Math.sin(a)*r;pts.push(novo(perto(X,Y),i%5===0?0:Math.floor(rnd()*6)))}}
function perto(x,y){var b=null,d=1e9;ruas.forEach(function(n){var e=(n[0]-x)*(n[0]-x)+(n[1]-y)*(n[1]-y);if(e<d){d=e;b=n}});return b}
function novo(n,t){return{x:n[0],y:n[1],t:t,n:0,v:0,ok:0,foco:0,a:0,c:0,f:0}}
/* mesa de controle */
var IC=['M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0','M3 6h18v12H3zM8 9v6M12 9v6M16 9v6','M3 3c0 5 5 5 5 9s-5 4-5 9M21 3c0 5-5 5-5 9s5 4 5 9M12 4v3M12 11v3M12 18v3','M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6','M7 3L3 21M17 3l4 18M12 4v3M9 13h6M12 11v5','M5 12h.01M12 12h.01M19 12h.01'];
var tipos=$('#tipos'),mesa=$('#mesa'),luz=$('.luz'),bts=[];
TP.forEach(function(t,i){var b=document.createElement('button');b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[i]+'"/></svg><span></span><em></em><i class="nv" aria-hidden="true"></i>';b.children[1].textContent=t;b.addEventListener('click',function(){if(passo===2){filtro[i]=filtro[i]?0:1;var n=0;for(var k in filtro)n+=filtro[k];if(!n)for(k in filtro)filtro[k]=1}else{tipo=i;if(meu&&meu.eu){meu.t=i;$('#fI').setAttribute('d',IC[i])}}pinta();ultimo=''});tipos.appendChild(b);bts.push(b)});
function pisca(e){e.classList.remove('pisca');void e.offsetWidth;e.classList.add('pisca')}
var rola={};function numero(e,v,id){var de=+e.textContent||0;if(rola[id]===v)return;rola[id]=v;pisca(e);if(calmo){e.textContent=v;return}var t0=performance.now();(function f(t){if(rola[id]!==v)return;var k=cl((t-t0)/650,0,1);k=1-Math.pow(1-k,3);e.textContent=Math.round(mx(de,v,k));if(k<1)requestAnimationFrame(f)})(t0)}
function acende(){var b=bts[tipo];luz.style.width=b.offsetWidth+'px';luz.style.height=b.offsetHeight+'px';if(cel&&b.offsetLeft)tipos.scrollTo({left:b.offsetLeft-60,behavior:'smooth'});luz.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)'}
function pinta(){var a=passo===2,q=[0,0,0,0,0,0];pts.forEach(function(p){q[p.t]++});var mai=Math.max.apply(0,q.concat(1)),tot=0;
 bts.forEach(function(b,i){var l=a?!!filtro[i]:i===tipo;b.setAttribute('aria-pressed',l);b.style.setProperty('--b',l?q[i]/mai:0);if(a){tot+=l?q[i]:0;numero(b.children[2],l?q[i]:0,i)}else{b.children[2].textContent='';delete rola[i]}});
 if(a)numero($('#conta'),tot,'c');else{$('#conta').textContent='0';delete rola.c}acende();
 var tx=a?'Toque em um tipo para tirar ou pôr no mapa.':meu&&meu.eu?'Aviso marcado. Role para ver o que acontece com ele.':'Escolha o tipo e toque no mapa.',e=$('#mesaT');if(e.textContent!==tx){e.textContent=tx;if(meu&&meu.eu&&!a)pisca(e)}
 $('#marcar').textContent=meu&&meu.eu?'Marcar em outro lugar':'Marcar por mim'}
function marca(x,y,eu){var n=perto(cl(x,-4.6,4.6),cl(y,-4.6,4.6));if(!meu){meu=novo(n,tipo);pts.push(meu)}meu.x=n[0];meu.y=n[1];meu.t=eu?tipo:0;meu.n=calmo?1:M.t;meu.a=0;meu.v=1;meu.foco=1;meu.eu=eu;if(!calmo)M.onda(n[0],n[1],.075,.72);ultimo='';$('#fI').setAttribute('d',IC[meu.t]);pinta()}
$('#marcar').addEventListener('click',function(){var c=centros[Math.floor(Math.random()*6)];marca(c[0]+(Math.random()-.5),c[1]+(Math.random()-.5),true)});
document.addEventListener('click',function(e){if(!M.ok||(e.target.closest&&e.target.closest('a,button,.mesa,.nav,.gelo,.filme,.hip,footer,#vidroC')))return;var p=M.pega(e.clientX,e.clientY);if(!p||Math.hypot(p[0],p[1])>9)return;if(passo===0||passo===1&&noComo)marca(p[0],p[1],true);else if(!calmo)M.onda(p[0],p[1],M.f>.3?.2:.06)});
/* troca de cena por nivel de agua */
var tq=$('#tanque'),ges=$('#ld1'),mor=$('#ld0'),tb=[$('#tb0'),$('#tb1')],bola=$('.chave i'),cheia=$('#cheia'),onda=$('#onda'),niv=.05,alvoN=.05,velN=0,sel=0;
function chave(){var b=tb[sel];bola.style.width=b.offsetWidth+'px';bola.style.transform='translateX('+b.offsetLeft+'px)'}
function escolhe(i){sel=i;alvoN=i?1.08:.05;tb.forEach(function(b,k){b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});ges.inert=!i;mor.inert=!!i;chave();if(calmo){niv=alvoN;agua(0)}}
tb.forEach(function(b,i){b.addEventListener('click',function(){escolhe(i)});b.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){escolhe(1-sel);tb[sel].focus()}})});
tq.addEventListener('click',function(e){if(getSelection().toString())return;var b=tq.getBoundingClientRect();if(!sel&&e.clientY>b.bottom-90)escolhe(1)});
function agua(){var H=G.tq.h,Y=Math.max(-34,H*(1-niv));cheia.style.transform='translate3d(0,'+Y.toFixed(1)+'px,0)';ges.style.transform='translate3d(0,'+(-Y).toFixed(1)+'px,0)';onda.style.transform='scaleY('+(1+Math.min(1.6,Math.abs(velN)*1.5)).toFixed(3)+')'}
/* filme */
var tela=$('#tela'),fv=$('#fv');$('#play').addEventListener('click',function(){fv.controls=true;fv.play();tela.classList.add('toca');fv.focus()});fv.addEventListener('ended',function(){tela.classList.remove('toca');fv.controls=false;fv.load()});
/* rolagem */
var S={};['topo','problema','como','recursos','filme','hip','fim'].forEach(function(n){S[n]=document.getElementById(n)});
var passo=-1,noComo=false,ultimo='',y=scrollY,mxp=0,myp=0,px=0,py=0,ant=0,lentos=0,quadros=0,vel=0,demo=0,vidOn=false;
addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1}},{passive:true});
var G={tq:{t:0,h:660},me:0},altu=innerHeight,larg=innerWidth;
function mede(){cel=innerWidth<861;larg=innerWidth;altu=innerHeight;for(var n in S)G[n]={t:S[n].offsetTop,h:S[n].offsetHeight};var b=tq.getBoundingClientRect();G.tq={t:b.top+scrollY,h:b.height};var m=mesa.getBoundingClientRect();G.me=(larg-Math.min(1280,larg-48))/2+m.width;G.fw=fic.offsetWidth;G.fh=fic.offsetHeight;if(M.ok)M.tam();chave();acende();agua()}
function pr(e){return cl((y-e.t)/Math.max(1,e.h-altu),-1,2)}
function chaves(q,ks){for(var i=0;i<ks.length-1;i++)if(q<=ks[i+1].q||i===ks.length-2){var a=ks[i],b=ks[i+1],t=ss(q,a.q,b.q);M.eye=m3(a.e,b.e,t);M.alvo=m3(a.a,b.a,t);var c=cel?1:0;M.sx=mx(a.s[c*2],b.s[c*2],t);M.sy=mx(a.s[c*2+1],b.s[c*2+1],t);return}}
var DD=[-1.05,-.55,0],ALTO={e:[-1,-4.9,7],a:[-.3,0,0],s:[.3,.02,0,.3]};
function k(q,o){return{q:q,e:o.e,a:o.a,s:o.s}}
var A0={e:[-2.9,-3.9,2.75],a:[0,0,-.6],s:[.5,.03,.12,.42]},C0={e:[-.6,-3.9,4.8],a:[-.35,-.1,0],s:[.1,.06,0,.02]},C1={e:[1.2,-4.3,4.4],a:[0,0,0],s:[.3,.1,0,.02]},C2={e:[-2.2,-4.7,2.7],a:[0,.1,.15],s:[.12,.08,0,.02]},F0={e:[0,-1.5,5.4],a:[0,0,-.7],s:[0,0,0,0]};
var hT=$('#heroT'),imp=$('#imp'),pA=$('#pbA'),pB=$('#pbB'),vi=$('#vidro'),lis=$$('#passos li'),fic=$('#ficha'),sit=$$('.fb i'),tri=$$('#trilha button'),hz=$$('#niveis li'),hb=$$('#hb i i'),cVi=$('.vidro .cred'),dica=$('#dica'),fioE=$('.fio'),celu=$('#cel'),fimP=[.27,.52,.78,1],nom=$$('#nomes span'),nomP=[[-2.05,-1.2],[1.35,-1.0],[-2.4,1.25]],palco=$('#palco');
function etapa(n){lis.forEach(function(l,i){l.classList.toggle('on',i===n);l.classList.toggle('foi',i<n)});tri.forEach(function(b,i){b.classList.toggle('on',i===n);if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});if(!calmo&&n>0)M.onda(0,0,.05)}
function op(e,o){o=Math.round(o*500)/500;if(e._o===o)return;e._o=o;e.style.opacity=o;e.style.visibility=o<.01?'hidden':'visible'}
function mv(e,v){if(e._t!==v){e._t=v;e.style.transform=v}}
tri.forEach(function(b,i){b.addEventListener('click',function(){var q=[.12,.44,.68,.93][i];scrollTo({top:G.como.t+(G.como.h-altu)*q,behavior:calmo?'auto':'smooth'})})});
/* hipoteses: seis morros de luz que mudam de lugar conforme a rolagem */
var KM=[[[.2,.55,.3,.42],[1.45,.75,.32,.45],[.95,-.05,.3,.5],[1.6,-.6,.36,.46],[.35,-.75,.28,.4]],
 [[.62,.3,.62,.38],[1.35,.5,.66,.44],[1.0,-.1,.72,.46],[1.5,-.5,.66,.42],[.6,-.7,.56,.3]],
 [[.45,.7,.42,.2],[1.7,.75,.5,.24],[1.06,-.08,.56,1.12],[1.75,-.75,.5,.26],[.25,-.85,.4,.17]],
 [[.5,.6,.95,.3],[1.5,.7,.95,.34],[1.0,-.1,1.0,.36],[1.6,-.7,.95,.34],[.5,-.8,.9,.26]]];
var pmx=0,pmy=0;
function morros(e){var i=Math.min(2,Math.floor(e)),f=ss(e-i,0,1),A=KM[i],B=KM[i+1],asp=larg/altu,ex=cel?asp/1.3:asp/1.78,ez=cel?.62:Math.min(1,asp/1.6),o=[];
 for(var k=0;k<5;k++){var a=A[k],b=B[k],w=M.t*.22+k*1.9;o.push([(mx(a[0],b[0],f)-(cel?.9:0))*ex+Math.sin(w)*.05,(mx(a[1],b[1],f))*(cel?.6:1)+(cel?.32:0)+Math.cos(w*.8)*.045,mx(a[2],b[2],f)*ez,mx(a[3],b[3],f)])}
 o.push([pmx*asp,-pmy,.34*ez,cel||calmo?0:.2]);M.morros=o}
var cam=null,rol=null;
function quadro(ts){requestAnimationFrame(quadro);var ms=ts-ant||16,dt=Math.min(.05,ms/1000);ant=ts;var y0=y,sy=scrollY;y+=(sy-y)*(calmo?1:1-Math.exp(-dt*8));if(Math.abs(sy-y)<.2)y=sy;vel+=(Math.abs(y-y0)/Math.max(dt,.008)-vel)*.08;
 var lp=1-Math.exp(-dt*3.4);mxp+=(px-mxp)*lp;myp+=(py-myp)*lp;pmx+=(px-pmx)*lp;pmy+=(py-pmy)*lp;
 var h=altu,gelo=G.recursos.t,fim=G.fim.t,hip=G.hip.t,noFim=y+h>hip,ve=y<gelo||noFim,q,mundo=false;
 if(!calmo){M.t+=dt;M.gira+=dt*(.021+Math.min(.09,vel*.00004))}
 var qh=pr(G.topo),qp=pr(G.problema),qc=pr(G.como);
 q=1-ss(qh,0,.18);op(hT,q);mv(hT,'translate3d(0,'+(-90*(1-q)).toFixed(1)+'px,0)');if(S.topo._s!==q){S.topo._s=q;S.topo.style.setProperty('--som',q)}op(imp,ss(qh,.68,.8)*(1-ss(qp,-.16,-.04)));
 if(ve&&M.ok){
  M.calor=0;M.varre=0;M.escuro=0;M.alfaP=0;M.borda=[2.1,5.9];noComo=false;
  M.q=0;M.j=0;
  if(noFim){var ql=(y-hip)/(G.hip.h-h),a=li(y,hip+G.hip.h-h*.9,fim+h*.45),e=ss(ql,-.12,.2)+ss(ql,.32,.48)+ss(ql,.63,.8);morros(cl(e,0,3));
   M.f=ss(a,.12,.95);M.q=1-ss(a,.0,.32);M.j=ss(ql,.64,.82);M.ruas=M.j*.9*(1-ss(a,.4,.8));M.luz=1-ss(a,.3,.8);M.borda=[2.6,mx(12,7.6,a)];
   var L={e:[-1.7+ql*.9,-4.9,5.6],a:[-1.1+ql*.5,0,0],s:[.1,0,0,.1]};chaves(a,[k(0,L),k(1,F0)]);
   [[-.2,.3],[.32,.62],[.67,1.4]].forEach(function(f,i){var en=ss(ql,f[0]-(i?0:.0),f[0]+(i?.07:.2)),sa=ss(ql,f[1]-.05,f[1]+.02),o=en*(1-sa),l=hz[i];op(l,o);if(o>0){var d=calmo?0:(1-en)*34-sa*44;mv(l.h,'translate3d(0,'+d.toFixed(1)+'px,0)');mv(l.p,'translate3d(0,'+(d*1.25).toFixed(1)+'px,0)')}});
   hb.forEach(function(b,i){var v=li(ql,[0,.35,.67][i],[.33,.65,1][i]).toFixed(3);if(b._v!==v){b._v=v;b.style.transform='scaleX('+v+')'}})}
  else if(qh<1){M.f=1-ss(qh,.12,.8);M.ruas=ss(qh,.22,.7);M.luz=ss(qh,.4,.85);chaves(qh,[k(0,A0),k(.8,ALTO),k(1,ALTO)])}
  else if(y<G.como.t-h*.5){M.f=0;M.ruas=1;M.luz=1;var D={e:[DD[0],DD[1]-.42,.36],a:DD,s:[0,0,0,0]};chaves(qp,[k(.16,ALTO),k(.42,D),k(.84,D),k(1,C0)])}
  else{noComo=true;M.f=0;M.ruas=1;M.luz=1;M.alfaP=1;var P=meu||{x:-.75,y:-.35},C3={e:[P.x-.7,P.y-2,1.35],a:[P.x,P.y,.12],s:[.34,-.12,.0,-.3]};
   chaves(qc,[k(.0,C0),k(.22,C0),k(.34,C1),k(.47,C1),k(.59,C2),k(.74,C2),k(.84,C3),k(1,C3)])}
  if(noComo){var n=qc<.27?0:qc<.52?1:qc<.78?2:3;if(n!==passo){passo=n;ultimo='';if(n>0&&!meu)marca(-.75,-.35,false);etapa(n);mesa.classList.toggle('calor',n===2);palco.classList.toggle('mira',n===0);pinta()}
   var sm=qc<-.02||n===1||n===3;mesa.classList.toggle('some',sm);palco.classList.toggle('com-mesa',!sm);tri.forEach(function(b,i){var v=li(qc,i?fimP[i-1]:0,fimP[i]).toFixed(3);if(b._v!==v){b._v=v;b.style.setProperty('--p',v)}});
   var vr=li(qc,.3,.46);M.varre=vr>0&&vr<1?vr*7:0;M.calor=ss(qc,.55,.66)*(1-ss(qc,.78,.88));
   pts.forEach(function(p,i){var v=p===meu?1:qc>-.05+i*.006;if(n===2)v=v&&filtro[p.t];if(v&&!p.v&&!p.n&&p!==meu)p.n=calmo?1:M.t+(i%7)*.09;p.v=v?1:0;p.ok=vr*7>Math.hypot(p.x,p.y)||vr>=1;p.foco=p===meu&&n!==2});
   var ch=n+'|'+JSON.stringify(filtro)+(meu?meu.x+','+meu.y:'');if(ch!==ultimo){ultimo=ch;M.esquenta()}
  }else if(passo!==-1&&y<G.como.t-h*.6){passo=-1}
  if(!calmo&&!cel){var ma=Math.min(1,M.eye[2]/3);M.eye=[M.eye[0]+mxp*.32*ma,M.eye[1],M.eye[2]-myp*.18*ma]}
  /* a camera tem peso: persegue o destino em vez de pular para ele */
  var c1=M.eye.concat(M.alvo,M.sx,M.sy,M.f);if(!cam||calmo||cam.z!==noFim||Math.abs(y-y0)>h*.7)cam=c1;else{var kc=1-Math.exp(-dt*6.5);cam=cam.map(function(v,i){return v+(c1[i]-v)*kc})}cam.z=noFim;
  M.eye=cam.slice(0,3);M.alvo=cam.slice(3,6);M.sx=cam[6];M.sy=cam[7];M.f=cam[8]<.002?0:cam[8]
 }
 /* a chuva cai na lente sobre o mapa, embaca, e o que esta atras vira a rua */
 var ga=ss(qp,.2,.33)*(1-ss(qp,.93,1.0)),pk=Math.max(ss(qp,.29,.4)*(1-ss(qp,.45,.55)),ss(qp,.79,.86)*(1-ss(qp,.9,.985))),xv=ss(qp,.4,.46)*(1-ss(qp,.85,.91)),ab=V.ok?xv:0;op(pA,ss(qp,.02,.1)*(1-ss(qp,.26,.35)));op(pB,ss(qp,.47,.55)*(1-ss(qp,.78,.84)));
 vidOn=ga>.001&&V.ok&&M.ok&&qp>0&&qp<1;var vv=vidOn?'visible':'hidden';if(vi._v!==vv){vi._v=vv;vi.style.visibility=vv}if(!vidOn)V.toca&&V.toca(false);op(cVi,vidOn?xv:0);
 mundo=ve&&M.ok&&(ab<.999||vidOn);if(mundo){M.ritmo(ms);var de=vidOn?V.tela():null;if(ab<.999)M.desenha(de)}
 if(vidOn){V.x=xv;V.n=pk;V.g=ga;V.toca(!calmo&&xv>0);V.desenha(calmo?.001:dt);
  var dm=li(qp,.54,.68);if(dm>demo&&dm<1&&V.mexeu<250){var W=larg,f=function(t){return[W*(cel?.12+.76*t:.44+.5*t),h*((cel?.36:.46)+.15*Math.sin(t*15))]},a=f(demo),b=f(dm);V.passa(a[0],a[1],b[0],b[1],cel?40:58)}demo=dm;op(dica,V.mexeu>700?0:1)}
 if(ve&&M.ok&&ab<.999){
  nom.forEach(function(s,i){if(!noComo||noFim||passo>1||cel){op(s,0);return}var p=M.proj(nomP[i][0],nomP[i][1],0);mv(s,'translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0)');op(s,p.x>larg*.42&&p.x<larg-G.me-120?1:0)});
  var fv1=noComo&&meu&&passo!==2&&qc>-.05&&(M.t-meu.n>.8||calmo);if(fic._f!==fv1){fic._f=fv1;fic.classList.toggle('ve',!!fv1)}
  if(fv1){var p=M.proj(meu.x,meu.y,.05),fh=G.fh,fw=G.fw,mxx=larg-fw-(passo===0&&!cel?G.me+18:14),fx=cl(p.x-34,14,Math.max(14,mxx)),ct=cel?$('.como-t'):null,pt=ct?ct.getBoundingClientRect().bottom-palco.getBoundingClientRect().top+14:0,fy=cl(p.y-fh-74,cel?Math.min(Math.max(230,pt),h-fh-120):96,h-fh-120),fo=p.y-fy-fh-9;mv(fic,'translate3d('+fx.toFixed(1)+'px,'+fy.toFixed(1)+'px,0)');mv(fioE,'translate3d('+cl(p.x-fx-1,16,fw-16).toFixed(1)+'px,0,0) scaleY('+Math.max(0,fo).toFixed(1)+')');
   var ns=passo<3?0:cl(Math.floor(li(qc,.84,.985)*4),0,3),tx=passo===0?'Protocolo gerado':passo===1?(meu.ok?'Conferido':'Aguardando conferência'):['Recebida','Em análise','Encaminhada','Resolvida'][ns],ass=tx+meu.t+passo+meu.eu;
   if(fic._a!==ass){var mu=$('#fP').textContent!==tx;fic._a=ass;fic.classList.toggle('caso',passo===3);$('#fT').textContent=TP[meu.t];$('#fE').textContent=meu.eu?'Seu aviso de exemplo':'Aviso de exemplo';sit.forEach(function(l,i){l.classList.toggle('ok',i<=ns)});
    if(mu){$('#fP').textContent=tx;if(!calmo){$('#fP').animate([{opacity:0,transform:'translateY(14px)',color:'#7fe3ff'},{opacity:1,transform:'none',color:'#7fe3ff',offset:.5},{color:'#fff'}],{duration:1100,easing:'cubic-bezier(.16,1,.3,1)'});if(M.t-meu.n>1)M.onda(meu.x,meu.y,.05)}}G.fw=fic.offsetWidth;G.fh=fic.offsetHeight}}
 }
 /* tanque */
 var bt=G.tq.t-sy;if(bt<h&&bt+G.tq.h>0){if(Math.abs(alvoN-niv)>.0005||Math.abs(velN)>.0005){velN+=((alvoN-niv)*7-velN*3.4)*dt;niv+=velN*dt;agua()}if(!cel)mv(celu,'perspective(1100px) rotateY('+(-13+mxp*9).toFixed(2)+'deg) rotateX('+(5-myp*6).toFixed(2)+'deg) translateY('+(Math.sin(M.t*1.1)*6).toFixed(2)+'px)')}
 /* filme abre como gota */
 q=(y-G.filme.t)/(h*.9);if(q>-1.2&&q<3&&tela._q!==q){tela._q=q;var o=ss(q,.12,.95),L=Math.hypot(innerWidth,h)/2+4;tela.style.clipPath=o>=1?'none':'circle('+(o*L+ss(q,-.05,.15)*34).toFixed(1)+'px at 50% 50%)';tela.style.setProperty('--z',(1.35-.35*o).toFixed(3));}
}
hz.forEach(function(l){l.h=l.querySelector('h3');l.p=l.querySelector('p')});if(!M.ok){M.t=0}
mede();addEventListener('resize',mede);addEventListener('load',mede);document.fonts&&document.fonts.ready.then(mede);window.ResizeObserver&&new ResizeObserver(mede).observe(document.body);
M.gira=1.2;if(calmo)M.t=20;requestAnimationFrame(function(t){quadro(t);if(M.ok){M.gl.canvas.classList.add('pr');Voluen.mostra()}});
})();
});
