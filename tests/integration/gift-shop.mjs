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
    await page.waitForTimeout(950);
    const canvas=await page.locator('.dat-viewport canvas[data-engine]').first().boundingBox();
    await testShot(page,{clip:canvas,
      path:'test-results/phase-60.7/'+name+'.jpg',quality:90});
    console.log(name);
  };
  for(const id of ids){
    if(process.env.PARISHES&&!process.env.PARISHES.split(',').includes(id))continue;
    await page.evaluate(id=>{
      const {car,route}=inspectRoad;
      const site=route.churches.find(p=>p.id===id),x=site.x-64,z=site.z+17;
      window.parishCamera={x,y:site.y,z,eye:[1,3.3,17],aim:2.9};
      Object.assign(car,{x:x+6,z:z+14,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,9,8)-car.datClock*90000});
    },id);
    await shot(id);
  }
  await page.evaluate(()=>Object.assign(parishCamera,{eye:[0,2,5.6],aim:1.45}));
  await shot('inside');
  await page.evaluate(()=>{window.shop=parishCamera;window.parishCamera=null});
  await page.addStyleTag({content:'.gift-counter,.gift-counter *{visibility:visible!important}'});
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  const move=(x,z)=>page.evaluate(([x,z])=>Object.assign(inspectRoad.car.onFoot,{x:shop.x+x,z:shop.z+z,yaw:0,facing:0}),[x,z]);
  await move(0,7);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>inspectRoad.car.onFoot.z<shop.z+4);
  await page.keyboard.up('w');
  await move(-3,2);
  await page.getByText('Chọn Nến thơm',{exact:false}).first().waitFor();
  await shot('select');
  await page.keyboard.press('Enter');
  await page.getByText('Bỏ chọn').first().waitFor();
  await move(0,-3);
  await page.locator('.gift-counter button').first().filter({hasText:'Thanh toán'}).waitFor();
  await shot('counter');
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life?.gifts?.['kito-vua:candle']);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance),595000);
  await shot('paid');
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
