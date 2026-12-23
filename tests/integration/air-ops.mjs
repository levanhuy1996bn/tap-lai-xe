import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({plugins:[{name:'fast-pilot',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/pilot.jsx'))return code.replace('if(!b.hold)advancePilot','for(let n=0;n<8&&!b.hold;n++)advancePilot');
  }}],server:{host:'127.0.0.1',port:5628,hmr:false}});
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
    const now=Date.now,base=now();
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
  const shot=async name=>{await page.waitForTimeout(650);await testShot(page,{path:'test-results/ops-'+name+'.png'})};

  await click('Vào sân bay Hải Minh');

  await click('Việc làm hàng không');
  await page.getByRole('button',{name:/Nhân viên làm thủ tục/}).click();
  for(const [seat,count] of [['1C',1],['2A',2],['1B',0]]){
    await click(seat);
    await click(count+' kiện');
    await click('Cấp vé');
  }
  await page.reload();
  await page.setViewportSize({width:390,height:844});
  await click('Ghế 1B');
  await page.getByRole('alert').waitFor();
  for(const k of ['Ghế 1C','Ghế 2A','Ghế 1B','Nước lọc','Trà','Chăn','Báo cabin sẵn sàng','H2'])await click(k);
  await shot('ramp');
  for(const tag of ['1C-1','2A-1','2A-2'])await page.getByRole('button',{name:new RegExp('TX246C-.*-'+tag+'$')}).click();
  for(const k of ['Khoang A','Khoang B','Giải phóng sân đỗ','780 kg','Cấp điện và kiểm tra động cơ','Kiểm tra đồng hồ và cánh lái','Kiểm tra chốt hàng và khóa cửa'])await click(k);
  await page.setViewportSize({width:1366,height:880});
  for(let i=3;i<=7;i++){
    await click('Tiếp tục');
    await page.getByRole('button',{name:i===7?'Chốt ca':'Xác nhận chặng',exact:true}).click({timeout:60000});
  }
  await shot('paid');
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('trial')));
  assert.equal(saved.balance,613000);
  assert.deepEqual(saved.driver_life.airOpsReceipt.seats,['1C','2A','1B']);
  assert.deepEqual(errors,[]);
  console.log('Air ops OK',browser.version());
}finally{await browser?.close();await server.close()}
