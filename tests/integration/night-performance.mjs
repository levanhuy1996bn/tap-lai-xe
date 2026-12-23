import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {deviceSample} from '../../tools/route-metrics.mjs';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5651,strictPort:true,hmr:false}});
await server.listen();
const serial=process.env.ANDROID_SERIAL;
const adb=(...args)=>execFileSync(process.env.ADB||'adb',['-s',serial,...args],{encoding:'utf8',timeout:12000}).trim();
function hardware(){
  return deviceSample(adb('shell','dumpsys','battery'),adb('shell','dumpsys','meminfo','com.android.chrome'));
}
let browser,page,reverse,port;
try{
  if(serial){
    assert.equal(adb('get-state'),'device');
    assert.notEqual(adb('shell','getprop','ro.kernel.qemu'),'1','Cần điện thoại thật');
    adb('reverse','--no-rebind','tcp:5651','tcp:5651');
    reverse=true;
    port=adb('forward','tcp:0','localabstract:chrome_devtools_remote');
    browser=await chromium.connectOverCDP('http://127.0.0.1:'+port);
    page=await browser.contexts()[0].newPage();
    await page.route('**/*',r=>r.request().url().startsWith(server.resolvedUrls.local[0])?r.continue():r.abort());
    console.log(JSON.stringify({android:adb('shell','getprop','ro.product.model'),start:hardware()}));
  }else{
    browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
    page=await browser.newPage({viewport:{width:844,height:390}});
  }
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{value:window.sessionStorage});
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',christmas:true,adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([\s\S]*?\n  \}\);/,"$&window.inspectRoad={car,route,setView,view};")});
  });
  await page.route('**/src/simulator.jsx*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:(await res.text()).replace('const stats = sample(delta);',`
      if(window.samples)window.samples.push([performance.now(),gl.info.render.calls,gl.info.render.triangles,gl.domElement.width,gl.domElement.height]);
      const stats = sample(delta);`)});
  });
  page.setDefaultTimeout(60000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.inspectRoad?.route.churches);
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const ids=await page.evaluate(()=>inspectRoad.route.churches.map(site=>site.id));
  assert.equal(ids.length,11);
  await page.evaluate(()=>{
    const {car,route}=inspectRoad;
    const site=route.churches.find(p=>p.id==='anh-sao');
    window.church=site;
    Object.assign(car,{x:site.x+14,z:site.z-31,yaw:0,gear:'P',speed:0});
    window.massTime=t=>car.datStartedAt=Date.UTC(2026,11,24,14,0)+(t-car.datClock)*90000;
    massTime(32);
  });
  await page.waitForTimeout(1700);
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>inspectRoad.car.onFoot);
  async function measure(id,duration){
    const data=await page.evaluate(async duration=>{
      window.samples=[];
      await new Promise(resolve=>setTimeout(resolve,duration));
      const rows=window.samples;
      window.samples=null;
      return rows;
    },duration);
    assert.ok(data.length>2);
    const intervals=data.slice(1).map((row,i)=>row[0]-data[i][0]).sort((a,b)=>a-b);
    const p95=intervals[Math.floor(intervals.length*.95)];
    const avg=i=>Math.round(data.reduce((n,d)=>n+d[i],0)/data.length);
    assert.ok(avg(1)>0&&avg(2)>0);
    console.log(JSON.stringify({id,p95:+p95.toFixed(2),npc:await page.evaluate(()=>church.people.length),frames:data.length,fps:+((data.length-1)*1000/(data.at(-1)[0]-data[0][0])).toFixed(1),
      calls:avg(1),triangles:avg(2),width:avg(3),height:avg(4),errors}));
    assert.deepEqual(errors,[]);
  }
  if(process.env.PARISH_DISTANCE){
    for(const distance of [85,45,16,6,16,45,85]){
      await page.evaluate(distance=>{
        Object.assign(inspectRoad.car.onFoot,{x:church.x,z:church.z+distance,yaw:0,facing:0});
        massTime(32);
      },distance);
      await page.waitForTimeout(1300);
      await measure('yard-'+distance,2500);
    }
  }
  for(const id of process.env.ALL_CHURCHES?ids:['anh-sao']){
    await page.evaluate(id=>{
      window.church=inspectRoad.route.churches.find(site=>site.id===id);
      Object.assign(inspectRoad.car,{x:church.x+14,z:church.z-31});
      Object.assign(inspectRoad.car.onFoot,{x:church.x+1.2,z:church.z-11.37,yaw:0,facing:0});
      massTime(32);
    },id);
    await page.waitForTimeout(900);
    await page.keyboard.press('Enter');
    await page.locator('.mass-cue').waitFor();
    await page.waitForTimeout(1600);
    await measure(id,process.env.ALL_CHURCHES?2500:8000);
    assert.ok(await page.evaluate(()=>church.mass&&church.people.length>=12&&inspectRoad.car.liturgy.festive));
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.activity);
  }
  if(serial)console.log(JSON.stringify({end:hardware()}));
}finally{
  try{
    await page?.close();
    await browser?.close();
  }finally{
    try{if(port)adb('forward','--remove','tcp:'+port)}
    finally{
      try{if(reverse)adb('reverse','--remove','tcp:5651')}
      finally{await server.close()}
    }
  }
}
