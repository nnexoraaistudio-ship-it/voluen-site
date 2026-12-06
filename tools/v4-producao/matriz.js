const {chromium,firefox,webkit}=require('playwright');const fs=require('fs');
const out='/home/user/producao/res';fs.mkdirSync(out,{recursive:true});
const W=[320,375,390,768,1024,1440,1920],URL='http://localhost:8099/';
(async()=>{const R={navegadores:{}};
for(const [nome,tipo] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]){
 let b;try{b=await tipo.launch()}catch(e){R.navegadores[nome]={indisponivel:String(e).split('\n')[0]};continue}
 const r=R.navegadores[nome]={larguras:{}};
 for(const w of (nome==='chromium'?W:[390,1440])){
  const ctx=await b.newContext({viewport:{width:w,height:w<700?800:900},hasTouch:w<800});const p=await ctx.newPage();
  const erros=[],falhas=[];p.on('console',m=>{if(m.type()==='error')erros.push(m.text())});p.on('pageerror',e=>erros.push(String(e)));p.on('requestfailed',q=>falhas.push(q.url()));p.on('response',x=>{if(x.status()>=400)falhas.push(x.status()+' '+x.url())});
  await p.goto(URL);await p.waitForTimeout(2200);
  const m=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h1:document.querySelector('h1').getBoundingClientRect().toJSON(),video:!!document.querySelector('#v4-palco video'),playing:(()=>{const v=document.querySelector('#v4-palco video');return v?!v.paused:null})()}));
  r.larguras[w]={overflowX:m.sw>m.cw,h1:Math.round(m.h1.width)+'x'+Math.round(m.h1.height),video:m.video,tocando:m.playing,erros,falhas};
  if(nome==='chromium'||w===390||w===1440){await p.screenshot({path:`${out}/${nome}-${w}-topo.png`})}
  if(nome==='chromium'){const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=450){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(90)}await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);await p.screenshot({path:`${out}/${nome}-${w}-completa.png`,fullPage:true});}
  await ctx.close();}
 await b.close();}
// chromium: movimento, teclado, redução, sem vídeo, rede lenta simulada
const b=await chromium.launch();
{const ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const p=await ctx.newPage();await p.goto(URL);await p.waitForTimeout(1500);
 R.reduceMotion=await p.evaluate(()=>({data:document.documentElement.dataset.motion,pausado:document.getElementById('v4-mov').getAttribute('aria-pressed'),palavrasAcesas:[...document.querySelectorAll('.v4-palavras .w')].every(w=>w.classList.contains('on')),video:(()=>{const v=document.querySelector('#v4-palco video');return v?!v.paused:'sem video'})()}));await ctx.close()}
{const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();await p.goto(URL);await p.waitForTimeout(2000);
 await p.focus('#v4-mov');await p.keyboard.press('Enter');await p.waitForTimeout(500);
 R.botaoTeclado=await p.evaluate(()=>({data:document.documentElement.dataset.motion,pressed:document.getElementById('v4-mov').getAttribute('aria-pressed'),videoPausado:document.querySelector('#v4-palco video')?.paused}));
 // ordem de foco: primeiros 14 itens
 await p.goto(URL);const foco=[];for(let i=0;i<16;i++){await p.keyboard.press('Tab');foco.push(await p.evaluate(()=>{const e=document.activeElement;return (e.tagName+' '+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,28))}))}R.foco=foco;await ctx.close()}
{// sem JS
 const ctx=await b.newContext({viewport:{width:1440,height:900},javaScriptEnabled:false});const p=await ctx.newPage();await p.goto(URL);await p.waitForTimeout(500);
 R.semJS=await p.evaluate(()=>({h1:document.querySelector('h1').innerText,visivelDepoisCapa:getComputedStyle(document.querySelector('.v4-grande')).opacity}));await p.screenshot({path:out+'/sem-js-topo.png'});await ctx.close()}
{// vídeo bloqueado (falha de recurso)
 const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();await p.route('**/media/abertura-*',r=>r.abort());await p.goto(URL);await p.waitForTimeout(2000);
 R.semVideo=await p.evaluate(()=>({h1:!!document.querySelector('h1'),poster:!!document.querySelector('.v4-palco img'),video:!!document.querySelector('#v4-palco video')}));await p.screenshot({path:out+'/sem-video-topo.png'});await ctx.close()}
{// medição de recursos e CLS/LCP laboratório
 const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2});const p=await ctx.newPage();let bytes={js:0,css:0,img:0,media:0,font:0,html:0};
 p.on('response',async r=>{try{const t=r.headers()['content-type']||'';const l=(await r.body()).length;if(t.includes('javascript'))bytes.js+=l;else if(t.includes('css'))bytes.css+=l;else if(t.includes('image'))bytes.img+=l;else if(t.includes('video'))bytes.media+=l;else if(t.includes('font'))bytes.font+=l;else if(t.includes('html'))bytes.html+=l}catch(e){}});
 await p.addInitScript(()=>{window.__m={cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__m.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{const e=l.getEntries().pop();__m.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})});
 await p.goto(URL);await p.waitForTimeout(3500);R.lab390={bytes,m:await p.evaluate(()=>__m)};await ctx.close()}
await b.close();fs.writeFileSync(out+'/matriz.json',JSON.stringify(R,null,1));console.log(JSON.stringify(R,null,1).slice(0,6000))})()
