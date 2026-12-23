import {testShot} from './media.mjs';
import {watchChime,verifyChime} from './stop-chime.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5616,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(60000);
  await watchChime(p);
  const errors=[];
  p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,550))});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  try{
    await p.route('**/src/dat.jsx*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('const session = useRef(car);','const session = useRef(car);window.mallRun=run;window.mallGoal=selectedWaypoint;')});
    });
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    await p.waitForFunction(()=>window.mallRun);
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await click('Dựng xe tại bến');
    await p.evaluate(()=>{
      const car=mallRun.car;
      car.datStartedAt=4*3600000-car.datClock*90000;
      Object.assign(car.onFoot,{x:-368,z:510,yaw:-Math.PI/2,facing:-Math.PI/2});
    });
    const shot=name=>testShot(p,{path:'test-results/river-bus-'+name+'.png'});
    await click(/F · Buýt sông · Hồ Sen Tây/);
    await click(/^Hồ Sen Đông · 3 chặng/);
    await p.waitForFunction(()=>mallRun.car.skiff?.river);
  await verifyChime(p);
    await click('Đổi góc nhìn');
    await shot('sailing');
    await click(/^Đi tiếp · Bến Trúc/);
    await p.setViewportSize({width:390,height:844});
    await click(/^Xuống sớm/);
    await p.waitForFunction(()=>!mallRun.car.skiff);
    await click(/F · Buýt sông · Bến Trúc/);
    await shot('transfer');
    await click(/^Gọi taxi ·/);
    await click('Tìm tài xế');
    await p.waitForFunction(()=>mallRun.car.taxiPickup);
    assert.equal((await state()).balance,14000);
    assert.deepEqual(errors,[]);
    console.log('S01 OK',browser.version());
  }catch(e){
    console.log((await p.locator('body').innerText()).slice(-550));
    console.log(await p.evaluate(()=>window.mallRun?.car.skiff));
    throw e;
  }
}finally{await browser?.close();await server.close()}
