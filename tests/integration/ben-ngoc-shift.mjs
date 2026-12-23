import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {initialProfile,guestKey} from '../../src/game/career.js';
import {createServer} from './chrome-server.mjs';

const server=await createServer({server:{host:'127.0.0.1',port:5612,hmr:false}});
await server.listen();
let browser;
try{
 browser=await chromium.launch({timeout:15000,channel:process.env.CHROME_CHANNEL||undefined});
 const p=await browser.newPage({viewport:{width:1366,height:880}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(30000);
 const click=async name=>{
  console.log(name);
  await p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
 };
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),guestKey);
 // Start at the terminal with a paid round-trip ticket and enough money to book a second visit.
 await p.addInitScript(([key,profile])=>{
  if(location.protocol==='http:'&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(profile));
 },[guestKey,{...initialProfile(),owned:[],vehicle:null,driver_life:{arrival:3,visit:{back:0},parking:{origin:0,pose:'none',vehicle:null}}}]);
 await p.route('**/src/hai-minh.jsx*',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,body:(await response.text()).replace('const person = car.onFoot;', 'const person = car.onFoot; if(window.coastClock!==car){window.coastClock=car;car.datStartedAt=5*3600000-car.datClock*90000;}')});
 });
 await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
 await click('Bến Ngọc Mall');
 await click(/^Điều hành trung tâm/);
 await click(/^Bảo vệ · Lương/);
 await click('Dẫn tới hầm xe');
 await p.getByText(/Khách báo ví/).waitFor();
 await click('Rời quầy');
 await click('Vào Bến Ngọc Mall');
 await click('Hành lý');await click('Gửi hành lý');await click('Nhận lại hành lý');
 await p.getByText(/Còn trống/).waitFor();
 await click('Khu cảng · 21 m');
 await p.getByRole('button',{name:'Vào cảng Hải Minh'}).waitFor();
 await click('Bến xe');await click('Quầy vé về đô thị');
 for(const back of [true,false]){
  if(!back){
   await click(/Quầy vé · Khu nhà trọ/);
   await p.getByLabel('Điểm đến',{exact:true}).selectOption('3');
  }
  await click(/^Đặt vé/);await click('Lên xe khách');
  await p.locator('.trip-cabin').waitFor();
  const t=(await state()).driver_life.ticket;
  await p.evaluate(end=>{const base=performance.now();Date.now=()=>end+1000+Math.round(performance.now()-base)},t.until);
  await click('Xuống xe');
  await p.waitForFunction(([k,i])=>JSON.parse(localStorage.getItem(k)).driver_life.arrival===i,[guestKey,back?0:3]);
  assert.equal((await state()).driver_life.mallOps.shift.step,1);
 }
 await p.reload();
 await click('Bến Ngọc Mall');await click(/^Điều hành trung tâm/);
 await click('Lập biên bản đồ thất lạc');await click('Giải phóng lối thoát');
 await click(/^Quyết toán/);await p.getByText(/Đã quyết toán/).waitFor();
 assert.equal(await p.locator('.mall-ops [role=status]').evaluate(el=>getComputedStyle(el).color),'rgb(22, 62, 67)');
 await testShot(p,{path:'test-results/ben-ngoc-paid.png'});
 const result=await state();
 assert.equal(result.balance,23000);
 assert.equal(result.driver_life.mallOps.guard,1);
 assert.equal(result.driver_life.mallOps.shift,undefined);
 await p.close();
 assert.deepEqual(errors,[]);
 console.log('Bến Ngọc OK',browser.version());
}finally{await browser?.close();await server.close()}
