import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5597,hmr:false}});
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
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    await click('Dựng xe tại bến');
    await click('Điện thoại');
    await click(/Chuyến đi/);
    await click(/^Đặt vé/);
    await click(/^Hủy vé/);
    await p.getByText(/^Đã hoàn/).waitFor();
    assert.equal((await state()).balance,20000);
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
    await click(/^Quầy vé/);
    await p.getByLabel('Ghế',{exact:true}).selectOption('3');
    await click(/^Đặt vé/);
    await click('Lên xe khách');
    await p.locator('.trip-cabin').waitFor();
    await p.reload();
    await p.locator('.trip-cabin').waitFor();
    assert.equal((await state()).driver_life.ticket.seat,3);
    await click('Xuống xe');
    await click(/Quầy vé · Showroom/);
    await click(/^Đặt vé/);
    await click('Lên xe khách');
    await click('Xuống xe');
    await click(/Quầy vé · Khu nhà trọ/);
    await click('Nhận lại xe');
    await p.locator('.trip-form').waitFor({state:'hidden'});
    const done=await state();
    assert.equal(done.balance,14000);
    assert.ok(!done.driver_life.parking);
    await p.evaluate(()=>{
      const key='vdo:career:guest:1';
      const profile=JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key,JSON.stringify({...profile,owned:[],vehicle:null}));
    });
    await p.reload();
    await click(/Quầy vé · Khu nhà trọ/);
    await click(/^Đặt vé/);
    await click('Lên xe khách');
    await click('Xuống xe');
    await click(/Quầy vé · Showroom/);
    await click('Kết thúc hành trình');
    await p.locator('.trip-form').waitFor({state:'hidden'});
    assert.equal((await state()).balance,11000);
    assert.deepEqual(errors,[]);
    console.log('OK',browser.version());
  }catch(e){
    console.log(e.message.slice(0,550));
    console.log((await p.locator('body').innerText()).slice(-850));
    throw e;
  }
}finally{await browser?.close();await server.close()}
