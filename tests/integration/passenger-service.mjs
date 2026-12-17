import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5211,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  const key='vdo:career:guest:1';
  await p.addInitScript(key=>localStorage.getItem(key)||localStorage.setItem(key,JSON.stringify({
    balance:74040,owned:['xforce'],xp:900,station:0,vehicle:'xforce',paints:{},
    active:null,revision:2,history:[],homes:['room'],home:'room'
  })),key);
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  await p.getByText('Vào thế giới · Hành trình của tôi',{exact:true}).click();
  await p.locator('.dat-map').waitFor();
  await p.waitForTimeout(1000);
  await p.getByRole('button',{name:'Điện thoại',exact:true}).tap();
  const phone=p.locator('.career-phone[open]');
  await phone.getByRole('button',{name:'Nhận khách',exact:true}).click();
  await phone.getByText('Bật nhận khách',{exact:true}).click();
  await phone.getByText('Sau 1 phút',{exact:true}).click();
  await phone.getByText('Xác nhận lịch đón',{exact:true}).click();
  const active=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)).active,key);
  await p.locator('.job-hud').getByText(/Hẹn /).waitFor();
  const order=await active();
  assert.ok(order.pickupAt>Date.now());
  await p.reload();
  await p.getByText('Tiếp tục',{exact:true}).first().click();
  const hud=p.locator('.job-hud');
  await hud.getByText(/Khách đến sau/).waitFor();
  assert.equal((await active()).pickupAt,order.pickupAt);
  assert.ok(await hud.getByRole('button',{name:/Khách đến sau/}).isDisabled());
  console.log('Appointment survived reload');
  await p.setViewportSize({width:844,height:390});
  await p.evaluate(()=>{const now=Date.now;Date.now=()=>now()+61000});
  await hud.getByRole('button',{name:'Đón khách',exact:true}).click();
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).active.status==='picked_up',key);
  assert.deepEqual(errors,[]);
  console.log('Boarding passed');
}catch(e){
  console.error(e.message);
  throw e;
}finally{
  await browser?.close();
  await server.close();
}
