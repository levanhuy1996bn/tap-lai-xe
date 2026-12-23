import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5614,hmr:false}});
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
    const hour=async h=>p.evaluate(h=>{
      const car=mallRun.car;
      car.datStartedAt=(h-7)*3600000-car.datClock*90000;
    },h);
    await p.evaluate(()=>{
      const car=mallRun.car;
      Object.assign(car.onFoot,{x:-372,z:499.5,yaw:-Math.PI/2,facing:-Math.PI/2});
    });
    await hour(11.8);
    const parked=await p.evaluate(()=>[mallRun.car.parkedCycle.x,mallRun.car.parkedCycle.z]);
    const shot=name=>testShot(p,{path:'test-results/skiff-'+name+'.png'});
    await click(/F · Xem giờ đò ngang/);
    await click(/^Mua vé đò/);
    await click(/^Trả vé/);
    await p.getByRole('button',{name:/^Mua vé đò/}).waitFor();
    assert.equal((await state()).balance,20000);
    await click(/^Mua vé đò/);
    await p.locator('.river-line').waitFor();
    await shot('queue');
    await click('Mặc áo phao');
    await click(/Đi xuống sàn gỗ/);
    await p.keyboard.down('w');
    await p.waitForFunction(()=>mallRun.car.onFoot.x>=-357.5);
    await p.keyboard.up('w');
    for(const side of [-1,1]){
      await hour(side===-1?11.9:12.15);
      await click(/F · Xem giờ đò ngang/);
      if(side===1){
        await click(/^Mua vé đò/);
        await click('Mặc áo phao');
      }
      assert.ok(await p.getByRole('button',{name:/Ghế 1 · Có khách/}).isDisabled());
      await click('Ghế 4');
      await shot('seat');
      await click(/^Lên đò/);
      await p.waitForFunction(()=>mallRun.car.skiff?.phase==='sailing');
      await p.waitForFunction(()=>mallRun.car.skiff?.elapsed>2);
      await shot('crossing');
      await click('Đổi góc nhìn');
      await p.waitForTimeout(450);
      await shot('side');
      if(side===1){
        await p.reload();
        await p.waitForFunction(()=>window.mallRun?.car.skiff?.seat===4);
        await p.setViewportSize({width:390,height:844});
        await p.waitForTimeout(1300);
        await shot('resume');
      }
      await click('Lên bờ');
      await p.waitForFunction(()=>!mallRun.car.skiff);
      assert.ok(await p.evaluate(s=>Math.abs(mallRun.car.onFoot.x+325+s*32)<.5,side));
      assert.deepEqual(await p.evaluate(()=>[mallRun.car.parkedCycle.x,mallRun.car.parkedCycle.z]),parked);
      console.log(side,'OK');
    }
    assert.equal((await state()).balance,16000);
    assert.equal((await state()).driver_life.skiffTrips,2);
    assert.deepEqual(errors,[]);
    console.log(browser.version());
  }catch(e){
    console.log((await p.locator('body').innerText()).slice(-750));
    console.log(await p.evaluate(()=>window.mallRun?.car.skiff));
    throw e;
  }
}finally{await browser?.close();await server.close()}
