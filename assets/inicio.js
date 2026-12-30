/* Voluen: página inicial, Sobre, Como pensamos, Segurança e páginas simples. Sem dependências.
   Cada página traz só o seu conteúdo; data-pg em .pg diz qual cena desenhar.
   Ideia: a cena real ganha uma camada de informação feita de luz, desenhada na placa de vídeo. */
(function(){
'use strict';
document.documentElement.classList.add('js');
var $=function(s){return document.querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches,pequeno=matchMedia('(max-width:860px)');
var lim=function(v,a,b){return v<a?a:v>b?b:v},mix=function(a,b,t){return a+(b-a)*t};
var fase=function(v,a,b){var t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ---- títulos e entradas ---- */
$$('[data-luz]').forEach(function(h){h.innerHTML=h.textContent.trim().split(/\s+/).map(function(p){return '<span class="l">'+p+'</span>'}).join(' ')});
$$('[data-split]').forEach(function(h){if(h.hasAttribute('data-pre'))return;var n=0;h.innerHTML=h.textContent.trim().split(/\s+/).map(function(p){return '<span class="p" style="--i:'+(n++)+'">'+p+'</span>'}).join(' ')});
var atual=$('.pg').dataset.pg,noIni=atual==='inicio';
var olho=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');olho.unobserve(e.target)}})},{threshold:.18});

/* ---- quatro frentes ---- */
$$('.r,[data-split]').forEach(function(e){olho.observe(e)});
/* cada cartão é uma mola: abre, fecha ou muda de ideia no meio do caminho sem dar tranco */
var ORD=[2,1,0,3];var fr=$$('.fr').map(function(f,i){return {e:f,c:f.querySelector('canvas'),h:f.querySelector('h3'),ab:f.querySelector('.ab'),a:i?0:1,v:0,cor:i?0:1,x:.5,y:.6}}),aberto=0;
function abre(k,e){if(k===aberto)return;aberto=k;var o=fr[k],b=o.c.getBoundingClientRect();if(e&&o.cor<.15&&b.width){o.x=lim((e.clientX-b.left)/b.width,0,1);o.y=lim((e.clientY-b.top)/b.height,0,1)}if(calmo)pede()}
fr.forEach(function(o,i){o.e.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!pequeno.matches)abre(i,e)});o.e.addEventListener('focusin',function(){abre(i)})});
function mola(o,al,dt){if(calmo){o.a=al;o.v=0;return}var n=Math.max(1,Math.ceil(dt/8)),d=dt/1000/n;while(n--){o.v+=((al-o.a)*46-o.v*13.2)*d;o.a+=o.v*d}}

/* ---- brilho do vidro ---- */
var mx=0,my=0,temMouse=false;
document.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;temMouse=e.pointerType==='mouse';var c=e.target.closest&&e.target.closest('.vd');if(c){var r=c.getBoundingClientRect();c.style.setProperty('--mx',mx-r.left+'px');c.style.setProperty('--my',my-r.top+'px')}},{passive:true});

/* ---- vídeos ---- */
function video(nome){var v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v._url='/media/inicio/'+nome+'.mp4';return v}
function liga(v){if(!v.src){v.addEventListener('loadeddata',pede);v.src=v._url;v.load()}if(!calmo&&v.paused&&!v._p){v._p=1;var p=v.play();if(p)p.then(function(){v._p=0},function(){v._p=0})}}
function desliga(v){if(v.src&&!v.paused)v.pause()}
function foto(n){var i=new Image(),p=function(){i.pronta=1;pede()};i.onload=function(){i.decode?i.decode().then(p,p):p()};i.src='/img/inicio/'+n+'.jpg';return i}

/* ---- WebGL ---- */
function gl_(c,al){return c.getContext('webgl',{alpha:!!al,antialias:false,powerPreference:'high-performance'})}
var VT='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
function programa(g,fs){
 var p=Voluen.programa(g,VT,fs);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);var l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
 var u={},f=function(n){return n in u?u[n]:(u[n]=g.getUniformLocation(p,n))};f.usa=function(){g.useProgram(p)};f.l=l;return f}
function textura(g){var t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(function(p){g.texParameteri(g.TEXTURE_2D,p[0],p[1])});return t}
function sobe(g,t,f){g.bindTexture(g.TEXTURE_2D,t);try{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,f);return true}catch(e){return false}}
/* cópia pequena e macia do quadro, na segunda unidade de textura */
var pc=document.createElement('canvas'),px=pc.getContext('2d');
function mini(g,t,f,w,hh){pc.width=w;pc.height=hh;px.drawImage(f,0,0,w,hh);g.activeTexture(g.TEXTURE1);var ok=sobe(g,t,pc,true);g.activeTexture(g.TEXTURE0);return ok}
var COMUM='precision highp float;uniform vec2 r;uniform float T;uniform sampler2D t;'+
'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
'float L(vec3 c){return dot(c,vec3(.3,.55,.15));}'+
'vec3 rampa(float v){vec3 a=vec3(.008,.035,.09),b=vec3(.043,.302,.635),c=vec3(.169,.702,.902);return v<.42?mix(a,b,v/.42):v<.78?mix(b,c,(v-.42)/.36):mix(c,vec3(.95,.99,1.),min(1.,(v-.78)/.22));}';

/* cena genérica: vídeo real tingido no azul da marca, com cor em gota e avisos sobre a água. t2 é uma cópia pequena e macia do quadro */
var FIOS='uniform sampler2D t2;';
var FS=COMUM+FIOS+'uniform vec2 off;uniform vec4 c;uniform float dim,grau,si;uniform vec3 rv;uniform vec4 av,ao;'+
'vec2 cv(vec2 p){return c.xy+p/r*c.zw;}'+
/* sinal: ondas de luz correm sobre a água da rua, em perspectiva, a partir de pontos de aviso */
'vec2 chao(vec2 u){float z=.12/max(u.y-.50,.004);return vec2((u.x-.53)*z*2.2,z);}'+
'float brilho(vec2 u){return L(texture2D(t,u).rgb);}'+
'vec3 aviso(vec2 u,vec2 a,float id,float op,float lr){if(id<=0.||op<.004)return vec3(0.);vec2 g=chao(u),ga=chao(a);float ag=step(.505,u.y)*smoothstep(.0,.035,(.575+(u.y-.54)*.50)-u.x)*smoothstep(.505,.56,u.y);'+
/* primeiro a água clareia por baixo, depois o ponto vem à tona, a luz sobe e a onda parte dele */
'float D=distance(g,ga)+(lr-.3)*.05;float n1=smoothstep(0.,1.3,id),n2=smoothstep(.55,1.7,id),n3=1.-pow(1.-clamp((id-1.)/1.7,0.,1.),3.);'+
'vec3 c=vec3(.05,.42,.95)*exp(-D*D*mix(90.,26.,n1))*n1*mix(1.,.34,smoothstep(1.4,3.6,id))*(.20+1.9*lr)*ag;float o=0.;'+
'for(int i=0;i<3;i++){float q=id-1.15-float(i)*2.3;if(q>0.){float f=fract(q/6.9),R=1.28*(1.-pow(1.-f,1.55));float w=.010+.055*f;float x=(D-R)/w;o+=(exp(-x*x)+.13*exp(-max(R-D,0.)*8.)*step(D,R)*.5)*pow(1.-f,1.5)*smoothstep(0.,.05,f);}}'+
'c+=mix(vec3(.10,.55,1.),vec3(.72,.95,1.),min(o,1.))*o*ag*(.45+1.9*lr);'+
'float es=.10/ga.y,hh=es*.95*n3+1e-4;vec2 b=vec2((u.x-a.x)*1.778,a.y-u.y);float bx=abs(b.x),al=clamp(b.y/hh,0.,1.);float hz=smoothstep(-.002,.002,b.y)*step(b.y,hh);c+=vec3(.35,.80,1.)*(exp(-bx*bx/(es*es*.0006))*.8+exp(-bx/(es*.09))*.28)*hz*pow(1.-al,1.3)*n3;'+
'float pd=length(vec2(b.x,(u.y-a.y)*2.6))/(es*.085*(.35+.65*n2));c+=(vec3(.85,.97,1.)*(1.-smoothstep(.65,1.1,pd))+vec3(.17,.70,.95)*exp(-pd*.8)*.7)*n2;return c*op;}'+
'void main(){vec2 p=vec2(gl_FragCoord.x-off.x,r.y-(gl_FragCoord.y-off.y)),pp=p;'+
/* a cor real se espalha como uma gota a partir de onde o mouse entrou */
'float gr=grau,go=0.;if(rv.z>0.){vec2 w=p-rv.xy*r;float e=length(w)/r.y-rv.z+.03*sin(atan(w.y,w.x)*3.+T*.8);gr=mix(grau,.06,1.-smoothstep(-.16,.10,e));go=exp(-e*e*90.);pp-=normalize(w+.01)*go*r.y*.020;}'+
'vec3 re=texture2D(t,cv(pp)).rgb;float lr=L(re);vec3 col=mix(re,rampa(lr*.92)*1.05,gr)*dim;'+
'if(si>0.){vec2 u=cv(p);float pr=length((u-vec2(.53,.50))*vec2(1.,.75)),x=pr-si*1.15;float fz=exp(-x*x*110.),ar=1.-smoothstep(.50,.58,u.y);float su=dot(texture2D(t2,u).rgb,vec3(.3,.55,.15));'+
'col+=vec3(.10,.40,.85)*(lr*.85+su*.25)*fz*(.45+.35*ar)*(1.-.75*smoothstep(.38,.65,su))*smoothstep(0.,.12,si)*(1.-smoothstep(.85,1.,si))*dim;'+
'col+=(aviso(u,vec2(.335,.665),av.x,ao.x,lr)+aviso(u,vec2(.485,.585),av.y,ao.y,lr)+aviso(u,vec2(.175,.60),av.z,ao.z,lr)+aviso(u,vec2(.565,.74),av.w,ao.w,lr))*mix(.22,1.,smoothstep(.42,.75,dim));}'+'col+=vec3(.10,.40,.65)*go*.28;gl_FragColor=vec4(col+(h(p+fract(T))-.5)*.012,1.);}';

/* abertura: uma mão real segura a informação. O arquivo da mão traz luz (esquerda), contorno e volume (direita): com o volume, a luz da esfera percorre a pele de verdade.
   As contas são feitas em raios da esfera (u): o centro dela é a origem */
var MAO='uniform vec3 Sh;uniform vec4 ba;'+
'vec2 dobra(vec2 u){vec2 c=vec2(1.7,3.2),q=u-ba.xy-c;float a=ba.z;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q+c;'+
/* cada dedo respira no seu tempo */
'vec2 d1=q-vec2(-.94,1.10),d2=q-vec2(.24,1.15),d3=q-vec2(-.75,1.95);'+
'return q+vec2(.030,.055)*sin(T*.62)*exp(-dot(d1,d1)*1.5)+vec2(-.050,.026)*sin(T*.53+1.7)*exp(-dot(d2,d2)*1.8)+vec2(.040,.022)*sin(T*.47+3.1)*exp(-dot(d3,d3)*1.2);}'+
'vec2 quad(vec2 u){return (dobra(u)-vec2(-1.11,.836))/vec2(4.53,4.545);}'+
'float dn(vec2 g){return step(0.,g.x)*step(g.x,1.)*step(0.,g.y)*step(g.y,1.);}'+
'float cont(vec2 g){return texture2D(t,vec2(.6678+clamp(g.x,0.,1.)*.3317,.002+clamp(g.y,0.,1.)*.496)).r*dn(g);}';
/* o mundo tem as proporções do símbolo da Voluen: núcleo, anel e o arco de sinal no alto à direita. fo = brilho do fundo, ab = abertura para a rua */
var FH=COMUM+MAO+'uniform vec3 S;uniform float peq,bri,fo,ab;uniform vec2 m,nu;'+
'float vol(vec2 g){return texture2D(t,vec2(.6695+clamp(g.x,0.,1.)*.328,.504+clamp(g.y,0.,1.)*.494)).r;}'+
'vec3 tom(float v){vec3 a=vec3(.004,.022,.070),b=vec3(.020,.150,.390),c=vec3(.043,.42,.84),d=vec3(.30,.82,1.);return v<.16?mix(a,b,v/.16):v<.38?mix(b,c,(v-.16)/.22):v<.70?mix(c,d,(v-.38)/.32):mix(d,vec3(.96,.99,1.),min(1.,(v-.70)/.30));}'+
'float raio(float a){return .5+.25*sin(a*5.+T*.16)+.25*sin(a*9.-T*.11+1.3*sin(a*2.+T*.07));}'+
'void main(){vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y),uv=p/r,u=(p-S.xy)/S.z,uh=(p-Sh.xy)/Sh.z;float d=length(u),D=d;'+
/* fundo: azul da marca, com luz que sai do mundo em feixes e uma corrente clara por baixo do texto */
'float n=.5+.5*sin(uv.x*4.2+sin(uv.y*3.1+T*.23)*1.8+T*.27),n2=.5+.5*sin(uv.x*2.3-uv.y*3.7-T*.19+sin(uv.x*5.+T*.15));float an=atan(u.y,u.x),ra=raio(an);'+
'vec3 col=vec3(.004,.020,.058)+(vec3(.012,.17,.50)*exp(-d*d*.075)*(.62+.38*n)+vec3(.015,.24,.66)*exp(-max(d-1.,0.)*.62)*(.22+.78*ra)*ra*.72)*fo+vec3(.010,.080,.25)*n2*smoothstep(.0,.8,uv.x)*fo;'+
'float cr=uv.y-(.80+.07*sin(uv.x*4.6-T*.33)-.10*uv.x);col+=vec3(.012,.17,.48)*exp(-cr*cr*46.)*(.45+.35*n2)*smoothstep(.75,.15,uv.x)*(1.-peq)*fo;'+
/* mão */
'vec2 g=quad(uh-m*vec2(.05,.035));float mc=cont(g);if(mc>.004){float e=.012;float v0=vol(g);vec2 gr=vec2(vol(g+vec2(e,0.))-vol(g-vec2(e,0.)),vol(g+vec2(0.,e))-vol(g-vec2(0.,e)));vec3 N=normalize(vec3(-gr*1.05,.55));'+
'float l=texture2D(t,vec2(g.x*.6655+.0004,g.y)).r;vec3 pp=vec3(uh,.10+v0*.30);vec3 lz=vec3(0.,0.,.50)-pp;float dl=length(lz);lz/=dl;float di=max(0.,dot(N,lz)*.60+.40);float cai=1./(1.+pow(max(dl-.95,0.)*.70,2.)*.95);'+
'float pas=.88+.22*sin(dl*5.-T*1.5);float fi=pow(1.-clamp(N.z,0.,1.),1.5);float br=l*(.15+1.72*di*cai*pas*bri)+fi*l*(.55*cai+.22)*bri;'+
'br*=1.-.45*smoothstep(2.6,4.8,uh.y+uh.x*.35);mc=smoothstep(.42,.98,mc);col=mix(col,tom(min(br,1.1)),mc);}'+
/* mundo: vidro azul. O anel do símbolo é a casca clara; o vão é escuro; o núcleo acende sobre Imperatriz */
'float dentro=1.-smoothstep(.985,1.005,D);float la=.5+.5*dot(u/max(d,.001),normalize(vec2(-.75,.66)));float an0=smoothstep(.58,.70,D);'+
'vec3 bola=mix(vec3(.006,.045,.150),vec3(.012,.150,.470)*(.62+.38*n),an0)+vec3(.03,.36,.95)*pow(min(D,1.),7.)*(.55+la)+vec3(.02,.22,.60)*exp(-pow((D-.62)/.035,2.))*.35;'+
'float dq=length(u-nu),q=dq/.29;bola+=vec3(.02,.30,.85)*exp(-dq*3.4)*(.75+.25*sin(T*1.5))+mix(vec3(.10,.60,1.),vec3(.90,.98,1.),1.-smoothstep(.0,1.,q))*(1.-smoothstep(.55,1.05,q))*.62;'+
'col=mix(col,bola,dentro*.90*bri);'+
'float x=max(D-1.,0.);col+=(vec3(.05,.50,1.)*exp(-x*7.*(1.+ab*2.))*(.28+.60*la*la)+vec3(.02,.24,.66)*exp(-x*2.)*.42)*(1.-dentro)*bri*(1.-mc*.70)*(.90+.10*sin(T*1.5));'+
/* arco de sinal, com um pulso que chega do núcleo */
'float aa=clamp(atan(-u.y,u.x),.349,1.222);float sd=length(vec2(u.x,-u.y)-1.418*vec2(cos(aa),sin(aa)))-.142;float pu=pow(.5+.5*cos(T*1.5-5.6),3.);'+
'col+=((vec3(.02,.17,.55)*(.55+.6*pu)+vec3(.05,.42,.95)*smoothstep(-.10,.0,sd)*smoothstep(-.10,.0,sd)*(.50+.55*pu))*(1.-smoothstep(-.012,.008,sd))+vec3(.03,.36,.95)*exp(-max(sd,0.)*9.)*step(0.,sd)*(.24+.40*pu))*bri*(1.-ab);'+
'col=mix(col,vec3(.004,.024,.059),mix(0.,smoothstep(.42,.66,uv.y)*.86,peq));'+
/* passagem: o mundo vira uma janela, com um aro de luz na borda, e a rua de verdade aparece dentro dele */
'float bu=smoothstep(0.,1.,ab)*(1.-smoothstep(.93+.05*ab,1.004,D));float al=max(1.-bu,mc*(1.-smoothstep(.75,1.,ab)));'+
'col*=1.-.45*ab;col+=(h(p+fract(T))-.5)*.014;gl_FragColor=vec4(max(col,0.)*al,al);}';

/* ---- abertura ---- */
var cena=$('#cena'),G=null,U,TX,mao=new Image(),maoOk=0,ini=0,ms={x:0,y:0};
if(noIni){cena.style.opacity=0;mao.src='/img/inicio/mao.jpg'}
function semCena(){G=null;cena.style.display='none';cena.parentNode.classList.add('sem3d')}
/* partículas: a informação chega solta, dá a volta e encontra o seu lugar na esfera.
   a = posição na esfera e tipo (0 fica, 1 continua chegando, 2 ronda por fora); b = sorteios */
var VP='precision highp float;attribute vec4 a,b;uniform vec2 r,mo,m;uniform vec3 S;uniform float T,ab,px,peq;varying vec4 c;varying float fr;'+
'vec2 bz(vec2 A,vec2 B,vec2 C,vec2 D,float k){float s=1.-k;return A*s*s*s+B*3.*s*s*k+C*3.*s*k*k+D*k*k*k;}'+
'void main(){float te=step(.1,a.w)*step(a.w,.4),k1=step(.5,a.w)*step(a.w,1.5),k2=step(1.5,a.w)*step(a.w,2.5),k3=step(2.5,a.w),vida=9.+b.y*5.,tt=T-.35-b.x*mix(2.4,vida,k1),u=mix(tt,mod(tt,vida),k1);'+
'float e=clamp(u/mix(2.0+b.z*1.2,vida,k1),0.,1.),k=mix(1.-pow(1.-e,3.),smoothstep(.55,1.,e),k1),s=1.-k,nas=step(0.,tt);'+
/* balanço do mundo: a América do Sul fica de frente; quem ainda está chegando gira mais longe */
'float g=.24*sin(T*.21)+m.x*.7+s*(1.6+b.z*1.8)*(1.-k3),i=.10+m.y*.5;vec3 w=a.xyz,q=w;q*=1.+k2*(.10+.55*b.y*b.y);'+
'if(k3<.5){q.xz=mat2(cos(g),-sin(g),sin(g),cos(g))*q.xz;q.xy=mat2(cos(.10),sin(.10),-sin(.10),cos(.10))*q.xy;q.yz=mat2(cos(i),-sin(i),sin(i),cos(i))*q.yz;}'+
/* o sinal nasce em Imperatriz e percorre o mundo em ondas */
'float ag=acos(clamp(dot(normalize(w),vec3(0.,-.0958,.9954)),-1.,1.)),on=pow(.5+.5*cos(ag*5.6-T*1.5),7.)*exp(-ag*.45)*(1.-k3);'+
'q*=1.+on*.022;q*=1.+s*.55;float pe=1./(1.-q.z*.10*(1.-k3));'+
'vec2 de=mix(vec2(-3.4-2.6*b.x,(b.y-.42)*4.4),vec2((b.y-.5)*3.6,-1.6-1.6*b.x),peq);vec2 p=q.xy*vec2(1.,-1.)*pe+de*pow(s,1.45);'+
/* corrente: informação solta entra por baixo, vira uma fita e se integra ao mundo */
'if(k1>.5){float z=e*1.0;vec2 A=mix(vec2(-7.4,3.3),vec2(-3.2,-1.3),peq),B=mix(vec2(-4.6,.9),vec2(-1.9,.5),peq),C=mix(vec2(-3.1,3.5),vec2(-2.,-1.9),peq),E=vec2(-.72,.42);float o=1.-e;vec2 c0=bz(A,B,C,E,z),c1=bz(A,B,C,E,z+.01),tg=normalize(c1-c0+1e-4),nn=vec2(-tg.y,tg.x);'+
'float ly=floor(b.z*3.),lg=(.10+.62*o)*(b.w-.5),tw=e*5.2-T*.5+ly*2.1;c0+=nn*(lg*2.*cos(tw)+(ly-1.)*.20*o+.13*sin(e*11.-T*.8+ly))+tg*lg*.6*sin(tw);c0+=(b.xy-.5)*pow(o,2.)*1.1;fr=.5+.5*sin(tw)*sign(lg);p=c0;}'+
'p+=vec2(sin(T*.45+b.x*40.),cos(T*.38+b.y*40.))*(.03*k2+.05*s*(1.-k3));p=S.xy+p*S.z;'+
'vec2 af=p-mo;float da=length(af)/(S.z*.42);p+=af/max(length(af),1.)*S.z*.20*exp(-da*da)*(1.-ab);'+
'float fz=.5+.5*q.z/max(length(q),.01),pz=smoothstep(.28,.72,fz);float br=mix(.10+.55*on,.66+.75*on,te)*mix(.10,1.,pz);'+
'br=mix(br,.26+.95*pow(b.w,4.),max(s*(1.-k1)*(1.-k3),k2));br=mix(br,(.55+.85*b.y*b.y)*mix(.45,1.2,fr),k1);br=mix(br,.55+.65*pow(.5+.5*cos(T*1.5-5.6+(b.z-.5)*.8),3.),k3);'+
'float al=nas*smoothstep(0.,.10,e)*mix(1.,1.-smoothstep(.93,1.,e),k1)*(1.-smoothstep(.35,.95,ab));al*=mix(mix(.45,1.,smoothstep(.10,.55,p.x/r.x)),1.,max(peq,step(.70,p.y/r.y)));'+
'c=vec4(mix(vec3(.16,.62,1.),vec3(.88,.97,1.),clamp(te*.55+on*.45+k3*.4+k1*b.y*b.y*.6,0.,1.))*br,al);'+
'gl_PointSize=px*mix(mix(mix(1.35,2.75,te)+on*1.1,1.25+2.7*pow(b.w,6.),max(s*(1.-k3),k2)),mix(1.75+2.4*pow(b.x,7.),2.7,k3),max(k1,k3))*mix(1.,pe,.8)*1.5*(1.+ab*1.6);gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}';
/* o que passa por trás da mão fica escondido por ela */
var FPt='precision highp float;varying vec4 c;varying float fr;uniform vec2 r,m;uniform float T;uniform sampler2D t;'+MAO+'void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||c.a<.004)discard;vec2 u=(vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)-Sh.xy)/Sh.z;float mc=u.y>.6?cont(quad(u-m*vec2(.05,.035))):0.;'+
'float l=smoothstep(.62,.38,d)+.28*pow(1.-d,2.);gl_FragColor=vec4(c.rgb*l*c.a*(1.-mc*.94),1.);}';
var PG=null,PU={},PB,QB,PN=0;
/* contorno dos continentes (Natural Earth, domínio público), um bit por ponto, 240 x 120 */
var MUNDO=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///////9YAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//z/////gAAA+AAcIAAAfAAAAAAAAAAAAAAAACOT/8/////+AAAf4AAAAAAAB8AAAAAAAAAAAAAADkANfwf/////AAADAAAAAAAAAOAAAAAAAAAAAAAAH/vv/gAP///+AAAAAAAAHgAA//8AAPAAAAAAAAAAfAAPbgAD///+AAAAAAAAYAAH//4AACAAAAAAAAAAf+z+/8AB///4AAAAAAABgDC/////wHAAAAP//////////////////////////////////////+AB//wPo/++H/4A///wAAAA/8AADHf////////+w8f////////////////////+AAP8gAUAAAAAAAAAAAF////////////////////4AAHAABgAAAAAAAAAAAg////////////////////4GB4AAAAAAAAAAAAAAAAA////////NA+AP4ADgAA/3////////////////+AD///////8COMAHwAAAAD/P////////////////4AD///////4APgADwAAAAH/P//////////////w/gAA/QH////4APzAAAAAAAH/H/////////////5hgAAAHgB////8AH/gAAAAAcAOL////////////8AHgAAAYAA/////wH/gAAAAAOBuP////////////wAPgAAAAAAf////+f/4AAAAA+A5f////////////gAPAAAAAAAH/////f/+AAAAB3H///////////////AMAAAAAAAD/////f/+AAAABnv///////////////AIAAAAAAAB///////yAAAAAAf//////////////9AAAAAAAAAA//////+HgAAAAH///////////////8AAAAAAAAAAf/////+DgAAAAD///////////////4AAAAAAAAAAf//////wAAAAAB///zfx/////////wAAAAAAAAAAf/////6AAAAAAB/7/gPj/////////jAAAAAAAAAAf/////gAAAAAA/wZ/gHx////////+HAAAAAAAAAAf/////AAAAAAA/gGfvn4////////4EAAAAAAAAAAf////+AAAAAAA/Aid//4///////3gGAAAAAAAAAAP////8AAAAAAA/ACN//4///////hwEAAAAAAAAAAH////4AAAAAAAMfgA//9///////4wcAAAAAAAAAAH////4AAAAAAAP/gAA/////////wz8AAAAAAAAAAB////wAAAAAAAf/gAA/////////wHgAAAAAAAAAAA////AAAAAAAA//8cB/////////4EAAAAAAAAAAAAf///AAAAAAAB///f//////////4AAAAAAAAAAAAAf/5BAAAAAAAB//////z///////4AAAAAAAAAAAAAL/gBgAAAAAAH//////5///////4AAAAAAAAAAAAAF/gBgAAAAAAP////+/8P//////wAAAAAAAAAAAAAE/gAAAAAAAAP////+f8wP/////gAAAAAAAAAAAAAAfgAAAAAAAAf/////P/4D/////IAAAAAAAAAAAAAAPgA4AAAAAAf/////v/8D//f/4AAAAAAAAAAAAAAAPwwMAAAAAAf/////n/4A/8P+QAAAAAAAAAAAAAAAH7wBwAAAAAf/////n/wAfwH+wAAAAAAAAAAAAAAAB/gAAAAAAAf/////z/gAfgH+AMAAAAAAAAAAAAAAAX8AAAAAAAf/////7+AAfAB/AIAAAAAAAAAAAAAAAB+AAAAAAAf//////4AAPAB/gMAAAAAAAAAAAAAAAAMAAAAAAAf//////AAAPAB/gKAAAAAAAAAAAAAAAAEDwAAAAAf/////+MAAOABHgHAAAAAAAAAAAAAAAAGH/gAAAAH//////8AAGAACADAAAAAAAAAAAAAAAAB//wAAAAH//////4AAFAAgADAAAAAAAAAAAAAAAAAP/4AAAAD//////4AABgAwABAAAAAAAAAAAAAAAAAP//gAAAA/H////wAAAACYBgAAAAAAAAAAAAAAAAAP//wAAAAAA////wAAAADYDgAAAAAAAAAAAAAAAAAP//wAAAAAA////gAAAAB4PgAAAAAAAAAAAAAAAAAf//4AAAAAA///+AAAAAA4fuQAAAAAAAAAAAAAABA///+AAAAAA///8AAAAAAcfEGAAAAAAAAAAAAAAAA////gAAAAA///4AAAAAAefYDYAAAAAAAAAAAAAAA////8AAAAAf//4AAAAAAOCch/AAAAAAAAAAAAAAA/////AAAAAP//wAAAAAAGAEAPzAAAAAAAAAAAAAA/////gAAAAP//wAAAAAAD4AAPwAAAAAAAAAAAAAAf////gAAAAH//wAAAAAAAOggPYAAAAAAAAAAAAAAP////AAAAAH//4AAAAAAAACAAMAAAAAAAAAAAAAAP///+AAAAAH//4AAAAAAAAAAAAAAAAAAAAAAAAAAH///+AAAAAH//4IAAAAAAAAHjAAAAAAAAAAAAAAAH///8AAAAAP//4MAAAAAAAAvjAAAAAAAAAAAAAAAD///8AAAAAP//48AAAAAAAB/zgAEAAAAAAAAAAAAA///8AAAAAP//x4AAAAAAAH/7gAAAAAAAAAAAAAAAf//8AAAAAP//B4AAAAAAAH//wAAAAAAAAAAAAAAAf//4AAAAAH/+B4AAAAAAAf//4AAAAAAAAAAAAAAAf//4AAAAAH//BwAAAAAAD///8AAAAAAAAAAAAAAAf//gAAAAAD//BwAAAAAAD///+AAAAAAAAAAAAAAAf/8AAAAAAD/+BgAAAAAAD////AAAAAAAAAAAAAAAf/8AAAAAAD/8AAAAAAAAD////AAAAAAAAAAAAAAAf/8AAAAAAD/8AAAAAAAAD////AAAAAAAAAAAAAAA//4AAAAAAB/4AAAAAAAAD////AAAAAAAAAAAAAAA//wAAAAAAA/wAAAAAAAAB////AAAAAAAAAAAAAAA//gAAAAAAA/gAAAAAAAAB/h//AAAAAAAAAAAAAAA//gAAAAAAA/AAAAAAAAAB8A/+AAAAAAAAAAAAAAA/8AAAAAAAAAAAAAAAAAAAAAf8AAAAAAAAAAAAAAB/8AAAAAAAAAAAAAAAAAAAAAH8AAIAAAAAAAAAAAB/4AAAAAAAAAAAAAAAAAAAAADwAAOAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAB+AAAAAAAAAAAAAAAAAAAAAAA4AAYAAAAAAAAAAAD+AAAAAAAAAAAAAAAAAAAAAAAYAAwAAAAAAAAAAAD+AAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAAAHwAAF//+Dv+AAAAAAAAAAAAAAAAGAAAAAAAAAAAD//8B///////wAAAAAAAAAAAAAAA/gAAAAAAAAADv//8f////////+AAAAAAAAAAAAAD/gAAAABe///////8//////////+AAAAAAAAAD4gC/wAAAAH///////////////////+AAAAAAB/wD////gAAAAf///////////////////wAAAAB////////+AAAAP////////////////////gAAAHf///////+AAAAP/////////////////////gAABD////////wYAPg//////////////////////gAAAAP///////8AwfgP////////////////////+AAAAB//////////AAP//////////////////////AAAJH//////////3////////////////////////+AAH8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
function terra(lo,la){var x=Math.floor((lo+180)/360*240+480)%240,y=Math.min(119,Math.max(0,Math.floor((90-la)/180*120)));return MUNDO.charCodeAt(y*30+(x>>3))>>(7-(x&7))&1}
function graos(){var pq=pequeno.matches,n0=pq?8200:15500,n1=pq?1300:5200,n2=pq?90:220,i,L=[],R=Math.random,j,y,th,ph,x,z;
 function po(x,y,z,k){L.push(x,y,z,k,R(),R(),R(),R())}
 /* mundo: terra em pontos cheios, mar em pontos ralos; x aponta para o leste e o centro é a longitude de Imperatriz */
 for(i=0;i<n0;i++){y=1-2*(i+.5)/n0;ph=Math.sqrt(1-y*y);th=Math.PI*(1+Math.sqrt(5))*i;x=ph*Math.sin(th);z=ph*Math.cos(th);var te=terra(Math.atan2(x,z)*57.29578-47.49,Math.asin(y)*57.29578);if(te)po(x,y,z,.25)}
 for(i=0;i<n0/4;i++){y=1-2*(i+.5)/(n0/4);ph=Math.sqrt(1-y*y);th=Math.PI*(1+Math.sqrt(5))*i;x=ph*Math.sin(th);z=ph*Math.cos(th);if(!terra(Math.atan2(x,z)*57.29578-47.49,Math.asin(y)*57.29578))po(x,y,z,0)}
 for(i=0;i<n1+n2;i++){y=1-2*R();ph=Math.sqrt(1-y*y);th=R()*6.2832;po(ph*Math.sin(th),y,ph*Math.cos(th),i<n1?1:2)}
 /* arco do símbolo, em fileiras */
 for(i=0;i<5;i++){var rr=1.418+(i-2)*.050,q=Math.round(.93*rr/.050);for(j=0;j<=q;j++){th=.30+(j+(i%2)*.5)/q*.97;var c=Math.min(1.222,Math.max(.349,th)),dx=rr*Math.cos(th)-1.418*Math.cos(c),dy=rr*Math.sin(th)-1.418*Math.sin(c);if(dx*dx+dy*dy<.0139)po(rr*Math.cos(th),rr*Math.sin(th),0,3)}}
 PN=L.length/8;G.bindBuffer(G.ARRAY_BUFFER,PB);G.bufferData(G.ARRAY_BUFFER,new Float32Array(L),G.STATIC_DRAW)}
function montaPontos(){try{
 PG=Voluen.programa(G,VP,FPt);['r','mo','S','Sh','m','T','ab','px','peq','ba','t'].forEach(function(n){PU[n]=G.getUniformLocation(PG,n)});
 QB=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,QB);G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),G.STATIC_DRAW);PB=G.createBuffer();graos()}catch(e){PG=null;if(window.console)console.warn(e)}}
function particulas(W,H,S,Sh,ba,T,ab,q,peq,tm){var A=G.getAttribLocation(PG,'a'),B=G.getAttribLocation(PG,'b');G.useProgram(PG);G.bindBuffer(G.ARRAY_BUFFER,PB);G.enableVertexAttribArray(A);G.enableVertexAttribArray(B);G.vertexAttribPointer(A,4,G.FLOAT,false,32,0);G.vertexAttribPointer(B,4,G.FLOAT,false,32,16);
 G.uniform2f(PU.r,W,H);G.uniform3f(PU.S,S[0],S[1],S[2]);G.uniform3f(PU.Sh,Sh[0],Sh[1],Sh[2]);G.uniform4f(PU.ba,ba[0],ba[1],ba[2],0);G.uniform2f(PU.m,ms.x,ms.y);G.uniform2f(PU.mo,temMouse&&!calmo?mx*q:-9999,temMouse&&!calmo?my*q:-9999);G.uniform1f(PU.T,T);G.uniform1f(PU.ab,ab);G.uniform1f(PU.px,tm);G.uniform1f(PU.peq,peq?1:0);
 /* soma luz sem mexer na transparência */
 G.enable(G.BLEND);G.blendFuncSeparate(G.ONE,G.ONE,G.ZERO,G.ONE);G.drawArrays(G.POINTS,0,PN);G.disable(G.BLEND);G.disableVertexAttribArray(B);G.disableVertexAttribArray(A)}
function dens(){return Math.min(window.devicePixelRatio||1,pequeno.matches?2:1.5)}
function ajusta(c,q){var w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q);if(c.width!==w||c.height!==h){c.width=w;c.height=h}return w>0&&h>0}
/* a abertura fica presa na tela enquanto a pessoa rola: o texto sai, o mundo cresce e a rua real aparece dentro dele */
var topoEl=$('#topo'),heroi=$('.hero'),heroG=$('.hero-g'),passou=0;
function abertura(t,y,dt){
 var vh=innerHeight,s=lim(y/(vh*1.4),0,1);passou=s=suave('ab',s,dt,130);
 var tx=fase(s,.03,.36);heroG.style.opacity=1-tx;heroG.style.transform='translate3d(0,'+(-tx*vh*.13).toFixed(1)+'px,0)';heroG.style.visibility=tx>=1?'hidden':'visible';
 /* sem WebGL ou com movimento reduzido, a abertura só se dissolve na rua */
 if(!G||calmo)heroi.style.opacity=1-fase(s,.45,.9);else heroi.style.background=s>.40?'none':'';
 if(!G)return;
 if(s>=.999){cena.style.visibility='hidden';return}cena.style.visibility='visible';
 if(!maoOk){if(!mao.complete||!mao.naturalWidth||!sobe(G,TX,mao))return;maoOk=1}if(!ini){ini=t-6000;cena.style.opacity=1;Voluen.mostra()}
 var q=dens()*qual;ajusta(cena,q);
 var W=cena.width,H=cena.height,peq=W/H<.95,a=(t-ini)/1000,T=calmo?14:a%6000,R=peq?Math.min(W*.255,H*.125):Math.max(Math.min(H*.205,W*.118),W*.092),mv=calmo?0:fase(s,.05,.55),cr=calmo?0:Math.pow(lim((s-.38)/.60,0,1),1.7);
 ms.x+=((temMouse?mx/innerWidth-.5:0)-ms.x)*.05;ms.y+=((temMouse?my/innerHeight-.5:0)-ms.y)*.05;
 /* o mundo flutua; a mão acompanha com um pequeno atraso e solta o mundo quando ele cresce */
 var bo=calmo?0:Math.sin(T*.8)*.035*(1-mv),cx=W*(peq?.50:.700)+ms.x*R*.10,cy=(peq?Math.max(H*.30,116*q+R*1.52):Math.max(H*.435,118*q+R*1.52))+(bo+ms.y*.07)*R,
  Rf=Math.hypot(W,H)*.60,Rg=R*(1+.30*mv),S=[cx+(W*.5-cx)*mv,cy+(H*.5-cy)*mv,Rg*Math.pow(Rf/Rg,cr)],Sh=[cx+(W*.5-cx)*mv*.6,cy+(H*.5-cy)*mv+H*1.1*cr+R*.62*mv,R*(1+.16*mv)],
  ba=calmo?[0,0,0]:[Math.sin(T*.37)*.022,Math.sin(T*.8-.9)*.028-bo,Math.sin(T*.41+.6)*.016],bri=calmo?1:.12+.88*fase(a,.4,2.8),ab=calmo?0:fase(s,.45,.80);
 /* posição de Imperatriz na tela, com o mesmo giro dos pontos */
 var g=.24*Math.sin(T*.21)+ms.x*.7,i=.10+ms.y*.5,X=Math.sin(g)*.9954,Z=Math.cos(g)*.9954,Y=-.0958,x1=Math.cos(.1)*X-Math.sin(.1)*Y,y1=Math.sin(.1)*X+Math.cos(.1)*Y,y2=Math.cos(i)*y1+Math.sin(i)*Z,z2=Math.cos(i)*Z-Math.sin(i)*y1,pe=1/(1-z2*.1);
 if(QB){U.usa();G.bindBuffer(G.ARRAY_BUFFER,QB);G.enableVertexAttribArray(U.l);G.vertexAttribPointer(U.l,2,G.FLOAT,false,0,0)}
 G.viewport(0,0,W,H);G.uniform2f(U('r'),W,H);G.uniform1f(U('T'),T);G.uniform3f(U('S'),S[0],S[1],S[2]);G.uniform3f(U('Sh'),Sh[0],Sh[1],Sh[2]);G.uniform4f(U('ba'),ba[0],ba[1],ba[2],0);G.uniform2f(U('nu'),x1*pe,-y2*pe);G.uniform1f(U('bri'),bri);G.uniform1f(U('fo'),calmo?1:.35+.65*fase(a,.2,2.6));G.uniform1f(U('ab'),ab);G.uniform1f(U('peq'),peq?1-mv:0);G.uniform2f(U('m'),ms.x,ms.y);
 G.drawArrays(G.TRIANGLES,0,3);if(PG)particulas(W,H,S,Sh,ba,T,ab,q,peq,Math.max(q*.72,R/165))}

/* ---- demais cenas: um só contexto WebGL, copiado para cada quadro ---- */
var of=document.createElement('canvas'),g2=null,u2;
var M={};function midia(n,ve){return M[n]||(M[n]={v:ve?video(ve):null,i:foto(n),t:null,p:null,q:-1})}
function texs(m){if(!m.t){m.t=textura(g2);m.p=textura(g2)}}
var rua=null,pal=null,ms4=[],sem4=new Float32Array(4);if(noIni){rua=midia('rua',innerWidth<861?'rua-m':'rua');pal=midia('palco',innerWidth<861?'palco-m':'palco');ms4=[rua,midia('recepcao','recepcao'),midia('site'),midia('codigo','codigo')]}
function pinta(c,m,o){
 var q=(o.q||1)*Math.min(dens(),1.5)*qual;if(!ajusta(c,q))return;var W=c.width,H=c.height,x=c.getContext('2d'),f=m.v&&m.v.readyState>=2?m.v:m.i;
 var fw=f.videoWidth||f.naturalWidth,fh=f.videoHeight||f.naturalHeight;if(!fw||(f===m.i&&!f.complete))return;
 var e=Math.max(W/fw,H/fh)*(o.zoom||1),zw=W/(fw*e),zh=H/(fh*e),ox=(1-zw)*(o.x==null?.5:o.x),oy=(1-zh)*(o.y==null?.5:o.y);
 if(!g2){x.drawImage(f,ox*fw,oy*fh,zw*fw,zh*fh,0,0,W,H);x.fillStyle='rgba(2,16,44,'+(o.dim<1?.25+(1-o.dim)*1.1:.12)+')';x.fillRect(0,0,W,H);return}
 texs(m);if(of.width<W||of.height<H){of.width=Math.max(of.width,W);of.height=Math.max(of.height,H)}
 var marca=f===m.v?f.currentTime:-2;if(m.q!==marca||!m.ok){m.ok=sobe(g2,m.t,f)&&mini(g2,m.p,f,200,Math.round(200*fh/fw));m.q=marca}g2.activeTexture(g2.TEXTURE1);g2.bindTexture(g2.TEXTURE_2D,m.p);g2.activeTexture(g2.TEXTURE0);g2.bindTexture(g2.TEXTURE_2D,m.t);
 if(!m.ok){x.drawImage(m.i,0,0,W,H);return}
 u2.usa();
 g2.viewport(0,of.height-H,W,H);
 /* o desenho fica no canto de cima; o deslocamento é compensado na leitura das coordenadas */
 g2.uniform2f(u2('r'),W,H);g2.uniform2f(u2('off'),0,of.height-H);
 g2.uniform1i(u2('t2'),1);g2.uniform4f(u2('c'),ox,oy,zw,zh);g2.uniform1f(u2('T'),calmo?0:performance.now()/1000%600);g2.uniform1f(u2('dim'),o.dim==null?1:o.dim);g2.uniform1f(u2('grau'),o.grau||0);g2.uniform1f(u2('si'),o.si||0);var rv=o.rv||[0,0,0];g2.uniform3f(u2('rv'),rv[0],rv[1],rv[2]);if(o.av){g2.uniform4fv(u2('av'),o.av);g2.uniform4fv(u2('ao'),o.ao)}
 g2.drawArrays(g2.TRIANGLES,0,3);x.drawImage(of,0,0,W,H,0,0,W,H)}

/* ---- céu: o degradê vivo que une o método, o convite final e o rodapé ---- */
var FC=COMUM+'uniform vec2 off,m;uniform float sc,fo,on,peq,va;'+
'void main(){vec2 p=vec2(gl_FragCoord.x-off.x,r.y-(gl_FragCoord.y-off.y)),uv=p/r;vec2 q=(p-.5*r)/r.y;float a=T*.11;vec2 w=q*1.15+vec2(0.,sc*.55);w+=(m-q)*.10*exp(-dot(m-q,m-q)*3.);'+
'w+=.42*sin(w.yx*1.7+vec2(a*1.3,-a)+vec2(0.,1.7));w+=.27*sin(w.yx*2.9+vec2(-a*1.7,a*1.4)+sc*1.2);w+=.15*sin(w.yx*4.7+vec2(a*2.1,a*1.6));'+
'float d1=.5+.5*sin(w.x*2.1+w.y*1.7+a),d2=.5+.5*sin(w.x*1.5-w.y*2.9-a*1.4+1.),d3=pow(.5+.5*sin(w.x*3.1+w.y*3.7+a*.8),3.);'+
/* a luz mora à direita e embaixo; o lado do texto fica fundo */
'float lu=smoothstep(-.25,1.15,uv.x*mix(1.,.55,peq)+uv.y*.42+(sc-.5)*.30);vec3 c=mix(vec3(.004,.020,.052),vec3(.012,.085,.215),d2*.7+.3*lu);'+
'c=mix(c,vec3(.043,.302,.635),smoothstep(.22,.95,d1*.62+lu*.62)*lu*.92);c=mix(c,vec3(.102,.498,.796),d3*smoothstep(.35,.95,lu)*.62);c+=vec3(.06,.34,.50)*pow(d1*d2,3.)*lu*lu*.7;'+
/* páginas internas: focos de luz que passeiam pelos cantos */
'if(va>0.){float as=r.x/r.y*.5;vec2 b1=vec2(as*(.98+.10*sin(a*2.3)),.52+.12*cos(a*1.9)-.25*sin(sc*9.)),b2=vec2(-as*(1.02+.08*cos(a*1.7)),.10+.45*sin(sc*7.+a)),e1=(q-b1)*vec2(1.,1.25),e2=q-b2;e1+=.09*sin(e1.yx*6.+a*3.);e2+=.08*sin(e2.yx*7.-a*3.);float g1=exp(-dot(e1,e1)*7.),g2=exp(-dot(e2,e2)*13.);c=mix(vec3(.004,.020,.052),c,.62);c+=va*mix(1.,.42,peq)*(vec3(.03,.25,.80)*g1*.8+vec3(.36,.44,.18)*pow(g1,3.)+vec3(.02,.20,.72)*g2*.75+vec3(.45,.50,.22)*pow(g2,4.)*.7);}'+
'c+=vec3(.03,.22,.48)*exp(-dot(q-m,q-m)*7.)*.55*fo;'+
/* ondas do logo, em vidro, sobem com o convite final */
'if(on>.002){vec2 z=q-mix(vec2(.40*r.x/r.y*.9,.34),vec2(.12,-.02),peq)+vec2(0.,(1.-on)*.35)-m*.03;float di=length(z),an=atan(-z.y,z.x);for(int i=0;i<3;i++){float f=float(i),ra=(.20+f*.185)*mix(.75,1.,on)*mix(1.,.72,peq)+.008*sin(T*.7-f),es=mix(.046,.034,peq)+f*.004;float fi=1.95,ia=-.15;float ac=clamp(an,ia,fi);vec2 cp=vec2(cos(ac),-sin(ac))*ra;float d=distance(z,cp),x=min(1.,d/es);float de=1.-smoothstep(es-.0035,es,d);'+
'float pu=pow(.5+.5*sin(an*1.7-T*.9-f*1.2),4.);vec3 v=c*1.10+vec3(.02,.10,.22)*(1.-x)+vec3(.62,.88,1.)*(smoothstep(.80,.985,x)*(.20+.50*pu)+.16*exp(-pow((x-.42)*5.,2.))*smoothstep(-.3,1.2,an));c=mix(c,v,de*on*smoothstep(0.,.5,on-f*.18));c+=vec3(.03,.22,.50)*exp(-max(d-es,0.)*16.)*(1.-de)*on*.26*(.5+pu);}}'+
'c*=1.-.50*smoothstep(.80,1.,sc)*smoothstep(.25,.85,uv.y);c=mix(vec3(.004,.020,.052),c,fo);gl_FragColor=vec4(c+(h(p+fract(T))-.5)*.016,1.);}';
var ceu=$('#ceu'),u3=null,cq=1;
var ceuN=0;function pintaCeu(sc,fo,on){var dentro=atual!=='inicio';if(dentro&&!calmo&&(ceuN^=1)&&ceu.width>300)return;var q=!dentro?Math.min(dens(),1.25)*qual*.8:.5;if(!ajusta(ceu,q))return;var W=ceu.width,H=ceu.height;if(of.width<W||of.height<H){of.width=Math.max(of.width,W);of.height=Math.max(of.height,H)}
 u3.usa();g2.viewport(0,of.height-H,W,H);g2.uniform2f(u3('r'),W,H);g2.uniform2f(u3('off'),0,of.height-H);g2.uniform1f(u3('T'),calmo?12:performance.now()/1000%6000);g2.uniform1f(u3('sc'),sc);g2.uniform1f(u3('fo'),fo);g2.uniform1f(u3('on'),on);g2.uniform1f(u3('va'),atual==='inicio'?0:1);g2.uniform1f(u3('peq'),pequeno.matches?1:0);g2.uniform2f(u3('m'),(lx-innerWidth/2)/innerHeight,ly/innerHeight-.5);
 g2.drawArrays(g2.TRIANGLES,0,3);ceu.getContext('2d').drawImage(of,0,0,W,H,0,0,W,H)}
/* valores que perseguem o alvo: a rolagem deixa de andar aos degraus */
var sv={};function suave(k,al,dt,ms_){var v=sv[k];if(v==null||calmo)return sv[k]=al;v+=(al-v)*(1-Math.exp(-dt/(ms_||130)));return sv[k]=Math.abs(al-v)<.0002?al:v}

/* ---- rolagem ---- */
var palco=$('#alerta'),cRua=$('#rua'),g1=$('#g1'),gg2=$('#g2'),ag=$('#ag'),telas=$$('#telas>*'),pas=$$('#passos li'),fim=$('#contato'),metodo=$('#metodo'),rodape=$('footer'),passo=-1;
var fio=$('#fio'),f0=$('#fio .f0'),f1=$('#fio .f1'),compr=0;
function desenhaFio(){if(!fio)return;var b=fio.getBoundingClientRect();if(!b.width)return;var pts=$$('#met i').map(function(i){var p=i.parentNode;return [p.offsetLeft+i.offsetLeft+13,p.offsetTop+i.offsetTop+13]});
 var d='M'+pts[0][0]+' '+pts[0][1];for(var i=1;i<pts.length;i++){var a=pts[i-1],c=pts[i],m=c[0]-130;d+=' H'+m+' C'+(m+70)+' '+a[1]+' '+(m+50)+' '+c[1]+' '+c[0]+' '+c[1]}
 d+=' H'+(b.width+innerWidth*.2);f0.setAttribute('d',d);f1.setAttribute('d',d);compr=f1.getTotalLength();f1.style.strokeDasharray=compr}
var PR=[.231,.077,.363,.183],nasc=[0,0,0,0],av=new Float32Array(4),ao=new Float32Array(4),lx=innerWidth*.62,ly=innerHeight*.45,lr=0,qual=1,lento=0,ant=0,pedido=0;
/* a cena de luz só liga quando a página está parada e carregada ou quando a pessoa mexe nela; até lá o quadro estático (poster) da própria cena ocupa o lugar, igual ao primeiro instante da animação */
var acordado=false,EV=['scroll','wheel','touchstart','pointerdown','pointermove','keydown'];
function acorda(){if(acordado)return;acordado=true;EV.forEach(function(n){removeEventListener(n,acorda)});cenaPrincipal().then(demaisCenas);pede()}
EV.forEach(function(n){addEventListener(n,acorda,{passive:true})});
addEventListener('load',function(){setTimeout(acorda,3000)});
function pede(){if(!pedido){pedido=1;requestAnimationFrame(quadro)}}
function ver(e){if(!e)return null;var r=e.getBoundingClientRect();return r.width&&r.bottom>-40&&r.top<innerHeight+40?r:null}
function quadro(t){
 pedido=0;var dt=Math.min(100,t-ant);ant=t;
 /* em aparelho lento, a cena perde resolução antes de perder fluidez */
 if(!document.hidden&&t>5000){lento=dt>30?lento+1:Math.max(0,lento-.5);if(lento>45&&qual>.5){qual-=.17;lento=0}}
 var y=scrollY,vh=innerHeight,r;
 if(atual==='inicio'&&(ver(topoEl)||passou<.999))abertura(t,y,dt);
 var usaRua=false,usaPal=false,p=0;
 if(r=ver(palco)){usaPal=true;p=suave('rua',lim((-r.top-vh*.8)/(r.height-vh*1.8),0,1),dt,150);
  var W0=innerWidth,pq=pequeno.matches,ent=fase(p,.13,.29),qd=fase(p,.44,.58),az=fase(p,.10,.30);
  /* a luz vem do fim da rua; onde ela passa, um aviso nasce na água e segue vivo no próprio tempo */
  var si=calmo?fase(p,.13,.40):lim((p-.13)/.27,0,1);
  for(var k=0;k<4;k++){var vivo=si*1.15>PR[k]+.03;if(vivo&&!nasc[k])nasc[k]=t;ao[k]=calmo?+vivo:ao[k]+((vivo?1:0)-ao[k])*(1-Math.exp(-dt/320));if(!vivo&&ao[k]<.01)nasc[k]=0;av[k]=nasc[k]?(calmo?7.5:Math.min((t-nasc[k])/1000,3000)):0}
  pinta(cRua,pal,{si:.0001,av:sem4,ao:sem4,dim:mix(mix(.72,.64,az),.42,qd),grau:mix(.10,.74,az),x:pq?.40:.5});
  var a=fase(p,.16,.25),b=fase(p,.29,.36)*(1-fase(p,.44,.50));
  g1.style.opacity=(1-a)*fase(passou,.80,.99);g1.style.transform='translateX('+a*-7+'vw)';gg2.style.opacity=b;gg2.style.transform='translateX('+(1-fase(p,.27,.37))*7+'vw)';
  var c=fase(p,.49,.56);ag.style.visibility=c>0?'visible':'hidden';ag.style.opacity=c;ag.style.transform='translateY('+(1-c)*50+'px)';
  var n=p<.70?0:p<.85?1:2;if(c<=0)n=-1;if(n!==passo){passo=n;telas.forEach(function(e,i){e.classList.toggle('on',i===n)});pas.forEach(function(e,i){e.classList.toggle('on',i===n)})}}
 if(r=ver($('#frs'))){var GR=r.width<1100?1.4:2.3,pq2=pequeno.matches,Lt=r.width,tot=0,gp=14*3;
  fr.forEach(function(o,i){var b=pq2?o.e.getBoundingClientRect():null,al=pq2?1-fase(Math.abs(b.top+b.height/2-vh*.5),vh*.30,vh*.55):i===aberto?1:0;if(pq2){o.a=al;o.cor=suave('cor'+i,al,dt,260)}else{mola(o,al,dt);o.cor=calmo?al:o.cor+(al-o.cor)*(1-Math.exp(-dt/(al?430:300)))}
   tot+=1+GR*o.a});
  var ab_=pq2?Lt:(Lt-gp)*(1+GR)/(4+GR),un=(Lt-gp)/tot;
  fr.forEach(function(o,i){var m=ms4[ORD[i]],a=pq2?1:o.a,wd=pq2?Lt:un*(1+GR*o.a);if(!pq2)o.e.style.flexGrow=(1+GR*o.a).toFixed(4);else o.e.style.flexGrow='';
   if(o.w!==ab_){o.w=ab_;o.c.style.width=Math.ceil(ab_*1.06)+'px'}
   o.c.style.transform='translate3d(-50%,0,0) scale('+(1.07-.07*o.a).toFixed(4)+')';
   var hh=o.ab.offsetHeight,ef=Math.min(.66,((Lt-gp)/(4+GR)-44)/o.h.scrollWidth);o.h.style.transform=pq2?'':'translate3d(0,'+((1-a)*hh).toFixed(2)+'px,0) scale('+(ef+(1-ef)*a).toFixed(4)+')';
   var op=pq2?1:fase(a,.42,.96);o.ab.style.opacity=op;o.ab.style.transform=pq2?'':'translate3d(0,'+((1-a)*34).toFixed(2)+'px,0)';
   var vis=ver(o.e);if(!vis){if(m.v&&m!==rua)desliga(m.v);return}if(m===rua)usaRua=true;else if(m.v)liga(m.v);
   pinta(o.c,m,{x:[.36,.5,.5,.45][ORD[i]],y:ORD[i]===2?0:.5,grau:.92,dim:mix(.90,1,o.cor),rv:[o.x,o.y,o.cor>.004?-.16+o.cor*1.9:0],zoom:ORD[i]===1?1.12:1})})}
 else fr.forEach(function(o,i){var m=ms4[ORD[i]];if(m.v&&m!==rua&&atual==='inicio')desliga(m.v)});
 if(rua){if(usaRua)liga(rua.v);else desliga(rua.v)}
 if(pal){if(usaPal)liga(pal.v);else desliga(pal.v)}
 if(compr&&(r=ver(fio)))f1.style.strokeDashoffset=compr*(1-(calmo?1:suave('fio',fase(vh-r.top,vh*.35,r.height+vh*.12),dt,190)));
 /* céu */
 var ini=atual==='inicio',topo=ini?ver(metodo)||ver(fim)||ver(rodape):true;ceu.style.visibility=topo&&u3?'visible':'hidden';if(u3&&!ceu._v){ceu._v=1;ceu.style.opacity=1}
 if(topo&&u3){var tx=temMouse?mx:innerWidth*(.70+.16*Math.sin(t/3700)),ty=temMouse?my:vh*(.5+.2*Math.cos(t/2900));if(!calmo){lx+=(tx-lx)*(1-Math.exp(-dt/420));ly+=(ty-ly)*(1-Math.exp(-dt/420))}
  var a0=ini?metodo.getBoundingClientRect().top:0,sc=ini?lim((vh-a0)/(document.documentElement.scrollHeight-(a0+y)),0,1):lim(y/9000,0,1),fr0=ini?fim.getBoundingClientRect():null;
  pintaCeu(suave('sc',sc,dt,200),1,ini?suave('on',fase(vh-fr0.top,vh*.15,vh*.95)*(1-fase(vh-fr0.bottom,vh*.10,vh*.42)),dt,260):0)}
 internas(t,vh,dt);
 if(!calmo&&!document.hidden&&acordado)pede()}

/* ---- cenas das páginas internas ---- */
/* segurança: teclado, escudo e seis placas em camadas, cada uma com vida própria */
var FE=COMUM+FIOS+'uniform vec2 off;uniform vec4 B,O[7],K[7];uniform float pu,peq;void main(){vec2 p=vec2(gl_FragCoord.x-off.x,r.y-(gl_FragCoord.y-off.y)),u=(p-B.xy)/B.zw;vec2 q=(u-vec2(.5,.565))*vec2(1.333,1.7);float d=length(q);'+
'vec3 c=vec3(0.);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){c=texture2D(t,u).rgb;float l=max(c.g,c.b);float on=.5+.5*sin(6.283*(d*1.25-T*.20));c*=.80+1.1*smoothstep(.45,.95,l)*pow(on,6.);float an=d-pu*1.5;c+=vec3(.03,.30,1.)*exp(-an*an*90.)*(.08+l*1.1)*(1.-pu);}'+
'vec2 bo=smoothstep(vec2(0.),vec2(.16,.10),u)*smoothstep(vec2(1.),vec2(.86,.80),u);c*=bo.x*bo.y;'+
'for(int i=0;i<7;i++){vec2 g=(u-O[i].xy)/(O[i].z*vec2(1.,K[i].w/K[i].z*.8))*.5+.5;if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.){vec3 o=texture2D(t2,K[i].xy+g*K[i].zw).rgb*O[i].w*mix(vec3(.22,.62,1.),vec3(1.),clamp(O[i].w*1.6-.6,0.,1.));vec2 z=abs(g-.5)*2.;o*=smoothstep(1.,.88,max(z.x,z.y));c=1.-(1.-min(c*(1.-.62*clamp(max(o.b,o.g)*1.7,0.,1.)),1.))*(1.-min(o,1.));}}'+
'float a=clamp(max(c.r,max(c.g,c.b))*2.2,0.,1.);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)a=max(a,.86*bo.x*bo.y);gl_FragColor=vec4(min(c,vec3(a)),a);}';
/* como pensamos: oito ondas de luz, uma por etapa, sobem por trás do título. Cada onda é uma folha de luz que se sobrepõe à anterior */
var FO=COMUM+FIOS+'uniform vec2 off,m;uniform float en,sai,peq;'+
'void main(){vec2 p=vec2(gl_FragCoord.x-off.x,r.y-(gl_FragCoord.y-off.y));float u=mix(r.y,r.x*1.35,peq);vec2 q=vec2(p.x-r.x*.5,r.y*mix(1.04,1.00,peq)-p.y)/u;float px=1.5/u;q-=m*.010;'+
'float d=length(q),an=atan(q.y,q.x),fase=T*.055;vec3 c=vec3(0.);float al=0.;'+
/* a luz mora no lado de cima à direita, onde fica a onda do logo */
'float la=exp((cos(an-.80-.10*sin(T*.23))-1.)*2.2),lb=.20*exp((cos(an-2.55+.12*sin(T*.19))-1.)*4.);'+
'for(int i=0;i<8;i++){float f=fract((float(i)+.0)/8.+fase),R=(.16+1.42*pow(f,1.30))*mix(.72,1.,en),v=smoothstep(0.,.10,f)*smoothstep(1.,.70,f)*smoothstep(f*.8,f*.8+.25,en*1.06);'+
'vec2 o=m*.05*f;float e=length(q-o)-R,la2=la+lb,w=.045+.17*f;float den=smoothstep(px,-px,e);'+
'float folha=exp(e/w)*den;float fio=exp(-abs(e+px)/(px*1.3))+.40*exp(e/(.010+.012*f))*den;float som=exp(-max(e,0.)/(.035+.05*f))*(1.-den);'+
'c*=1.-.45*som*v*la2;c+=v*(vec3(.015,.17,.62)*folha*(.10+1.05*la2)+mix(vec3(.10,.44,.95),vec3(.72,.91,1.),la)*fio*(.05+.85*la2));}'+
/* título: a luz baixa atrás das letras */
'vec2 z=(p/r-vec2(.5,mix(.47,.45,peq)))*vec2(mix(1.9,1.25,peq),2.7);c*=mix(1.,.34,exp(-dot(z,z)*1.35));'+
/* a cena se apaga antes da borda de baixo, para seguir sem corte na próxima parte */
'c*=smoothstep(1.,.70,p.y/r.y)*smoothstep(0.,.35,en);'+
'c*=1.-sai;c+=(h(p+fract(T))-.5)*.010*step(.004,max(c.b,c.g));c=max(c,0.);float a=clamp(max(c.r,max(c.g,c.b))*1.35,0.,1.);gl_FragColor=vec4(min(c,vec3(a)),a);}';
/* sobre: a cidade de verdade à noite. As luzes dela acendem em ondas, do horizonte para perto; o resto se funde ao fundo */
var FA=COMUM+FIOS+'uniform vec2 off;uniform vec4 c;uniform float ab,en,sai,peq;void main(){vec2 p=vec2(gl_FragCoord.x-off.x,r.y-(gl_FragCoord.y-off.y)),uv=p/r,u=c.xy+uv*c.zw;vec3 o=texture2D(t,u).rgb,b=texture2D(t2,u).rgb;float l=L(o),lb=L(b);'+
'vec2 q=(u-vec2(.515,.17))*vec2(1.,1.35);float d=length(q);float on=pow(.5+.5*sin(d*9.-T*.85),5.);float qu=smoothstep(.0,.16,o.r-o.b);'+
/* azul da marca nas sombras e nos prédios; um resto do calor das lâmpadas fica, para não parecer desenho */
'vec3 az=rampa(clamp(l*1.25+lb*.22,0.,1.));vec3 col=mix(az,o*vec3(1.05,.92,.80)*1.15,.34*qu*smoothstep(.12,.5,l));col+=vec3(.05,.34,.90)*(lb*1.15+l*.4)*on*(.55+.45*ab)+vec3(.55,.80,1.)*pow(l,2.)*on*.35;col+=vec3(.02,.16,.50)*exp(-abs(u.y-.17)*9.)*.55;'+
'float la=mix(mix(smoothstep(.26,.74,uv.x),smoothstep(.40,.64,uv.y),peq),1.,ab);float m=la*smoothstep(0.,mix(.30,.12,peq),uv.y)*smoothstep(1.,.66,uv.y);m*=mix(1.,.80,ab);float en2=smoothstep(d*.7,d*.7+.35,en*1.1);vec2 z=(uv-.5)*vec2(1.5,2.3);col*=mix(1.,.62-.40*exp(-dot(z,z)*1.3),ab);'+
'float a=m*en2*(1.-sai);col+=(h(p+fract(T))-.5)*.014;gl_FragColor=vec4(max(col,0.)*a,a);}';
var u7=null;
function cidade(c,mi,t,en,ab,sai,zo,pq){var q=Math.min(dens(),1.5)*qual;if(!ajusta(c,q))return;var W=c.width,H=c.height;if(!u7||sai>=1){c.getContext('2d').clearRect(0,0,W,H);return}liga(mi.v);var f=mi.v.readyState>=2?mi.v:mi.i,fw=f.videoWidth||f.naturalWidth,fh=f.videoHeight||f.naturalHeight;if(!fw)return;
 texs(mi);tela(W,H);var ma=f===mi.v?f.currentTime:-2;if(mi.q!==ma||!mi.ok){mi.ok=sobe(g2,mi.t,f)&&mini(g2,mi.p,f,120,68);mi.q=ma}if(!mi.ok)return;prende(mi.t,mi.p);
 var e=Math.max(W/fw,H/fh)*zo,zw=W/(fw*e),zh=H/(fh*e),fx=pq?.5:mix(.70,.5,ab),ox=lim(.515-fx*zw,0,1-zw),oy=(1-zh)*.42;if(temMouse&&!calmo){ox=lim(ox+(lx/innerWidth-.5)*.012,0,1-zw)}
 u7.usa();g2.uniform2f(u7('r'),W,H);g2.uniform2f(u7('off'),0,of.height-H);g2.uniform1i(u7('t2'),1);g2.uniform4f(u7('c'),ox,oy,zw,zh);g2.uniform1f(u7('T'),calmo?4:t/1000%6000);g2.uniform1f(u7('ab'),ab);g2.uniform1f(u7('en'),en);g2.uniform1f(u7('sai'),sai);g2.uniform1f(u7('peq'),pq?1:0);despeja(c,W,H)}
function ondas(c,t,en,sai){if(!u6)return;var q=Math.min(dens(),1.5)*qual;if(!ajusta(c,q))return;var W=c.width,H=c.height;tela(W,H);u6.usa();g2.uniform2f(u6('r'),W,H);g2.uniform2f(u6('off'),0,of.height-H);g2.uniform1f(u6('T'),calmo?9:(t-entrou)/1000%6000);g2.uniform1f(u6('en'),en);g2.uniform1f(u6('sai'),sai);g2.uniform1f(u6('peq'),pequeno.matches?1:0);g2.uniform2f(u6('m'),temMouse&&!calmo?lx/innerWidth-.5:0,temMouse&&!calmo?.5-ly/innerHeight:0);despeja(c,W,H)}
var u5=null,u6=null;
function tela(W,H){if(of.width<W||of.height<H){of.width=Math.max(of.width,W);of.height=Math.max(of.height,H)}g2.viewport(0,of.height-H,W,H)}
function despeja(c,W,H){g2.drawArrays(g2.TRIANGLES,0,3);var x=c.getContext('2d');x.clearRect(0,0,W,H);x.drawImage(of,0,0,W,H,0,0,W,H)}
function prende(a,b){g2.activeTexture(g2.TEXTURE1);g2.bindTexture(g2.TEXTURE_2D,b);g2.activeTexture(g2.TEXTURE0);g2.bindTexture(g2.TEXTURE_2D,a)}
var mo=null,ms5=null;
/* recortes do atlas de segurança: [x,y,largura,altura] no atlas e [centro x, centro y, meia largura] na cena */
var SGK=/*SGK*/[[0.0,0.0,0.29667,0.57222],[0.38,0.0,0.20467,0.32667],[0.688,0.0,0.20467,0.32667],[0.38,0.33333,0.198,0.32667],[0.688,0.33333,0.19867,0.32667],[0.38,0.66667,0.192,0.32667],[0.688,0.66667,0.192,0.32667]]/*FIM*/,SGO=/*SGO*/[[0.49344,0.33625,0.13906],[0.27844,0.33667,0.09344],[0.72031,0.30667,0.09281],[0.20156,0.53417,0.10281],[0.775,0.52083,0.10312],[0.24625,0.73083,0.11375],[0.75469,0.73083,0.11406]]/*FIM*/,sgK=new Float32Array(28),sgO=new Float32Array(28),sgA=[0,0,0,0,0,0],sgP=1,sgN=-2;
function seguranca(c,n,t,dt,vh){if(!u5)return;if(!ms5){ms5={a:foto('seg-base'),b:foto('seg-pecas')};SGK.forEach(function(k,i){for(var j=0;j<4;j++)sgK[i*4+j]=k[j]})}
 if(!ms5.a.pronta||!ms5.b.pronta)return;if(!ms5.t){ms5.t=textura(g2);ms5.u=textura(g2);if(!sobe(g2,ms5.t,ms5.a)||!sobe(g2,ms5.u,ms5.b)){ms5.t=null;return}}
 var q=Math.min(dens(),1.5)*qual;if(!ajusta(c,q))return;var W=c.width,H=c.height,pq=W/H<.95,md=W/H<1.6,sh=pq?W*1.12:md?Math.max(H*.88,W*.56):Math.max(H*1.02,W*.565),sw=sh*4/3,sx=pq?W*.5-sw*.5:W*(md?.735:.708)-sw*.5,sy=pq?H*.30-sh*.47:H*.52-sh*.5;
 if(n!==sgN){sgN=n;sgP=0}sgP=calmo?1:Math.min(1,sgP+dt/1700);var px_=temMouse&&!calmo?lx/innerWidth-.5:0,py_=temMouse&&!calmo?ly/vh-.5:0,ts=calmo?0:t/1000,e0=calmo?1:fase((t-entrou)/1000,.2,1.7);
 sgO[0]=SGO[0][0]-px_*.018;sgO[1]=SGO[0][1]+Math.sin(ts*.9)*.006-py_*.012-(1-e0)*.10;sgO[2]=SGO[0][2];sgO[3]=e0*(1.05+.10*Math.sin(ts*1.3));
 var algum=0;for(var i=0;i<6;i++){sgA[i]=calmo?+(i===n):sgA[i]+((i===n?1:0)-sgA[i])*(1-Math.exp(-dt/300));algum=Math.max(algum,sgA[i])}
 for(i=0;i<6;i++){var a=sgA[i],o=SGO[i+1],e=calmo?1:fase((t-entrou)/1000,.5+i*.13,1.9+i*.13),k=(i+1)*4;
  sgO[k]=mix(.5+(o[0]-.5)*.9,.5,a)+Math.cos(ts*.6+i*1.7)*.004-px_*(.03+.02*a)+(1-e)*(.5-o[0])*.6;sgO[k+1]=mix(o[1]+[0,0,-.030,-.030,.030,.030][i],.715,a)-Math.sin(a*Math.PI)*.05+Math.sin(ts*.8+i*1.3)*.010-py_*.02+(1-e)*.12;sgO[k+2]=o[2]*mix(.86,1.62,a);sgO[k+3]=e*mix(mix(1,.50,algum),1.12,a)}
 tela(W,H);prende(ms5.t,ms5.u);u5.usa();g2.uniform2f(u5('r'),W,H);g2.uniform2f(u5('off'),0,of.height-H);g2.uniform1i(u5('t2'),1);g2.uniform1f(u5('T'),ts%6000);g2.uniform1f(u5('pu'),1-Math.pow(1-sgP,2));g2.uniform4f(u5('B'),sx,sy,sw,sh);g2.uniform4fv(u5('O'),sgO);g2.uniform4fv(u5('K'),sgK);despeja(c,W,H)}

/* ---- páginas internas ---- */
var entrou=0;
var leqH=-1,s3=$('#s3'),s3C=$('#s3C'),s3T=$('#s3T'),s3Q=$('#s3Q'),degr=$$('#degr li'),luzes=$$('.luz'),pri=$('#pri'),leq=$$('#leque li'),ond=$('#ond'),ondS=$('#ondS'),ondL=$$('#ondL li'),op=['oa','o0','o1','o2'].map(function(n){return $('#ondS .'+n)});
var c3=$('#c3'),c3C=$('#c3C'),circ=$('#circ'),plc=$$('#placas li'),qp=['v0','q0','q1','q2'].map(function(n){return $('#circS .'+n)}),qL=0,qM=[],qH=0,sg=$('#sg'),comps=$$('#comps li');
leq.forEach(function(e,i){e.style.setProperty('--i',i);e.addEventListener('pointerenter',function(v){if(v.pointerType==='mouse')leqH=i});e.addEventListener('pointerleave',function(){if(leqH===i)leqH=-1})});
/* mola em passos fixos: o movimento é o mesmo em qualquer taxa de quadros */
function elastico(o,x,v,al,dt,k,c){if(calmo){o[x]=al;o[v]=0;return}var n=Math.max(1,Math.ceil(dt/8)),h=dt/n/1000;for(;n--;){o[v]+=((al-o[x])*k-o[v]*c)*h;o[x]+=o[v]*h}}
function acende(e,p){var l=e._l||(e._l=$$('.l',e)),n=l.length;l.forEach(function(s,i){var a=fase(p*(n+3),i,i+3);s.style.color=a>.999?'#fff':'rgb('+Math.round(mix(79,255,a))+','+Math.round(mix(143,255,a))+','+Math.round(mix(214,255,a))+')';s.style.opacity=.62+.38*a})}
/* circuito: a luz passa de placa em placa e, da oitava, volta para a primeira */
function trilha(){if(!circ.offsetWidth)return;var pq=pequeno.matches,b=circ.getBoundingClientRect(),d='',R=plc.map(function(l){var e=l.firstChild;return {x:l.offsetLeft,y:l.offsetTop+e.offsetTop,w:l.offsetWidth,h:e.offsetHeight}}),ps=[];
 R.forEach(function(o,i){if(i===7)return;var n=R[i+1],cx=o.x+o.w/2,y0=o.y+o.h;if(pq)ps.push('M'+cx+' '+(y0+8)+'V'+(n.y-6));else{var dir=i%2?1:-1,ex=i%2?n.x+n.w:n.x,ax=cx+(i%2?.18:-.18)*-o.w,ye=n.y+n.h*.5;ps.push('M'+ax+' '+(y0+6)+'V'+(Math.max(y0+34,ye)) +'H'+(ex+(i%2?18:-18)))}});
 qp[1].setAttribute('d',ps.join(''));qp[2].setAttribute('d',ps.join(''));qp[3].setAttribute('d',ps.join(''));
 var u=R[7],z=R[0];qp[0].setAttribute('d',pq?'M'+(u.x+u.w/2)+' '+(u.y+u.h+8)+'v40':'M'+(u.x+u.w*.5)+' '+(u.y+u.h+14)+'v40H'+-10+'V'+(z.y+z.h*.5)+'H'+(z.x-24));
 qM=[0];qL=0;var t=document.createElementNS('http://www.w3.org/2000/svg','path');ps.forEach(function(k){t.setAttribute('d',k);qL+=t.getTotalLength();qM.push(qL)});qH=b.height}
function sobre(t,vh,dt,W,pq){var r,p,i;
 if(!mo){mo=midia('cidade','cidade')}
 if(r=ver(s3)){p=suave('s3',lim(-r.top/(r.height-vh),0,1),dt,150);var e0=calmo?1:lim((t-entrou)/2600,0,1);
  /* a câmera avança sobre a avenida e a cidade toma a tela */
  cidade(s3C,mo,t,e0,fase(p,.04,.46),0,mix(pq?1.04:1.12,1.62,p*p*(3-2*p)),pq);s3T.style.opacity=1-fase(p,.05,.24);s3T.style.transform='translate3d('+fase(p,.03,.3)*-60+'px,0,0)';s3T.style.visibility=p>.25?'hidden':'visible';
  s3Q.style.opacity=fase(p,.36,.50);s3Q.style.transform='scale('+mix(.90,1,fase(p,.34,.66)).toFixed(4)+')';acende(s3Q,fase(p,.42,.86)*.999+.001*(p>.9))}else if(mo.v)desliga(mo.v);
 degr.forEach(function(e,i){var b=e.getBoundingClientRect();if(b.top<vh*1.2&&b.bottom>-50)e.style.setProperty('--s',(calmo?1:suave('dg'+i,fase(vh-b.top,vh*(.10+.08*i),vh*(.62+.08*i)),dt,240)).toFixed(4))});
 luzes.forEach(function(e,i){var b=e.getBoundingClientRect();if(b.top<vh&&b.bottom>-50)acende(e,calmo?1:suave('lz'+i,lim((vh*.86-b.top)/(vh*.42+b.height*.6),0,1),dt,150))});
 if(!pq&&(r=ver(pri))){
  /* a abertura corre no próprio tempo, com uma mola por cartão: a rolagem só dá o sinal, então nunca anda aos degraus */
  var abre_=r.top<vh*.42&&r.bottom>vh*.5?1:0,en=suave('priE',fase(vh-r.top,vh*.15,vh*.95),dt,220),s=Math.min(W*.188,292),med=0,mxx=temMouse&&!calmo?(lx/W-.5)*-14:0;
  leq.forEach(function(e,i){var o=e._m||(e._m={x:0,v:0,h:0,w:0,t:0,c:e.firstElementChild});if(abre_&&!o.al)o.t=t+Math.abs(i-2)*70;o.al=abre_;elastico(o,'x','v',abre_&&(calmo||t>=o.t)?1:0,dt,34,10.2);elastico(o,'h','w',i===leqH?1:0,dt,90,17);med+=o.x/5});
  leq.forEach(function(e,i){var o=e._m,k=i-2,ab=o.x,yy=Math.abs(k)*Math.abs(k)*13+(i%2?26:-6),em=0;
   /* o cartão apontado sobe e os vizinhos abrem espaço para ele */
   leq.forEach(function(f,j){if(j!==i)em+=f._m.h*(i<j?-1:1)*22/Math.abs(i-j)});
   e.style.transform='translate3d('+(k*s*ab+em+mxx*(1+Math.abs(k)*.4)).toFixed(2)+'px,'+(mix(vh*.5,0,en)+yy*ab+(calmo?0:Math.sin(t/1500+i*1.3)*6)).toFixed(2)+'px,0) rotate('+(k*mix(2.2,6.2,ab)+(i%2?-2.5:1)*ab).toFixed(3)+'deg)';
   o.c.style.transform='translate3d(0,'+(-24*o.h).toFixed(2)+'px,0) scale('+(1+.045*o.h).toFixed(4)+')'});
  $('.pri-t').style.transform='scale('+mix(.86,1,med).toFixed(4)+')'}
 else if(pq)leq.forEach(function(e){e.style.transform=e.firstElementChild.style.transform=''});
 if(r=ver(ond)){p=calmo?1:suave('ond',lim(-r.top/(r.height-vh),0,1),dt,170);var N=5,pts=[],tt=calmo?0:t/1000,M=90;function ew(u){return pq?[38+Math.sin(u*N*Math.PI+tt*.5)*13,vh*(.36+u*.56)]:[W*u,vh*.60+Math.cos((u*N-.5)*Math.PI)*-vh*.125+Math.sin(u*7+tt*.9)*vh*.012]}
  var d='';for(i=0;i<=M;i++){var w=ew(i/M);d+=(i?'L':'M')+w[0].toFixed(1)+' '+w[1].toFixed(1)}op[1].setAttribute('d',d);op[0].setAttribute('d',pq?'':d+'V'+vh+'H0Z');
  var fim_=lim(p*1.14,0,1),d1='',mm=Math.max(1,Math.round(M*fim_*2));for(i=0;i<=mm;i++){var w2=ew(fim_*i/mm);d1+=(i?'L':'M')+w2[0].toFixed(1)+' '+w2[1].toFixed(1)}if(fim_<.015)d1='';op[2].setAttribute('d',d1);op[3].setAttribute('d',d1);
  ondL.forEach(function(e,i){var u=(i+.5)/N,w=ew(u);e.style.transform='translate3d('+w[0].toFixed(1)+'px,'+w[1].toFixed(1)+'px,0)';e.classList.toggle('cima',!pq&&i%2===0);e.style.setProperty('--k',fase(fim_,u-.05,u+.05).toFixed(3))})}}
function como(t,vh,dt,W,pq){var r;
 if(r=ver(c3)){var p=lim(-r.top/vh,0,1);ondas(c3C,t,calmo?1:1-Math.pow(1-lim((t-entrou)/2600,0,1),3),fase(p,.55,1))}
 if(r=ver(circ)){if(Math.abs(r.height-qH)>2)trilha();var f=calmo?1:suave('ci',lim((vh*.62-r.top)/r.height,0,1),dt,170),alvo=f*r.height,L=0;
  /* quanto da trilha já acendeu: segue a altura da leitura, trecho por trecho */
  for(var i=0;i<7;i++){var a=plc[i],b=plc[i+1],y0=a.offsetTop+a.offsetHeight*.75,y1=b.offsetTop+a.offsetHeight*.45,k=lim((alvo-y0)/Math.max(60,y1-y0),0,1);L+=(qM[i+1]-qM[i])*k;b._k=calmo?1:fase(k,.7,1)}plc[0]._k=calmo?1:fase(alvo,plc[0].offsetHeight*.05,plc[0].offsetHeight*.6);
  qp[2].style.strokeDasharray=qp[3].style.strokeDasharray=L+' '+(qL+50);
  plc.forEach(function(e,i){var b=e.getBoundingClientRect();if(b.bottom<-80||b.top>vh+80)return;var c=lim((b.top+b.height/2)/vh-.5,-.7,.7),v=e.firstChild.style,k=suave('pk'+i,e._k,dt,200),la=pq?.45:1;v.setProperty('--k',k.toFixed(3));v.setProperty('--rx',((calmo?4:4-c*22)*la).toFixed(2)+'deg');v.setProperty('--ry',(((i%2?-15:15)+(temMouse&&!calmo?(lx/W-.5)*12:0)+(calmo?0:Math.sin(t/2300+i)*2))*la).toFixed(2)+'deg')})}}
function internas(t,vh,dt){if(!entrou&&g2&&(atual!=='seguranca'||ms5&&ms5.t)){entrou=t-(Voluen.chegou?3000:0);Voluen.mostra()}var W=innerWidth,pq=pequeno.matches;
 if(atual==='sobre')sobre(t,vh,dt,W,pq);else if(atual==='como-pensamos')como(t,vh,dt,W,pq);
 else if(atual==='seguranca'&&ver(sg)){var n=-1,d=1e9;comps.forEach(function(e,i){var b=e.getBoundingClientRect(),x=Math.abs((b.top+b.bottom)/2-vh*.5)/vh;if(x<d&&x<.62){d=x;n=i}e.style.setProperty('--k',calmo?1:(1-fase(x,pq?.12:.24,pq?.42:.60)).toFixed(3))});seguranca($('#sgC'),n,t,dt,vh)}}
/* ---- partida: primeiro a página aparece inteira; depois cada cena é preparada numa parte curta, sem parar o movimento ---- */
var vez=Voluen.vez,falha=function(e){if(window.console)console.warn(e)};
function cenaPrincipal(){if(!noIni)return Promise.resolve();
 return vez().then(function(){var g=gl_(cena,1);if(!g)throw new Error('sem WebGL');
  return Promise.all([Voluen.programas(g,[[VT,FH],[VP,FPt]]),mao.decode?mao.decode().catch(function(){}):0]).then(vez).then(function(){G=g;U=programa(G,FH);TX=textura(G);G=null;return vez()}).then(function(){G=g;montaPontos();pede()})})
 .catch(function(e){falha(e);semCena()})}
function demaisCenas(){return vez().then(function(){var g=gl_(of,1);if(!g)return;
  var de={inicio:[FS,FC],sobre:[FA,FC],'como-pensamos':[FO,FC],seguranca:[FE,FC]}[atual]||[FC];
  return Voluen.programas(g,de.map(function(f){return [VT,f]})).then(function(){var u={};de.forEach(function(f){try{u[f]=programa(g,f)}catch(e){falha(e)}});
   if(noIni&&!u[FS])return;u2=u[FS];u3=u[FC]||null;u5=u[FE]||null;u6=u[FO]||null;u7=u[FA]||null;g2=g;pede()})}).catch(falha)}
if(calmo)acorda();
addEventListener('scroll',function(){if(calmo)pede()},{passive:true});
addEventListener('resize',function(){desenhaFio();pede()});
document.addEventListener('visibilitychange',pede);
if(document.fonts)document.fonts.ready.then(desenhaFio);desenhaFio();addEventListener('load',function(){desenhaFio();pede()});
pede();
})();

/* vídeos das seções comerciais: só carregam e tocam quando aparecem na tela */
(function(){var vs=[].slice.call(document.querySelectorAll('video[data-v]'));if(!vs.length||!window.IntersectionObserver)return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){if(!v.src){v.src=(v.dataset.m&&innerWidth<861)?v.dataset.m:v.dataset.v}var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()})},{rootMargin:'120px'});
vs.forEach(function(v){io.observe(v)})})();
