import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from './chrome-server.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5255,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(26000);
  await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:['xforce'],xp:900,station:0,vehicle:'xforce',paints:{},active:null,revision:2,history:[],homes:['room'],home:'room'})));
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',batterySaver:true})));
  await p.route('**/src/simulator.jsx*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:(await response.text()).replace('const quality = QUALITY[props.settings.quality];','window.driveProps=props;const quality = QUALITY[props.settings.quality];')});
  });
  await p.goto(new URL('/nghe-nghiep/tiep-tuc',server.resolvedUrls.local[0]).href);
  await p.locator('.compact-drive').waitFor();
  await p.locator('.drive-loading').waitFor({state:'hidden'});
  await p.locator('.dat-weather-select').evaluate(el=>{
    el.value='rain';
    el.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await p.waitForFunction(()=>window.driveProps?.session.current.rainLevel>0);
  for(const kind of ['flood','slide','tree']){
    console.log(kind);
    await p.evaluate(async kind=>{
      const {session,datRoute}=window.driveProps;
      const {regionalEvents}=await import('/src/game/region-events.js');
      const [event]=regionalEvents(datRoute,session.current,'city',null,kind);
      if(!event)throw Error('Missing regional incident');
      const offset=kind==="slide"?30:-30;
      Object.assign(session.current,{streetEvents:[event],x:event.x+offset*Math.cos(event.angle),
        z:event.z+offset*Math.sin(event.angle),yaw:-event.angle-Math.PI/2,speed:0,gear:'P',handbrake:true});
    },kind);
    await p.waitForFunction(kind=>window.driveProps.events.some(e=>e.kind===kind),kind);
    await p.waitForTimeout(600);
  }
  assert.deepEqual(errors,[]);
  console.log('storm ok');
}finally{await browser?.close();await server.close()}
