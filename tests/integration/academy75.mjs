import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1366,height:860}});
page.setDefaultTimeout(18000);
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().click();
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
const state=async()=>(await read()).driver_life.academy;
const {assignment}=await import('../../src/game/academy.js');
async function answer(){const {course}=await state();await pick(assignment(course).answer);await page.waitForTimeout(250)}
const open=async()=>{await click('Điện thoại');await click('Học tập')};
async function skip(ms){
 await page.evaluate(ms=>sessionStorage.setItem('haDelta',+sessionStorage.getItem('haDelta')+ms),ms);
 await page.waitForTimeout(550);
}
const shot=async name=>testShot(page.locator('.edu75'),{path:'docs/phase-75/'+name+'.jpg'});
const choose=i=>page.getByLabel('Chọn khóa').selectOption(String(i));
async function pick(j){
 const buttons=page.locator('.edu75 button[data-choice]');
 const revision=(await read()).revision;
 await buttons.nth(j).click();
 await page.waitForFunction(r=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).revision>r,revision);
}
try{
 await page.addInitScript(()=>{const now=Date.now;Date.now=()=>now()+Number(sessionStorage.getItem('haDelta')||0)});
 await page.goto('http://localhost:5173/');
 await open();
 await page.locator('.edu75 summary').click();await click('Xem cảnh 3D');
 await page.locator('.edu75 canvas').waitFor();
 for(const name of ['Lớp học','Thư viện','Sân trường','Điểm đón xe','Thực hành']){
   await click(name);await page.waitForTimeout(400);
   if(name==='Điểm đón xe')await testShot(page.locator('.edu75 canvas'),{path:'docs/phase-75/bus.jpg'});
 }
 await click('Đóng cảnh 3D');await page.locator('.edu75 summary').click();
 await choose(1);await page.getByLabel('Tín chỉ',{exact:true}).selectOption('2');await click(/^Đăng ký/);
 await page.getByText(/Đang mở lớp/).waitFor();await skip(95000);await page.getByText(/Vắng học/).waitFor();await click('Đổi sang lớp hiện tại');
 await click('Bảo lưu');await click('Học tiếp');await click('Vào lớp');
 await pick(1);await pick(2);await page.getByText(/Vé 5.000/).waitFor();
 await page.reload();await open();await page.getByText(/Vé 5.000/).waitFor();await shot('project');
 await pick(0);await pick(1);await pick(2);await click('Nộp đồ án');await click(/^Cơ sở A/);
 await page.getByText(/Cơ sở A · Đóng sau/).waitFor();await skip(32000);await click(/^Chi nhánh B/);await page.getByText(/Chi nhánh B · Đóng sau/).waitFor();await skip(6000);for(let i=0;i<4;i++)await answer();
 await page.getByText(/Lần thi 1/).waitFor();await pick(0);await page.getByText(/Thi lại sau/).waitFor();await skip(6000);await pick(2);await page.waitForTimeout(300);await answer();await answer();
 await page.getByText(/Đã cấp chứng chỉ/).waitFor();await testShot(page.locator('.edu-cert'),{path:'docs/phase-75/certificate.jpg'});
 const p=await read();assert.equal(p.balance,19500);
 const cert=p.driver_life.academy.certs[1];
 assert.equal(cert.absent,1);assert.equal(cert.tries,2);assert.equal(cert.site,1);
 await click('Ca giáo viên');await pick(0);await pick(1);await pick(2);await pick(0);await skip(11000);await click(/^Chốt ca/);
 await click(/^Nhận ca sáng/);
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.work.shift);
 assert.equal((await read()).driver_life.work.shift.venue,10);
 await page.waitForTimeout(700);await testShot(page,{path:'docs/phase-75/shift.jpg'});
 assert.deepEqual(errors,[]);console.log('OK',cert);
}catch(e){console.log((await page.locator('body').innerText()).slice(-640));await page.screenshot({path:'test-results/edu75.jpg'});throw e}
finally{await browser.close()}
