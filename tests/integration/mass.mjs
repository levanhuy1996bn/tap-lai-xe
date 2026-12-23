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
      path:'test-results/'+(process.env.MASS_DOCS||'phase-60.9')+'/'+name+'.jpg',quality:90});
    console.log(name);
  };
  await page.addStyleTag({content:'.mass-cue,.mass-cue *{visibility:visible!important}'});
  await page.evaluate(()=>{
    const {car,route}=inspectRoad;
    const site=route.churches.find(p=>p.id==='anh-sao');
    window.church=site;
    Object.assign(car,{x:site.x+14,z:site.z-31,yaw:0,gear:'P',speed:0});
    window.massTime=t=>car.datStartedAt=Date.UTC(2026,11,21,11,0)+(t-car.datClock)*90000;
    massTime(32);
  });
  await page.waitForTimeout(1700);
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  await page.evaluate(()=>Object.assign(inspectRoad.car.onFoot,{x:church.x+1.2,z:church.z-11.37,yaw:0,facing:0}));
  await page.waitForTimeout(900);
  await page.keyboard.press('Enter');
  await page.locator('.mass-cue').waitFor();
  await shot('seated');
  if(process.env.MASS_GESTURES){
    for(const [time,label,name] of [[19.94,'Làm dấu Thánh Giá','cross'],[151.6,'Chúc bình an','peace'],[218.15,'Phép lành cuối lễ','blessing']]){
      await page.evaluate(t=>massTime(t),time);
      await page.waitForFunction(label=>church.mass?.gesture?.label===label&&
        (inspectRoad.car.onFoot.activity?.rite?.cross?.amount>.6||inspectRoad.car.onFoot.activity?.rite?.bow>.3),label);
      await page.locator('.mass-cue').getByText(label,{exact:false}).waitFor();
      await shot(name);
    }
    assert.deepEqual(errors,[]);
  }else{
    await page.evaluate(()=>massTime(137));
    await page.waitForFunction(()=>inspectRoad.car.onFoot.activity?.rite?.kneel===1);
    await shot('kneeling');
    await page.evaluate(()=>massTime(171));
    await page.locator('.mass-cue button').waitFor();
    await shot('invitation');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>church.giving>.55);
    await shot('communion');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.activity?.procession&&church.received===church.service);
    await shot('return');
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.activity);
    assert.deepEqual(errors,[]);
  }
}finally{await browser?.close();await server.close()}
