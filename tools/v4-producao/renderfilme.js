const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [fps,dur,out,t0]=process.argv.slice(2);const n=Math.round(+fps*+dur);
const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file:///home/user/producao/filme/filme.html');await p.waitForFunction('window.pronto');await p.waitForTimeout(500);
if(out.endsWith('.png')){await p.evaluate(t=>render(t),+t0);await p.waitForTimeout(300);await p.screenshot({path:out});await b.close();return}
const enc=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-i','-','-c:v','libx264rgb','-crf','0','-preset','ultrafast',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<n;i++){await p.evaluate(t=>render(t),i/+fps);const buf=await p.screenshot({type:'png'});if(!enc.stdin.write(buf))await new Promise(r=>enc.stdin.once('drain',r));}
enc.stdin.end();await new Promise(r=>enc.on('close',r));await b.close();console.log('ok',n)})()
