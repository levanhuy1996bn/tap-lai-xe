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
const open=async()=>{await click('Điện thoại');await click('Nhà máy')};
const shot=async name=>{
 await page.locator('.mobile-body').evaluate(b=>b.scrollTop=0);
 await testShot(page.locator('.career-phone'),{path:'test-results/mill79-'+name+'.jpg'});
};
async function time(t){
 await page.evaluate(t=>sessionStorage.setItem('delta79',t-new Date().getTime()),t);await page.waitForTimeout(700);
}
async function commit(fn){
 const rev=(await read())?.revision??0;
 await fn();await page.waitForFunction(r=>JSON.parse(localStorage.getItem('vdo:career:guest:1'))?.revision>r,rev);
}
const act=name=>commit(()=>click(name));
import {initialProfile} from '../../src/game/career.js';
const state=async()=>(await read()).driver_life.factory.batch;
try{
 await page.addInitScript(p=>{
 const now=Date.now;Date.now=()=>now()+Number(sessionStorage.getItem('delta79')||0);
 if(!localStorage.getItem('vdo:career:guest:1')) localStorage.setItem('vdo:career:guest:1',JSON.stringify(p))
 },{...fixture()});
 await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.land79={car,route};');
   await r.fulfill({response,body});
 });
 await page.route(/\/src\/simulator\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const inNave\s*=/,'if(window.overview79){if(window.shelf79){camera.position.set(1612,2.5,670);camera.lookAt(1623,1.75,670)}else{camera.position.set(1614,25,575);camera.lookAt(1648,1,538)}camera.fov=60;camera.updateProjectionMatrix();window.draw79=true} $&');
   await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.land79?.car.onFoot);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 await page.evaluate(()=>{window.overview79=true;const {car,route}=window.land79;
 if(!route.mill)throw Error('Village missing');
 for(const v of [car,car.onFoot,car.parkedCycle])if(v)Object.assign(v,{x:1630,z:540,yaw:0,speed:0})});
 await page.waitForFunction(()=>window.draw79);await page.waitForTimeout(2000);await testShot(page,{path:'test-results/mill79-square.jpg'});
 await open();await act('Mở ca');await shot('quote');await act('Nhận đơn 6 kg');
 const buy=async supplier=>{
  await commit(()=>page.locator('.mill79 article').filter({hasText:supplier}).getByText('Đặt 3 kg').click());
  await page.getByLabel('Số kg').fill('3');await act('Nhập kho');
 };
 await buy('DN-1');await buy('Hợp tác xã');await act('Nạp mẻ nhanh');await act('Chạy máy');
 await act('Bàn giao ca');await page.reload();await open();assert.equal((await state()).shift,1);
 await act('Chạy máy');await time((await state()).run+5000);await act('Dừng máy');await act('Lên lịch sửa');
 await time((await state()).repair+1000);await act(/^Sửa máy/);await act('Chạy máy');
 await time((await state()).run+6000);await act('Kết thúc mẻ');await act('Lấy mẫu');
 assert.equal((await state()).sample,'hold');await act(/^Xử lý lại/);await act('Lấy mẫu');await act('Duyệt xuất kho');
 const scan=async code=>{await page.getByLabel('Mã vị trí').fill(code);await act('Hạ pallet')};
 for(const n of [1,2]){
  await act('Nâng P'+n);await act('Tiến →');await scan('A');await act('Nâng P'+n);
  await act('Tiến →');await act('Tiến →');await scan('X');
  if(n===1){
   assert.ok(await page.getByText('Niêm phong',{exact:true}).isDisabled());await shot('fork');
   for(let i=0;i<3;i++)await act('← Lùi');
  }
 }
 await act('Niêm phong');await act('Đặt Xe tải');await act('Xuất phát');await time((await state()).arrive+100);
 await act('Chuyển phương tiện');await act('Đặt Tàu hàng');await time((await state()).slot+21000);await act('Xuất phát');
 await time((await state()).arrive+1000);await act('Ký nhận lên kệ');await shot('receipt');await act('Chốt ca');
 const p=await read(),s=p.driver_life.factory;
 assert.equal(s.shelf,5);assert.equal(s.profit,1200);assert.equal(s.history[0].penalty,300);
 assert.equal(p.balance,fixture().balance+2400);assert.equal(p.driver_life.village.lots[0].kg,9);
 await click('Đóng điện thoại');
 await page.locator('.career-phone').waitFor({state:'hidden'});
 await page.evaluate(()=>{window.shelf79=window.overview79=true;const {car}=window.land79;
 for(const v of [car,car.onFoot,car.parkedCycle])if(v)Object.assign(v,{x:1609,z:670,speed:0})});
 await page.waitForTimeout(1800);
 assert.equal(await page.evaluate(()=>window.land79.route.mill.shelf),5);
 await testShot(page,{path:'test-results/mill79-shelf.jpg'});
 await page.evaluate(()=>{window.shelf79=window.overview79=false});
 await open();await click('Sổ lô');
 await click('Thu hồi và hoàn tiền');await act('Xác nhận hoàn tiền');
 await page.getByText(/Đã hoàn cho khách/).waitFor();
 const refunded=await read(),record=refunded.driver_life.factory;
 assert.equal(refunded.balance,p.balance-5600);
 assert.equal(record.shelf,0);assert.equal(record.held,5);assert.equal(record.profit,-4400);
 assert.equal(record.history[0].refund.amount,5600);
 await page.reload();await open();await click('Sổ lô');
 await page.getByText(/Đã hoàn cho khách/).waitFor();
 assert.equal(await page.getByText('Thu hồi và hoàn tiền').count(),0);
 await testShot(page.locator('.mill79 article').first(),{path:'test-results/mill79-refund.jpg'});
 assert.deepEqual(errors,[]);console.log('Chrome passed',refunded.balance,record.profit);
}catch(e){console.log(e.message.slice(0,280),await page.locator('body').innerText().then(t=>t.slice(-440)));throw e}
finally{await page.close();await browser.close()}
import {villageAction} from '../../src/game/village.js';
function fixture(){
 let p=initialProfile(),t=Date.now()-65000;
 const doSteps=keys=>{for(const k of keys)p=villageAction(p,k,'farm',t,3)};
 const rows=['row:0:0','row:0:1','row:0:2','release:0:0'];
 doSteps(['land:0:0','hire:0:0',...rows,'sow:0:3','care:0:3','care:0:1']);
 t+=64000;doSteps(['hire:0:1',...rows,'sort:1:0','weigh:1:0','pack:1:0','cold:1:0']);
 return p;
}
