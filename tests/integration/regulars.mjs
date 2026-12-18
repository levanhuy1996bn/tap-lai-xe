import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5266,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});

  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(vehicle=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:[vehicle],xp:900,station:0,vehicle,paints:{},active:null,driver_life:{regulars:{2:{rides:4,trust:5,stars:5,progress:2,reply:"quiet"}}},revision:2,history:[],homes:['room'],home:'room'})),'xforce');
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',batterySaver:true})));
  await p.route('**/src/simulator.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const quality = QUALITY[props.settings.quality];','window.driveProps=props;const quality = QUALITY[props.settings.quality];')});
  });
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  await p.locator('.regular-calls summary').click();
  await p.getByText('Hôm nay thế nào?',{exact:true}).click();
  await p.getByText(/chốt xong sổ/).waitFor();
  await p.getByText('Hành trình của tôi',{exact:true}).click();
  await p.locator('.dat-map').waitFor();
  await p.getByRole('button',{name:'Điện thoại',exact:true}).click();
  const phone=p.locator('.career-phone[open]');
  await phone.getByText('Thu Hà gọi đặt xe',{exact:true}).click();
  await phone.locator('.regular-calls summary').click();
  await phone.getByText('Bạn nghỉ ngơi nhé',{exact:true}).click();
  await phone.locator('.regular-booking input').check();
  await phone.getByText('Nhận chuyến hợp đồng',{exact:true}).click();
  await p.setViewportSize({width:844,height:390});
  await p.locator('.compact-drive').waitFor();
  await p.locator('.drive-loading').waitFor({state:'hidden'});
  const place=(x,z,yaw)=>p.evaluate(([x,z,yaw])=>{
    Object.assign(window.driveProps.session.current,{x,z,yaw,speed:0,gear:'P',handbrake:true,trafficQuality:'off'});
  },[x,z,yaw]);
  const operations=['Đón khách','Trả khách'];
  for(const [i,label] of operations.entries()){
    console.log(label);
    await p.waitForFunction(i=>window.driveProps.mission.pickup===(i===0),i);
    const goal=await p.evaluate(()=>window.driveProps.mission.target);
    await place(goal.x,goal.z,goal.yaw??-goal.angle-Math.PI/2);
    await p.getByRole('button',{name:label,exact:true}).click();
    await p.waitForFunction(i=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).revision===i+4,i,{timeout:60000}).catch(async e=>{console.log((await p.locator('body').innerText()).slice(-900));throw e});
  }
  const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  assert.equal(state.driver_life.regulars[2].rides,5);
  assert.equal(state.history[0].bonuses.regular,120000);
  await p.getByText(/Thu Hà · Thân thiết/).waitFor();
  assert.deepEqual(errors,[]);
  console.log('Regular booking and contract passed');
}finally{await browser?.close();await server.close()}
