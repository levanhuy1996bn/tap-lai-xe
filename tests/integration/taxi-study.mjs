import {testShot,testVideo} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome'});
const dir='docs/phase-85/';
try{
  const p=await browser.newPage({viewport:{width:1080,height:640}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,140))});
  p.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,280))}});
  await p.goto('http://localhost:5173/tests/integration/taxi-study.html');
  await p.waitForFunction(()=>window.cabView,null,{timeout:15000});
  const clip=p.evaluate(async()=>{
    const stream=document.querySelector('canvas').captureStream(24),chunks=[];
    const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2100000});
    rec.ondataavailable=e=>chunks.push(e.data);
    const done=new Promise(resolve=>rec.onstop=resolve);
    const times=[];
    function frame(t){times.push(t);if(cabView.time<18)requestAnimationFrame(frame)}
    requestAnimationFrame(frame);
    window.play=true;rec.start();
    await new Promise(resolve=>setTimeout(resolve,18400));rec.stop();await done;
    stream.getTracks().forEach(t=>t.stop());
    const reader=new FileReader();
    const data=new Promise(resolve=>reader.onload=()=>resolve(reader.result.split(',')[1]));
    reader.readAsDataURL(new Blob(chunks));
    const dt=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
    return {data:await data,fps:(times.length-1)*1000/(times.at(-1)-times[0]),p95:dt[Math.floor(dt.length*.95)]};
  });
  for(const t of [1,3.7,6.4,9,12.4,17]){
    await p.waitForFunction(t=>cabView.time>=t,t);
    await testShot(p,{path:dir+t+'.jpg'});
  }
  const {data,...metrics}=await clip;
  metrics.seat=await p.evaluate(()=>window.seatCheck);
  console.log(metrics);
  assert.ok(metrics.seat.samples>5&&metrics.seat.minLimb>.2&&metrics.seat.maxLimb<.59);
  assert.ok(metrics.seat.roof<1.62&&Math.abs(metrics.seat.hip-.58)<.01);
  testVideo(dir+'journey.webm',Buffer.from(data,'base64'));
  writeFileSync(dir+'metrics.json',JSON.stringify(metrics,null,2));
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
