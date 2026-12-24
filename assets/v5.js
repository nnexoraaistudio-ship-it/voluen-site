(function(){
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('rm');
/* vídeos pequenos só carregam e tocam quando aparecem na tela */
var vs=[].slice.call(document.querySelectorAll('video[data-src]'));
if(matchMedia('(max-width:720px)').matches){vs=[]}
if('IntersectionObserver' in window&&!rm){var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
 if(e.isIntersecting){if(!v.src){v.src=v.dataset.src}v.play&&v.play().catch(function(){})}else{v.pause&&v.pause()}})},{threshold:.25});
 vs.forEach(function(v){io.observe(v)})}
/* história do Alerta: a rolagem troca o passo e a tela */
var st=document.querySelector('.v5-story');if(!st||rm)return;
var li=st.querySelectorAll('.v5-steps li'),im=st.querySelectorAll('.v5-tela img'),at=-1,tk=false;
function up(){tk=false;var r=st.getBoundingClientRect(),t=Math.min(.999,Math.max(0,-r.top/(r.height-innerHeight))),i=Math.floor(t*li.length);
 if(i===at)return;at=i;li.forEach(function(e,k){e.classList.toggle('on',k===i)});im.forEach(function(e,k){e.classList.toggle('on',k===i)})}
addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(up)}},{passive:true});up()})();
