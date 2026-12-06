const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const out='/home/user/blender/out/ov';fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file:///home/user/producao/filme/overlay.html');await p.waitForFunction('window.pronto');await p.waitForTimeout(400);
for(let i=0;i<1080;i++){await p.evaluate(t=>render(t),i/24);await p.screenshot({path:`${out}/o${String(i).padStart(4,'0')}.png`,omitBackground:true});}
await b.close();console.log('ok')})()
