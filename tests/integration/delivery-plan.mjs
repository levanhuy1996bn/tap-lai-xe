import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5210,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  const key='vdo:career:guest:1';
  await p.addInitScript(key=>localStorage.setItem(key,JSON.stringify({
    balance:74040,owned:['xforce'],xp:900,station:0,vehicle:'xforce',paints:{},
    active:null,revision:2,history:[],homes:['room'],home:'room'
  })),key);
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  await p.getByText('Vào thế giới · Hành trình của tôi',{exact:true}).click();
  await p.locator('.dat-map').waitFor();
  await p.waitForTimeout(1000);
  await p.getByRole('button',{name:'Điện thoại',exact:true}).tap();
  const phone=p.locator('.career-phone[open]');
  await phone.getByRole('button',{name:'Việc làm',exact:true}).click();
  await phone.locator('.paired-routes summary').click();
  await phone.locator('.paired-routes>.button').click();
  await phone.getByText('Nhận tuyến 3 đơn',{exact:true}).waitFor();
  console.log('Phone route selection passed');
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  await p.locator('.paired-routes summary').click();
  await p.getByText('Đường ngắn',{exact:true}).click();
  assert.match(await p.locator('.paired-routes>.button').innerText(),/2 đơn/);
  await p.getByText('Lãi cao',{exact:true}).click();
  const take=p.locator('.paired-routes>.button');
  assert.match(await take.innerText(),/3 đơn/);
  await take.click();
  const enter=p.getByRole('button',{name:'Vào quầy nhận hàng'});
  await enter.waitFor();
  await enter.click();
  const desk=p.locator('.pickup-counter');
  await desk.waitFor();
  assert.equal(await desk.locator('li').count(),3);
  const profile=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  await p.locator('.visit-view header button').click();
  assert.equal((await profile()).active.status,'accepted');
  await p.setViewportSize({width:844,height:390});
  await enter.click();
  await desk.locator('button').click();
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).active.status==='picked_up',key);
  assert.equal((await profile()).balance,74040);
  assert.deepEqual(errors,[]);
  console.log('Three deliveries, counter cancel and confirmation passed');
}catch(e){
  console.error(e.message);
  throw e;
}finally{
  await browser?.close();
  await server.close();
}
