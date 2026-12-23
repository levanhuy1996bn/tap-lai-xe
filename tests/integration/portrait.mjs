import {testShot,testVideo} from './media.mjs';
import {writeFileSync} from 'node:fs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {portraits} from '../../src/game/avatar-expression.js';
const browser=await chromium.launch({channel:'chrome'});
const base='http://localhost:5173/',dir='docs/phase-84/';
try{
  const page=await browser.newPage({viewport:{width:1280,height:760}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(/Shader Error|WebGL: INVALID|CONTEXT_LOST/i.test(m.text()))errors.push(m.text())});
  async function shot(file){
    await page.locator('canvas').first().waitFor({timeout:12000});
    await page.waitForTimeout(1400);
    await testShot(page,{path:dir+file+'.jpg',quality:90});
    assert.deepEqual(errors,[]);
    console.log(file);
  }
  await page.goto(base+'tests/integration/portrait.html');
  await shot('variants');
  await page.getByText('Tủ đồ').click();
  await page.getByText('Mẫu 2',{exact:true}).click();
  await shot('wardrobe');
  await page.locator('.visit-save').click();
  await shot('chat');
  const clip=await page.evaluate(async()=>{
    const stream=document.querySelector('canvas').captureStream(24),chunks=[];
    const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1800000});
    rec.ondataavailable=e=>chunks.push(e.data);
    const stopped=new Promise(resolve=>rec.onstop=resolve);
    rec.start();
    await new Promise(resolve=>setTimeout(resolve,6400));
    rec.stop();
    await stopped;
    stream.getTracks().forEach(t=>t.stop());
    const reader=new FileReader();
    const data=new Promise(resolve=>reader.onload=()=>resolve(reader.result.split(',')[1]));
    reader.readAsDataURL(new Blob(chunks));
    return data;
  });
  assert.ok(clip.length>10000);
  testVideo(dir+'chat.webm',Buffer.from(clip,'base64'));
  for(const [path,file] of [['tests/integration/harbor-helm.html','harbor'],['','home']]){
    await page.goto(base+path);
    await page.waitForTimeout(3500);
    await shot(file);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:look'))),portraits[1]);
    assert.equal(await page.evaluate(()=>localStorage.getItem('vdo:outfit')),'1');
  }
  console.log(await page.title());
}finally{await browser.close()}
