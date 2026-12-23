import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5604,hmr:false}});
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
    const board=async()=>{
      await click('Điện thoại');
      await click('Việc làm');
    };
    await board();
    await p.getByLabel('Phương tiện',{exact:true}).selectOption({label:'Không cần xe'});
    await p.getByLabel('Địa điểm',{exact:true}).selectOption({label:'Vòm Lá'});
    await click(/Vòm Lá · Học việc/);
    await click('Nhận đơn');
    await click('Trà đen');
    await p.getByText(/Chưa đúng/).waitFor();
    await click('Cà phê');
    await p.getByRole('button',{name:'Sữa đặc'}).waitFor();
    await p.reload();
    await board();
    for(const name of ['Sữa đặc','Khuấy đều','Bàn 1','25.000 ₫',/^Kết ca/])await click(name);
    await p.getByText(/Thăng bậc!/).waitFor();
    assert.equal((await state()).balance,35000);
    await p.setViewportSize({width:390,height:844});
    await click(/Nhà trà · Ca sáng/);
    await click('Nhận đơn');
    await click('Trà xanh');
    await click('Sen');
    await click('Ủ nóng');
    await click('Bàn 2');
    await click('10.000 ₫');
    await p.getByText(/Đơn 2\/2/).waitFor();
    await testShot(p,{path:'test-results/tea84.png'});
    await click('Xin nghỉ');
    await click('Xác nhận nghỉ');
    await p.getByText(/Đã nghỉ ca/).waitFor();
    assert.equal((await state()).balance,35000);
    assert.deepEqual(errors,[]);
  }catch(e){console.log(e.message.slice(0,450));console.log((await p.locator('body').innerText()).slice(-950));throw e}
}finally{await browser?.close();await server.close()}
