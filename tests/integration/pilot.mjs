import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({plugins:[{name:'fast-pilot',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/pilot.jsx'))return code.replace('if(!b.hold)advancePilot','for(let n=0;n<8&&!b.hold;n++)advancePilot');
  }}],server:{host:'127.0.0.1',port:5626,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.setDefaultTimeout(18000);
  // Run eight physics substeps per frame and advance the guest duty clock accordingly.
  await page.addInitScript(()=>{
    const now=Date.now,base=Number(sessionStorage.getItem('pilotBase'))||now();
    sessionStorage.setItem('pilotBase',base);
    Date.now=()=>base+(now()-base)*10;
  });
  if(process.env.USE_GAME_5173)await page.route('**/src/pilot.jsx*',async route=>{
    const response=await route.fetch();
    const body=await response.text();
    const fast=body.replace(/if\s*\(!b\.hold\)\s*advancePilot\(/,'for(let n=0;n<8&&!b.hold;n++)advancePilot(');
    if(fast===body)throw Error('Pilot step not found');
    await route.fulfill({response,body:fast});
  });
  await page.goto(server.resolvedUrls.local[0]+'tests/integration/pilot.html');
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const shot=async name=>{await page.waitForTimeout(650);await testShot(page,{path:'test-results/pilot-'+name+'.png'})};

  await click('Vào sân bay Hải Minh');
  await click('Phi công chở khách');
  await click('Nhận chuyến TX246');
  await click('Tập bay trong mưa');
  for(const name of ['Cấp điện và kiểm tra động cơ','Kiểm tra đồng hồ và cánh lái','Xác nhận 18 khách và khóa cửa'])await click(name);
  const pass=async (name='Xác nhận chặng')=>{
    await click('Tiếp tục');
    await page.getByRole('button',{name,exact:true}).click({timeout:60000});
  };
  await shot('taxi');
  await pass();
  await pass();
  await click('Tiếp tục');
  await page.waitForFunction(()=>document.querySelector('progress')?.value>330);
  await click('Tạm dừng');
  await page.reload();
  await page.getByText(/Đã khôi phục vị trí/).waitFor();
  assert.ok(await page.locator('progress').evaluate(el=>el.value)>330);
  await shot('cruise');
  await pass();
  await click('Bay lại');
  await page.getByText(/Bay lại · Điểm/).waitFor();
  await pass();
  await page.setViewportSize({width:390,height:844});
  await pass('Chốt ca');
  await shot('paid');
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('trial')));
  assert.equal(saved.balance,488000);
  assert.equal(saved.driver_life.pilotReceipt.retries,1);
  assert.deepEqual(errors,[]);
  console.log('Pilot OK',browser.version());
}finally{await browser?.close();await server.close()}
