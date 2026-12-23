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
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.rail73={car,route};');
   await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.rail73?.car.onFoot);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 await page.evaluate(()=>{
   const {car,route}=rail73;
   const {entrance}=route.railway[0];
   Object.assign(car.onFoot,{x:entrance.x,z:entrance.z,yaw:Math.PI});
 });
 await page.getByText(/Vào sảnh ga Bắc Thành/).waitFor();
 await page.waitForTimeout(750);
 await testShot(page,{path:'test-results/rail-reverse73.jpg'});
 await page.evaluate(()=>{rail73.car.onFoot.yaw=0});
 await page.waitForTimeout(1200);
 await testShot(page,{path:'docs/phase-73/entrance.jpg'});
 await page.keyboard.press('f');
 await click('Đón taxi');await click('Gọi taxi tại ga Bắc Thành');
 assert.equal(await page.getByLabel('Điểm đón taxi').inputValue(),'6');
 assert.deepEqual(errors,[]);console.log('OK');
}finally{await testShot(page,{path:'test-results/rail-access73.jpg'});await browser.close()}
