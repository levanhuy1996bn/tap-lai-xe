import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5232,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  const key='vdo:career:guest:1';
  await p.addInitScript(key=>localStorage.setItem(key,JSON.stringify({
    balance:74040,owned:['xforce','dat-ebike'],xp:900,station:0,vehicle:'dat-ebike',paints:{},
    active:null,revision:2,history:[],homes:['room'],home:'room'
  })),key);
  await p.route('**/src/game/bicycle.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const turn=Number(input.left','window.bikeTest={b,p,input};const turn=Number(input.left')});
  });
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({arrowPad:true})));
  await p.goto(new URL('/nghe-nghiep/tiep-tuc',server.resolvedUrls.local[0]).href);
  await p.waitForFunction(()=>window.bikeTest);
  const right=async()=>p.waitForFunction(()=>{
    const {b,input}=window.bikeTest;
    return input.right&&!input.left&&b.steer<0;
  });
  const neutral=async()=>p.waitForFunction(()=>!window.bikeTest.input.right&&!window.bikeTest.input.left);
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.bikeTest.b.speed>1);
  for(const [signal,key] of [['x','d'],['z','ArrowRight'],['x','ArrowRight'],['z','d']]){
    await p.keyboard.down(signal);
    await p.keyboard.down(key);
    await right();
    await p.keyboard.up(signal);
    await p.keyboard.up(key);
    await neutral();
  }
  await p.keyboard.up('w');
  await p.keyboard.down('ArrowUp');
  await p.keyboard.press('z');
  await p.keyboard.press('x');
  await p.keyboard.down('ArrowRight');
  await right();
  await p.keyboard.up('ArrowRight');
  await neutral();
  await p.keyboard.down('ArrowLeft');
  await p.waitForFunction(()=>window.bikeTest.b.steer>0);
  await p.keyboard.press('x');
  await p.keyboard.down('ArrowRight');
  await p.keyboard.down('ArrowLeft'); // auto-repeat must not reclaim steering
  await right();
  await p.locator('.foot-pad [title="Sang phải (D)"][data-pressed=true]').waitFor();
  await p.keyboard.up('ArrowLeft');
  const initial=await p.evaluate(()=>window.bikeTest.p.yaw);
  for(const key of ['z','x','z','x']){
    await p.keyboard.press(key);
    await p.waitForTimeout(350);
    assert.ok(await p.evaluate(()=>window.bikeTest.input.right&&window.bikeTest.b.steer<0));
  }
  assert.ok(await p.evaluate(yaw=>Math.abs(window.bikeTest.p.yaw-yaw)>.05,initial));
  await p.keyboard.up('ArrowRight');
  await p.keyboard.up('ArrowUp');
  await neutral();
  const cdp=await p.context().newCDPSession(p);
  const touch=async(type,...ids)=>{
    const touchPoints=await Promise.all(ids.map(async id=>{
      const box=await p.locator('.foot-pad button').nth(id).boundingBox();
      return {id,x:box.x+box.width/2,y:box.y+box.height/2};
    }));
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  };
  await p.getByLabel('Xi nhan trái (Z)').tap();
  await touch('touchStart',1);
  await touch('touchStart',1,3);
  await p.waitForFunction(()=>window.bikeTest.input.left);
  await touch('touchStart',1,3,5);
  await right();
  assert.ok(await p.evaluate(()=>window.bikeTest.input.throttle));
  await touch('touchEnd');
  await neutral();
  assert.deepEqual(errors,[]);
  console.log('E-bike steering passed');
}finally{
  await browser?.close();
  await server.close();
}
