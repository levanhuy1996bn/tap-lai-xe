import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5257,open:false}});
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
  await p.waitForFunction(()=>window.driveProps?.session.current.roads);
  const types=await p.evaluate(()=>window.driveProps.datRoute.infrastructure.map(s=>s.kind));
  for(const kind of new Set(types)){
    await p.evaluate(kind=>{
      const {datRoute,session}=window.driveProps;
      const site=datRoute.infrastructure.find(s=>s.kind===kind);
      Object.assign(session.current,{x:site.stop.x,z:site.stop.z,yaw:-site.angle-Math.PI/2,
        speed:0,gear:'P',handbrake:true,trafficQuality:'off'});
      if(kind==='lift')session.current.roads.signals.get(site.id).phase=13;
    },kind);
    await p.waitForTimeout(750);
    console.log(kind);
  }
  assert.ok(types.includes('tunnel')&&types.includes('works')&&types.includes('limit'));
  assert.deepEqual(errors,[]);
  console.log('infrastructure ok');
}finally{await browser?.close();await server.close()}
