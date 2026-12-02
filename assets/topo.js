(function(){
  var h=document.getElementById('topo'),f=h&&h.querySelector('.fig');
  if(!f||matchMedia('(prefers-reduced-motion:reduce)').matches||matchMedia('(hover:none)').matches)return;
  var pino=document.getElementById('pino');
  h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();
    f.style.setProperty('--px',((e.clientX-r.left)/r.width-.5).toFixed(3));f.style.setProperty('--py',((e.clientY-r.top)/r.height-.5).toFixed(3));
    if(pino){var b=pino.ownerSVGElement.getBoundingClientRect(),dx=e.clientX-(b.left+b.width*300/640),dy=e.clientY-(b.top+b.height*330/680),d=Math.hypot(dx,dy)||1,m=Math.min(d/6,10);
      pino.style.translate=(dx/d*m).toFixed(1)+'px '+(dy/d*m).toFixed(1)+'px'}});
  h.addEventListener('pointerleave',function(){f.style.setProperty('--px',0);f.style.setProperty('--py',0);if(pino)pino.style.translate='0 0'});
})();
