import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5624,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.setDefaultTimeout(18000);
  // Expose the guest car in this test page only, to start at the airport GPS point.
  await page.route('**/src/career.jsx*',async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace(/function TerminalEntry\([^)]*\)\s*\{/,m=>m+'window.northCar=car;');
    await route.fulfill({response,body});
  });
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  await page.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  await click('Dựng xe tại bến');
  await page.waitForFunction(()=>window.northCar?.onFoot);
  await page.evaluate(()=>{
    const car=window.northCar;
    Object.assign(car,{x:1060,z:-748,speed:0});
    Object.assign(car.onFoot,{x:1060,z:-744});
  });
  await click('Vào nhà ga Bắc Thành');
  await page.getByText('4 ca mặt đất · Bắc Thành').click();
  await page.getByText(/Xe hành lý sân bay/).waitFor();
  await page.waitForTimeout(700);
  await testShot(page,{path:'test-results/north-board.png'});
  await click('Ga đến · Nhận hành lý');
  await click('Vào ga đến');
  for(const n of [1,2])await page.getByRole('button',{name:new RegExp('^TX246-.*-'+n+'$')}).click();
  await page.getByText(/Đã nhận đủ 2 kiện/).waitFor();
  await click('Ra khỏi ga');
  await page.getByRole('button',{name:'Vào nhà ga Bắc Thành'}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('North OK',browser.version());
}finally{await browser?.close();await server.close()}
