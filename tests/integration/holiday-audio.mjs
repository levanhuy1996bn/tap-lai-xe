import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:5619,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]+'audio/credits.html');
  await page.mouse.click(5,5);
  const result=await page.evaluate(async()=>{
    const {streetAudio}=await import('/src/game/street-audio.js');
    const {parishAudio}=await import('/src/game/parish-audio.js');
    const ctx=new AudioContext();
    await ctx.resume();
    const scene={hour:20,settings:{ambientVolume:80,roadVolume:80},route:{district:true}};
    const car={x:-415,z:250,yaw:0,datClock:0};
    const street=streetAudio(ctx,ctx.destination,ctx.destination);
    let track;
    const connect=ctx.createMediaElementSource.bind(ctx);
    ctx.createMediaElementSource=el=>{track=el;return connect(el)};
    street.update(scene,car);
    const wait=()=>new Promise(resolve=>setTimeout(resolve,50));
    for(let i=0;i<100&&!(track.currentTime>0);i++)await wait();
    const playing=track.currentTime>0&&track.duration>140;
    scene.settings.christmas=false;
    street.update(scene,car);
    const parish=parishAudio(ctx,ctx.destination);
    const heard=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      heard.push(Math.round(this.buffer.duration));
      return start.apply(this,args);
    };
    car.parish={id:'anh-sao',x:car.x,z:car.z+10,width:8,open:1,time:1,waiting:true};
    for(const enabled of [true,false]){
      scene.settings.christmas=enabled;
      const n=heard.length;
      for(let i=0;i<60&&heard.length===n;i++){parish.update(scene,car);await wait()}
    }
    await ctx.close();
    return {playing,paused:track.paused,heard};
  });
  assert.deepEqual(result,{playing:true,paused:true,heard:[24,24]});
  console.log(result);
}finally{
  await browser?.close();
  await server.close();
}
