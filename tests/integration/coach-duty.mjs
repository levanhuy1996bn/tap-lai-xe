import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5599,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(18000);
  const errors=[];
  p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,550))});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  try{
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await click('Dựng xe tại bến');
    await click(/^Quầy vé/);
    await p.getByLabel('Điểm đến',{exact:true}).selectOption('2');
    for(const [service,seconds,button,stop] of [['bus',12,'Xuống tại Showroom',/Quầy vé · Showroom/],['van',20,'Xuống xe',/Quầy vé · Khu nhà trọ/]]){
      await p.getByLabel('Dịch vụ').selectOption(service);
      await click(/^Đặt vé/);
      await click('Lên xe khách');
      await p.locator('.trip-cabin').waitFor();
      await p.evaluate(t=>{Date.now=()=>t},(await state()).driver_life.ticket.departs+seconds*1000);
      await click(button);
      await click(stop);
    }
    assert.equal((await state()).balance,14000);
    await p.route('**/src/dat.jsx*',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:(await response.text()).replace('const session = useRef(car);','const session = useRef(car);window.coachRun=run;')});
    });
    await p.evaluate(async()=>{
      const {initialProfile,guestAction}=await import('/src/game/career.js');
      const profile={...initialProfile(),vehicle:'coach',owned:['dat-city-bike','coach'],station:0,xp:3200};
      localStorage.setItem('vdo:career:guest:1',JSON.stringify(guestAction(profile,'accept','intercity','duty')));
    });
    await p.reload();
    for(const name of [/Nhận lệnh xuất bến/,/Kiểm .*Nhóm 1/,/Kiểm .*Nhóm 2/,/Kiểm .*Nhóm 3/,/Xếp .* kiện/,/Đón khách và xuất bến/])await click(name);
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).active.routeStep===6);
    await p.evaluate(()=>{Object.assign(window.coachRun.car,{x:909.615,z:-27.721,speed:0})});
    await click('Xác nhận dừng trạm');
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).active.routeStep===7);
    await p.evaluate(()=>{const {x,z}=window.coachRun.drop;Object.assign(window.coachRun.car,{x,z,speed:0})});
    await click(/Trả .* kiện hành lý/);
    await click('Bàn giao cuối tuyến');
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).active===null);
    assert.ok((await state()).balance>20000);
    assert.deepEqual(errors,[]);
  }catch(e){console.log((await p.locator('body').innerText()).slice(-800));throw e}
}finally{await browser?.close();await server.close()}
