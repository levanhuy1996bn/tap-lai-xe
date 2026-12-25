// Real touches on the on-foot and bicycle stick, plus the walking keys.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5241,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const errors=[];
  const open=async(vehicle,options)=>{
    const p=await browser.newPage(options);
    p.setDefaultTimeout(30000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(vehicle=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({
      balance:74040,owned:['xforce','dat-city-bike'],xp:900,station:0,vehicle,paints:{},
      active:null,revision:2,history:[],homes:['room'],home:'room'})),vehicle);
    await p.route('**/src/dat.js*',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('if (run.completed) return;','window.stickTest={run,input};if (run.completed) return;')});
    });
    await p.goto(new URL('/nghe-nghiep/tiep-tuc',server.resolvedUrls.local[0]).href);
    await p.waitForFunction(()=>window.stickTest);
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    return p;
  };
  const mobile={viewport:{width:390,height:844},hasTouch:true,isMobile:true};
  const thumb=async p=>{
    const cdp=await p.context().newCDPSession(p);
    const send=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y])=>({id:0,x,y}))});
    return async(dx,dy,check)=>{
      const box=await p.locator('.stick-base').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
      await send('touchStart',[x,y]);await send('touchMove',[x+dx,y+dy]);
      await p.waitForFunction(check);
      await send('touchEnd');
      await p.waitForFunction(()=>!window.stickTest.input.throttle&&!window.stickTest.input.left&&!window.stickTest.input.right&&!window.stickTest.input.pushBack);
    };
  };
  const ride=await open('dat-city-bike',mobile),push=await thumb(ride);
  await push(0,-54,()=>window.stickTest.run.car.onFoot.bike.speed>1.5);
  await push(45,-30,()=>window.stickTest.run.car.onFoot.bike.steer<0);
  await push(0,54,()=>window.stickTest.run.car.onFoot.bike.speed<=0);
  await ride.close();

  const walk=await open('xforce',mobile);
  await walk.getByRole('button',{name:'Menu hành trình'}).tap();
  await walk.getByRole('button',{name:'Xuống xe',exact:true}).tap();
  const lean=await thumb(walk);
  await lean(0,-22,()=>window.stickTest.run.car.onFoot.moving&&!window.stickTest.run.car.onFoot.running);
  await lean(0,-54,()=>window.stickTest.run.car.onFoot.running);
  await walk.getByRole('button',{name:/Nhảy/}).tap();
  await walk.waitForFunction(()=>window.stickTest.run.car.onFoot.landed>0||window.stickTest.run.car.onFoot.hop);
  await walk.close();

  const desk=await open('xforce',{viewport:{width:1280,height:720}});
  await desk.keyboard.press('Enter');
  await desk.waitForFunction(()=>window.stickTest.run.car.onFoot);
  await desk.keyboard.down('w');
  await desk.keyboard.down('Shift');
  await desk.waitForFunction(()=>window.stickTest.run.car.onFoot.running);
  await desk.waitForTimeout(400);
  await desk.keyboard.up('Shift');
  await desk.waitForFunction(()=>!window.stickTest.run.car.onFoot.running);
  await desk.evaluate(()=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'ShiftLeft',key:'Shift',bubbles:true}))});
  await desk.waitForFunction(()=>window.stickTest.run.car.onFoot.running);
  await desk.keyboard.press('Space');
  await desk.waitForFunction(()=>window.stickTest.run.car.onFoot.landed>0);
  assert.deepEqual(errors,[]);
  console.log('Touch stick, Shift and jump passed');
}finally{
  await browser?.close();
  await server.close();
}
