import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5227,open:false}});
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
    active:null,revision:2,history:[],estate:{rooms:{tile:{bed:0,plant:1}}},homes:['room','tile'],home:'room'
  })),key);
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  const button=name=>p.getByRole('button',{name,exact:true});
  await button('Menu hành trình').tap();
  await button('Công việc và nhà').tap();
  await button('Vào nhà').tap();
  await p.getByRole('button',{name:'Cài đặt nhà',exact:true}).click();
  await button('Trang trí').tap();
  await button('Góc đọc sách').tap();
  await button('Lưu mẫu').tap();
  await button('Đặt lại').tap();
  await button('Xem mẫu').tap();
  await button('Áp dụng').tap();
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).estate.themes?.tile==='sea',key);
  assert(await p.locator('.decor-studio').evaluate(e=>e.scrollWidth<=e.clientWidth));
  await p.getByRole('button',{name:'Cài đặt nhà',exact:true}).click();
  await button('Xem nhà 3D').tap();
  await button('Dịu mắt').tap();
  await button('Bếp').tap();
  await p.waitForSelector('button[aria-pressed=true]:text-is("Bếp")');
  await button('Tắt đèn').tap();
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:decor:1:guest:tile')).lights),{living:'soft',kitchen:'off'});
  assert.deepEqual(errors,[]);
  console.log('Decoration UI passed');
}finally{
  await browser?.close();
  await server.close();
}
