import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5617,hmr:false}});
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
        const bulbs=scene.getObjectByName('city-lights');
        if(bulbs)window.cityCount=bulbs.visible?bulbs.geometry.drawRange.count:0;
        const {x,y,z,eye,aim}=window.parishCamera;
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        camera.lookAt(x+(window.parishCamera.offset??0),y+aim,z+(window.parishCamera.depth??0));
        camera.fov=52;
      }
      camera.zoom = photo`)});
  });
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.addStyleTag({content:'body *{visibility:hidden!important} .dat-viewport canvas[data-engine]{visibility:visible!important}'});
  const canvas=page.locator('.dat-viewport canvas[data-engine]').first();
  await page.keyboard.press('Shift');
  async function shot(name,x,z,eye,aim,offset=0,depth=0,hour=20){
    await page.evaluate(({x,z,eye,aim,offset,depth,hour})=>{
      const {car,route}=inspectRoad;
      const y=route.heightAt(x,z);
      window.parishCamera={x,y,z,eye,aim,offset,depth};
      window.cityCount=-1;
      Object.assign(car,{x:x+11,z:z+6,yaw:0,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,24,hour-7)-car.datClock*90000});
    },{x,z,eye,aim,offset,depth,hour});
    await page.waitForTimeout(1550);
    await testShot(canvas,{path:'/tmp/noel-city-'+name+'.png'});
    const count=await page.evaluate(()=>window.cityCount);
    console.log(name,count);
    assert.ok(hour===10?count===0:count>0&&count<=15000);
  }
  await shot('plaza',-415,250,[-26,8,19],8);
  await shot('avenue',-370,250,[33,2.8,1],5,-43);
  await shot('showroom',377.83,-17,[2,2.1,9],2);
  await shot('staff',377.83,-17,[-1.6,1.6,.7],1.41,-2.92,-1.5);
  await shot('home',386.89,-111.9,[3.8,2.45,7],2.26);
  await shot('street',65,0,[21,2.4,1],4,-32);
  await shot('day',-415,250,[-26,8,19],8,0,0,10);
  assert.deepEqual(errors,[]);
}finally{await browser?.close();await server.close()}
