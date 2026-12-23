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
   const body=(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.campus75={car,route};');
   await r.fulfill({response,body});
 });
 await page.goto('http://localhost:5173/');
 await page.waitForFunction(()=>window.campus75?.car.onFoot);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 for(const [type,x,z,label] of [['library',0,4.9,/Đại học Ánh Dương/],['school',0,5,/Cổng trường/],['school',4,6.9,/Điểm đón BM01/]]){
   await page.evaluate(async ({type,x,z})=>{
     const {parkPoint}=await import('/src/game/parks.js');
     const {car,route}=window.campus75;
     const site=route.cityLots.find(l=>l.type===type);
     Object.assign(car.onFoot,parkPoint(site,x,z),{yaw:-site.angle,facing:-site.angle});
   },{type,x,z});
   await page.getByText(label).first().waitFor();
   await page.waitForTimeout(550);
   await testShot(page,{path:'docs/phase-75/'+type+x+'.jpg'});
   await page.keyboard.press('f');
   await page.locator('.city-menu summary').filter({hasText:'Học tập'}).first().click();
   assert.equal(await page.getByLabel('Chọn khóa').inputValue(),type==='school'?'0':'1');
   if(x===4){
      await page.locator('.edu75 canvas').waitFor();
      await click(/^Đăng ký/);await click('Vào lớp');await click('Lên xe BM01');
      await page.getByText(/Đến Ban Mai sau/).waitFor();
      for(const option of ['Có mặt · Mai 1','6 bút','Sân trường','Đến thư viện']){
        await page.locator('.edu75 button[data-choice]').filter({hasText:option}).click();
      }
      await click('Nộp bài thực hành');await page.getByText(/Phản hồi ·/).waitFor();
   }
   await click('Quay lại');await page.locator('.city-menu').waitFor({state:'hidden'});
   console.log(type,x,'OK');
 }
 assert.deepEqual(errors,[]);
} catch(e){console.log((await page.locator('body').innerText()).slice(-500));throw e}
finally{await testShot(page,{path:'test-results/edu-access.jpg'});await browser.close()}
