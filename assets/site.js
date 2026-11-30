(function(){
  var n=document.getElementById('nav');
  function f(){n.classList.toggle('sol',window.scrollY>40)}
  f();addEventListener('scroll',f,{passive:true});
  var b=document.getElementById('menu-btn'),m=document.getElementById('menu-m');
  if(b&&m){
    function fecha(){m.hidden=true;b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Abrir menu');n.classList.remove('aberto')}
    b.addEventListener('click',function(){var abre=m.hidden;m.hidden=!abre;b.setAttribute('aria-expanded',abre);b.setAttribute('aria-label',abre?'Fechar menu':'Abrir menu');n.classList.toggle('aberto',abre)});
    m.addEventListener('click',function(e){if(e.target.tagName==='A')fecha()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){fecha();b.focus()}});
  }
  var els=document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('ok')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('ok');io.unobserve(e.target)}})},{threshold:.12});
  els.forEach(function(e){io.observe(e)});
})();
