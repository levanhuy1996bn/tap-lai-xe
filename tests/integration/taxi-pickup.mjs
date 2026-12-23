import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5599,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(32000);
  const errors=[];
  p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,550))});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  try{
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await click('Dựng xe tại bến');
    await click('Vẫy taxi');
    await click('Giơ tay vẫy xe');
    await p.getByText(/Xe đến sau khoảng/).waitFor();
    await testShot(p,{path:'test-results/taxi-coming.png'});
    await p.getByText('Taxi đã đến').waitFor();
    await click('Xem taxi');
    await p.waitForTimeout(850);
    await testShot(p,{path:'test-results/taxi-hail.png'});
    await click('Về nhân vật');
    await click('Hủy taxi');
    await click('Điện thoại');
    await click('Gọi taxi');
    await p.getByLabel('Điểm đón taxi').selectOption('1');
    await p.getByLabel('Điểm đến taxi').selectOption('3');
    await click('Tìm tài xế');
    await p.getByText(/Đến Hồ Sen Plaza/).waitFor();
    await click('Hủy taxi');
    await p.getByText('Vẫy taxi').waitFor();
    assert.equal((await state())?.balance??20000,20000);
    assert.deepEqual(errors,[]);
    console.log('OK',browser.version());
  }catch(e){
    console.log(e.message.slice(0,550));
    console.log((await p.locator('body').innerText()).slice(-850));
    throw e;
  }
}finally{await browser?.close();await server.close()}
