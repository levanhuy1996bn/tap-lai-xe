import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5651,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:844,height:390}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.addInitScript(()=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',christmas:true,adaptive:false,autoGraphics:false,engineSound:true}));
  });
  await page.route('**/src/dat.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace(/const \[view, setView\] = useState\([^;]+;/,"$&window.inspectRoad={car,route,setView,view};")});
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
  assert.equal(ids.length,10);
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
    const data=await page.evaluate(async duration=>{
      window.samples=[];
      await new Promise(resolve=>setTimeout(resolve,duration));
      return window.samples;
    },process.env.ALL_CHURCHES?2500:8000);
    assert.ok(data.length>2);
    const intervals=data.slice(1).map((row,i)=>row[0]-data[i][0]).sort((a,b)=>a-b);
    const p95=intervals[Math.floor(intervals.length*.95)];
    assert.ok(await page.evaluate(()=>church.mass&&church.people.length>=12&&inspectRoad.car.liturgy.festive));
    const avg=i=>Math.round(data.reduce((n,d)=>n+d[i],0)/data.length);
    console.log(JSON.stringify({id,p95:+p95.toFixed(2),npc:await page.evaluate(()=>church.people.length),frames:data.length,fps:+((data.length-1)*1000/(data.at(-1)[0]-data[0][0])).toFixed(1),
      calls:avg(1),triangles:avg(2),width:avg(3),height:avg(4),errors}));
    assert.deepEqual(errors,[]);
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>!inspectRoad.car.onFoot.activity);
  }
}finally{await browser?.close();await server.close()}
