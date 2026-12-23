import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5265,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const fire of [false,true]){
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(vehicle=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:[vehicle],xp:900,station:0,vehicle,paints:{},active:null,revision:2,history:[],homes:['room'],home:'room'})),fire?'truck-c1':'xforce');
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',batterySaver:true})));
  await p.route('**/src/simulator.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const quality = QUALITY[props.settings.quality];','window.driveProps=props;const quality = QUALITY[props.settings.quality];')});
  });
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  await p.locator('.emergency-desk summary').click();
  await p.getByRole('button',{name:fire?'Nhận ca cứu hỏa':'Nhận ca cấp cứu',exact:true}).click();
  await p.locator('.compact-drive').waitFor();
  await p.locator('.drive-loading').waitFor({state:'hidden'});
  const place=(x,z,yaw)=>p.evaluate(([x,z,yaw])=>{
    Object.assign(window.driveProps.session.current,{x,z,yaw,speed:0,gear:'P',handbrake:true,trafficQuality:'off'});
  },[x,z,yaw]);
  const operations=fire?['Nhận thiết bị','Dập lửa']:['Đón bệnh nhân','Bàn giao bệnh nhân'];
  for(const [i,label] of operations.entries()){
    console.log(label);
    await p.waitForFunction(i=>window.driveProps.mission.pickup===(i===0),i);
    const goal=await p.evaluate(()=>window.driveProps.mission.target);
    await place(goal.x,goal.z,-goal.angle-Math.PI/2);
    await p.getByRole('button',{name:label,exact:true}).click();
    if(i===1){
      await p.waitForFunction(()=>!!window.driveProps.mission?.exchange);
      if(process.env.SNAPSHOTS){
        await p.waitForTimeout(2000);
        await testShot(p,{path:'/tmp/'+(fire?'fire49':'medic49')+'.png'});
      }
    }
    await p.waitForFunction(i=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).revision===i+4,i,{timeout:60000}).catch(async e=>{console.log((await p.locator('body').innerText()).slice(-900));throw e});
  }
  await p.locator('.response-review').waitFor();
  assert.deepEqual(errors,[]);
  const report=await p.locator('.response-review').innerText();
  assert.match(report,/giây/);
  assert.match(report,/hư hỏng/);
  console.log(report);
  await p.close();
  }
}finally{await browser?.close();await server.close()}
