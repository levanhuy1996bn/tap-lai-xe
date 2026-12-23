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
 if(!process.argv.includes('--missed')){
 await click('Dựng xe tại bến');
 await click('Điện thoại');await click('Đường sắt');await click('Sảnh ga và vé tàu');
 await click('Quầy vé');
 await click('5');await click(/^Giữ chỗ/);await click('Thanh toán');await click('Soát vé · Lên tàu');
 await click('Cất hành lý lên giá');await click('Đi sang toa 2');
 const {slot}= (await read()).driver_life.railRide;
 console.log('board',slot);
 await time(slot+25000);await shot('aisle');
 await click('Về ghế 5 của tôi');await shot('window');
 await click('Báo xuống Đồng An');await time(slot+42000);await shot('notice');
 await page.reload();
 await time(slot+58000);await click('Lấy hành lý và xuống Đồng An');
 await shot('middle');
 await click(/Xe trung chuyển về Bắc Thành/);
 await page.evaluate(()=>localStorage.removeItem('vdo:career:guest:1'));
 await page.reload();
 await click('Điện thoại');await click('Đường sắt');await click('Nhận ca lái tàu');
 for(const b of ['Nguồn điện','Thử phanh','Bộ đàm','Xin tín hiệu'])await click(b);
 for(let i=0;i<2;i++){
   await page.getByText('Đóng cửa và nhận tín hiệu',{exact:true}).waitFor();
   const d=(await read()).driver_life.railDuty;
   await time(d.ready+500);await click('Đóng cửa và nhận tín hiệu');
   await page.getByRole('button',{name:'Trợ lái'}).waitFor();
   await time(d.ready+50000);await click('Trợ lái');
   await shot('cab'+i);
   await page.getByText(/Đã dừng đúng mốc/).waitFor({timeout:70000});
   await click('Mở cửa trái'); await page.getByText(/Cửa trái khóa/).waitFor();
   await shot('stop'+i);await click('Mở cửa phải');
 }
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.railResult);
 const p=await read();console.log(p.balance,p.driver_life.railResult);
 assert.equal(p.balance,20000+p.driver_life.railResult.pay);
 }else{
   const {initialProfile}=await import('../../src/game/career.js');
   await page.evaluate(p=>localStorage.setItem('vdo:career:guest:1',JSON.stringify(p)),initialProfile());
 }
 for(const from of [2,0]){
   const base=Date.now();
   await page.evaluate(({from,base})=>{
     const key='vdo:career:guest:1',profile=JSON.parse(localStorage.getItem(key));
     profile.driver_life={parking:{pose:'none',vehicle:profile.vehicle,origin:0},
       railRide:{from,to:1,id:'missed',coach:1,seat:5,paid:true,stored:true,slot:base,depart:base}};
     localStorage.setItem(key,JSON.stringify(profile));
   },{from,base});
   await time(base+62000);
   await page.reload();
   await page.getByText(/Bạn đã qua Đồng An/).waitFor();
   if(!from)await shot('missed');
   await time(base+105000);
   await click('Lấy hành lý và xuống '+(from?'Bắc Thành':'Hải Minh'));
   await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.railRide);
   assert.equal((await read()).driver_life.arrival,from?0:3);
   if(!from)await page.getByText('Hải Minh',{exact:true}).first().waitFor();
   else await page.getByRole('button',{name:'Điện thoại',exact:true}).first().waitFor();
   console.log('missed',from,'OK');
 }
 assert.deepEqual(errors,[]);
} catch(e){console.log((await page.locator('body').innerText()).slice(-550));await page.screenshot({path:'test-results/rail736.jpg'});throw e}
finally{await browser.close()}
