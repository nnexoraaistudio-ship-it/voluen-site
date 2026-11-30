(function(){
  var links=document.querySelectorAll('.indice a');if(!links.length||!('IntersectionObserver' in window))return;
  var mapa={};links.forEach(function(a){mapa[a.getAttribute('href').slice(1)]=a});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.remove('on')});var a=mapa[e.target.id];if(a)a.classList.add('on')}})},{rootMargin:'-20% 0px -70% 0px'});
  document.querySelectorAll('.texto-ed section').forEach(function(s){io.observe(s)});
})();
