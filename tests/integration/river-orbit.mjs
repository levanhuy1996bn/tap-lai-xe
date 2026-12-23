import {testVideo} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {initialProfile} from '../../src/game/career.js';

const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({viewport:{width:1152,height:720}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  page.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,420))}});
  await page.route(/\/src\/simulator\.jsx(\?|$)/,async r=>{
    const response=await r.fetch();
    const body=(await response.text()).replace('drag.update(', 'window.lap?.(car,drag);drag.update(')
      .replace(/const inNave\s*=/,'window.observeLap?.(camera,gl,underwater);$&');
    await r.fulfill({response,body});
  });
  await page.addInitScript(profile=>{
    localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile));
    localStorage.setItem('truong-lai-ao:settings',JSON.stringify({quality:'normal',christmas:false,weather:'clear'}));
  },{...initialProfile(),vehicle:null,owned:[]});
  await page.goto('http://localhost:5173/nghe-nghiep/tiep-tuc');
  await page.evaluate(async()=>{
    const {waterAt}=await import('/src/game/aqua.js');
    const {stepDive}=await import('/src/game/swimming.js');
    let prev=null,last=0,dive=null,part=-1;
    const rows=window.frames87=[];
    window.lap=(car,drag)=>{
      const p=car.onFoot;
      if(!p)return;
      const t=window.lapStart?Math.min(24,(performance.now()-lapStart)/1000):0;
      const a=Math.PI*t/12,r=1+.142*Math.sin(a*3+.52);
      const x=-555+17*r*Math.cos(a),z=737+25*r*Math.sin(a);
      const yaw=Math.atan2(17*Math.sin(a),-25*Math.cos(a));
      Object.assign(p,{x,z,yaw,facing:yaw,water:waterAt(x,z,car.datClock),moving:true,bank:null});
      const k=Math.floor(t/4),age=t%4;
      if(!window.lapStart){part=-2;delete p.dive;return}
      if(k!==part){part=k;dive={start:car.datClock,depth:0}}
      if(age>=2.04&&dive.up==null)dive.up=car.datClock;
      p.dive=dive;stepDive(p,car.datClock);
      drag.move(230*(Math.sin(t*1.8)-Math.sin(last*1.8)),172*(Math.sin(t*2.6)-Math.sin(last*2.6)),1152,720);
      last=t;
    };
    window.observeLap=(camera,gl,v)=>{
      if(!window.lap||part===-1)return;
      window.canvas87=gl.domElement;
      if(!window.lapStart)return;
      const {x,y,z}=camera.position;
      const radius=Math.hypot((x+555)/17,(z-737)/25);
      const delta=prev?camera.quaternion.angleTo(prev):0;
      prev=camera.quaternion.clone();
      rows.push({time:last,radius,y,delta,under:!!v?.under});
    };
  });
  await page.waitForFunction(()=>window.canvas87,null,{timeout:30000});
  await page.waitForTimeout(1600);
  const report=await page.evaluate(async()=>{
    const stream=canvas87.captureStream(24),parts=[];
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1650000});
    recorder.ondataavailable=e=>parts.push(e.data);
    const done=new Promise(r=>recorder.onstop=r);
    recorder.start();window.lapStart=performance.now();
    await new Promise(r=>setTimeout(r,24200));recorder.stop();await done;
    stream.getTracks().forEach(t=>t.stop());
    const reader=new FileReader();
    const clip=new Promise(resolve=>reader.onload=()=>resolve(reader.result.split(',')[1]));
    reader.readAsDataURL(new Blob(parts));
    return {rows:frames87,clip:await clip};
  });
  const rows=report.rows,wet=rows.filter(r=>r.under);
  const summary={frames:rows.length,under:wet.length,exits:rows.filter((r,i)=>i&&rows[i-1].under&&!r.under).length,
    end:rows.at(-1).time,through:rows.filter(r=>r.y<.3&&(r.radius<.78||r.radius>1.22)).length,
    maxAngle:Math.max(...rows.map(r=>r.delta)),maxRise:Math.max(...rows.map((r,i)=>i?Math.abs(r.y-rows[i-1].y):0))};
  console.log(summary);
  testVideo('docs/phase-87/lap.webm',Buffer.from(report.clip,'base64'));
  writeFileSync('docs/phase-87/lap.json',JSON.stringify(summary,null,2));
  writeFileSync('test-results/lap.json',JSON.stringify(rows));
  assert.deepEqual(errors,[]);assert.equal(summary.through,0);assert.ok(summary.exits>=5&&summary.end===24);
}finally{await browser.close()}
