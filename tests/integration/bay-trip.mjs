import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5621,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.setDefaultTimeout(18000);
  await page.goto(server.resolvedUrls.local[0]+'tests/integration/bay-trip.html');
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const shot=async name=>{await page.waitForTimeout(650);await testShot(page,{path:'test-results/bay-trip-'+name+'.png'})};
  const skip=ms=>page.evaluate(ms=>{const previous=Date.now;Date.now=()=>previous()+ms},ms);
  await click('Vào cảng Hải Minh');
  await click('Vé tàu Vịnh Ngọc');
  for(const [label,back] of [['Cabin C2',false],['Ghế A1',true]]){
    await page.getByRole('button',{name:new RegExp('^'+label)}).click();
    if(!back)await click('2 kiện');
    await click('Làm thủ tục · Gửi 2 kiện');
    await click('Qua cầu dẫn');
    if(!back)await shot('gangway');
    await skip(5000);
    await click('Vào '+label+' và khởi hành');
    if(!back){
      await page.reload();
      await page.getByText(/Cabin C2 · .*2 kiện/).first().waitFor();
    }
    await skip(12000);
    await shot(back?'seat':'cabin');
    await click('Lên boong');
    for(const label of ['Tới mũi','Phải','Trái','Lùi'])await click(label);
    await shot(back?'return':'deck');
    await page.mouse.move(170,270);
    await page.mouse.down();
    await page.mouse.move(70,270,{steps:6});
    await page.mouse.up();
    await click('Nhìn thẳng');
    await click('Về '+label);
    await skip(33000);
    await click(back?'Xuống cảng Hải Minh':'Xuống đảo');
    await skip(5000);
    await click('Nhận lại 2 kiện');
    if(!back){
      await page.setViewportSize({width:390,height:844});
      await click('Bãi biển');
      await shot('beach');
      await click('Nghỉ tại bungalow');
      await shot('rest');
      await click('Quầy vé về Hải Minh');
    }
  }
  await page.getByRole('button',{name:'Ra phố'}).waitFor();
  await page.getByText('Đã hoàn thành 1 chuyến khứ hồi').waitFor();
  const p=await page.evaluate(()=>JSON.parse(localStorage.getItem('trial')));
  assert.equal(p.balance,2000);
  assert.equal(p.driver_life.bayReturns,1);
  assert.deepEqual(errors,[]);
  console.log('Bay OK',browser.version());
}finally{await browser?.close();await server.close()}
