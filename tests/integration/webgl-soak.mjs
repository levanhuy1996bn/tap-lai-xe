import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import {createServer} from 'vite';
// Apple Silicon reports shared GPU memory for the whole machine, not this tab.
function systemGpuBytes(){
  if(process.platform!=='darwin')return;
  try{
    const stats=execFileSync('ioreg',['-r','-c','AGXAccelerator','-d','1'],{encoding:'utf8'});
    const match=stats.match(/"In use system memory"=(\d+)/);
    if(match)return Number(match[1]);
  }catch{} // Optional counter on machines where ioreg is unavailable.
}
const server=await createServer({server:{host:'127.0.0.1',hmr:false,port:0,open:false}});
await server.listen();
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)});
  p.setDefaultTimeout(60000);
  await p.addInitScript(()=>localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:74040,owned:['xforce'],xp:900,station:0,vehicle:'xforce',paints:{},active:null,revision:2,history:[],homes:['room'],home:'room'})));
  await p.addInitScript(()=>localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'low',autoGraphics:false,showFps:true,batterySaver:true})));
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
  const minutes=Number(process.env.MINUTES||30);
  assert.ok(Number.isSafeInteger(minutes*2)&&minutes>=0,'MINUTES must be a nonnegative multiple of 0.5');
  console.log(await p.evaluate(()=>{
    const gl=document.querySelector('.sim canvas').getContext('webgl2');
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL??gl.RENDERER);
  }));
  await p.waitForFunction(()=>window.driveProps.settings.telemetry.current?.frames>0);
  if(process.env.RESTORE){
    await p.evaluate(()=>{
      window.beforeLoss=window.driveProps.session.current;
      const gl=document.querySelector('.sim canvas').getContext('webgl2');
      window.loss=gl.getExtension('WEBGL_lose_context');
      window.loss.loseContext();
    });
    await p.getByText('Đang khôi phục đồ họa…',{exact:false}).waitFor();
    if(process.env.RESTORE!=='timeout')await p.evaluate(()=>window.loss.restoreContext());
    await p.locator('.drive-loading').waitFor({state:'hidden'});
    const frames=await p.evaluate(()=>window.driveProps.settings.telemetry.current.frames);
    await p.waitForFunction(previous=>window.driveProps.settings.telemetry.current.frames>previous,frames);
    assert.ok(await p.evaluate(()=>window.beforeLoss===window.driveProps.session.current));
  }
  await p.waitForFunction(()=>window.driveProps.settings.telemetry.current?.frames>5);
  const workerTest=await p.evaluate(async()=>{
    const {prepareTraffic,stopRows}=await import('/src/game/traffic-index.js');
    const rows=[{at:50,crossingAt:48},{at:12,crossingAt:10}];
    prepareTraffic(rows);
    for(let i=0;i<100;i++){
      if(stopRows(rows,1))return stopRows(rows,1)[0][1];
      await new Promise(resolve=>setTimeout(resolve,50));
    }
  });
  assert.equal(workerTest,1);
  const start=Date.now();
  let last=0;
  for(let i=0;i<=minutes*2;i++){
    await p.waitForTimeout(Math.max(0,start+30000*i-Date.now()));
    const measurement=await p.evaluate(i=>({
      minutes:i/2,hidden:document.hidden,heap:performance.memory?.usedJSHeapSize,
      ...window.driveProps.settings.telemetry.current
    }),i);
    console.log(JSON.stringify({...measurement,systemGpuBytes:systemGpuBytes()}));
    assert.equal(measurement.hidden,false);
    assert.ok(measurement.frames>last);
    last=measurement.frames;
    assert.deepEqual(errors,[]);
  }
}finally{await browser?.close();await server.close()}
