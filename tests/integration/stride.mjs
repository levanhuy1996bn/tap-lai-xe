import {testShot,testVideo} from './media.mjs';
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {initialProfile} from '../../src/game/career.js';

const browser=await chromium.launch({channel:'chrome'});
const base='http://localhost:5173/',dir='docs/phase-84/';
try{
  const page=await browser.newPage({viewport:{width:1280,height:760}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text()))errors.push(m.text())});
  await page.goto(base);
  await page.locator('canvas').first().waitFor();
  await page.waitForTimeout(3200);
  console.log(await page.title());
  await testShot(page,{path:'test-results/stride-home.jpg'});
  assert.deepEqual(errors,[]);
  // Inject the path and camera only in this browser's isolated Vite responses.
  await page.route(/\/src\/(simulator\.jsx|dat-clock\.js|dat-people\.jsx)(\?|$)/,async r=>{
    const response=await r.fetch();
    let body=await response.text();
    const file=r.request().url().split('?')[0];
    if(file.endsWith('simulator.jsx')){
      body=body.replace(/visual\.current\.person\s*=\s*p;/,'window.walk84(p); $&')
        .replace(/const inNave\s*=/,'window.view84(camera,gl); $&');
    }else if(file.endsWith('dat-clock.js')){
      body=body.replace(/function datTimestamp\(car\)\s*\{/,'$& return Date.UTC(2026,11,22,5);');
    }else body=body.replace(/fitSole\(sole,[^;]+;/,'$& if(sole)window.measure84(sole,i,stride,rest.current);');
    assert.ok(body.includes('84(')||body.includes('2026,11,22'),file);
    await r.fulfill({response,body});
  });
  await page.addInitScript(profile=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile));
    localStorage.setItem('vdo:look',JSON.stringify({hair:1,skin:2,accessory:1,pants:1,build:0}));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',weather:'clear',christmas:false}));
    const prev=[];
    const stats=window.stats={samples:0,slide:0,watch:0,strap:0,run:0,step:0};
    window.measure84=(f,i,stride,rest)=>{
      const old=prev[i];
      if(old?.contact&&f.contact&&stride.speed>1&&stride.speed<5&&Math.abs(stride.turn)>.12){
        stats.samples++;
        stats.slide=Math.max(stats.slide,Math.hypot(f.x-old.x,f.z-old.z));
      }
      stats.step=Math.max(stats.step,Math.abs(f.height));
      stats.run=Math.max(stats.run,stride.run);
      stats.watch=Math.max(stats.watch,rest.watch);stats.strap=Math.max(stats.strap,rest.strap);
      prev[i]={...f};
    };
    window.walk84=p=>{
      if(!p)return;
      const t=window.start?(performance.now()-window.start)/1000:0;
      const d=Math.min(11,Math.max(0,t-1)*1.4+Math.max(0,t-3)*2.1);
      const x=-487+d,z=300+.85*Math.sin(d*.53);
      const yaw=Math.atan2(-1,-.85*.53*Math.cos(d*.53));
      Object.assign(p,{x,z,facing:yaw,yaw,moving:d>0&&d<11,running:t>3&&d<11});
      window.actor=p;
    };
    window.view84=(camera,gl)=>{
      const p=window.actor;
      if(!p)return;
      camera.position.set(p.x+1.65,1.28,p.z-2.9);
      camera.lookAt(p.x,.98,p.z);
      camera.fov=43;camera.updateProjectionMatrix();
      window.sceneCanvas=gl.domElement;
    };
  },{...initialProfile(),vehicle:null,owned:[]});
  await page.goto(base+'nghe-nghiep/tiep-tuc');

  await page.waitForFunction(()=>window.sceneCanvas&&stats.step>0,null,{timeout:30000});
  await page.evaluate(()=>sceneCanvas.dataset.demo='1');
  await page.addStyleTag({content:'body *:not(:has([data-demo])):not([data-demo]){visibility:hidden!important}'});
  await page.waitForTimeout(1800);
  const {stats,clip}=await page.evaluate(async()=>{
    const stream=sceneCanvas.captureStream(24),chunks=[];
    const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2400000});
    rec.ondataavailable=e=>chunks.push(e.data);
    const stopped=new Promise(resolve=>rec.onstop=resolve);
    window.start=performance.now();rec.start();
    await new Promise(resolve=>setTimeout(resolve,22500));
    rec.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
    const reader=new FileReader();
    const data=new Promise(resolve=>reader.onload=()=>resolve(reader.result.split(',')[1]));
    reader.readAsDataURL(new Blob(chunks));
    return {stats:window.stats,clip:await data};
  });
  console.log(stats);
  await testShot(page,{path:dir+'shore.jpg'});
  testVideo(dir+'walk.webm',Buffer.from(clip,'base64'));
  assert.deepEqual(errors,[]);
  writeFileSync(dir+'stride.json',JSON.stringify(stats,null,2)+'\n');
  assert.ok(stats.samples>25&&stats.slide<.01&&stats.step>0&&stats.run>.6&&stats.watch>.8&&stats.strap>.8);
}finally{await browser.close()}
