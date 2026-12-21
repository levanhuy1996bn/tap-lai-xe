import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5615,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage();
  await page.route('**/preview.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
  await page.goto(server.resolvedUrls.local[0]+'preview.html');
  for(const id of ['anh-sao','an-binh','thien-an']){
    const {pcm,peak,tail,spoken,count}=await page.evaluate(async id=>{
      const {parishAudio}=await import('/src/game/parish-audio.js');
      const {default:homilies}=await import('/src/game/homilies.json');
      const rate=24000;
      const ctx=new OfflineAudioContext(2,rate*35,rate);
      const parts=homilies[id];
      for(const [i,part] of parts.entries()){
        const response=await fetch('/audio/homilies/'+id+'-'+i+'.mp3');
        const clip=await ctx.decodeAudioData(await response.arrayBuffer());
        if(clip.duration<part.cues.at(-1)[1]||clip.duration>part.length)throw Error(id+' '+i);
      }
      let started=false;
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){started=true;return start.apply(this,args)};
      const mix=parishAudio(ctx,ctx.destination);
      const car={parish:{id,x:0,z:0,open:0,width:6,time:24},x:0,z:-8,yaw:0};
      mix.update({settings:{ambientVolume:100,roadVolume:100,sermonVoice:false}},car);
      if(started)throw Error('Voice started while muted');
      for(let i=0;i<200&&!started;i++){
        mix.update({settings:{ambientVolume:100,roadVolume:100}},car);
        await new Promise(resolve=>setTimeout(resolve,15));
      }
      if(!started)throw Error('Voice did not start');
      const sound=await ctx.startRendering();
      if(car.parish.mouth===undefined)throw Error('Missing voice animation');
      mix.quiet();
      if(car.parish.mouth!==undefined)throw Error('Voice animation still active');
      const last=parts[0].cues.at(-1)[1];
      const frames=Math.floor((last+2.6)*rate);
      const raw=new Int16Array(frames*2);
      let peak=0,tail=0,spoken=0;
      for(let c=0;c<2;c++){
        const data=sound.getChannelData(c);
        for(let i=0;i<frames;i++){
          const x=data[i];
          peak=Math.max(peak,Math.abs(x));
          if(i/rate>last+.35)tail+=x*x;
          else spoken+=x*x;
          raw[i*2+c]=Math.round(x*32767);
        }
      }
      const bytes=new Uint8Array(raw.buffer);
      let pcm='';
      for(let i=0;i<bytes.length;i+=24000)pcm+=btoa(String.fromCharCode(...bytes.subarray(i,i+24000)));
      return {pcm,peak,tail,spoken,count:parts.length};
    },id);
    console.log({id,count,peak,tail,spoken});
    assert.ok(peak>.02&&peak<1&&tail>0&&tail<spoken*.01);
    await writeFile('/tmp/'+id+'.pcm',Buffer.from(pcm,'base64'));
  }
}finally{await browser?.close();await server.close()}
