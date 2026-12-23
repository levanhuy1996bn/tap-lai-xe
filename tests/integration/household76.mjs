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
const state=async()=>(await read()).driver_life.household;
const open=async()=>{await click('Điện thoại');await click('Gia đình')};
const choose=i=>page.getByLabel('Chọn cư dân').selectOption(String(i));
const shot=async name=>testShot(page.locator('.family76'),{path:'docs/phase-76/'+name+'.jpg'});
async function time(t){
 await page.evaluate(t=>sessionStorage.setItem('delta76',t-new Date().getTime()),t);await page.waitForTimeout(700);
}
async function commit(fn){
 const rev=(await read())?.revision??0;
 await fn();await page.waitForFunction(r=>JSON.parse(localStorage.getItem('vdo:career:guest:1'))?.revision>r,rev);
}
const act=name=>commit(()=>click(name));
try{
 await page.addInitScript(()=>{const now=Date.now;Date.now=()=>now()+Number(sessionStorage.getItem('delta76')||0)});
 await page.goto('http://localhost:5173/');
 await open();
 for(const i of [0,2]){
   await click('Cư dân');await choose(i);await act('Làm quen');await act('Thăm hỏi');await act('Nhận giúp');
   if(!i)await shot('resident');
   await click('Hộ nhà');if(!i)await act('Tạo hộ gia đình');
   await act('Mời ở chung');await time((await state()).invite.at+1000);await act(/Xác nhận ở chung/);
 }
 await choose(0);
 for(const label of ['Vào nhà','Dùng xe','Sửa nội thất','Chi quỹ'])await commit(()=>page.getByLabel(label,{exact:true}).click());
 await act('Góp 1.000 ₫');await act('Nhận đóng góp 500 ₫');await act(/^Mua nhu yếu/);await act('Dọn nhà');
 assert.equal((await state()).fund,1000);assert.equal((await read()).balance,19000);
 await shot('house');await click('Hẹn gặp');await act('Sinh nhật');await act('Hẹn lại sau một giờ');
 await choose(2);await act('Thêm Thu Hà');const b=(await state()).plan;
 await page.reload();await open();await click('Hẹn gặp');await time(b.at+11500);await page.getByText(/Đến muộn/).waitFor();
 await shot('party');await act('Gặp và chụp ảnh');await click('Album');await page.locator('.family76 article img').waitFor();await shot('album');
 const viewer=page.getByLabel('Xem album với tư cách');
 await viewer.selectOption('0');assert.equal(await page.locator('.family76 article').count(),0);
 await viewer.selectOption('');await act(/^Chia sẻ với/);await viewer.selectOption('0');assert.equal(await page.locator('.family76 article').count(),1);
 await click('Hộ nhà');await act('Rời hộ và thu hồi quyền');assert.ok(!(await state()).members[0]);
 await click('Album');await viewer.selectOption('0');assert.equal(await page.locator('.family76 article').count(),0);
 assert.deepEqual(errors,[]);console.log('household OK');
}catch(e){console.log((await page.locator('body').innerText()).slice(-670));await page.screenshot({path:'test-results/household76.jpg'});throw e}
finally{await browser.close()}
