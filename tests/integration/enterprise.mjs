import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5606,hmr:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:390,height:844}});
  p.setDefaultTimeout(18000);
  const errors=[];
  p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,550))});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  try{
    await p.goto(server.resolvedUrls.local[0]+'nghe-nghiep/tiep-tuc');
    p.on('dialog',d=>d.accept());
    await p.evaluate(async()=>{
      const {initialProfile}=await import('/src/game/career.js');
      localStorage.setItem('vdo:career:guest:1',JSON.stringify({...initialProfile(),balance:6000000,xp:0,
        driver_life:{work:{points:4,count:2}}}));
    });
    await p.reload();
    await click('Bảng việc');
    await click(/Vòm Lá · Học việc/);
    for(const label of ['Nhận đơn','Cà phê','Sữa đặc','Khuấy đều','Bàn 3','25.000 ₫',/^Kết ca/])await click(label);
    await click('Đầu tư · Nhà trà');
    await p.getByRole('heading',{name:'Nhà trà'}).waitFor();
    await click(/^Mở cơ sở ·/);
    await click("Đồng ý");
    await p.getByLabel('Nhân sự',{exact:true}).selectOption('linh');
    await click('Thuê nhân viên và bắt đầu ca');
    await p.getByText(/Kết ca lúc/).waitFor();
    const after=await state();
    assert.equal(after.balance,515000);
    const shift=after.business.tea.shift;
    assert.equal(shift.driver,'linh');
    await p.evaluate(t=>{Date.now=()=>t},shift.due+1000);
    await click(/^Nhận lãi ·/);
    await p.getByText(/Đã cộng/).waitFor();
    await p.locator('.biz-report summary').click();
    const account=await state();
    assert.equal(account.balance,after.balance+shift.net);
    assert.equal(account.business.tea.count,1);
    assert.equal(account.driver_life.work.earnings[0],15000);
    assert.equal(account.xp,0);
    assert.equal(await p.locator('.biz-report-list button').count(),8);
    await p.locator('.biz-report').evaluate(el=>el.scrollIntoView());
    await testShot(p,{path:'test-results/enterprise88.png'});
    assert.deepEqual(errors,[]);
  }catch(e){console.log(e.message.slice(0,470));console.log((await p.locator('body').innerText()).slice(-750));throw e}
}finally{await browser?.close();await server.close()}
