import {testVideo} from './media.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
export async function recordYear(page,dir){
  await page.evaluate(()=>sky88.edit({globalSnow:true}));
  await page.waitForFunction(()=>sky88.allSnow);
  const {video,days}=await page.evaluate(async()=>{
    const stream=survey.canvas.captureStream(20),chunks=[],days=[];
    const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1700000});
    rec.ondataavailable=e=>chunks.push(e.data);
    const finished=new Promise(resolve=>rec.onstop=resolve);
    rec.start();
    for(let day=0;day<=365;day++){
      const ms=Date.UTC(2026,2,1+day,6);
      sky88.seek(ms);
      for(let i=0;sky88.ms!==ms;i++){
        if(i>120)throw Error('Calendar stopped at '+day);
        await new Promise(requestAnimationFrame);
      }
      const {season,kind,cover}=road83.car.climate;
      days.push({ms,season,kind,cover});
      await new Promise(resolve=>setTimeout(resolve,40));
    }
    rec.stop();await finished;stream.getTracks().forEach(t=>t.stop());
    const video=await new Promise(resolve=>{
      const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob(chunks));
    });
    return {video,days};
  });
  testVideo(dir+'/year.webm',Buffer.from(video,'base64'));
  writeFileSync(dir+'/days.json',JSON.stringify(days));
  assert.deepEqual(days.map(d=>d.season).filter((s,i)=>s!==days[i-1]?.season),[0,1,2,3,0]);
  assert.ok(days.some(d=>d.kind==='rain')&&days.some(d=>d.cover>0));
}
