/* Voluen Liquid Glass: comportamento compartilhado (refração, luz do cursor, navegação, menu móvel, revelação). */
(function(){
'use strict';
var root=document.documentElement,body=document.body;
var mqRM=matchMedia('(prefers-reduced-motion: reduce)'),movimento=!mqRM.matches;
var temRef=!!(window.CSS&&CSS.supports&&CSS.supports('backdrop-filter','url(#x) blur(1px)'))&&/Chrome|Chromium|Edg/.test(navigator.userAgent)&&!/Firefox/.test(navigator.userAgent);
var NS='http://www.w3.org/2000/svg',n=0,defs;
(function(){var s=document.createElementNS(NS,'svg');s.setAttribute('width',0);s.setAttribute('height',0);s.style.position='absolute';s.setAttribute('aria-hidden','true');defs=document.createElementNS(NS,'defs');s.appendChild(defs);body.appendChild(s)})();
function mapa(w,h,r,b){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data,hx=w/2,hy=h/2,rr=Math.min(r,hx,hy);
 for(var j=0;j<h;j++)for(var i=0;i<w;i++){var px=i+.5-hx,py=j+.5-hy,qx=Math.abs(px)-(hx-rr),qy=Math.abs(py)-(hy-rr),ox=Math.max(qx,0),oy=Math.max(qy,0),out=Math.hypot(ox,oy),ins=-(out+Math.min(Math.max(qx,qy),0)-rr),R=128,G=128;
  if(ins>0&&ins<b){var t=1-ins/b,p=Math.pow(t,2.2),nx,ny,sx=px<0?-1:1,sy=py<0?-1:1;if(out>0){nx=ox/out*sx;ny=oy/out*sy}else if(qx>qy){nx=sx;ny=0}else{nx=0;ny=sy}R=128-127*nx*p;G=128-127*ny*p}
  var k=(j*w+i)*4;d[k]=R;d[k+1]=G;d[k+2]=128;d[k+3]=255}
 x.putImageData(im,0,0);return c.toDataURL()}
function aplicar(el){var cs=getComputedStyle(el),S=parseFloat(cs.getPropertyValue('--lg-refract'))||0,B=parseFloat(cs.getPropertyValue('--lg-bezel'))||0,w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);
 if(!temRef||(window.VLQ&&VLQ.tier!=='alta')||!S||!B||!w||!h||w*h>900000||el.closest('.rt')){el.style.removeProperty('backdrop-filter');return}
 var r=parseFloat(cs.borderTopLeftRadius)||0;if(cs.borderTopLeftRadius.indexOf('%')>0)r=Math.min(w,h)/2;
 var id=el._fid;if(!id){id=el._fid='lgf'+(++n);var f0=document.createElementNS(NS,'filter');f0.id=id;f0.setAttribute('filterUnits','userSpaceOnUse');f0.setAttribute('color-interpolation-filters','sRGB');f0.innerHTML='<feImage result="m" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="m" xChannelSelector="R" yChannelSelector="G"/>';defs.appendChild(f0)}
 var f=document.getElementById(id);f.setAttribute('x',0);f.setAttribute('y',0);f.setAttribute('width',w);f.setAttribute('height',h);var fi=f.firstChild;fi.setAttribute('x',0);fi.setAttribute('y',0);fi.setAttribute('width',w);fi.setAttribute('height',h);fi.setAttribute('href',mapa(w,h,r,B));f.lastChild.setAttribute('scale',S);
 var v='url(#'+id+') blur('+cs.getPropertyValue('--lg-blur').trim()+') saturate('+cs.getPropertyValue('--lg-sat').trim()+')';el.style.backdropFilter=v;el.style.webkitBackdropFilter=v}
var ativos=[].slice.call(document.querySelectorAll('[data-refract]'));
var ro=window.ResizeObserver?new ResizeObserver(function(es){es.forEach(function(e){clearTimeout(e.target._t);e.target._t=setTimeout(function(){aplicar(e.target)},140)})}):null;
ativos.forEach(function(e){ro&&ro.observe(e)});
function refazer(){ativos.forEach(aplicar)}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(refazer,60)});
window.VLG={refazer:refazer,registrar:function(el){if(ativos.indexOf(el)<0){ativos.push(el);ro&&ro.observe(el)}aplicar(el)}};

/* indicador das barras */
function indic(nv){var i=nv.querySelector('.gnav-i'),a=nv.querySelector('[aria-current]');if(!i||!a||!a.offsetWidth)return;i.style.width=a.offsetWidth+'px';i.style.transform='translateX('+a.offsetLeft+'px)'}
var navs=[].slice.call(document.querySelectorAll('.gnav'));
var chip=document.querySelector('.chip-fr .nome');
navs.forEach(function(nv){if(!nv.querySelector('.gnav-i')){var s=document.createElement('span');s.className='gnav-i';nv.insertBefore(s,nv.firstChild)}
 nv.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h0=a.getAttribute('href');if(h0&&h0!=='#')return;e.preventDefault();ir(a.textContent.trim())})});
function ir(nome){navs.forEach(function(nv){nv.querySelectorAll('a').forEach(function(a){if(a.textContent.trim()===nome)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});indic(nv)});
 document.querySelectorAll('.sheet a[data-f]').forEach(function(a){a.toggleAttribute('aria-current',a.dataset.f===nome)});if(chip)chip.textContent=nome;var t=document.getElementById('toast');if(t){t.textContent=nome==='Voluen'?'':nome+' é uma nova frente, ainda em estruturação.';t.classList.toggle('on',nome!=='Voluen');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on')},3200)}}
function todosIndic(){navs.forEach(indic)}
addEventListener('resize',todosIndic);(document.fonts&&document.fonts.ready||Promise.resolve()).then(todosIndic);todosIndic();setTimeout(todosIndic,300);

/* painel de frentes no celular */
var chipB=document.querySelector('.chip-fr'),mbB=document.querySelector('.fnav .mb'),sheet=document.getElementById('sheet'),veu=document.getElementById('veu');
function painel(a){if(!sheet)return;sheet.classList.toggle('on',a);veu&&veu.classList.toggle('on',a);[chipB,mbB].forEach(function(b){b&&b.setAttribute('aria-expanded',a)});sheet.setAttribute('aria-hidden',!a);if(a){var f=sheet.querySelector('a');f&&f.focus({preventScroll:true})}}
[chipB,mbB].forEach(function(b){b&&b.addEventListener('click',function(){painel(!sheet.classList.contains('on'))})});
veu&&veu.addEventListener('click',function(){painel(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')painel(false)});
sheet&&sheet.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h1=a.getAttribute('href');if(h1&&h1!=='#'&&h1.charAt(0)!=='#'){painel(false);return}e.preventDefault();if(a.dataset.f)ir(a.dataset.f);else{var h=a.getAttribute('href');var t=h&&h.length>1&&document.querySelector(h);t&&t.scrollIntoView({behavior:movimento?'smooth':'auto'})}painel(false)});

/* tom da navegação conforme o fundo */
var secs=[].slice.call(document.querySelectorAll('[data-tom]')),tick=false,tomAtual='';
function aplicaTom(t){if(t===tomAtual)return;tomAtual=t;body.classList.toggle('claro-nav',t==='claro');
 document.querySelectorAll('.fnav,.gstrip,.gdual').forEach(function(e){e.classList.toggle('claro',t==='claro')})}
(function(){var y=70,ativos=new Set(),io;function ini(){if(io)io.disconnect();ativos.clear();
  io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)ativos.add(e.target);else ativos.delete(e.target)});
   var t='escuro';ativos.forEach(function(c){t=c.dataset.tom});aplicaTom(t)},{rootMargin:'-'+y+'px 0px -'+Math.max(1,innerHeight-y-1)+'px 0px'});
  secs.forEach(function(c){io.observe(c)})}
 ini();addEventListener('resize',function(){clearTimeout(ini._t);ini._t=setTimeout(ini,200)})})();

/* revelação: conteúdo nunca depende só da animação.
   - observa também os .rv criados depois (JS de cada página injeta cartões);
   - ao parar de rolar, revela tudo o que já ficou para trás (salto de âncora, rolagem rápida);
   - sem IntersectionObserver, tudo aparece de imediato. */
(function(){var todos=function(r){return [].slice.call((r||document).querySelectorAll('.rv:not(.in)'))};
 if(!('IntersectionObserver' in window)){todos().forEach(function(e){e.classList.add('in')});return}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -4% 0px'});
 var vistos=new WeakSet();function obs(r){todos(r).forEach(function(e){if(!vistos.has(e)){vistos.add(e);io.observe(e)}});if(r&&r.classList&&r.classList.contains('rv')&&!r.classList.contains('in')&&!vistos.has(r)){vistos.add(r);io.observe(r)}}
 obs();
 if(window.MutationObserver)new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)obs(n)})})}).observe(document.body,{childList:true,subtree:true});
 var t;function varre(){todos().forEach(function(e){var q=e.getBoundingClientRect();if(q.bottom<0||q.top<innerHeight*.96&&q.bottom>0){e.classList.add('in');io.unobserve(e)}})}
 addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(varre,140)},{passive:true});addEventListener('load',function(){setTimeout(varre,600)});addEventListener('hashchange',function(){setTimeout(varre,300)})})();

/* reflexo que segue o cursor: só camada alta, só vidros visíveis (rastreados por IntersectionObserver) */
var pe=null,pend=false,visLg=new Set();
if('IntersectionObserver' in window){var ioLg=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)visLg.add(e.target);else visLg.delete(e.target)})});document.querySelectorAll('.lg').forEach(function(e){ioLg.observe(e)})}
document.addEventListener('pointermove',function(e){if(window.VLQ&&VLQ.tier!=='alta')return;pe=e;if(!pend){pend=true;requestAnimationFrame(function(){pend=false;if(!movimento||!pe)return;
 visLg.forEach(function(el){var r=el.getBoundingClientRect();
  el.style.setProperty('--mx',Math.max(-20,Math.min(120,(pe.clientX-r.left)/r.width*100))+'%');el.style.setProperty('--my',Math.max(-20,Math.min(120,(pe.clientY-r.top)/r.height*100))+'%');
  el.style.setProperty('--ang',(Math.atan2(pe.clientY-(r.top+r.height/2),pe.clientX-(r.left+r.width/2))*180/Math.PI+90)+'deg')})})}},{passive:true});

/* menu flutuante genérico */
document.querySelectorAll('[data-menu]').forEach(function(b){var m=document.getElementById(b.dataset.menu);
 function ab(x){m.classList.toggle('on',x);b.setAttribute('aria-expanded',x);m.setAttribute('aria-hidden',!x)}
 b.addEventListener('click',function(e){e.stopPropagation();ab(!m.classList.contains('on'))});
 document.addEventListener('click',function(e){if(!m.contains(e.target))ab(false)});addEventListener('keydown',function(e){if(e.key==='Escape'){ab(false)}});
 m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();ab(false)})})});

/* controles do protótipo */
var rtb=document.getElementById('prt'),rmb=document.getElementById('prm');rtb&&rtb.setAttribute('aria-pressed','true');
rtb&&rtb.addEventListener('click',function(){var on=body.classList.toggle('rt');rtb.setAttribute('aria-pressed',on);refazer()});
rmb&&rmb.addEventListener('click',function(){var on=body.classList.toggle('rm');rmb.setAttribute('aria-pressed',on);movimento=!on&&!mqRM.matches;if(on)document.querySelectorAll('.waves svg').forEach(function(s){s.style.animation='none'});else document.querySelectorAll('.waves svg').forEach(function(s){s.style.animation=''})});

/* 3D do hero */
var cv=document.getElementById('hero3d');if(cv&&window.VLG3D){var o=JSON.parse(cv.dataset.cfg||'{}');window.VLG3D.init(cv,o)}
})();
/* lente arrastável */
(function(){document.querySelectorAll('.arrasta').forEach(function(l){var leito=l.parentElement,dx=0,dy=0,on=false;
 l.addEventListener('pointerdown',function(e){on=true;var r=l.getBoundingClientRect();dx=e.clientX-r.left;dy=e.clientY-r.top;l.setPointerCapture(e.pointerId)});
 l.addEventListener('pointermove',function(e){if(!on)return;var d=leito.getBoundingClientRect();l.style.left=Math.max(0,Math.min(d.width-l.offsetWidth,e.clientX-d.left-dx))+'px';l.style.top=Math.max(0,Math.min(d.height-l.offsetHeight,e.clientY-d.top-dy))+'px'});
 l.addEventListener('pointerup',function(){on=false});l.tabIndex=0;
 l.addEventListener('keydown',function(e){var s=24,x=l.offsetLeft,y=l.offsetTop;if(e.key==='ArrowLeft')x-=s;else if(e.key==='ArrowRight')x+=s;else if(e.key==='ArrowUp')y-=s;else if(e.key==='ArrowDown')y+=s;else return;e.preventDefault();l.style.left=Math.max(0,Math.min(leito.offsetWidth-l.offsetWidth,x))+'px';l.style.top=Math.max(0,Math.min(leito.offsetHeight-l.offsetHeight,y))+'px'})})})();
/* prévia deslizante das frentes (conceito C) */
(function(){var lista=document.getElementById('lista-fr'),pv=document.getElementById('previa');if(!lista||!pv)return;
 var rows=[].slice.call(lista.querySelectorAll('.lin'));
 function mover(r){rows.forEach(function(x){x.classList.toggle('on',x===r)});var lr=lista.getBoundingClientRect(),rr=r.getBoundingClientRect();pv.style.transform='translateY('+(rr.top-lr.top+rr.height/2-pv.offsetHeight/2)+'px)';
  pv.querySelectorAll('.pg').forEach(function(g){g.classList.toggle('on',g.dataset.k===r.dataset.k)})}
 rows.forEach(function(r){r.addEventListener('pointerenter',function(){mover(r)});r.addEventListener('focusin',function(){mover(r)})});
 addEventListener('resize',function(){var a=lista.querySelector('.lin.on')||rows[0];mover(a)});setTimeout(function(){mover(rows[0])},200);})();
