import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:5254,open:false}});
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
  await p.goto(new URL('/nghe-nghiep',server.resolvedUrls.local[0]).href);
  await p.getByText('Giải đua cá nhân',{exact:true}).click();
  await p.getByText('VinFast VF 3',{exact:true}).click();
  await p.locator('.compact-drive').waitFor();
  await p.locator('.drive-loading').waitFor({state:'hidden'});
  await p.waitForFunction(()=>window.driveProps?.mission?.race);
  const driveTo=end=>p.evaluate(async end=>{
    const {datPoint}=await import('/src/dat-geometry.js');
    const {updateRace}=await import('/src/game/time-trial.js');
    const {mission,datRoute,session}=window.driveProps;
    const run={route:datRoute,car:session.current,race:mission.race};
    for(let at=146;at<=end;at++){
      run.progress=at;
      Object.assign(run.car,datPoint(datRoute.main,at,2));
      updateRace(run,.05);
    }
  },end);
  await driveTo(1051);
  await p.getByText('Kỷ lục mới!',{exact:true}).waitFor();
  await p.getByText('Đua lại',{exact:true}).click();
  await p.waitForFunction(()=>window.driveProps.mission.race.best?.trace?.length>100);
  await driveTo(151);
  await p.waitForTimeout(800);
  await p.locator('.job-hud button').first().click();
  await p.getByText(/1. VinFast VF 3/).waitFor();
  assert.deepEqual(errors,[]);
  console.log('sprint ok');
}finally{await browser?.close();await server.close()}
