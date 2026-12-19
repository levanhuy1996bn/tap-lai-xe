// Test-only Vite instrumentation. No real player data or requests to the game server.
import {chromium} from 'playwright';
import {createServer} from 'vite';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {deviceSample,summary} from './route-metrics.mjs';
const {ANDROID_SERIAL:serial,PROFILE_OUT:out,UNBATCHED}=process.env;
const base=UNBATCHED==='1';
const frames=Number(process.env.FRAMES??60);
assert.ok(Number.isInteger(frames)&&frames>=20&&frames<=10000);
const adb=(...args)=>execFileSync('adb',['-s',serial,...args],{encoding:'utf8',timeout:12000});
const device=()=>serial?deviceSample(adb('shell','dumpsys','battery'),adb('shell','dumpsys','meminfo','com.android.chrome')):null;
const server=await createServer({server:{host:'127.0.0.1',port:5598,strictPort:!!serial,hmr:false,open:false},plugins:[{
  name:'route-probe',enforce:'pre',transform(code,id){
    if(base&&id.endsWith('/src/hai-van.jsx')){
      const bank=code.indexOf('function LightBank('),end=code.indexOf('function Tunnel(');
      assert.ok(bank>=0&&end>bank);
      return code.slice(0,bank)+`function LightBank({start}){
        return Array.from({length:12},(_,i)=>[-1,1].map(side=>
          <mesh key={i+':'+side} position={[126+(start+i)*12,4.64,side*4.45]}>
            <boxGeometry args={[6,.12,.39]}/><meshBasicMaterial color={(start+i)%4?'#fff2bd':'#e3faff'}/>
          </mesh>));
      }
`+code.slice(end);
    }
    if(id.endsWith('/src/dat.jsx'))return code.replace('const session = useRef(car);','$& window.probe={car,route,setView,view};');
    if(id.endsWith('/src/simulator.jsx'))return code.replace('const mirrorRects =','window.beginFrame?.(gl); const mirrorRects =')
      .replace('history.record(delta','window.endFrame?.(gl,delta);history.record(delta');
  }
}]});
let browser,page,reverse,port;
try{
  await server.listen();
  if(serial){
    adb('reverse','--no-rebind','tcp:5598','tcp:5598');reverse=true;
    port=adb('forward','tcp:0','localabstract:chrome_devtools_remote').trim();
    browser=await chromium.connectOverCDP('http://127.0.0.1:'+port);
    page=await browser.contexts()[0].newPage();
  }else{
    browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
    page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  }
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const cdp=await page.context().newCDPSession(page);
  await page.route('**/*',r=>r.request().url().startsWith(server.resolvedUrls.local[0])?r.continue():r.abort());
  await page.addInitScript(()=>{
    // Isolate the fixture from an existing Chrome profile on a USB-connected phone.
    Object.defineProperty(window,'localStorage',{value:window.sessionStorage});
    localStorage.setItem('vdo:career:guest:1',JSON.stringify({balance:600000,owned:['xforce'],xp:5000,vehicle:'xforce',paints:{},active:null,revision:1,history:[],home:'room',homes:['room']}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false,batterySaver:false,weather:'clear'}));
    let ext,query,oldReset;
    const pending=[];
    window.beginFrame=renderer=>{
      const gl=renderer.getContext();
      if(ext===undefined)ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
      if(pending.length){
        const invalid=gl.getParameter(ext.GPU_DISJOINT_EXT);
        while(pending.length&&(invalid||gl.getQueryParameter(pending[0].q,gl.QUERY_RESULT_AVAILABLE))){
          const {q,row}=pending.shift();
          if(!invalid)row.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;
          gl.deleteQuery(q);
        }
      }
      if(!window.rows)return;
      oldReset=renderer.info.autoReset;
      renderer.info.autoReset=false;
      renderer.info.reset();
      if(ext&&pending.length<8&&!gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)){
        query=gl.createQuery();
        if(query)gl.beginQuery(ext.TIME_ELAPSED_EXT,query);
      }
    };
    window.endFrame=(renderer,dt)=>{
      if(!window.rows)return;
      const gl=renderer.getContext(),{calls,triangles:tris}=renderer.info.render;
      const row={ms:dt*1000,calls,tris};
      if(query){
        gl.endQuery(ext.TIME_ELAPSED_EXT);
        pending.push({q:query,row});query=null;
      }
      renderer.info.autoReset=oldReset;
      rows.push(row);
      if(rows.length>=window.limit){
        window.result=rows;window.rows=null;
        window.size=[gl.drawingBufferWidth,gl.drawingBufferHeight];
      }
    };
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(()=>window.probe?.route.haiVan&&window.probe.view==='chase');
  await page.locator('.drive-loading').waitFor({state:'hidden'});
  const report={device:serial?'Android Chrome':'Chrome desktop · simulated mobile viewport',chrome:browser.version(),frames,
    scene:base?'before':'current',start:device(),runs:[]};
  for(const damaged of [false,true]){
    if(damaged)await page.evaluate(async()=>{
      const {recordDent}=await import('/src/game/body-damage.js');
      const {car}=probe;
      for(const hitSide of ['right','rear']){
        const before=car.damage;
        Object.assign(car,{hitSide,damage:before+22});
        recordDent(car,null,before);
      }
    });
    for(const [place,x,z,yaw] of [['west',65,-798,-Math.PI/2],['tunnel',284,-798,-Math.PI/2],['bay',612,-798,-Math.PI/2],['summit',480,-1170,0]]){
      await page.evaluate(({x,z,yaw})=>{
        const {car}=probe;
        Object.assign(car,{x,z,yaw,gear:'P',speed:0,datStartedAt:Date.UTC(2026,11,18,3)-car.datClock*90000});
      },{x,z,yaw});
      await page.waitForTimeout(1800);
      await page.evaluate(n=>{window.limit=n;window.result=null;window.rows=[]},frames);
      await page.waitForFunction(()=>window.result,null,{timeout:Math.max(60000,frames*1000)});
      await page.waitForTimeout(250);
      const {rows,size}=await page.evaluate(()=>({rows:window.result,size:window.size}));
      const heap=await cdp.send('Runtime.getHeapUsage');
      const entry={place,damaged,size,...(serial?{device:device()}:{}),...summary(rows),heapMiB:Math.round(heap.usedSize/1048576)};
      assert.ok(entry.calls>0);
      report.runs.push(entry);
      console.log(JSON.stringify(entry));
    }
  }
  report.end=device();
  assert.deepEqual(errors,[]);
  if(out)writeFileSync(out,JSON.stringify(report,null,2)+'\n');
}finally{
  await page?.close();
  await browser?.close();
  if(port)adb('forward','--remove','tcp:'+port);
  if(reverse)adb('reverse','--remove','tcp:5598');
  await server.close();
}
