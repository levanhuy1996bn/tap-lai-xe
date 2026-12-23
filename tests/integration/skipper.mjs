import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5615,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(60000);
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
      Object.assign(car.onFoot,{x:-357,z:499.5,yaw:-Math.PI/2,facing:-Math.PI/2});
    });
    const shot=name=>testShot(p,{path:'test-results/skipper-'+name+'.png'});
    const waitPhase=phase=>p.waitForFunction(phase=>mallRun.car.skiff?.phase===phase,phase);
    await click(/F · Xem giờ đò ngang/);
    await click('Tập lái không khách');
    await waitPhase('moored');
    await click('Kết thúc tập lái');
    await click(/F · Xem giờ đò ngang/);
    await click('Nhận ca lái đò');
    await waitPhase('moored');
    for(const [side,n] of [[-1,6],[1,4]]){
      if(side===1)await p.setViewportSize({width:390,height:844});
      await click(n+' khách');
      await click('Nhận '+n+' khách');
      await click(/^Thu vé/);
      await waitPhase('paid');
      await shot('paid');
      await click(/^Rời bến/);
      await waitPhase('sailing');
      if(side===-1){
        await p.keyboard.press('a');
        await p.waitForFunction(()=>mallRun.car.skiff.angle>.06);
        await p.keyboard.press('c');
        await p.keyboard.press('b');
        for(let i=0;i<3;i++)await p.keyboard.press('w');
      }else{
        await click(/^Bù dòng/);
        for(let i=0;i<3;i++)await click('Ga +');
      }
      await p.waitForFunction(()=>mallRun.car.skiff.speed>5);
      await shot('crossing-'+side);
      await p.waitForFunction(()=>{const b=mallRun.car.skiff;return 26.8+(b.x+325)*b.side<=5.5});
      await p.keyboard.press('Space');
      await p.waitForFunction(()=>mallRun.car.skiff.speed===0);
      const b=await p.evaluate(()=>mallRun.car.skiff);
      console.log('Dock',b.x,b.z,b.elapsed);
      if(26.8+(b.x+325)*b.side>1.6){
        await click('Ga +');
        await p.waitForFunction(()=>{const b=mallRun.car.skiff;return 26.8+(b.x+325)*b.side<1.45});
        await p.keyboard.press('Space');
      }
      await click('Neo đò');
      await waitPhase('moored');
      assert.equal((await state()).balance,20000);
    }
    await shot('income');
    await click(/^Chốt ca/);
    await p.waitForFunction(()=>!mallRun.car.skiff);
    const after=await state();
    assert.equal(after.balance,40000);
    assert.equal(after.driver_life.skipperStats.passengers,10);
    assert.equal(after.driver_life.skipperStats.trips,2);
    assert.deepEqual(errors,[]);
    console.log('Skipper OK',browser.version());
  }catch(e){
    console.log((await p.locator('body').innerText()).slice(-550));
    console.log(await p.evaluate(()=>window.mallRun?.car.skiff));
    throw e;
  }
}finally{await browser?.close();await server.close()}
