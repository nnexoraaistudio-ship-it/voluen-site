const {chromium}=require('playwright');
(async()=>{const [url,out,w,h,full,...scr]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push(String(e)));
await p.goto(url);await p.waitForTimeout(2500);
if(full==='full'){ // rolar para disparar revelações
 const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=500){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(120)}await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);
 await p.screenshot({path:out+'.png',fullPage:true});}
else{for(const s of scr){await p.evaluate(y=>scrollTo(0,y),+s);await p.waitForTimeout(900);await p.screenshot({path:`${out}-${s}.png`});}}
console.log('erros:',JSON.stringify(errs));await b.close()})()
