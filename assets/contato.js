(function(){
  var links=document.querySelectorAll('.perfis a'),txt=document.querySelectorAll('.perfil-txt'),sel=document.getElementById('f-assunto');
  var mapa={gestor:'necessidade',empresa:'necessidade',instituicao:'institucional',parceiro:'parceria',demonstracao:'demonstracao'};
  var tipo={gestor:'Prefeitura ou órgão público',empresa:'Empresa',instituicao:'Instituição (universidade, ONG, etc.)'};
  function mostra(p,preenche){
    if(!mapa[p])p='geral';
    txt.forEach(function(t){t.hidden=t.getAttribute('data-p')!==p});
    links.forEach(function(a){var on=a.getAttribute('data-p')===p;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    if(preenche&&mapa[p]){
      if(sel)sel.value=mapa[p];
      var t=document.querySelector('select[name=Tipo]');
      if(t&&tipo[p])t.value=tipo[p];
    }
  }
  var q=new URLSearchParams(location.search).get('perfil');
  mostra(q,true);
  links.forEach(function(a){a.addEventListener('click',function(e){
    e.preventDefault();var p=a.getAttribute('data-p');
    history.replaceState(null,'','?perfil='+p+'#formulario');
    mostra(p,true);
    var f=document.getElementById('formulario');if(f&&f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'start'});
  })});
})();
