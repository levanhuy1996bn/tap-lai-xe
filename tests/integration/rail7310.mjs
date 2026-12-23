import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1366,height:860}});
const errors=[];
page.setDefaultTimeout(18000);
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
page.on('console',m=>{if(/Shader Error|WebGL: INVALID/.test(m.text()))errors.push(m.text())});
const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().click();
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));

async function time(t){
 await page.evaluate(t=>sessionStorage.setItem('railDelta',t-new Date().getTime()),t);
 await page.waitForTimeout(400);
}
async function shot(name){await page.waitForTimeout(480);await testShot(page,{path:'docs/phase-73/'+name+'.jpg'})}
try{
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))});
 await page.route(/\/src\/beta\.jsx/,async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:(await response.text()).replace(/componentDidCatch\(error\)\s*\{/,'$& console.error(error.stack);')});
 });
 await page.route(/\/src\/rail-journey\.jsx/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/drive\(engine,\s*Math.max/,'drive(engine, 10 * Math.max');
   await r.fulfill({response,body});
 });
 await page.addInitScript(()=>{
   const now=Date.now;
   Date.now=()=>now()+Number(sessionStorage.getItem('railDelta')||0);
 });
 await page.goto('http://localhost:5173/');
 const phone=async()=>{
   if(!await page.getByRole('button',{name:'Metro Bắc Thành · M1'}).count()){
     await click('Điện thoại');await click('Đường sắt');
   }
 };
 await click('Dựng xe tại bến');
 await time(new Date().setUTCHours(4,0,0,0));
 await phone();
 for(const back of [false,true]){
   await click('Metro Bắc Thành · M1');
   if(!back)await click(/Mua 3 lượt/);
   await click(/^Quét thẻ/);
   await page.getByRole('heading',{name:/M1/}).waitFor();
   const ride=(await read()).driver_life.metroRide;
   console.log('M1',ride);
   await time(ride.arrival+1000);await click(/^Ra cổng/);
   if(back)break;
   await page.waitForTimeout(800);
   await phone();await click('Metro Bắc Thành · M1');await click(/^Cửa chuyển tuyến/);
   const start=performance.now();
   await click('Tham quan 3D');
   await page.locator('.rs-room canvas[data-hall-ready]').waitFor();
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   console.log('hall mesh + 2 frames ms',Math.round(performance.now()-start));
   await shot('dense');
   for(const returning of [false,true]){
     if(returning){await click(/Ga Hải Minh · Đường sắt/);await click('Sảnh ga và vé tàu')}
     await click('Quầy vé');
     if(!returning){
       await page.getByLabel('Nhóm ghế liền nhau').selectOption('2');
       await click('5');await click(/^Giữ chỗ/);
       await page.getByText(/Ghế 5–6/).waitFor();await click('Hủy giữ chỗ');
     }
     await click('5');await click(/^Giữ chỗ/);await click('Thanh toán');await click('Soát vé · Lên tàu');
     await click('Cất hành lý lên giá');await click('Đi sang toa 2');await click('Cửa sổ trái');
     const {slot}=(await read()).driver_life.railRide;
     await time(slot+(returning?28000:73000));
     if(!returning)await page.reload();
     await page.getByText(/Toa 2 · Vé/).waitFor();
     assert.equal(await page.getByRole('button',{name:'Cửa sổ trái'}).getAttribute('aria-pressed'),'true');
     await shot('tunnel'+Number(returning));
     await time(slot+106000);await click(/^Lấy hành lý và xuống/);
     await page.waitForTimeout(1000);
     console.log('arrival',(await read()).driver_life.arrival);
   }
   await phone();
 }
 await page.waitForTimeout(800);
 assert.equal((await read()).driver_life.metroStop,0);
 assert.equal((await read()).balance,5000);
 await phone();
 await click('Ca điều độ ga');await click(/^Sân 1 bận/);await click(/^Ghi nhận tàu/);await click(/^Phát thông báo/);
 await page.waitForTimeout(900);await phone();await click('Ca trưởng tàu');
 const {manifest}=await import('../../src/game/rail-network.js');
 await page.getByText(/Danh sách ·/).waitFor();
 const {off,on}=manifest((await read()).driver_life.railStaff.slot);
 await click(off+' khách');await click(on+' khách');await click(/^Xác nhận đóng cửa/);
 await page.waitForTimeout(800);assert.equal((await read()).balance,8000);
 assert.deepEqual(errors,[]);console.log('OK');
} catch(e){console.log((await page.locator('body').innerText()).slice(-950));await page.screenshot({path:'test-results/rail7310.jpg'});throw e}
finally{await browser.close()}
