import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1366,height:860}});
page.setDefaultTimeout(18000);
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
const click=async name=>{
 console.log(String(name));
 const el=(name==="Điện thoại"?page:page.locator(".career-phone")).getByRole('button',{name,exact:typeof name==='string'}).first();
 await el.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
 await el.click({timeout:6000});
};
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
const open=async()=>{await click('Điện thoại');await click('Đồng Nam')};
const shot=async name=>{
 await page.locator('.mobile-body').evaluate(b=>b.scrollTop=0);
 await testShot(page.locator('.career-phone'),{path:'docs/phase-78/'+name+'.jpg'});
};
async function time(t){
 await page.evaluate(t=>sessionStorage.setItem('delta78',t-new Date().getTime()),t);await page.waitForTimeout(700);
}
async function commit(fn){
 const rev=(await read())?.revision??0;
 await fn();await page.waitForFunction(r=>JSON.parse(localStorage.getItem('vdo:career:guest:1'))?.revision>r,rev);
}
const act=name=>commit(()=>click(name));
import {initialProfile} from '../../src/game/career.js';
const state=async()=>(await read()).driver_life.village;
try{
 await page.addInitScript(p=>{
 const now=Date.now;Date.now=()=>now()+Number(sessionStorage.getItem('delta78')||0);
 if(!localStorage.getItem('vdo:career:guest:1')) localStorage.setItem('vdo:career:guest:1',JSON.stringify(p))
 },{...initialProfile(),balance:20000});
 await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.land78={car,route};');
   await r.fulfill({response,body});
 });
 await page.route(/\/src\/simulator\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const inNave\s*=/,'if(window.overview78){camera.position.set(1612,24,413);camera.lookAt(1641,0,382);camera.fov=60;camera.updateProjectionMatrix();window.draw78=true} $&');
   await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.land78?.car.onFoot);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 await page.evaluate(()=>{window.overview78=true;const {car,route}=window.land78;
 if(!route.village)throw Error('Village missing');
 for(const v of [car,car.onFoot,car.parkedCycle])if(v)Object.assign(v,{x:1627,z:386,yaw:0,speed:0})});
 await page.waitForFunction(()=>window.draw78);await page.waitForTimeout(2000);await testShot(page,{path:'docs/phase-78/square.jpg'});
 const rain=()=>page.locator('.dat-weather-select').selectOption('rain');
 await rain();await open();await click('Ruộng');
 await act(/^Thuê đất/);await act('Chia thửa');await act(/^Thuê Máy cày/);
 const cover=async()=>{for(let i=1;i<=3;i++)await act('Luống '+i);await act(/^Trả máy/)};
 await cover();await act('Gieo Lúa');await act(/^Phòng sâu/);
 const f=(await state()).fields[0];assert.ok(f.rain);
 await time(f.start+41000);await act(/^Thoát nước/);await shot('field');await testShot(page,{path:'docs/phase-78/rain.jpg'});
 await page.reload();await page.locator('.drive-loading').waitFor({state:'hidden'});await rain();await open();
 assert.equal((await state()).fields[0].due,f.due);
 await time(f.due+500);await click('Ruộng');await act(/^Thuê Máy gặt/);await cover();
 await click('Kho');await act('Phân loại');await act('Cân');await act(/^Đóng gói/);await act(/^Kho lạnh/);
 await act(/^Siêu thị Hoa Nắng/);await act(/^Thuê Xe kéo/);
 await time((await state()).lots[0].ready+1000);await shot('order');
 assert.ok(await page.getByText('Phà tạm ngừng',{exact:true}).isDisabled());
 await act(/^Đi đường bộ/);await act(/^Trả máy/);await click('Làng');await shot('ledger');
 const sold=await state();assert.equal(sold.lots.length,0);
 assert.equal(sold.cost,4600);assert.equal(sold.income,sold.receipt.kg*450);
 assert.equal(sold.receipt.net,sold.income-300);assert.equal((await read()).balance,20000+sold.income-sold.cost);
 await click('Vật nuôi');await act(/^Mở 1.000/);await act(/^Cho ăn/);await act('Vệ sinh');
 await time((await state()).pens[0].due+1000);await act('Thu Trứng');await click('Kho');
 await time((await state()).lots[0].expires+1000);await act('Hủy lô quá hạn');
 await click('Đón khách');await act(/^Ở nhà dân/);await act('Ghép thêm một khách');assert.equal((await state()).visit.count,2);await time((await state()).visit.due+100);await act('Hoàn tất đón khách');
 assert.equal((await state()).lots.length,0);assert.equal((await read()).balance,20000+sold.income-sold.cost-200);
 assert.deepEqual(errors,[]);console.log('Chrome passed',sold.receipt,(await read()).balance);
}catch(e){console.log(e.message.slice(0,300),await page.locator('body').innerText().then(t=>t.slice(-440)));throw e}
finally{await browser.close()}
