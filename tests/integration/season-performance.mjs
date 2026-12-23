import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5618,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const mobile of [true,false]){
  const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?3:1});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(mobile=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:mobile?'low':'normal',adaptive:true,autoGraphics:false,engineSound:true}));
  },mobile);
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([^;]+;/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  // Measure actual scene frames rather than independent requestAnimationFrame ticks.
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('camera.zoom = photo',`
      window.worldScene=scene;window.camera598=camera;
      if(window.frames598)window.frames598.push(performance.now());
      camera.zoom = photo`)});
  });
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await page.keyboard.press('Shift');
  await page.evaluate(()=>{
    const {car}=inspectRoad;
    Object.assign(car,{x:-370,z:252,yaw:Math.PI/2,speed:0,gear:'P',datStartedAt:Date.UTC(2026,11,24,13)-car.datClock*90000});
  });
  await page.waitForTimeout(4000);
  async function measure(mode){
  await page.evaluate(()=>{window.frames598=[]});
  await page.waitForTimeout(6500);
  const stats=await page.evaluate(()=>{
    const a=window.frames598,ms=a.slice(1).map((v,i)=>v-a[i]).sort((a,b)=>a-b);
    return {frames:a.length,fps:Math.round(10000*ms.length/(a.at(-1)-a[0]))/10,p95:Math.round(ms[Math.floor(ms.length*.95)]),
      width:document.querySelector('.dat-viewport canvas[data-engine]').width,bulbs:worldScene.getObjectByName('city-lights')?.geometry.drawRange.count};
  });
  console.log(mode,mobile?'mobile':'desktop',stats);
  assert.ok(stats.frames>1&&(mode==='off'?!stats.bulbs:stats.bulbs>0));
  }
  await measure('idle');
  async function toggle(enabled){
    await page.evaluate(()=>document.querySelector('dialog.driving-settings').showModal());
    await page.getByRole('button',{name:'Hiển thị và âm thanh'}).click();
    const option=page.getByRole('switch',{name:'Trang trí Giáng sinh'});
    await option.setChecked(enabled);
    await option.scrollIntoViewIfNeeded();
    if(!enabled)await testShot(page,{path:'/tmp/season-'+(mobile?'mobile':'desktop')+'.png'});
    await page.getByRole('button',{name:'Đóng cài đặt'}).click();
    await page.waitForFunction(enabled=>!!worldScene.getObjectByName('city-lights')===enabled,enabled);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('truong-lai-ao:settings')).christmas),enabled);
  }
  await toggle(false);
  await measure('off');
  await toggle(true);
  await page.evaluate(()=>{
    const {car}=inspectRoad;
    const begin=performance.now();
    function move(t){
      const f=Math.min(1,(t-begin)/6400);
      car.x=-370+f*75;car.yaw=Math.PI/2+Math.sin(f*6.28)*.56;
      if(f<1)requestAnimationFrame(move);
    }
    requestAnimationFrame(move);
  });
  await measure('moving');
  assert.deepEqual(errors,[]);
  await page.close();
  }
}finally{await browser?.close();await server.close()}
