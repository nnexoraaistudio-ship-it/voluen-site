(function(){
  var c=document.getElementById('camadas');if(!c)return;
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function foco(n){if(n)c.setAttribute('data-foco',n);else c.removeAttribute('data-foco')}
  c.querySelectorAll('button[data-foco]').forEach(function(b){var n=b.getAttribute('data-foco');
    b.addEventListener('mouseenter',function(){foco(n)});b.addEventListener('focus',function(){foco(n)});
    b.addEventListener('mouseleave',function(){foco(0)});b.addEventListener('blur',function(){foco(0)});
    b.addEventListener('click',function(){foco(n)})});
  // rótulos acompanham as camadas (flutuar, separar, inclinar)
  var lis=[].slice.call(c.querySelectorAll('.rotulos li')),pl=[1,2,3,4].reduce(function(o,n){o[n]=c.querySelector('.c'+n+' .pl');return o},{}),movel=matchMedia('(min-width:901px)'),vis=true,raf=0;
  function posiciona(){
    if(!movel.matches){lis.forEach(function(li){li.style.left='';li.style.top=''});return}
    var cr=c.getBoundingClientRect();
    lis.forEach(function(li){var n=li.firstChild.getAttribute('data-foco'),r=pl[n].getBoundingClientRect();
      li.style.left=(r.right-cr.left+52).toFixed(1)+'px';li.style.top=((r.top+r.bottom)/2-cr.top-10).toFixed(1)+'px'})}
  function loop(){posiciona();raf=vis&&!rm?requestAnimationFrame(loop):0}
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)loop()}).observe(c);
  addEventListener('resize',posiciona);movel.addEventListener&&movel.addEventListener('change',posiciona);
  loop();
  setTimeout(posiciona,1300);
  var sv=c.querySelector('svg');
  c.querySelectorAll('.cam-l[data-n]').forEach(function(g){g.addEventListener('pointerenter',function(){foco(g.getAttribute('data-n'))})});
  sv.addEventListener('pointerleave',function(){foco(0)});
  if(rm||matchMedia('(hover:none)').matches)return;
  var h=document.getElementById('topo');
  h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();
    c.style.setProperty('--tx',((e.clientX-r.left)/r.width-.5).toFixed(3));c.style.setProperty('--ty',((e.clientY-r.top)/r.height-.5).toFixed(3))});
  h.addEventListener('pointerleave',function(){c.style.setProperty('--tx',0);c.style.setProperty('--ty',0)});
})();
