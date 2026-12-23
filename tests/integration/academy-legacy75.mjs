import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {initialProfile} from '../../src/game/career.js';
import {assignment} from '../../src/game/academy.js';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1366,height:860}});
page.setDefaultTimeout(18000);
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().click();
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
try{
 await page.addInitScript(profile=>{
   if(localStorage.getItem('vdo:career:guest:1'))return;
   localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile));
   localStorage.setItem('truong-lai-ao:progress:guest',JSON.stringify(Object.fromEntries(['theory','yard','road'].map(kind=>['history:'+kind,{value:{kind,qualification:'hang-b',date:'2026-12-21T15:00:00Z',passed:true},updatedAt:1}]))));
 },{...initialProfile(),driver_life:{work:{skills:{12:8}}}});
 await page.goto('http://localhost:5173/');
 await click('Điện thoại');await click('Học tập');
 await page.getByText(/Đã đạt · Kỳ sát hạch/).waitFor();
 await page.getByText(/Công nhận tay nghề/).waitFor();
 await page.getByLabel('Chọn khóa').selectOption('4');await click(/^Đăng ký/);await click('Vào lớp');
 for(let n=0;n<12;n++){
   await page.waitForFunction(n=>{
     const c=JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.academy.course;
     return c.phase==='study'&&c.step+(c.solo?6:0)===n;
   },n);
   const c=(await read()).driver_life.academy.course;
   const task=assignment(c);
   await page.getByText(task.prompt,{exact:true}).waitFor();
   assert.equal(await page.getByText(/^Hướng dẫn ·/).count(),n<6?1:0);
   if(n===0||n===6)await testShot(page.locator('.edu75'),{path:'docs/phase-75/cook'+n+'.jpg'});
   await page.locator('.edu75 button[data-choice]').nth(task.answer).click();
 }
 await click('Nộp bài thực hành');await click('Bảo lưu');
 await click(/^Nhận ca sáng · Thợ sửa xe/);
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')).driver_life.work.shift);
 const l=(await read()).driver_life;
 assert.equal(l.work.skills[12],8);assert.equal(l.work.shift.venue,12);assert.equal(l.academy.course.paused,true);
 assert.deepEqual(errors,[]);console.log('legacy qualification, kitchen, shift OK');
}catch(e){console.log((await page.locator('body').innerText()).slice(-650));throw e}
finally{await browser.close()}
