import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5267,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:5000000,business:{transport:{cost:5000000,gross:0,expenses:0},fleet_vy:{count:3,cost:200000,gross:510000,expenses:300000}},owned:['xforce','vf3'],xp:900,station:0,vehicle:'xforce',paints:{},active:null,revision:2,history:[],homes:['room'],home:'room'})));
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',batterySaver:true})));
  p.on('dialog',d=>d.accept());
  await p.goto(new URL('/nghe-nghiep/tiep-tuc',server.resolvedUrls.local[0]).href);
  await p.getByRole('button',{name:'Bảng việc',exact:true}).click();
  await p.locator('.career-paths summary').click();
  await p.locator('.career-paths').getByRole('button',{name:/Công ty vận tải/}).click();
  await p.getByText('Tên và logo công ty',{exact:true}).click();
  await p.getByLabel('Tên công ty').fill('Vận tải Sao Việt');
  await p.getByRole('button',{name:'Mỏ neo'}).click();
  await p.getByText('Lưu tên và logo').click();
  await p.getByRole('heading',{name:'Vận tải Sao Việt'}).waitFor();
  await p.getByText('Chi nhánh · 0/3',{exact:true}).click();
  await p.getByText('Mở chi nhánh',{exact:true}).click();
  await p.getByRole("button",{name:"Đồng ý",exact:true}).click();
  await p.getByText('Chi nhánh · 1/3',{exact:true}).waitFor();
  const driver=p.locator('.fleet-driver').filter({hasText:'Thảo Vy'});
  await driver.getByText(/Doanh thu đã gồm/).waitFor();
  await driver.getByText('Giao tuyến · 2 giờ',{exact:true}).click();
  await driver.getByText('Đang chạy',{exact:true}).waitFor();
  await p.getByText(/Thu chi đội xe/).click();
  for(const [width,height] of [[375,812],[320,640],[844,390]]){
    await p.setViewportSize({width,height});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  const account=await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  assert.equal(account.balance,4100000);
  assert.equal(account.business.transport.logo,'anchor');
  assert.equal(account.business.fleet_vy.shift.bonus,30000);
  assert.equal(account.business.fleet_vy.hours,2);
  assert.deepEqual(errors,[]);
  console.log('Carrier passed');
}finally{await browser?.close();await server.close()}
