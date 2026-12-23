import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5601,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(60000);
  const errors=[];
  p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,550))});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  try{
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await click('Dựng xe tại bến');
    const moto=process.env.MOTO==='1';
    if(moto){
      await click('Điện thoại');
      await click('Gọi taxi');
      await p.getByLabel('Loại xe đón').selectOption('bike');
      await click('Tìm tài xế');
    }else{
      await click('Vẫy taxi');
      await click('Giơ tay vẫy xe');
    }
    await p.getByText(/Xe đến sau khoảng/).waitFor();
    await testShot(p,{path:'test-results/taxi-coming.png'});
    await p.getByText('Taxi đã đến').waitFor();
    await click(moto?'Lên xe ôm':'Lên taxi');
    await p.getByText(/Kéo để ngắm cảnh/).waitFor();
    await testShot(p,{path:'test-results/'+(moto?'moto':'cab')+'-seat.png'});
    await p.mouse.move(800,410);await p.mouse.down();await p.mouse.move(500,370,{steps:12});await p.mouse.up();await p.waitForTimeout(500);
    await testShot(p,{path:'test-results/'+(moto?'moto':'cab')+'-pan.png'});
    await p.getByLabel('Điểm đến mới').selectOption('2');
    await click('Đổi điểm đến');
    await p.getByText(/^Kho công nghiệp ·/).waitFor();
    await p.reload();
    await p.getByText(/^Kho công nghiệp ·/).waitFor();
    await click('Yêu cầu dừng');
    await p.getByText('Đang vào lề phải').waitFor();
    await click('Xuống xe bên phải');
    await p.getByRole('button',{name:'Thanh toán',exact:true}).waitFor();
    await p.reload();
    await click('Thanh toán');
    await p.getByLabel('Đánh giá tài xế').waitFor();
    await p.reload();
    await p.getByLabel('Đánh giá tài xế').selectOption('4');
    await click('Gửi đánh giá');
    await p.getByText('Vẫy taxi').waitFor();
    const paid=await state();
    assert.equal(paid.driver_life.taxi.stars,4);
    assert.equal(paid.balance,20000-paid.driver_life.taxi.amount);
    await p.close();
    assert.deepEqual(errors,[]);
    console.log('OK',browser.version());
  }catch(e){
    console.log(e.message.slice(0,550));
    console.log((await p.locator('body').innerText()).slice(-850));
    throw e;
  }
}finally{await browser?.close();await server.close()}
