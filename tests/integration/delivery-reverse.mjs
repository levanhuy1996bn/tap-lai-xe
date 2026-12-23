import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5236,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  for(const [vehicle,width,height] of [['dat-city-bike',390,844],['dat-ebike',390,844],['dat-scooter',844,390],['vf3',390,844],['vf3',844,390],['vf3',1280,800]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,isMobile:width<900});
    const errors=[];
    p.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)});
    p.setDefaultTimeout(18000);
    await p.addInitScript(vehicle=>{
      localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',batterySaver:true,autoReverse:true}));
      localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:5000000,owned:['xforce',vehicle],xp:510,station:1,vehicle,paints:{},active:{id:'tea',kind:'tea',status:'picked_up',start:1,end:0,since:Date.now()-600000,damage:0},revision:2,history:[],homes:['room'],home:'room'}));
    },vehicle);
    await p.route('**/src/game/career.js*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('coldStart(run.car);','Object.assign(run.car,{x:drop.x,z:drop.z,yaw:drop.yaw??0});coldStart(run.car);window.testCar=run.car;window.customer=recipient(drop);')});
    });
    await p.goto(new URL('/nghe-nghiep/tiep-tuc',server.resolvedUrls.local[0]).href);
    await p.locator(".job-hud").waitFor().catch(async e=>{console.log((await p.locator("body").innerText()).slice(0,450));throw e});
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    if(vehicle==='dat-city-bike'){
      await p.keyboard.press('x');
      assert.equal(await p.getByLabel('Đổi góc xe hai bánh').innerText(),'Ghi đông');
    }
    if(vehicle==='vf3'){
      await p.evaluate(()=>window.testCar.gear='R');
      const assist=p.locator('.reverse-assist');
      await p.waitForTimeout(350);
      assert.equal(await assist.count(),0);
      await p.evaluate(()=>window.testCar.gear='P');
      await assist.waitFor({state:'hidden'});
      await p.keyboard.press('Enter');
      await p.waitForFunction(()=>window.testCar.onFoot);
      await p.evaluate(()=>{
        const {x,z}=window.customer;
        Object.assign(window.testCar.onFoot,{x,z:z+1.16});
      });
      await p.getByRole('button',{name:'Bàn giao tận tay',exact:true}).click();
    }else{
      await p.getByRole('button',{name:'Giao hàng',exact:true}).click();
    }
    await p.getByText('Đang bàn giao…',{exact:true}).waitFor();
    assert.equal(await p.locator('.job-receipt').count(),0);
    await p.waitForTimeout(1400);
    if(process.env.CAPTURE)await testShot(p,{path:'/tmp/'+vehicle+'.png'});
    await p.locator('.job-receipt').waitFor();
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).history.length),1);
    assert.deepEqual(errors,[]);
    console.log(vehicle,'ok');
    await p.close();
  }
}finally{await browser?.close();await server.close()}
