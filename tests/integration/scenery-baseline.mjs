import {testShot,testVideo} from './media.mjs';
import {verifyTunnel} from './tunnel-exposure.mjs';
// Offline comparison captures. Only the temporary Vite build receives these probes.
import {build,preview} from 'vite';
import {chromium} from 'playwright';
import {initialProfile} from '../../src/game/career.js';
import {cpus,totalmem,release} from 'node:os';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';

import {shots} from './scenery-views.mjs';

const annual=process.argv.includes('--annual');
const root=annual?'test-results/year88':'test-results/scenery-83';
const review=process.argv.includes('--review');
const before=process.argv.includes('--before');
const outDir=root+(before?'/before-build':'/build');
const streets=review||process.argv.includes('--streets');
const quick=process.argv.includes('--quick'),dir=annual&&process.argv.includes('--grove')?root+'/grove':review?root+(before?'/before':'/after'):root+(streets?'/streets':quick?'/preview':'/survey');
mkdirSync(dir,{recursive:true});
function patch(code,needle,replacement){
  assert.ok(code.includes(needle),needle);
  return code.replace(needle,replacement);
}
if(!process.argv.includes('--reuse'))await build({logLevel:'error',build:{outDir,rollupOptions:{input:['index.html','tests/integration/harbor-helm.html']}},
  plugins:[{name:'scenery-survey',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/dat.jsx')){
      code=patch(code,'const weather=climateModel.weather;', '$& window.sky88=climateModel;');
      return patch(code,'const session = useRef(car);',`$&
        window.road83={car,route};`);
    }
    if(id.endsWith('/src/dat-clock.js'))return patch(code,'export function datTimestamp(car) {',
      '$& if(window.survey)return Date.UTC(2026,11,22,window.survey.hour-7);');
    if(id.endsWith('/src/simulator.jsx'))return patch(code,'const inNave=!photo','window.frame83(camera,gl); $&');
    if(id.endsWith('/src/harbor.jsx'))return patch(patch(code,'camera,clock,scene,size','camera,clock,scene,size,gl'),
      'camera.lookAt(person.x,1.35,-2*d);','$& window.frame83(camera,gl);');
  }}]});
if(process.argv.includes('--build-only'))process.exit(0);
const server=streets?null:await preview({build:{outDir},preview:{host:'127.0.0.1',port:5683,strictPort:true,open:false}});
let browser;
try{
  browser=await chromium.launch({channel:'chrome'});
  const cdp=await browser.newBrowserCDPSession(),url=server?.resolvedUrls.local[0]??'https://scenery.test/';
  const data={date:new Date().toISOString(),cpu:cpus()[0].model,os:release(),ramGiB:Math.round(totalmem()/2**30),
    browser:browser.version(),viewport:{width:1280,height:720},shots,results:[]};
  const repeat=process.argv.includes("--bac");
  const cases=repeat?Array.from({length:3},()=>({...shots[0]})):annual&&process.argv.includes('--grove')?
    [{name:'grove',at:[-513,299],eye:[-509,2.1,294],target:[-516,3,305]}]:review?[...shots,...['low','high','ultra'].map(quality=>({...shots[0],quality,name:'street-'+quality}))]:shots;
  for(const shot of cases){
    if(before&&shot.name!=='bac-thanh'&&shot.name!=='goc-mau')continue;
    if(streets&&!review&&!['goc-mau','bac-thanh'].includes(shot.name))continue;
    const page=await browser.newPage({viewport:data.viewport,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,160))});
    page.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text()))errors.push(m.text().slice(0,180))});
    await page.route('**/*',r=>{
      if(!r.request().url().startsWith(url))return r.abort();
      if(server)return r.continue();
      // Local artifacts only. No listening socket or connection to a live game.
      const path=new URL(r.request().url()).pathname;
      if(!/^[/a-z0-9_.-]+$/i.test(path)||path.includes('..'))return r.abort();
      const file=outDir+(path==='/nghe-nghiep/tiep-tuc'?'/index.html':path);
      return existsSync(file)?r.fulfill({path:file}):r.abort();
    });
    await page.addInitScript(({shot,profile})=>{
      localStorage.setItem('vdo:weather-mode',JSON.stringify(shot.annual?'season':'clear'));
      localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile));
      localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:shot.quality??'normal',adaptive:false,autoGraphics:false,christmas:false}));
      window.survey={...shot,hour:7,frames:[]};
      window.frame83=(camera,gl)=>{
        if(shot.at){
          const actor=window.road83?.car.onFoot;
          if(!actor)return;
          if(survey.wet)road83.car.roadWet=1;
          Object.assign(actor,{x:shot.at[0],z:shot.at[1],yaw:0,facing:0});
        }
        camera.position.set(...shot.eye);
        camera.lookAt(...shot.target);
        camera.fov=58;camera.zoom=1;camera.updateProjectionMatrix();
        if(survey.ride){
          const t=Math.min(1,(performance.now()-survey.ride)/6000);
          const x=-389+t*56;
          Object.assign(road83.car.onFoot,{x,z:244});
          camera.position.set(x,1.85,246);
          camera.lookAt(x+19,2.1,247);
        }
        if(survey.tunnel){
          const step=Math.min(survey.tunnel.length/3,55);
          const x=810+step;
          Object.assign(road83.car.onFoot,{x,z:-798});
          camera.position.set(x+1.5,1.55,-798);
          camera.lookAt(x+25,1.55,-798);
          survey.tunnel.push([x,gl.toneMappingExposure,road83.car.roads?.shade??0]);
        }
        survey.canvas=gl.domElement;
        survey.frames.push(performance.now());
      };
    },{shot:{...shot,annual},profile:{...initialProfile(),vehicle:null,owned:[]}});
    await page.goto(url+(shot.at?'nghe-nghiep/tiep-tuc':'tests/integration/harbor-helm.html'));
    try{await page.waitForFunction(()=>window.survey.frames.length>=3,null,{timeout:45000})}
    catch(e){console.error(await page.evaluate(()=>document.body.innerText.slice(0,300)));throw e}
    await page.locator('.drive-loading').waitFor({state:'hidden'});
    const info=await page.evaluate(()=>{
      const gl=survey.canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),seed:window.road83?.route.seed,readyMs:Math.round(performance.now())};
    });
    Object.assign(shot,info);
    console.log(shot.name,info);
    if(repeat){await page.close();assert.deepEqual(errors,[]);continue}
    await page.evaluate(()=>survey.canvas.dataset.survey='1');
    await page.addStyleTag({content:'body *:not(:has([data-survey])):not([data-survey]){visibility:hidden!important}'});
    for(const hour of annual||quick||before||shot.quality||shot.name==='goc-mau'?[12]:[7,12,17,21]){
      await page.evaluate(h=>{survey.hour=h;survey.frames=[]},hour);
      await page.waitForTimeout(quick?800:2400);
      await page.waitForFunction(()=>survey.frames.length>=3);
      const row=await page.evaluate(async ms=>{
        survey.frames=[];
        await new Promise(r=>setTimeout(r,ms));
        const t=survey.frames,intervals=t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b);
        return {name:survey.name,hour:survey.hour,pixels:[survey.canvas.width,survey.canvas.height],
          frames:t.length,elapsedMs:Math.round(t.at(-1)-t[0]),fps:+(1000*(t.length-1)/(t.at(-1)-t[0])).toFixed(2),
          p95Ms:+intervals[Math.ceil(intervals.length*.95)-1]?.toFixed(2)};
      },quick?1200:6000);
      assert.ok(row.frames>=3&&row.fps>0&&row.p95Ms>0,JSON.stringify(row));
      if(!streets){
        const {processInfo}=await cdp.send('SystemInfo.getProcessInfo');
        const rss=execFileSync('ps',['-o','rss=','-p',processInfo.map(p=>p.id).filter(id=>id>0).join(',')],{encoding:'utf8'});
        row.chromeRssMiB=Math.round(rss.trim().split(/\s+/).reduce((s,n)=>s+Number(n),0)/1024);
      }
      if(shot.name==='goc-mau'){
        // Stage one existing road user only after the performance sample.
        await page.evaluate(()=>{
          const bot=road83.car.blockCars?.find(b=>b.id==='sen-traffic-0');
          if(bot)Object.assign(bot,{at:2,visible:true});
        });
        await page.waitForTimeout(220);
      }
      await testShot(page,{path:dir+'/'+shot.name+'-'+hour+'.jpg',quality:92});
      assert.deepEqual(errors,[]);
      data.results.push(row);
      console.log(JSON.stringify(row));
      writeFileSync(dir+'/metrics.json',JSON.stringify(data,null,2)+'\n');
    }
    if(review&&shot.name==='bac-thanh'){
      await page.evaluate(()=>{survey.hour=12});
      await page.waitForTimeout(700);
      const recording=await page.evaluate(async()=>{
        const stream=survey.canvas.captureStream(30),chunks=[];
        const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:3600000});
        const done=new Promise(resolve=>recorder.onstop=resolve);
        recorder.ondataavailable=e=>chunks.push(e.data);
        recorder.start();
        survey.ride=performance.now();
        survey.frames=[];
        await new Promise(r=>setTimeout(r,6100));
        recorder.stop();
        await done;
        stream.getTracks().forEach(t=>t.stop());
        const frames=survey.frames.slice();
        survey.ride=null;
        const data=await new Promise(resolve=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks));
        });
        return {frames,data};
      });
      assert.ok(recording.data.length>50000);
      testVideo(dir+'/street.webm',Buffer.from(recording.data,'base64'));
      writeFileSync(dir+'/ride.json',JSON.stringify(recording.frames));
    }
    if(annual&&['ho-sen','grove'].includes(shot.name)){
      const {recordYear}=await import('./record-year.mjs');
      await recordYear(page,dir);
    }
    if(!annual&&shot.name==='goc-mau'){
      if(streets){
        await page.evaluate(()=>{survey.wet=true});
        await page.waitForTimeout(1200);
        await testShot(page,{path:dir+'/wet.jpg',quality:92});
        await page.evaluate(()=>{survey.wet=false;road83.car.roadWet=0});
      }
      await page.evaluate(()=>survey.tunnel=[]);
      await page.waitForFunction(()=>survey.tunnel.length>=20);
      await testShot(page,{path:dir+'/tunnel-inside.jpg',quality:92});
      await page.waitForFunction(()=>survey.tunnel.length>=210);
      const trace=await page.evaluate(()=>survey.tunnel);
      writeFileSync(dir+'/tunnel.json',JSON.stringify(trace));
      await testShot(page,{path:dir+'/tunnel-exit.jpg',quality:92});
      console.log('Tunnel',verifyTunnel(trace));
    }
    await page.close();
    assert.deepEqual(errors,[]);
  }
}finally{await browser?.close();await server?.close()}
