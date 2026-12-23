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
    await page.waitForTimeout(250);
    const canvas=await page.locator('.dat-viewport canvas[data-engine]').first().boundingBox();
    await testShot(page,{clip:canvas,
      path:'test-results/phase-60.8/'+name+'.jpg',quality:90});
    console.log(name);
  };
  await page.addStyleTag({content:'.shrine-action,.shrine-action *{visibility:visible!important}'});
  await page.evaluate(()=>{
    const {car,route}=inspectRoad;
    const site=route.churches.find(p=>p.id==='anh-sao');
    window.garden={x:site.x,z:site.z-46};
    Object.assign(car,{x:site.x+14,z:site.z-31,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,10,48)-car.datClock*90000});
  });
  await page.waitForTimeout(1800);
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  const move=(x,z)=>page.evaluate(([x,z])=>Object.assign(inspectRoad.car.onFoot,{x:garden.x+x,z:garden.z+z,yaw:0,facing:0}),[x,z]);
  await move(2.14,2.65);
  const button=page.locator('.shrine-action');
  await button.filter({hasText:'Thắp nến'}).waitFor();
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot.activity?.prayer?.reach>.45);
  await shot('light');
  await button.filter({hasText:'Nến đã sáng'}).waitFor();
  await move(-2.14,2.65);
  await button.filter({hasText:'Thắp nến'}).click();
  await page.waitForFunction(()=>inspectRoad.car.onFoot.activity?.prayer?.reach>.45);
  await shot('left');
  await button.filter({hasText:'Nến đã sáng'}).waitFor();
  await move(0,6);
  await button.filter({hasText:'Quỳ cầu nguyện'}).click();
  await page.waitForFunction(()=>inspectRoad.car.onFoot.activity?.prayer?.level===1);
  await shot('kneel');
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>!inspectRoad.car.onFoot.activity);
  assert.equal(await page.evaluate(()=>inspectRoad.route.churches.find(c=>c.id==='anh-sao').votives[1]),true);
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
