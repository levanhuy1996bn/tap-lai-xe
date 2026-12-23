import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5617,hmr:false}});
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
      Object.assign(car.onFoot,{x:-376,z:480,yaw:-Math.PI/2,facing:-Math.PI/2});
    });
    const shot=name=>testShot(p,{path:'test-results/deck-duty-'+name+'.png'});
    await click(/F · Điều độ phà/);
    await click(/^Lái phà ·/);
    await click('Hạ cầu nhận tải');
    await click(/^Ô tô ·/);
    await click(/^Xe khách nhỏ ·/);
    await click(/^Xe tải ·/);
    await p.getByText(/Quá tải/).waitFor();
    await click(/^Xe khách nhỏ ·/);
    await click('Xếp lên boong');
    await shot('loaded');
    await click('Khóa tải · Nâng cầu');
    await click(/^Rời bến/);
    await p.waitForFunction(()=>mallRun.car.skiff?.phase==='sailing');
    for(let n=0;n<3;n++)await p.keyboard.press('w');
    await p.waitForFunction(()=>mallRun.car.skiff.speed>2);
    await shot('crossing');
    await p.waitForFunction(()=>{
      const b=mallRun.car.skiff;
      return b.length-b.progress<=b.speed*b.speed/(2*b.brake)+1;
    });
    await p.keyboard.press('Space');
    await click('Neo tại bờ Đông');
    await click('Hạ cầu trả tải');
    await click(/^Dỡ tải/);
    await click(/^Chốt ca/);
    await p.waitForFunction(()=>!mallRun.car.skiff);
    assert.equal((await state()).balance,27750);
    await p.setViewportSize({width:390,height:844});
    await click(/F · Điều độ phà/);
    await click(/^Tàu hàng sông ·/);
    await click('Hạ cầu nhận tải');
    await click(/^Máy móc ·/);
    await click('Xếp lên boong');
    await shot('cargo');
    await click('Bàn giao ca');
    await click('Xác nhận bàn giao');
    await p.waitForFunction(()=>!mallRun.car.skiff);
    assert.equal((await state()).balance,27750);
    assert.deepEqual(errors,[]);
    console.log('Deck OK',browser.version());
  }catch(e){
    console.log((await p.locator('body').innerText()).slice(-550));
    console.log(await p.evaluate(()=>window.mallRun?.car.skiff));
    throw e;
  }
}finally{await browser?.close();await server.close()}
