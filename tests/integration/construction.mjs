import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5263,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  const mixer=process.argv.includes('--mixer');
  await p.addInitScript(({vehicle,kind})=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:[vehicle],xp:900,station:0,vehicle,paints:{},active:{kind,completed:0,status:'accepted',id:'demo',start:2,end:3},revision:2,history:[],homes:['room'],home:'room'})),mixer?{vehicle:'truck-c1',kind:'mixer'}:{vehicle:'tipper',kind:'tipper'});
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
  const operations=mixer?['Nạp bê tông','Xả bê tông']:['Trút vào ben','Nâng thùng đổ đá'];
  for(const [i,label] of ['Nhận ca',...operations,'Kết ca'].entries()){
    console.log(label);
    const goal=await p.evaluate(()=>window.driveProps.mission.target);
    await place(goal.x,goal.z,-goal.angle-Math.PI/2);
    if(i===1&&!mixer)for(const name of ['Xúc đất đá','Quay cần']){
      await p.getByRole('button',{name,exact:true}).click();
      await p.waitForTimeout(700);
    }
    await p.getByRole('button',{name:label,exact:true}).click();
    await p.waitForFunction(i=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).revision===i+3,i,{timeout:60000}).catch(async e=>{console.log((await p.locator('body').innerText()).slice(-900));throw e});
  }
  assert.deepEqual(errors,[]);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).construction),1);
  console.log('construction ok');
}finally{await browser?.close();await server.close()}
