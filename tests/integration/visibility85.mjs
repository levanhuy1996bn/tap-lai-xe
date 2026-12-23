import {testShot} from './media.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {initialProfile} from '../../src/game/career.js';
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({viewport:{width:1180,height:680}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text()))errors.push(m.text())});
  await page.goto('http://localhost:5173/');
  await page.locator('canvas').first().waitFor();
  await page.waitForTimeout(3000);
  console.log(await page.title());
  await page.evaluate(profile=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',weather:'rain',mirrors:true,christmas:false}));
  },{...initialProfile(),owned:['xforce'],vehicle:'xforce'});
  await page.route(/\/src\/(dat|dat-world)\.jsx(\?|$)/,async r=>{
    const response=await r.fetch();
    let body=await response.text();
    if(r.request().url().includes('/dat-world.jsx')){
      body="import {DAT_CARS as testCars} from '/src/dat-vehicle-types.js';\n"+body.replace(/session\.current\.datTraffic\.map\(/,
        "(window.trucks??=testCars.filter(v=>v.id==='dat-truck'||v.id==='dat-van').map(vehicle=>({vehicle,travel:0,speed:0,visible:false,x:0,z:0,yaw:0}))).map(");
      assert.ok(body.includes('window.trucks'));
    }else body=body.replace(/const session\s*=\s*useRef\(car\);/,'$& window.car85=car;window.cam85=setView;')
      .replace(/const weather = mode === "season"/,'const weather = true?"rain":mode === "season"');
    await r.fulfill({response,body});
  });
  await page.goto('http://localhost:5173/nghe-nghiep/tiep-tuc');
  await page.waitForFunction(()=>window.car85&&window.trucks?.length===2);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.evaluate(()=>{
    cam85('cabin');
    const start=performance.now();
    window.follow=()=>{
      const u=Math.min(1,(performance.now()-start)/6500),x=-393+26*u;
      Object.assign(car85,{x,z:247,yaw:-Math.PI/2,roadWet:1,gear:'P',speed:0,handbrake:true,datStartedAt:Date.UTC(2026,9,20,11)});
      for(const bot of trucks){
        const ahead=bot.vehicle.id==='dat-truck';
        Object.assign(bot,{visible:true,x:x+(ahead?10:30-u*38),z:ahead?247:243.5,yaw:(ahead?-1:1)*Math.PI/2,
          travel:u*26,braking:ahead,indicator:1});
      }
      if(u<1)requestAnimationFrame(follow);
    };
    follow();
  });
  for(const name of ['rain','passing','brake']){
    await page.waitForTimeout(1700);
    await testShot(page,{path:'docs/phase-85/'+name+'.jpg'});
  }
  console.log(await page.evaluate(()=>[car85.drivingWeather,trucks.map(b=>b.vehicle.id)]));
  assert.equal(await page.evaluate(()=>car85.drivingWeather),'rain');
  await page.evaluate(()=>{
    cam85('driver');
    const van=trucks.find(b=>b.vehicle.id==='dat-van');
    Object.assign(van,{x:car85.x-12,z:car85.z,yaw:car85.yaw});
  });
  await page.locator('.mirror-glass').first().waitFor();
  await page.waitForTimeout(1700);
  const shot=await page.screenshot({type:'png'});
  const mirrors=await page.evaluate(async data=>{
    const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+data)).blob());
    const canvas=document.createElement('canvas');
    canvas.width=bitmap.width;canvas.height=bitmap.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);
    return [...document.querySelectorAll('.mirror-glass')].slice(0,3).map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      const pixels=ctx.getImageData(x+width*.1,y+height*.1,width*.8,height*.8).data;
      let clipped=0,total=0;
      for(let i=0;i<pixels.length;i+=4){
        const light=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];
        total+=light;
        if(light>=250)clipped++;
      }
      return {mean:total*4/pixels.length,clippedFraction:clipped*4/pixels.length};
    });
  },shot.toString('base64'));
  console.log(mirrors);
  assert.equal(mirrors.length,3);
  assert.ok(mirrors.every(m=>m.mean>1&&m.clippedFraction<.1));
  writeFileSync('docs/phase-85/mirrors.json',JSON.stringify(mirrors,null,2));
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
