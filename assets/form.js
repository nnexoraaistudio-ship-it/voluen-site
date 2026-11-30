if(location.search.indexOf('enviado=1')>-1){var o=document.getElementById('ok');if(o)o.hidden=false}

var t0=Date.now();
(function(){
  var f=document.querySelector('form.form');if(!f||!window.fetch)return;
  f.addEventListener('submit',function(e){
    e.preventDefault();
    // Ajuda de usabilidade e filtro básico de robôs. NÃO é proteção de segurança: o navegador pode ser contornado.
    var msg=(f.querySelector('[name=Mensagem]')||{}).value||'';
    if(Date.now()-t0<4000||(msg.match(/https?:\/\//gi)||[]).length>2){document.getElementById('erro').hidden=false;return}
    var b=document.getElementById('enviar'),ok=document.getElementById('ok'),er=document.getElementById('erro');
    ok.hidden=true;er.hidden=true;b.disabled=true;b.textContent='Enviando...';
    var d={};new FormData(f).forEach(function(v,k){d[k]=v});
    fetch(f.action.replace('formsubmit.co/','formsubmit.co/ajax/'),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)})
      .then(function(r){return r.json()})
      .then(function(j){if(j&&(j.success===true||j.success==='true')){f.reset();cid_reset();ok.hidden=false;ok.scrollIntoView({behavior:'smooth',block:'center'})}else{er.hidden=false}})
      .catch(function(){er.hidden=false})
      .then(function(){b.disabled=false;b.textContent='Enviar mensagem'});
  });
})();

var cid_reset=function(){};
(function(){
  var tel=document.getElementById('tel');
  if(tel)tel.addEventListener('input',function(){
    var d=tel.value.replace(/\D/g,'').slice(0,11),r=d;
    if(d.length>2)r='('+d.slice(0,2)+') '+d.slice(2,d.length>10?7:6)+(d.length>(d.length>10?7:6)?'-'+d.slice(d.length>10?7:6):'');
    else if(d.length>0)r='('+d;
    tel.value=r;
  });
  function norm(t){return t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
  function combo(box,onPick){
    var inp=box.querySelector('.ci'),hid=box.querySelector('input[type=hidden]'),ul=box.querySelector('.op'),items=[],ativo=-1,vis=[];
    function fecha(){ul.hidden=true;inp.setAttribute('aria-expanded','false');ativo=-1}
    function pinta(){
      var q=norm(inp.value);
      vis=items.filter(function(it){return !q||norm(it.l).indexOf(q)>-1||(it.v.length===2&&norm(it.v)===q)});
      ul.innerHTML='';
      if(!vis.length){var e=document.createElement('li');e.className='vazio';e.textContent='Nenhum resultado';ul.appendChild(e)}
      vis.forEach(function(it,n){var li=document.createElement('li');li.textContent=it.l;li.setAttribute('role','option');
        li.addEventListener('mousedown',function(ev){ev.preventDefault();escolhe(it)});ul.appendChild(li)});
      ul.hidden=false;inp.setAttribute('aria-expanded','true');
    }
    function escolhe(it){hid.value=it.v;inp.value=it.l;inp.setCustomValidity('');fecha();if(onPick)onPick(it.v)}
    function marca(){Array.prototype.forEach.call(ul.querySelectorAll('li'),function(li,n){li.classList.toggle('on',n===ativo)});var a=ul.children[ativo];if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest'})}
    inp.addEventListener('focus',function(){if(items.length)pinta()});
    inp.addEventListener('click',function(){if(items.length&&ul.hidden)pinta()});
    inp.addEventListener('input',function(){hid.value='';inp.setCustomValidity(inp.value?'Escolha uma opção da lista.':'');if(onPick)onPick('');ativo=-1;if(items.length)pinta()});
    inp.addEventListener('keydown',function(ev){
      if(ev.key==='ArrowDown'){ev.preventDefault();if(ul.hidden)pinta();ativo=Math.min(ativo+1,vis.length-1);marca()}
      else if(ev.key==='ArrowUp'){ev.preventDefault();ativo=Math.max(ativo-1,0);marca()}
      else if(ev.key==='Enter'&&!ul.hidden){ev.preventDefault();if(vis[ativo])escolhe(vis[ativo]);else if(vis.length===1)escolhe(vis[0])}
      else if(ev.key==='Escape'){fecha()}
    });
    inp.addEventListener('blur',function(){
      if(!hid.value&&inp.value){var q=norm(inp.value),m=items.filter(function(it){return norm(it.l)===q||norm(it.v)===q});if(m.length===1){escolhe(m[0]);return}}
      if(!hid.value){inp.value='';inp.setCustomValidity('')}
      fecha();
    });
    return {set:function(l){items=l;hid.value='';inp.value='';inp.disabled=false},reset:function(t){items=[];hid.value='';inp.value='';inp.disabled=true;inp.placeholder=t;fecha()},inp:inp};
  }
  var cache={},cid;
  var ufs=[["AC","Acre"],["AL","Alagoas"],["AP","Amapá"],["AM","Amazonas"],["BA","Bahia"],["CE","Ceará"],["DF","Distrito Federal"],["ES","Espírito Santo"],["GO","Goiás"],["MA","Maranhão"],["MT","Mato Grosso"],["MS","Mato Grosso do Sul"],["MG","Minas Gerais"],["PA","Pará"],["PB","Paraíba"],["PR","Paraná"],["PE","Pernambuco"],["PI","Piauí"],["RJ","Rio de Janeiro"],["RN","Rio Grande do Norte"],["RS","Rio Grande do Sul"],["RO","Rondônia"],["RR","Roraima"],["SC","Santa Catarina"],["SP","São Paulo"],["SE","Sergipe"],["TO","Tocantins"]].map(function(a){return {v:a[0],l:a[1]}});
  var cuf=combo(document.getElementById('c-uf'),function(u){
    if(!cid)return;
    if(!u){cid.reset('Escolha o estado primeiro');return}
    cid.reset('Carregando cidades...');
    if(cache[u]){cid.set(cache[u]);cid.inp.placeholder='Digite ou escolha';return}
    if(!window.fetch)return;
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados/'+u+'/municipios?orderBy=nome')
      .then(function(r){return r.json()})
      .then(function(j){cache[u]=j.map(function(m){return {v:m.nome,l:m.nome}});cid.set(cache[u]);cid.inp.placeholder='Digite ou escolha'})
      .catch(function(){cid.reset('Não foi possível carregar. Escolha o estado de novo.')});
  });
  cid=combo(document.getElementById('c-cid'));
  cid_reset=function(){cid.reset('Escolha o estado primeiro')};
  cuf.set(ufs);cuf.inp.placeholder='Digite ou escolha';
})();
