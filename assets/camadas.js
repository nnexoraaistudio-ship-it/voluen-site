(function(){
  var c=document.getElementById('camadas');if(!c)return;
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function foco(n){if(n)c.setAttribute('data-foco',n);else c.removeAttribute('data-foco')}
  c.querySelectorAll('button[data-foco]').forEach(function(b){var n=b.getAttribute('data-foco');
    b.addEventListener('mouseenter',function(){foco(n)});b.addEventListener('focus',function(){foco(n)});
    b.addEventListener('mouseleave',function(){foco(0)});b.addEventListener('blur',function(){foco(0)});
    b.addEventListener('click',function(){foco(n)})});
  var sv=c.querySelector('svg');
  c.querySelectorAll('.cam-l[data-n]').forEach(function(g){g.addEventListener('pointerenter',function(){foco(g.getAttribute('data-n'))})});
  sv.addEventListener('pointerleave',function(){foco(0)});
  if(rm||matchMedia('(hover:none)').matches)return;
  var h=document.getElementById('topo');
  h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();
    c.style.setProperty('--tx',((e.clientX-r.left)/r.width-.5).toFixed(3));c.style.setProperty('--ty',((e.clientY-r.top)/r.height-.5).toFixed(3))});
  h.addEventListener('pointerleave',function(){c.style.setProperty('--tx',0);c.style.setProperty('--ty',0)});
})();
