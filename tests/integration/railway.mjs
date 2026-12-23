import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5242,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(14000);
  await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:['xforce'],xp:900,station:0,vehicle:'xforce',paints:{},active:null,revision:2,history:[],homes:['room'],home:'room'})));
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',batterySaver:true})));
  await p.addInitScript(()=>{
    window.tones=[];
    const original=AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime=function(value,time){
      if([945,311,105].includes(value))window.tones.push(value);
      return original.call(this,value,time);
    };
  });
  await p.route('**/src/simulator.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const quality = QUALITY[props.settings.quality];','window.driveProps=props;const quality = QUALITY[props.settings.quality];')});
  });
  await p.goto(new URL('/nghe-nghiep/tiep-tuc',server.resolvedUrls.local[0]).href);
  await p.locator('.compact-drive').waitFor();
  await p.locator('.drive-loading').waitFor({state:'hidden'});
  await p.keyboard.press('Shift');
  await p.evaluate(()=>{
    const {datRoute,session}=window.driveProps,car=session.current;
    const {x,z,angle}=datRoute.railway[0].stop;
    Object.assign(car,{x,z,yaw:-angle-Math.PI/2,datStartedAt:3600000-(car.datClock+5)*90000});
  });
  await p.waitForFunction(()=>window.driveProps.session.current.rail?.z>5);
  assert.ok(await p.evaluate(()=>[945,311,105].every(hz=>window.tones.includes(hz))));
  if(process.env.CAPTURE)await testShot(p,{path:'/tmp/rail.png'});
  await p.keyboard.press('m');
  await p.locator('.world-places').waitFor();
  assert.ok(await p.locator('.world-places option[value^="rail-"]').count());
  await p.locator('.world-places').selectOption('rail-0');
  assert.deepEqual(errors,[]);
  console.log('railway ok');
}finally{await browser?.close();await server.close()}
