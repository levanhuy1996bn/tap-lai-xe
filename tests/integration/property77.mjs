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
const open=async()=>{await click('Điện thoại');await click('Nhà đất')};
const shot=async name=>{
 await page.locator('.mobile-body').evaluate(b=>b.scrollTop=0);
 await testShot(page.locator('.career-phone'),{path:'docs/phase-77/'+name+'.jpg'});
};
async function time(t){
 await page.evaluate(t=>sessionStorage.setItem('delta77',t-new Date().getTime()),t);await page.waitForTimeout(700);
}
async function commit(fn){
 const rev=(await read())?.revision??0;
 await fn();await page.waitForFunction(r=>JSON.parse(localStorage.getItem('vdo:career:guest:1'))?.revision>r,rev);
}
const act=name=>commit(()=>click(name));
import {initialProfile} from '../../src/game/career.js';
const state=async()=>(await read()).estate.properties.creek;
try{
 await page.addInitScript(p=>{
 const now=Date.now;Date.now=()=>now()+Number(sessionStorage.getItem('delta77')||0);
 if(!localStorage.getItem('vdo:career:guest:1')) localStorage.setItem('vdo:career:guest:1',JSON.stringify(p))
 },{...initialProfile(),homes:['room','tile'],balance:150000000});
 await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.land77={car,route};');
   await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.land77?.car.onFoot);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 await open();await page.evaluate(()=>{const c=window.land77.car;for(const v of [c,c.onFoot,c.parkedCycle])if(v)Object.assign(v,{x:319,z:-104,speed:0})});
 await shot('map');
 const price=page.getByLabel('Giá tối đa ₫');
 await price.fill('5000000');assert.equal(await page.locator('.row77').count(),1);
 await price.fill('');assert.equal(await page.locator('.row77').count(),4);
 await commit(async()=>{await click(/^Mua đất ·/);await page.getByRole("button",{name:"Đồng ý",exact:true}).last().click()});await click('Xây nhà');await click('Ô 2 Tường');await click('Hoàn tác');await act('Lưu bản vẽ');
 await act('Thuê đội thi công');await act(/^Đặt vật liệu/);await act('Tạm dừng');
 await page.reload();await open();await click('Xây nhà');assert.ok((await state()).job.paused);
 await act('Tiếp tục');await shot('plan');
 for(let i=0;i<4;i++){
 if(i)await act(/^Đặt vật liệu/);await time((await state()).job.ready+100);await act(/^Nghiệm thu/);
 }
 await act('Bàn giao nhà');
 const home=()=>page.evaluate(()=>window.land77.route.homeSites.find(s=>s.home==='creek').residence?.grid??null);
 assert.equal(await home(),(await state()).plan.grid);
 const path=await page.evaluate(async()=>{
   const {clearForPlayer}=await import('/src/game/on-foot.js');
   const {car,route}=window.land77;
   const h=route.homeSites.find(s=>s.home==='creek').residence;
   const walker={...car,onFoot:{},parkedCycle:null,careerCycle:true,datTraffic:[],datWalkers:new Map(),neighbors:[]};
   const clear=(x,z)=>clearForPlayer(route,walker,{x:h.x+x*h.sign,z:h.z+z*h.sign});
   return [clear(0,2.68),clear(0,1.03),clear(0,0),clear(-.68,0)];
 });
 assert.deepEqual(path,[true,true,true,false]);
 await click('Quản lý');await act('Hai phòng');
 for(let i=0;i<2;i++){await act('Niêm yết');await act('Dẫn khách thuê xem');await act('Ký và giao chìa khóa')}
 assert.equal(await home(),null);
 await act('Nhận ca quản lý');await act('Nhận báo rò nước');await act(/^Gọi thợ/);
 await time((await state()).units[0].due+100);
 await page.getByPlaceholder('Nhập chỉ số').fill('12');await act('Đối chiếu');await act('Trả phòng và hoàn cọc');
 await act('Gia hạn');await shot('report');await click('Môi giới');await act('Ký gửi bán nhà');await act('Dẫn khách xem');await act('Giữ giá');await act('Minh An đặt cọc');
 assert.ok(await page.getByText('Hải Vy đặt cọc').isDisabled());
 await time((await state()).deal.start+11000);await act('Sang tên');
 assert.equal((await read()).estate.transfers.creek.escrow,100000);
 await click('Bản đồ');await page.getByLabel('Địa chỉ',{exact:true}).selectOption('2');await act('Chuyển về đây');
 assert.equal((await read()).home,'tile');assert.equal((await read()).balance,136280000);
 await page.getByLabel('Địa chỉ',{exact:true}).selectOption('3');
 await act('Hẹn sau 5 giây');
 await time((await read()).estate.properties.garden.view+500);
 await act(/^Xem nhà ·/);await act(/^Thuê 2.000/);
 const key=()=>page.evaluate(()=>window.land77.route.homeSites.find(s=>s.home==='garden').residence?.key??null);
 assert.equal(await key(),'garden');
 await time((await read()).estate.properties.garden.stay.due+100);
 assert.equal(await key(),null);await act('Gia hạn 2.000 ₫');assert.equal(await key(),'garden');
 await act('Trả chìa khóa');assert.equal(await key(),null);
 assert.equal((await read()).balance,136276000);assert.deepEqual(errors,[]);console.log('Chrome passed',(await read()).balance);
}finally{await browser.close()}
