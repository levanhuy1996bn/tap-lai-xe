import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5599,hmr:false}});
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
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([^;]+;/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  // Fixed camera for comparing the same facade at two times without the HUD.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom = photo',`
      if(window.parishCamera){
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x,y+aim,z);
        camera.fov=52;
      }
      camera.zoom = photo`)});
  });
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  for(const id of ['anh-sao','an-binh','thien-an']){
    if(id!=='anh-sao'){
      await page.reload();
      await page.waitForFunction(()=>window.inspectRoad?.route.churches);
      await page.locator('.drive-loading').waitFor({state:'hidden'});
    }
    await page.keyboard.press('m');
    await page.locator('.world-places').selectOption(id);
    await page.keyboard.press('Escape');
    await page.locator('.gps-distance').waitFor();
    for(const night of [false,true]){
      await page.evaluate(({id,night})=>{
        const {car,route}=inspectRoad;
        const {x,y,z}=route.churches.find(p=>p.id===id);
        const tall=id==='anh-sao';
        window.parishCamera={x,y,z,eye:tall?[night?-7:9,9,37]:[10,7,31],aim:tall?13:6.5};
        Object.assign(car,{x:x+13,z:z+7.6,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,night?13:2)-car.datClock*90000});
      },{id,night});
      await page.waitForTimeout(1700);
      await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'/tmp/'+id+(night?'-night':'')+'.png'});
    }
    await page.evaluate(()=>{window.parishCamera=null});
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>inspectRoad.car.onFoot);
    await page.evaluate(id=>{
      const {car,route}=inspectRoad;
      const church=route.churches.find(p=>p.id===id);
      window.church=church;
      Object.assign(car.onFoot,{x:church.x,z:church.z+20,yaw:0,facing:0});
    },id);
    await page.waitForTimeout(400);
    await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'/tmp/'+id+'-walk.png'});
    await page.evaluate(()=>inspectRoad.car.onFoot.z=church.z+5.1);
    await page.keyboard.down('w');
    await page.waitForFunction(()=>church.open>.85);
    await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{path:'/tmp/'+id+'-door.png'});
    await page.waitForFunction(()=>inspectRoad.car.onFoot.z<church.z-1);
    await page.keyboard.up('w');
    await page.keyboard.down('s');
    await page.waitForFunction(()=>inspectRoad.car.onFoot.z>church.z+6);
    await page.keyboard.up('s');
    await page.waitForFunction(()=>church.open===0);
    console.log(id,'passed');
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
