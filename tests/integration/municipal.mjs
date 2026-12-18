import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5250,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:['truck-c1'],xp:900,station:0,vehicle:'truck-c1',paints:{},active:{kind:'sweep',completed:0,status:'accepted',id:'demo',start:1,end:2},revision:2,history:[],homes:['room'],home:'room'})));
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
  for(const [i,label] of ['Nhận ca','Quét mặt đường','Tưới rửa mặt đường','Quét mặt đường','Tưới rửa mặt đường','Kết ca'].entries()){
    const goal=await p.evaluate(()=>window.driveProps.mission.target);
    await place(goal.x,goal.z,-goal.angle-Math.PI/2);
    await p.getByRole('button',{name:label,exact:true}).click();
    if(label==='Quét mặt đường'){
      await p.getByRole('button',{name:'Tưới rửa mặt đường',exact:true}).waitFor();
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).revision),i===1?3:4);
    }else{
      const revision=[3,3,4,4,5,6][i];
      await p.waitForFunction(n=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).revision===n,revision);
    }
  }
  assert.deepEqual(errors,[]);
  console.log('municipal ok');
}finally{await browser?.close();await server.close()}
