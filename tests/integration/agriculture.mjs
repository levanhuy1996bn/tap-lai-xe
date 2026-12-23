import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5264,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  const citrus=process.argv.includes('--citrus');
  const vehicle=process.env.WORK_VEHICLE;
  await p.addInitScript(({vehicle,kind})=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:[vehicle],xp:900,station:0,vehicle,paints:{},active:{kind,completed:0,status:'accepted',id:'demo',start:2,end:3},revision:2,history:[],homes:['room'],home:'room'})),citrus?{vehicle:vehicle||'truck-c1',kind:'citrus'}:{vehicle:vehicle||'truck-c1',kind:'rice'});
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
  const operations=citrus?['Chạy máy kéo','Bán nông sản']:['Chạy máy gặt','Bán nông sản'];
  for(const [i,label] of ['Nhận ca',...operations,'Kết ca'].entries()){
    console.log(label);
    const goal=await p.evaluate(()=>window.driveProps.mission.target);
    await place(goal.x,goal.z,-goal.angle-Math.PI/2);
    await p.getByRole('button',{name:label,exact:true}).click();
    if(process.env.CAPTURE&&i>0&&i<3){
      await p.waitForTimeout(1450);
      await testShot(p,{path:'/tmp/work-'+(vehicle||'agriculture')+i+'.png'});
    }
    const extra=i===1&&!citrus?'Cày ruộng sau gặt':null;
    if(extra){
      const finish=p.getByRole('button',{name:extra,exact:true});
      await finish.waitFor();
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).revision),i+2);
      await finish.click();
      if(process.env.CAPTURE){
        await p.waitForTimeout(1350);
        await testShot(p,{path:'/tmp/phase46-'+(vehicle||'agriculture')+'.png'});
      }
    }
    await p.waitForFunction(i=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).revision===i+3,i,{timeout:60000}).catch(async e=>{console.log((await p.locator('body').innerText()).slice(-900));throw e});
  }
  assert.deepEqual(errors,[]);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).supply),citrus?-1:1);
  console.log('agriculture ok');
}finally{await browser?.close();await server.close()}
