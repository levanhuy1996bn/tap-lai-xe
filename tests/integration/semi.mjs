import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5247,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:['truck-c1'],xp:900,station:0,vehicle:'truck-c1',paints:{},active:{kind:'container',status:'accepted',id:'demo',start:2,end:3},revision:2,history:[],homes:['room'],home:'room'})));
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
  const dock=async key=>{
    const d=await p.evaluate(k=>window.driveProps.session.current.semi[k],key);
    await place(d.x,d.z,d.yaw);
  };
  await dock('origin');
  await p.getByText('Ghép và niêm phong',{exact:true}).click();
  await p.getByText('Tháo tạm',{exact:true}).click();
  await p.getByText('Ghép lại',{exact:true}).click();
  // Stage the coupled trailer in the yard before returning to the existing seal checkpoint.
  await place(2224,17,-Math.PI/2);
  await p.evaluate(()=>{
    const c=window.driveProps.session.current;
    Object.assign(c.semi,{x:c.x-.32,z:c.z,yaw:c.yaw});
    c.datStartedAt=4*3600000-c.datClock*90000;
  });
  await p.waitForTimeout(1800);
  await testShot(p,{path:'test-results/port-container-yard.png'});
  assert.ok(await p.evaluate(()=>Math.abs(window.driveProps.session.current.z-17)<.5));
  await dock('destination');
  await p.evaluate(()=>{
    const c=window.driveProps.session.current,t=c.semi;
    Object.assign(t,{x:c.x+.32*Math.sin(c.yaw),z:c.z+.32*Math.cos(c.yaw),yaw:c.yaw});
  });
  await p.getByText('Tháo moóc và giao',{exact:true}).click();
  await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('vdo:career:guest:1')).active);
  assert.deepEqual(errors,[]);
  console.log('semi ok');
}finally{await browser?.close();await server.close()}
