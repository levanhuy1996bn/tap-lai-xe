import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5245,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:['xforce'],xp:900,station:0,vehicle:'xforce',paints:{},active:null,revision:2,history:[],homes:['room'],home:'room'})));
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',batterySaver:true})));
  await p.route('**/src/simulator.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const quality = QUALITY[props.settings.quality];','window.driveProps=props;const quality = QUALITY[props.settings.quality];')});
  });
  await p.goto(new URL('/nghe-nghiep/tiep-tuc',server.resolvedUrls.local[0]).href);
  await p.locator('.compact-drive').waitFor();
  await p.locator('.drive-loading').waitFor({state:'hidden'});
  const place=(x,z,yaw)=>p.evaluate(([x,z,yaw])=>{
    Object.assign(window.driveProps.session.current,{x,z,yaw,speed:0,gear:'P',handbrake:true,trafficQuality:'off'});
  },[x,z,yaw]);
  await place(-298.25,340.3,0);
  await p.getByRole('button',{name:'Lấy vé'}).click();
  await p.getByRole('button',{name:/Trả vé P1-01/}).waitFor();
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>window.driveProps.session.current.parkedAt);
  await p.waitForTimeout(1800);
  await p.keyboard.press('t');
  await p.getByText('GPS',{exact:true}).first().click();
  await p.getByRole('button',{name:/Trả vé P1-01/}).click();
  await p.getByRole('button',{name:/Trả vé P1-01/}).waitFor({state:'hidden'});
  const account=await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  assert.equal(account.balance,73040);
  await p.getByText('Tìm xe của tôi').click();
  await p.getByText('Dừng tìm').waitFor();
  assert.deepEqual(errors,[]);
  console.log('parking ok');
}finally{await browser?.close();await server.close()}
