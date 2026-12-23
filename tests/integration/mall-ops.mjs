import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5612,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(18000);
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
    const move=async(x,z,hour=11)=>{
      await p.evaluate(([x,z,hour])=>{
        const {car}=mallRun;
        car.datStartedAt=(hour-7)*3600000-car.datClock*90000;
        Object.assign(car.onFoot,{x,z,yaw:0});
      },[x,z,hour]);
      await p.waitForTimeout(600);
    };
    const shot=name=>testShot(p,{path:'test-results/mall-'+name+'.png'});
    await move(420.21,-123.4,48+10);
    await click(/F · Quầy thu ngân/);
    await click(/^Sơ đồ tầng/);
    await p.locator('.floor-scene canvas').waitFor();
    await p.waitForTimeout(750);
    await shot('lobby-line');
    await click('Về sảnh G');
    await click(/^Điều hành trung tâm/);
    const panel=p.locator('.mall-ops');
    const setHour=hour=>p.evaluate(h=>{
      const car=mallRun.car;
      car.datStartedAt=(48+h-7)*3600000-car.datClock*90000;
    },hour);
    const sample=()=>p.evaluate(async()=>{
      const start=performance.now();
      let last=start,frames=[];
      for(let i=0;i<45;i++){
        await new Promise(requestAnimationFrame);
        const now=performance.now();
        frames.push(now-last);
        last=now;
      }
      return {fps:Math.round(45000/(last-start)),p95:Math.round(frames.sort((a,b)=>a-b)[42]),nodes:document.querySelectorAll('.ops-line *').length};
    });
    await panel.getByText(/18 khách/).waitFor();
    const regular=await sample();
    await setHour(18);
    await panel.getByText(/48 khách/).waitFor();
    const peak=await sample();
    console.log('Chrome',browser.version(),{regular,peak});
    assert.equal(regular.nodes,peak.nodes);
    assert.equal(await panel.locator('svg').count(),6);
    for(const icon of ['●','◆','★'])await click(icon);
    await panel.getByText(/Đã nhận huy hiệu/).waitFor();
    await click(/^Bảo vệ · Lương/);
    await click('Giải phóng lối thoát');
    await panel.getByText(/Chưa đúng yêu cầu/).waitFor();
    const settle=async balance=>{
      await click(/^Quyết toán/);
      await panel.getByText(/Đã quyết toán/).waitFor();
      assert.equal((await state()).balance,balance);
    };
    await click('Dẫn tới hầm xe');
    await panel.getByText(/Khách báo ví/).waitFor();
    await shot('peak');
    await setHour(22);
    await panel.getByText(/Đã đóng cửa lúc/).waitFor();
    assert.equal(await panel.locator('svg').count(),0);
    await click('Rời quầy');
    assert.equal(await p.getByRole('button',{name:'Mua sắm và giải trí'}).count(),0);
    await click(/^Sơ đồ tầng/);
    await click('Thang máy → B1');
    await p.getByText(/Đã đóng cửa · Về sảnh/).waitFor();
    await click('Về sảnh G');
    await setHour(10);
    await click(/^Điều hành trung tâm/);
    await click('Lập biên bản đồ thất lạc');
    await click('Giải phóng lối thoát');
    await settle(35000);
    await click(/^Quản lý quầy · Lương/);
    for(const option of ['Quầy thu ngân','Quầy giao hàng','Quầy đổi trả'])await click(option);
    await settle(55000);
    await p.setViewportSize({width:390,height:844});
    await click(/^Thuê quầy L1 · Phí/);
    for(const option of ['Cà phê','Trà đào','Bánh dừa'])await click(option);
    await panel.getByText(/Doanh thu 18/).waitFor();
    await shot('kiosk');
    await settle(61000);
    await click('Rời quầy');
    await click('Mua sắm và giải trí');
    await setHour(22);
    await p.locator('.retail').getByText(/Đã đóng cửa/).waitFor();
    await click('Rời khu mua sắm');
    await click('Quay lại');
    assert.deepEqual(errors,[]);
    console.log('Mall ops OK');
  }catch(e){
    console.log((await p.locator('body').innerText()).slice(-950));
    throw e;
  }
}finally{await browser?.close();await server.close()}
