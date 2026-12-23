import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5587,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1280,height:800}});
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
  page.setDefaultTimeout(15000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.haiVan);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.keyboard.press('m');
  await page.locator('.world-places').selectOption('hv-summit');
  await page.keyboard.press('Escape');
  await page.locator('.gps-distance').waitFor();
  const shot=async (name,x,z,yaw,view='chase')=>{
    await page.evaluate(({x,z,yaw,view})=>{
      const {car,setView}=inspectRoad;
      Object.assign(car,{x,z,yaw,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,18,3)-car.datClock*90000});
      setView(view);
    },{x,z,yaw,view});
    await page.waitForFunction(v=>inspectRoad.view===v,view);
    await page.waitForTimeout(850);
    await testShot(page,{path:'/tmp/hv-'+name+'.png'});
  };
  await shot('summit',480,-1170,0);
  await shot('coast',408,-1158,-Math.PI/2);
  await shot('portal',65,-798,-Math.PI/2);
  for(const view of ['driver','cabin','chase','overhead','side','front']){
    await shot(view,284,-798,-Math.PI/2,view);
    assert.equal(await page.evaluate(()=>inspectRoad.car.roads.shade),1);
  }
  await shot('bay',312,-798,-Math.PI/2);
  await shot('reverse',792,-802,Math.PI/2);
  await shot('out',869,-798,-Math.PI/2);
  assert.equal(await page.evaluate(()=>inspectRoad.car.roads.shade),0);
  assert.deepEqual(errors,[]);
  console.log('Hai Van passed');
}finally{await browser?.close();await server.close()}
