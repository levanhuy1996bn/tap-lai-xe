import {testShot,testVideo} from './media.mjs';
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const dir='docs/phase-84/';
try{
  const page=await browser.newPage({viewport:{width:960,height:720}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text()))errors.push(m.text())});
  const origin='http://localhost:5173/';
  await page.goto(origin);
  await page.waitForTimeout(5200);
  console.log(await page.title(),(await page.locator('body').innerText()).slice(0,120));
  await testShot(page,{path:'test-results/home84.jpg'});
  assert.ok((await page.locator('body').innerText()).trim().length>0);
  await page.goto(origin+'tests/integration/human.html');
  await page.waitForFunction(()=>window.studyFrame);
  const buttons=page.locator('button');
  for(let i=0;i<6;i++){
    await buttons.nth(i).click();
    await page.waitForFunction(i=>studyFrame.mode===i&&studyFrame.f<.04,i);
    await page.evaluate(()=>{
      const stream=document.querySelector('canvas').captureStream(24);
      const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1700000});
      const chunks=[];
      recorder.ondataavailable=e=>chunks.push(e.data);
      window.stopStudy=()=>new Promise(resolve=>{
        recorder.onstop=async()=>{
          stream.getTracks().forEach(t=>t.stop());
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks));
        };
        recorder.stop();
      });
      recorder.start();
    });
    await page.waitForFunction(()=>studyFrame.f>.984);
    await testShot(page.locator('canvas'),{path:dir+i+'.jpg'});
    await page.waitForTimeout(1350);
    if(i<3){
      await buttons.last().click();
      await page.waitForTimeout(1600);
      await buttons.last().click();
    }
    const video=Buffer.from(await page.evaluate(()=>stopStudy()),'base64');
    assert.ok(video.length>10000);
    testVideo(dir+i+'.webm',video);
    console.log(i,video.length);
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
