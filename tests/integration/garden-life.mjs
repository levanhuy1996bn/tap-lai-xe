import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5653,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([\s\S]*?\n  \}\);/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  // Fixed camera for comparing the same facade at ten sites without the HUD.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom=photo',`
      if(window.parishCamera){
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x,y+aim,z);
        camera.fov=64;
      }
      camera.zoom=photo`)});
  });
  page.setDefaultTimeout(60000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const ids=await page.evaluate(()=>inspectRoad.route.churches.map(site=>site.id));
  assert.equal(ids.length,11);
  await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  const shot=async name=>{
    await page.waitForTimeout(750);
    await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{
      path:'test-results/phase-61.8/'+name+'.jpg',quality:90});
    console.log(name);
  };
  await page.evaluate(()=>{
    const {car,route}=inspectRoad,site=route.churches[0];
    Object.assign(car,{x:site.x+11,z:site.z+6,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,2)-car.datClock*90000});
  });
  await page.waitForTimeout(1500);
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  for(const id of ids){
    await page.evaluate(id=>{
      const {car,route}=inspectRoad,site=route.churches.find(c=>c.id===id);
      const bench=site.garden.benches.find(b=>b.x===25&&b.z===44);
      const x=site.x+bench.x,z=site.z+bench.z;
      Object.assign(car.onFoot,{x,z:z-1,yaw:0,facing:0});
      window.parishCamera={x,y:0,z,eye:[-3,1.6,-3.8],aim:1};
    },id);
    await page.waitForFunction(id=>inspectRoad.car.parish?.id===id,id);
    await page.keyboard.press('Enter');
    await page.waitForFunction(id=>inspectRoad.car.onFoot?.activity?.seat?.garden===id,id);
    if(id==='anh-sao')await shot('bench');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot?.activity);
    await page.evaluate(()=>{
      const site=inspectRoad.car.parish,f=site.garden.pools[1];
      window.parishCamera={x:site.x+f.x,y:0,z:site.z+f.z,eye:[-4,4.2,f.r+6],aim:1.26};
    });
    await shot(id);
    if(id==='anh-sao'){
      await page.evaluate(()=>Object.assign(parishCamera,{eye:[1.03,.59,2.13],z:parishCamera.z+5.68,aim:.31}));
      await shot('pigeons');
      await page.evaluate(()=>{
        const {car}=inspectRoad,site=car.parish;
        Object.assign(parishCamera,{z:site.z+32,eye:[-6,3.8,9.6],aim:1.65});
        car.datStartedAt=Date.UTC(2026,11,21,13)-car.datClock*90000;
      });
      await shot('night');
      await page.evaluate(()=>{const {car}=inspectRoad;car.datStartedAt=Date.UTC(2026,11,21,2)-car.datClock*90000});
    }
  }
  const peak=await page.evaluate(async()=>{
    const {gardenAudio}=await import('/src/game/garden-audio.js');
    const ctx=new OfflineAudioContext(2,48000,24000),{car,route}=inspectRoad;
    const mix=gardenAudio(ctx,ctx.destination);
    const site=car.parish,f=site.garden.pools[0];
    Object.assign(car.onFoot,{x:site.x+f.x,z:site.z+f.z+f.r+1});
    mix.update({route,settings:{ambientVolume:80}},car);
    const out=await ctx.startRendering();
    return Math.max(...out.getChannelData(0));
  });
  assert.ok(peak>.005&&peak<1);
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
