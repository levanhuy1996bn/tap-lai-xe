import {testShot,testVideo} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome'});
const dir='docs/phase-87/',base='http://localhost:5173/';
try{
  const page=await browser.newPage({viewport:{width:1100,height:680}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,180))});
  page.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,450))}});
  await page.goto(base);
  await page.waitForTimeout(4400);
  console.log(await page.title());
  await testShot(page,{path:'test-results/home87.jpg'});
  assert.deepEqual(errors,[]);
  await page.goto(base+'tests/integration/landscape.html');
  await page.waitForFunction(()=>window.report?.frame>8);
  const rows=[],button=i=>page.locator('button').nth(i).click();
  for(const scene of [0,1,2,3]){
    await button(scene);
    const clip=page.evaluate(async()=>{
      const stream=document.querySelector('canvas').captureStream(24),chunks=[];
      const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1800000});
      rec.ondataavailable=e=>chunks.push(e.data);
      const stopped=new Promise(resolve=>rec.onstop=resolve);
      rec.start();
      await new Promise(resolve=>setTimeout(resolve,8100));
      rec.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
      const reader=new FileReader();
      const data=new Promise(resolve=>reader.onload=()=>resolve(reader.result.split(',')[1]));
      reader.readAsDataURL(new Blob(chunks));
      return data;
    });
    for(let i=0;i<4;i++){
      await button(4+i);
      await page.waitForTimeout(1750);
      rows.push(await page.evaluate(()=>window.report));
      await testShot(page,{path:dir+scene+'-'+i+'.jpg'});
      assert.equal(errors.length,0);
    }
    testVideo(dir+scene+'.webm',Buffer.from(await clip,'base64'));
    console.log(scene,rows.at(-1));
  }
  const memory=[];
  for(let j=0;j<5;j++){
    for(const i of [0,2,1,3])await button(i);
    await page.waitForTimeout(350);
    memory.push(await page.evaluate(()=>report.geometries));
  }
  console.log(memory);
  writeFileSync(dir+'frames.json',JSON.stringify({rows,memory},null,2));
  assert.ok(memory.at(-1)<=memory[0]+1);
}finally{await browser.close()}
