(function(){
  var h=document.querySelector('header .visual');
  if(!h||matchMedia('(prefers-reduced-motion:reduce)').matches||matchMedia('(hover:none)').matches)return;
  var box=document.querySelector('header');
  box.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();
    h.style.setProperty('--px',((e.clientX-r.left)/r.width-.5).toFixed(3));h.style.setProperty('--py',((e.clientY-r.top)/r.height-.5).toFixed(3))});
})();
