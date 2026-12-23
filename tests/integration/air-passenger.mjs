import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5627,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:1366,height:880}});
  p.setDefaultTimeout(18000);
  const errors=[];
  p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,550))});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  try{
    const skip=ms=>p.evaluate(ms=>{const prev=Date.now;Date.now=()=>prev()+ms},ms);
    const shot=async name=>{await p.waitForTimeout(600);await testShot(p,{path:'test-results/passenger-'+name+'.png'})};
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    await click('Dựng xe tại bến');
    await click(/^Quầy vé/);
    for(const back of [false,true]){
      await p.locator('summary').filter({hasText:'Máy bay'}).click();
      await click('Gọi taxi ra sân bay');
      await p.locator('.air-passenger').waitFor();
      await skip(9000);
      await click('Vào ga đi');
      if(!back)await click('Thử mưa và chậm chuyến');
      await click(back?'1A':'2D');
      await click(back?'Không ký gửi':'2 kiện');
      await click(/^Soát vé/);
      if(!back){
        await p.getByText(/Hoãn mở cửa/).waitFor();
        await skip(13000);
      }
      await click(back?'Cửa H1':'Cửa A1');
      await click('Lên xe buýt sân đỗ');
      await skip(7000);
      await click('Lên máy bay');
      await click(/^Cài dây an toàn/);
      // The seat and the moving aircraft share .air-window. Wait for the persisted transition.
      await p.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.airTrip.stage==='flight');
      if(!back){
        await p.reload();
        await p.locator('.air-window').waitFor();
        await skip((await state()).driver_life.airTrip.started+24000-await p.evaluate(()=>Date.now()));
        await shot('window');
        await skip(25000);
        await click('Xuống máy bay');
      }else await click('Tua đến ga đến');
      await skip(7000);
      await click('Vào ga đến');
      if(!back){
        await p.setViewportSize({width:390,height:844});
        await click(/^Nhận TX247-.*-1$/);
        assert.ok(await p.getByRole('button',{name:/^Nhận TX247-.*-2$/}).isDisabled());
        await skip(16000);
        await click(/^Nhận TX247-.*-2$/);
      }
      await click(/^Đón xe tới/);
      await skip(9000);
      await click(/^Xuống xe ·/);
      if(!back){
        await click(/^Thuê phòng/);
        await click('Vào phòng 302');
        await click('Ra phố');
        await click('Bến xe');
        await click('Quầy vé về đô thị');
      }
    }
    await click(/^Quầy vé/);
    await click('Nhận lại xe');
    const saved=await state();
    assert.equal(saved.driver_life.parking,undefined);
    assert.equal(saved.balance,0);
    assert.deepEqual(errors,[]);
    console.log('Air passenger OK',browser.version());
  }catch(e){
    console.log((await p.locator('body').innerText()).slice(-600));
    throw e;
  }
}finally{await browser?.close();await server.close()}
