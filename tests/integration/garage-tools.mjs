import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5225,open:false}});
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
  await p.addInitScript(()=>localStorage.setItem('vdo:care:1:guest:xforce',JSON.stringify({dirt:25})));
  await p.goto(new URL('/gara',server.resolvedUrls.local[0]).href);
  const read=()=>p.evaluate(key=>localStorage.getItem(key),key);
  const before=await read();
  for(const id of ['coach','dat-ebike']){
    await p.locator('.garage-tools summary').first().tap();
    await p.locator('.car-pair select').last().selectOption(id);
    assert(await p.locator('.car-pair').evaluate(e=>e.scrollWidth<=e.clientWidth));
    await p.locator('.car-pair button').last().tap();
    await p.locator('.dat-map').waitFor();
    await p.getByText('Lái thử · Về gara',{exact:true}).tap();
    await p.locator('.garage-tools').waitFor();
    assert.equal(await read(),before);
  }
  await p.locator('.garage-tools summary').last().tap();
  await p.getByText('Chưa ghi nhận dịch vụ nào cho xe này.').waitFor();
  await p.locator('.vehicle-care').getByText('Rửa xe',{exact:true}).tap();
  await p.locator('.service-entry').getByText('Miễn phí').waitFor();
  assert.deepEqual(errors,[]);
  console.log('Mobile garage passed');
}finally{
  await browser?.close();
  await server.close();
}
