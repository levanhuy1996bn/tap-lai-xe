import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5251,open:false}});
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
  await p.getByRole('button',{name:'Cài đặt mô phỏng'}).click();
  await p.getByText('Tiện ích xe',{exact:true}).click();
  await p.getByText('Sự cố xe trên đường').click();
  await p.getByText('Thử · Hết ắc quy 12 V').click();
  await p.locator('.road-failure').waitFor();
  await p.locator('.seat-button').first().click();
  await p.waitForFunction(()=>window.driveProps.session.current.onFoot);
  await p.evaluate(()=>{
    const c=window.driveProps.session.current;
    Object.assign(c.onFoot,{x:c.x,z:c.z+c.vehicle.body.front-.65});
  });
  for(const label of ['Mở nắp ca-pô','Kiểm tra xe','Kích bình'])
    await p.locator('.road-failure').getByText(label,{exact:true}).click();
  await p.locator('.road-failure').waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log('breakdowns ok');
}finally{await browser?.close();await server.close()}
