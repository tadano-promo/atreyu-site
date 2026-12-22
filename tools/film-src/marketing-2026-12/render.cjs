const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');
const FPS=30,SEG=7,segs=process.argv.slice(2).map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8790/index.html',{waitUntil:'commit'});await p.waitForFunction(()=>window.ready,null,{timeout:300000});
for(const s of segs){const o=`out/s${s}.mp4`,tmp=`out/tmp_s${s}.mp4`;if(fs.existsSync(o))continue;
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',tmp],{stdio:['pipe','inherit','inherit']});const done=new Promise(r=>ff.on('close',r));
for(let i=0;i<Math.min(SEG,58-s*SEG)*FPS;i++){await p.evaluate(t=>window.draw(t),s*SEG+i/FPS);const j=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(j))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();if(await done===0){fs.renameSync(tmp,o);console.log('seg',s,new Date().toISOString())}}await b.close()})();
