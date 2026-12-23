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
const state=async()=>(await read()).driver_life.hospital;
const open=async()=>{await click('Điện thoại');await click('Bệnh viện')};
async function skip(ms){
 await page.evaluate(ms=>sessionStorage.setItem('haDelta',+sessionStorage.getItem('haDelta')+ms),ms);
 await page.waitForTimeout(550);
}
const shot=async name=>testShot(page,{path:'docs/phase-74/'+name+'.jpg'});
async function pay(){
 await click('Nhận gói hồi phục');await shot('invoice');await click(/^Thanh toán và ra viện/);
 await page.getByText('Hẹn tái khám',{exact:true}).waitFor();
}
try{
 await page.addInitScript(()=>{const now=Date.now;Date.now=()=>now()+Number(sessionStorage.getItem('haDelta')||0)});
 await page.goto('http://localhost:5173/');
 await open();await click('Xem phòng 3D');await page.locator('.ha74 canvas').waitFor();
 for(const room of ['Tiếp nhận','Phòng chờ','Phòng khám','Cấp cứu','Lưu bệnh','Quầy thuốc']){
   await click('Xem khu '+room);await page.waitForTimeout(400);
   if(room==='Lưu bệnh')await testShot(page.locator('.ha74'),{path:'docs/phase-74/rooms.jpg'});
 }
 await click('Đóng phòng 3D');await click('Đặt lịch sau 1 phút');await click('Đổi giờ +30 giây');await click('Hủy lịch');
 await click('Lấy số tại quầy');await click('Rời hàng');
 await click('Đặt lịch sau 10 giây');await skip(11000);await click('Xác nhận và lấy số');await shot('queue');
 await skip(7000);await click('Vào khám');await skip(6000);await click('Hoàn tất khám');await pay();
 assert.equal((await read()).balance,18400);console.log('queue OK');
 await click('Hẹn tái khám');await click('Hủy lịch');await click('Gọi xe cấp cứu');
 await skip(3500);await click(/^Xe đang tìm/);await skip(5500);await click(/^Vận chuyển/);
 await page.getByText(/Hết giường/).waitFor();await shot('ward');
 const id=(await state()).visit.id;
 await skip(19000);await click('Giường 1 · Trống');await skip(7000);await click('Trả giường 1');await pay();
 assert.equal((await state()).history[0].code,'HA-'+id);assert.equal((await read()).balance,15400);
 console.log('emergency OK');
 await click('Ca Lễ tân');await click(/^Xác nhận · Đối chiếu mã/);await page.context().setOffline(true);
 await click('Tạm dừng ca');
 await page.getByText('Nối lại ca').waitFor();const paused=(await state()).shift.id;
 await page.context().setOffline(false);await page.reload();await open();assert.equal((await state()).shift.id,paused);await click('Nối lại ca');
 await click('Phòng khám');await skip(9000);await click('Bàn giao và nhận lương');
 await click(/^Nhận bàn giao .*Điều dưỡng/);await click(/^Xác nhận · Nhận người/);await skip(32000);await click('Giường 2 · Trống');await skip(7000);await click('Xác nhận · Trả giường');await click('Bàn giao và nhận lương');
 await click(/^Nhận bàn giao .*Bác sĩ/);await click('Xác nhận · Đọc hồ sơ');await shot('doctor');
 await click('Nghỉ tại phòng khám');await skip(9000);await click('Xác nhận hoàn tất');await click('Bàn giao và nhận lương');
 await click(/^Nhận bàn giao .*Dược sĩ/);await click(/^Xác nhận · Nhận 2/);await click(/^Xác nhận · Soạn/);
 await click('Khách khác');await page.getByText(/Chưa khớp/).waitFor();await click(/^Khách [A-F0-9]{8}$/);await click(/^Xác nhận · Trả 1/);
 await skip(9000);await click('Bàn giao và nhận lương');await page.getByText('Ca Dược sĩ',{exact:true}).waitFor();
 assert.equal((await state()).last.id,paused);
 await click('Đóng điện thoại');await page.getByRole('button',{name:'Điện thoại',exact:true}).first().waitFor();
 assert.equal((await read()).balance,25400);assert.deepEqual(errors,[]);console.log('4 roles OK');
}catch(e){console.log((await page.locator('body').innerText()).slice(-550));await shot('error');throw e}
finally{await browser.close()}
