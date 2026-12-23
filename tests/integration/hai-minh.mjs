import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined});
try{
 const page=await browser.newPage();
 page.setDefaultTimeout(4500);
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await page.goto(new URL('../../docs/phase-64.1-2/map.html',import.meta.url).href);
 assert.equal(await page.locator('[data-pin]').count(),22);
 await page.selectOption('#site','9');
 assert.match(await page.innerText('#coords'),/Bến cảng/);
 for(const mode of ['swap','both']){
   await page.selectOption('#mode',mode);
   for(const kind of ['boat','plane','car']){
     await page.click('[data-kind='+kind+']');
     for(const reverse of [false,true]){
       await page.click('#play');
       await page.waitForFunction(()=>trip.t>0);
       for(const value of [400,600,1000]){
         await page.locator('#progress').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},value);
         const read=await page.innerText('#read');
         assert.ok(read.includes((value>500)!==reverse?'Hải Minh':'Đô thị'));
         assert.ok(read.includes((mode==='both'?2:1)+' vùng'));
       }
       await page.click('#flip');
     }
   }
 }
 await page.reload();
 await page.setViewportSize({width:390,height:844});
 await page.waitForTimeout(200);
 await testShot(page,{path:'test-results/phase-64.2/map.png',fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 assert.deepEqual(errors,[]);
 console.log('OK',browser.version());
}finally{await browser.close()}
