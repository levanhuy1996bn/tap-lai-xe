import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5607,hmr:false}});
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
    const old=await p.evaluate(()=>mallRun.route.cityLots.find(l=>l.id==='city/0/9'));
    for(const [x,z,door] of [[old.x-3*Math.sin(old.angle),old.z+3*Math.cos(old.angle),/F · Sảnh mua sắm/],[-367,260.8,/F · Vào Hồ Sen Plaza/]]){
      await move(x,z);
      await click(door);
      await click(/^Sơ đồ tầng/);
      await click('Thang cuốn → L1');
      await p.getByRole('button',{name:'Nghỉ tại sân'}).waitFor();
      await click('Về sảnh G');
      await click('Quay lại');
    }
    await move(420.21,-110);
    await shot('front');
    await move(420.21,-123.4);
    await click(/F · Quầy thu ngân/);
    const original=await p.evaluate(()=>{
      const bike=mallRun.car.parkedCycle;
      const original={x:bike.x,z:bike.z};
      Object.assign(bike,{x:415.21,z:-112.7});
      return original;
    });
    await click(/^Sơ đồ tầng/);
    await click('Thang máy → B1');
    await click('Gửi xe · A2');
    await p.getByText(/Vé B1/).waitFor();
    await shot('basement');
    await p.setViewportSize({width:390,height:844});
    await click('Nhận kiện hàng');
    await p.getByText(/Đang mang hàng/).waitFor();
    await click('Thang máy → L1');
    await click('Giao tại kho L1');
    await p.getByText(/Kho đã nhận hàng/).waitFor();
    await shot('stock');
    await click('Thang cuốn → G');
    await click('Cầu thang → B1');
    await click('Nhận xe · A2');
    await click('Thang máy → G');
    await click('Đến quầy dịch vụ');
    await p.evaluate(original=>Object.assign(mallRun.car.parkedCycle,original),original);
    await p.setViewportSize({width:1366,height:880});
    await click(/^Học việc/);
    for(const label of ['T18','B15','33.000 ₫','50.000 ₫','17.000 ₫','In hóa đơn',/^Kết ca/])await click(label);
    await p.getByText(/Đã nhận lương/).waitFor();
    assert.equal((await state()).balance,45000);
    await p.setViewportSize({width:390,height:844});
    for(const [zone,product] of [['Siêu thị',/^Mua · Bánh mì/],['Quán nước',/^Mua · Cà phê/]]){
      await click(zone);
      await click(product);
      await click('Đồng ý');
      await p.getByText(/Đã cất/).waitFor();
    }
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance===15000);
    await shot('shop');
    await click('GPS về nhà');
    await p.waitForFunction(()=>Math.abs(window.mallGoal?.x-388.89)<.1);
    await move(420.21,-108);
    await click(/F · Điểm đón taxi/);
    await click('Đặt taxi về khu nhà trọ');
    assert.equal(await p.getByLabel('Điểm đón taxi').inputValue(),'5');
    assert.equal(await p.getByLabel('Điểm đến taxi').inputValue(),'0');
    await click('Tìm tài xế');
    await p.waitForFunction(()=>mallRun.car.taxiPickup?.status==='arrived');
    await click('Lên taxi');
    await click('Xuống xe bên phải');
    await click('Thanh toán');
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.taxi?.destination==='Khu nhà trọ');
    assert.equal((await state()).balance,7000);
    assert.ok(await p.evaluate(()=>Math.hypot(mallRun.car.onFoot.x-394,mallRun.car.onFoot.z+113)<7));
    assert.deepEqual(errors,[]);
  }catch(e){console.log(e.message.slice(0,380));console.log((await p.locator('body').innerText()).slice(-650));throw e}
}finally{await browser?.close();await server.close()}
