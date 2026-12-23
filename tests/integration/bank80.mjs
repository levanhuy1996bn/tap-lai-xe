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
const open=async()=>{await click('Điện thoại');await click('Ngân hàng')};
const shot=async name=>{
 await page.locator('.mobile-body').evaluate(b=>b.scrollTop=0);
 await testShot(page.locator('.career-phone'),{path:'docs/phase-80/'+name+'.jpg'});
};
async function time(t){
 await page.evaluate(t=>sessionStorage.setItem('delta80',t-new Date().getTime()),t);await page.waitForTimeout(700);
}
async function commit(fn){
 const rev=(await read())?.revision??0;
 await fn();await page.waitForFunction(r=>JSON.parse(localStorage.getItem('vdo:career:guest:1'))?.revision>r,rev);
}
const act=name=>commit(()=>click(name));
import {initialProfile} from '../../src/game/career.js';
const state=async()=>(await read()).driver_life.bank;
try{
 await page.addInitScript(p=>{
 const now=Date.now;Date.now=()=>now()+Number(sessionStorage.getItem('delta80')||0);
 if(!localStorage.getItem('vdo:career:guest:1')) localStorage.setItem('vdo:career:guest:1',JSON.stringify(p))
 },{...initialProfile(),owned:['xforce'],vehicle:'xforce',xp:100,balance:20000000});
 await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.land80={car,route};');
   await r.fulfill({response,body});
 });
 await page.route(/\/src\/game\/bank-clock\.js(\?|$)/,async r=>{
  const response=await r.fetch();
  await r.fulfill({response,body:(await response.text()).replaceAll('performance.now()', '(performance.now()+(window.tick80||0))')});
 });
 await page.route(/\/src\/simulator\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const inNave\s*=/,'if(window.office80){camera.position.set(402.2,2.2,-103);camera.lookAt(402.2,1.7,-110);camera.fov=57;camera.updateProjectionMatrix()} $&');
   await r.fulfill({response,body});
 });
 const jump=async ms=>{await page.evaluate(ms=>window.tick80=(window.tick80||0)+ms,ms);await page.waitForTimeout(750)};
 const confirm=async label=>{await click(label);await act('Xác nhận')};
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.land80?.car);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 await page.evaluate(()=>{window.office80=true;Object.assign(window.land80.car,{x:402,z:-101,speed:0})});
 await page.waitForTimeout(1400);await testShot(page,{path:'docs/phase-80/office.jpg'});
 await page.keyboard.press('Enter');
 await page.waitForFunction(()=>window.land80.car.onFoot);
 for(const [x,label] of [[401,'Giao dịch tại quầy'],[404,'Dùng ATM']]){
  await page.evaluate(x=>Object.assign(window.land80.car.onFoot,{x,z:-108.5}),x);
  await page.locator('.city-action').filter({hasText:label}).click();
  await page.locator('.bank80').waitFor();
  if(x===401)await click('Đóng điện thoại');
 }
 await page.getByLabel('Số tiền',{exact:true}).fill('5000');await confirm('Nộp từ ví');
 await page.getByLabel('Số tiền',{exact:true}).fill('1000');await confirm('Chuyển tiền');
 await click('Tiết kiệm');await confirm('Mở tiết kiệm');
 await time(Date.now()+86400000);assert.ok(await page.getByText('Tất toán sớm',{exact:true}).isVisible());
 await time(Date.now());await jump(61000);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 await page.reload();await open();await click('Tiết kiệm');await confirm('Nhận gốc và lãi');
 assert.deepEqual((await state()).accounts,[4010,1000,0]);
 await click('Vay vốn');await shot('loan');await confirm('Chọn gói 1');
 assert.ok((await read()).owned.includes('vf3'));await jump(61000);await confirm('Trả một kỳ');
 await click('Bảo hiểm');await confirm('Mua cơ bản');
 await click('Quay lại');await page.evaluate(()=>{window.land80.car.damage=8});await click('Cứu hộ');
 await confirm(/^Sửa lưu động/);
 await click('Quay lại');await click('Ngân hàng');await click('Bảo hiểm');
 await act('Yêu cầu bồi thường');await jump(6000);await act(/^Xem kết quả/);
 assert.equal((await state()).cover[0].reason,'missing');await page.locator('.bank80 [role=alert]').scrollIntoViewIfNeeded();
 await testShot(page.locator('.career-phone'),{path:'docs/phase-80/claim.jpg'});
 await click('Đính kèm hóa đơn');await act('Bổ sung chứng từ');await jump(6000);await act(/^Xem kết quả/);
 assert.equal((await state()).cases[0].paid,3500);
 await click('Sổ tiền');await shot('ledger');
 await click('Ca làm');await act('Giám định viên');await jump(11000);await act('Chấp thuận');
 const end=await read();assert.equal(end.balance,20000000-5000-7000000-9613334-1000-14000+3500+500);
 assert.deepEqual(errors,[]);console.log('Chrome passed',end.balance);
}catch(e){console.log(e.message.slice(0,240),await page.locator('body').innerText().then(s=>s.slice(-610)));throw e}
finally{await browser.close()}
