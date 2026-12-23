import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5609,hmr:false}});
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
  // Fixed camera for comparing the same facade at eleven sites without the HUD.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom=photo',`
      if(window.parishCamera){
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x,y+aim,z);
        camera.fov=52;
      }
      camera.zoom=photo`)});
  });
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const ids=await page.evaluate(()=>inspectRoad.route.churches.map(site=>site.id));
  assert.equal(ids.length,11);
  await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  for(const id of ids){
    if(process.env.PARISHES&&!process.env.PARISHES.split(',').includes(id))continue;
    await page.evaluate(id=>{
      const {car,route}=inspectRoad;
      const {x,y,z}=route.churches.find(p=>p.id===id);
      const tall=['anh-sao','thanh-giuse','kito-vua','nam-dinh'].includes(id);
      const low=['la-vang','an-binh'].includes(id);
      window.parishCamera={x,y,z,eye:[-9,8,tall?40:low?28:34],aim:tall?13:low?7.8:10};
      Object.assign(car,{x:x+13,z:z+7.6,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,21,2)-car.datClock*90000});
    },id);
    await page.waitForTimeout(1200);
    await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{
      path:'test-results/'+(process.env.FACADE_DOCS||'phase-60.2')+'/'+id+'.jpg',quality:90});
    if(process.env.FACADE_DOCS){
      await page.evaluate(()=>{parishCamera.eye=[-26,22,6];parishCamera.aim=9});
      await page.waitForTimeout(600);
      await testShot(page.locator('.dat-viewport canvas[data-engine]').first(),{
        path:'test-results/'+process.env.FACADE_DOCS+'/'+id+'-roof.jpg',quality:90});
    }
    console.log(id);
  }
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
