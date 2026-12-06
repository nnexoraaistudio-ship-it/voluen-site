const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [w,h,fps,dur,out,cx,cy,esc]=process.argv.slice(2);const n=Math.round(+fps*+dur);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
await p.goto(`file:///home/user/producao/harness.html?w=${w}&h=${h}`);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-i','-','x.mp4'],{stdio:['pipe','inherit','inherit']});
const f=spawn('true');
const args=['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-i','-','-c:v','libx264rgb','-crf','0','-preset','ultrafast',out];
ff.kill();
const enc=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']});
const c=p.locator('#c');
for(let i=0;i<n;i++){await p.evaluate(([u,o])=>frame(u,o),[i/n,{cx:+cx,cy:+cy,esc:+esc}]);const buf=await c.screenshot({type:'png'});if(!enc.stdin.write(buf))await new Promise(r=>enc.stdin.once('drain',r));}
enc.stdin.end();await new Promise(r=>enc.on('close',r));await b.close();console.log('ok',n)})()
