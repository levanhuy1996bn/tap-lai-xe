import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5256,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage();
  await page.goto(new URL('/robots.txt',server.resolvedUrls.local[0]).href);
  const levels=await page.evaluate(async()=>{
    const {streetAudio}=await import('/src/game/street-audio.js');
    async function sample(x,trafficVolume,emergency=false){
      const ctx=new OfflineAudioContext(2,44100,44100);
      const mixer=streetAudio(ctx,ctx.destination,ctx.destination);
      const car={x:0,z:0,datClock:2};
      if(emergency)car.datTraffic=[{x,z:0,vehicle:{emergency:true},visible:true}];
      else car.trafficHorn={x,z:0,at:2};
      const scene={settings:{trafficVolume},route:{},hour:12};
      mixer.update(scene,car);
      const data=(await ctx.startRendering()).getChannelData(0);
      return data.reduce((peak,v)=>Math.max(peak,Math.abs(v)),0);
    }
    return Promise.all([sample(6,100),sample(30,100),sample(6,0),sample(7,100,true),sample(60,100,true),sample(90,100,true),sample(7,0,true)]);
  });
  const [near,far,muted,siren,distant,outside,silent]=levels;
  assert.ok(near>far&&far>0&&muted===0);
  assert.ok(siren>distant&&distant>0&&outside===0&&silent===0);
  console.log('traffic audio ok',levels);
}finally{await browser?.close();await server.close()}
