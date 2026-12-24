(function(){
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('rm');
/* vídeos pequenos só carregam e tocam quando aparecem na tela */
var vs=[].slice.call(document.querySelectorAll('video[data-src]'));
var cel=matchMedia('(max-width:720px)').matches,cn=navigator.connection;
if(cn&&cn.saveData){vs=[]}
function fonte(v){var u=v.dataset.src;return cel?u.replace('-desktop','').replace('.mp4','-m.mp4'):u}
if('IntersectionObserver' in window&&!rm){var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
 if(e.isIntersecting){if(!v.getAttribute('src')){v.muted=true;v.setAttribute('playsinline','');v.src=fonte(v)}v.play&&v.play().catch(function(){})}else{v.pause&&v.pause()}})},{threshold:.15});
 vs.forEach(function(v){io.observe(v)})}
/* história do Alerta: a rolagem troca o passo e a tela */
var st=document.querySelector('.v5-story');if(!st||rm)return;
var li=st.querySelectorAll('.v5-steps li'),im=st.querySelectorAll('.v5-tela img'),at=-1,tk=false;
var cur=0,alvo=0,run=false,rm2=matchMedia('(max-width:860px)').matches;
function pinta(){var d=alvo-cur;cur+=d*.14;if(Math.abs(d)<.0005)cur=alvo;
 st.style.setProperty('--pr',cur.toFixed(4));var n=li.length,f=cur*n,i=Math.min(n-1,Math.floor(f));
 im.forEach(function(e,k){var o=(f-k-.5);e.style.setProperty('--dy',(Math.max(-1,Math.min(1,o))*-14).toFixed(2)+'px')});
 if(cur!==alvo)requestAnimationFrame(pinta);else run=false}
function up(){tk=false;var r=st.getBoundingClientRect(),t=Math.min(.999,Math.max(0,-r.top/(r.height-innerHeight))),i=Math.floor(t*li.length);
 alvo=t;if(!run&&!rm2){run=true;requestAnimationFrame(pinta)}
 if(i===at)return;at=i;li.forEach(function(e,k){e.classList.toggle('on',k===i)});im.forEach(function(e,k){e.classList.toggle('on',k===i)})}
addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(up)}},{passive:true});up()})();
