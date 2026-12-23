import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5243,open:false}});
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
  await p.evaluate(()=>{
    const {session}=window.driveProps;
    Object.assign(session.current,{x:-376,z:480,yaw:-Math.PI/2,gear:'P',engineOn:true,handbrake:true});
  });
  const buy=p.getByRole('button',{name:/Mua vé phà/});
  await buy.waitFor();
  if(process.env.CAPTURE)await testShot(p,{path:'/tmp/port.png'});
  await buy.click();
  await p.waitForFunction(()=>window.driveProps.session.current.ferry?.phase==='boarding');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).balance),69040);
  await p.evaluate(()=>Object.assign(window.driveProps.session.current,{gear:'D',handbrake:false}));
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.driveProps.session.current.x>-368);
  await p.keyboard.up('w');
  await p.waitForFunction(()=>{
    const {x,speed}=window.driveProps.session.current;
    return x+speed*speed/15+speed*.2>=-354.5;
  });
  await p.keyboard.down('Space');
  await p.waitForFunction(()=>Math.abs(window.driveProps.session.current.speed)<.1);
  console.log(await p.evaluate(()=>window.driveProps.session.current.x));
  await p.waitForFunction(()=>window.driveProps.session.current.ferry?.phase==='sailing');
  await p.keyboard.up('Space');
  await p.waitForFunction(()=>window.driveProps.session.current.ferry?.elapsed>6);
  if(process.env.CAPTURE)await testShot(p,{path:'/tmp/ferry.png'});
  await p.waitForFunction(()=>window.driveProps.session.current.ferry?.phase==='arrived');
  assert.deepEqual(errors,[]);
  console.log('ferry ok');
}finally{await browser?.close();await server.close()}
