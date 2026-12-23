import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import {initialProfile} from '../../src/game/career.js';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1280,height:800}});
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
page.setDefaultTimeout(18000);
const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().click();
try{
 await page.addInitScript(p=>localStorage.setItem('vdo:career:guest:1',JSON.stringify(p)),{...initialProfile(),vehicle:null,owned:[]});
 await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.ha74={car,route};');
   await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.ha74?.car.onFoot);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 for(const [x,label,name] of [[-3.3,/Lối khách/,'A'],[3.3,/Bàn giao cấp cứu/,'B']]){
   await page.evaluate(async x=>{
     const {parkPoint}=await import('/src/game/parks.js');
     const {car,route}=window.ha74;
     const site=route.cityLots.find(l=>l.type==='hospital');
     Object.assign(car.onFoot,parkPoint(site,x,5.6),{yaw:-site.angle,facing:-site.angle});
   },x);
   await page.getByText(label).first().waitFor();
   await page.waitForTimeout(500);
   await testShot(page,{path:'docs/phase-74/gate'+name+'.jpg'});
   await page.keyboard.press('f');
   await page.locator('.ha74 canvas').waitFor();
   assert.equal(await page.locator('.ha74-map [aria-pressed=true]').getAttribute('aria-label'),name==='A'?'Xem khu Tiếp nhận':'Xem khu Cấp cứu');
   await page.keyboard.press('Escape');await page.locator('.ha74').waitFor({state:'hidden'});
   console.log(name,'OK');
 }
 assert.deepEqual(errors,[]);
}finally{await testShot(page,{path:'test-results/ha-access.jpg'});await browser.close()}
