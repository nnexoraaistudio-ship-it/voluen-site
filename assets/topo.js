(function(){
  var h=document.getElementById('topo'),f=h&&h.querySelector('.fig');
  if(!f||matchMedia('(prefers-reduced-motion:reduce)').matches||matchMedia('(hover:none)').matches)return;
  h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();
    f.style.setProperty('--px',((e.clientX-r.left)/r.width-.5).toFixed(3));f.style.setProperty('--py',((e.clientY-r.top)/r.height-.5).toFixed(3))});
  h.addEventListener('pointerleave',function(){f.style.setProperty('--px',0);f.style.setProperty('--py',0)});
})();
