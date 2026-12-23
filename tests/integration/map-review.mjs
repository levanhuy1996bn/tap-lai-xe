import {testVideo,testShot} from './media.mjs';
import {chromium} from 'playwright';
import {createServer} from 'vite';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {initialProfile} from '../../src/game/career.js';

const baseline=await createServer({configFile:resolve('vite.config.js'),root:resolve('test-results/v85-base'),publicDir:resolve('public'),
  server:{host:'127.0.0.1',port:5277,hmr:false,fs:{allow:[resolve('.')]}}});
await baseline.listen();
const browser=await chromium.launch({channel:'chrome'});
const cdp=await browser.newBrowserCDPSession();
async function rss(){
  const {processInfo}=await cdp.send('SystemInfo.getProcessInfo');
  return Math.round(execFileSync('ps',['-o','rss=','-p',processInfo.map(p=>p.id).join(',')],{encoding:'utf8'})
    .trim().split(/\s+/).reduce((a,v)=>a+Number(v),0)/1024);
}
try{
  for(const phase of ['before','after']){
    if(process.argv.includes('--current')&&phase==='before')continue;
    const errors=[];
    const page=await browser.newPage({viewport:{width:960,height:540}});
    page.on('pageerror',e=>{console.error(e.message.slice(0,180));errors.push(e.message)});
    page.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text())){console.log(m.text().slice(0,350));errors.push(m.text())}});
    await page.addInitScript(profile=>{
      localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile));
      localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',adaptive:false,autoGraphics:false,weather:'rain',christmas:false}));
    },{...initialProfile(),vehicle:'xforce',owned:['xforce']});
    await page.route(/\/src\/(dat|simulator)\.jsx(\?|$)/,async r=>{
      const response=await r.fetch();
      let body=await response.text();
      if(r.request().url().includes('/dat.jsx')){
        body=body.replace(/const session\s*=\s*useRef\(car\);/,'$& window.testCar=car; window.switchCam=setView;');
      }else body=body.replace(/const inNave\s*=/,'window.probe={gl,scene,camera}; $&');
      await r.fulfill({response,body});
    });
    await page.goto((phase==='before'?baseline.resolvedUrls.local[0]:'http://localhost:5173/')+'nghe-nghiep/tiep-tuc');
    await page.waitForFunction(()=>window.testCar&&window.probe,null,{timeout:40000}).catch(async e=>{console.log(await page.evaluate(()=>[!!window.testCar,!!window.probe,document.body.innerText.slice(0,140)]));throw e});
    await page.locator('.drive-loading').waitFor({state:'hidden'});
    await page.evaluate(async()=>{
      const {suspensionImpulse}=await import('/src/dat-physics.js');
      window.place=(i,u=0)=>{
        const car=testCar;
        const [x,z,yaw]=[[-390+u*22,247,-Math.PI/2],[-477+6*Math.sin(u*1.55),247-3*(1-Math.cos(u*1.55)),-Math.PI/2+u*1.55],
          [808+u*54,-798,-Math.PI/2],[-298.25,343.3-u*3,0],[-478,266+u*45,Math.PI]][i];
        Object.assign(car,{x,z,yaw,speed:0,gear:'P',handbrake:true,trafficQuality:'off',roadWet:1,datStartedAt:window.seasonDate??Date.UTC(2026,9,20,5)});
        if(i===0&&u===0)suspensionImpulse(car,.5,{x:1,z:0});
      };
      place(0);
    });
    await page.waitForTimeout(2000);
    console.log(phase,await page.evaluate(()=>[testCar.vehicle.id,!!testCar.onFoot,probe.gl.info.memory]));
    const clip=await page.evaluate(async()=>{
      const chunks=[],rec=new MediaRecorder(probe.gl.domElement.captureStream(20),{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1600000});
      rec.ondataavailable=e=>chunks.push(e.data);
      const done=new Promise(r=>rec.onstop=r);
      rec.start();
      for(const view of ['chase','cabin']){
        switchCam(view);
        for(let i=0;i<4;i++){
          rec.pause();
          place(i);
          await new Promise(resolve=>setTimeout(resolve,1350));
          rec.resume();
          const start=performance.now();
          let u=0;
          do{
            place(i,u);
            await new Promise(requestAnimationFrame);
            u=(performance.now()-start)/1700;
          }while(u<1);
        }
      }
      rec.stop();await done;
      const r=new FileReader();
      r.readAsDataURL(new Blob(chunks));
      await new Promise(resolve=>r.onload=resolve);
      return r.result.split(',')[1];
    });
    testVideo('docs/phase-85/'+phase+'.webm',Buffer.from(clip,'base64'));
    if(phase==='after'&&!process.argv.includes('--clips')){
      const rows=[];
      await page.evaluate(()=>switchCam('chase'));
      for(let loop=0;loop<6;loop++){
        for(const i of [0,2,3,4]){
          await page.evaluate(([i,loop])=>{window.seasonDate=Date.UTC(2026,[2,5,9,11,9,9][loop],20,6)-testCar.datClock*90000;place(i,.5)},[i,loop]);
          await page.waitForTimeout(1500);
        }
        const data=await page.evaluate(()=>({...probe.gl.info.memory,heap:performance.memory.usedJSHeapSize}));
        rows.push({...data,rssMiB:await rss()});console.log(rows.at(-1));
        if(loop<4)await testShot(page,{path:'docs/phase-87/route-'+loop+'.jpg'});
      }
      writeFileSync('docs/phase-87/route.json',JSON.stringify(rows,null,2));
    }
    assert.equal(errors.length,0);
    await page.close();
  }
}finally{await browser.close();await baseline.close()}
