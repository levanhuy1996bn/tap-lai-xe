// Two isolated browsers with the same room snapshot, no live credentials.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
 const pages=await Promise.all([browser.newPage(),browser.newPage()]);
 const now=Date.UTC(2026,11,15,5),start=now-20000;
 for(const [i,page] of pages.entries()){
   await page.addInitScript(i=>localStorage.setItem("vdo:climate",JSON.stringify({globalSnow:!!i})),i);
   await page.clock.setFixedTime(new Date(now));
   await page.goto('http://localhost:5173/tests/integration/room88.html?i='+i+'&start='+start);
   await page.waitForFunction(()=>window.snapshot,null,{timeout:5000});
 }
 const [host,guest]=await Promise.all(pages.map(p=>p.evaluate(()=>snapshot)));
 assert.deepEqual(host,guest);
 assert.equal(host.ms,start+20000*90);
 assert.equal(host.global,false);
 assert.ok(!host.seek);
 console.log(host,guest);
}finally{await browser.close()}
