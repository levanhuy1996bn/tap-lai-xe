import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5651,hmr:false}});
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
        camera.lookAt(x+(window.offsetX||0),y+aim,z);
        camera.fov=49;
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
      path:'test-results/'+(process.env.SANCTUARY_DOCS||'phase-61.2')+'/'+name+'.jpg',quality:90});
    console.log(name);
  };
  await page.evaluate(async()=>{
    const {car,route}=inspectRoad,site=route.churches[0];
    const {stepParish}=await import('/src/game/parish.js');
    const {stepChurchDoors}=await import('/src/game/churches.js');
    Object.assign(car,{x:site.x-23,z:site.z+16,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,11)});
    car.datClock=0;
    window.advance=(time,x,z,eye)=>{
      while(car.datClock<time){
        car.datClock+=.05;
        stepParish(route,car,.05);
        stepChurchDoors(route,null,.05);
      }
      window.parishCamera={x:site.x+x,y:site.y,z:site.z+z,eye,aim:1};
      return site.traffic.map(v=>v.visible?[Math.round(v.pose.x),Math.round(v.pose.z)]:null);
    };
  });
  for(const [name,...args] of [['arrival',19.6,2,56,[6,3,-10]],['parking',47,14,6,[2,3,-9]],['departure',275,0,18,[12,6,13]]]){
    const positions=await page.evaluate(args=>advance(...args),args);
    console.log(positions);
    assert.equal(positions.length,4);
    await shot(name);
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
