import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5248,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:['truck-c1'],xp:900,station:0,vehicle:'truck-c1',paints:{},active:{kind:'material',status:'accepted',id:'demo',start:0,end:3},revision:2,history:[],homes:['room'],home:'room'})));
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
  const goal=await p.evaluate(()=>window.driveProps.mission.target);
  await place(goal.x,goal.z+3,-Math.PI/2);
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>window.driveProps.session.current.onFoot);
  const door=await p.evaluate(()=>{
    const foot=window.driveProps.session.current.onFoot;
    const before={x:foot.x,z:foot.z};
    Object.assign(foot,window.driveProps.mission.depot);
    return before;
  });
  await p.getByText('Vào kho',{exact:true}).click();
  await p.locator('.depot').waitFor();
  for(const key of 'dEddwLddddLaaaassLddddL')await p.keyboard.press(({E:'Enter',L:'Space'})[key]??key);
  await p.getByText(/Đủ tải/).waitFor();
  await p.getByText('Ra kho',{exact:true}).click();
  await p.locator(".depot").waitFor({state:"detached"});
  await p.evaluate(d=>Object.assign(window.driveProps.session.current.onFoot,d),door);
  await p.keyboard.press('Enter');
  await p.getByText('Xác nhận 2.600 kg',{exact:true}).click();
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).active.status==='picked_up');
  assert.deepEqual(errors,[]);
  console.log('depot ok');
}finally{await browser?.close();await server.close()}
