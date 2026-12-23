import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5653,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1100,height:800}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',christmas:true,adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([\s\S]*?\n  \}\);/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  await page.route('**/src/grotto-landscape.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('target.pixels.value = uniforms.pixels.value;',`
      target.pixels.value = uniforms.pixels.value;
      window.grottoWater=water.current?.uniforms;
      window.grottoLights=lights.current?.uniforms;`)});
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
    await page.waitForTimeout(950);
    const canvas=await page.locator('.dat-viewport canvas[data-engine]').first().boundingBox();
    await testShot(page,{clip:canvas,
      path:'test-results/'+(process.env.GROTTO_DOCS||'phase-61.10')+'/'+name+'.jpg',quality:90});
    console.log(name);
  };
  for(const id of ids){
    if(process.env.PARISHES&&!process.env.PARISHES.split(',').includes(id))continue;
    await page.evaluate(id=>{
      const {car,route}=inspectRoad;
      const site=route.churches.find(p=>p.id===id),x=site.x,z=site.z-46;
      window.parishCamera={x,y:site.y,z,eye:[1.5,3.25,11],aim:3.6};
      Object.assign(car,{x:x+14,z:z+15,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,24,14,0)-car.datClock*90000});
    },id);
    await shot(id);
    if(process.env.DAYLIGHT){
      const first=await page.evaluate(()=>window.grottoWater?.time.value);
      await page.waitForFunction(t=>window.grottoWater?.time.value>t&&window.grottoLights?.pixels.value>0&&window.grottoWater.night.value===1,first,{timeout:4000});
    }
    if(process.env.DAYLIGHT){
      await page.evaluate(()=>{
        const {car}=inspectRoad;
        car.datStartedAt=Date.UTC(2026,11,24,3)-car.datClock*90000;
      });
      await shot(id+'-day');
      assert.equal(await page.evaluate(()=>window.grottoWater.night.value),0);
    }
  }
  await page.evaluate(()=>{
    const {car}=inspectRoad;
    car.datStartedAt=Date.UTC(2026,11,24,14,0)-car.datClock*90000;
    parishCamera.eye=[-3.7,2.1,9];
  });
  await shot('night');
  if(process.env.DAYLIGHT){
    await page.evaluate(()=>{parishCamera.eye=[.05,1.91,3.64];parishCamera.aim=1.33});
    await shot('nativity');
  }
  await page.evaluate(()=>{parishCamera.eye=[2,4.1,15];parishCamera.aim=2.35});
  await shot('prayer');
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
