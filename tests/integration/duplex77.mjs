import {testShot} from './media.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {initialProfile} from '../../src/game/career.js';
import {sample,inspect} from '../../src/game/property.js';
const grid=sample.slice(0,12)+'S'+sample.slice(13);
assert.equal(inspect(grid),'');
const home={plan:{grid,roof:1},finished:Date.now()};
const profile={...initialProfile(),homes:['room','creek','grove'],estate:{
 plots:{creek:'duplex',grove:'duplex'},properties:{creek:home,grove:home}}};
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1280,height:800}});
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
try{
 await page.addInitScript(p=>localStorage.setItem('vdo:career:guest:1',JSON.stringify(p)),profile);
 await page.route(/\/src\/dat\.jsx(\?|$)/,async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:(await response.text()).replace(/const session\s*=\s*useRef\(car\);/,'$& window.land77={car,route};')});
 });
 await page.goto('http://localhost:5173/nghe-nghiep/tiep-tuc');
 await page.waitForFunction(()=>window.land77?.car.onFoot);
 await page.locator('.drive-loading').waitFor({state:'hidden'});
 await page.getByText('Dựng xe tại bến',{exact:true}).click();
 const walk=async(key,condition)=>{
   await page.keyboard.down(key);
   try{await page.waitForFunction(condition,null,{timeout:8000})}finally{await page.keyboard.up(key)}
 };
 for(const key of ['creek','grove']){
  await page.evaluate(key=>{
    const {car,route}=land77,h=window.home77=route.residences.find(h=>h.key===key);
    Object.assign(car.onFoot,{x:h.x,z:h.z+3.15*h.sign,yaw:h.sign===1?0:Math.PI,facing:h.sign===1?0:Math.PI});
  },key);
  await page.waitForTimeout(700);
  await walk('w',()=>Math.abs(land77.car.onFoot.z-home77.z)<.3);
  await page.getByText('F · Lên tầng 2',{exact:true}).waitFor();
  await testShot(page,{path:'test-results/'+key+'-stairs.png'});
  await page.keyboard.press('f');
  await page.waitForFunction(()=>land77.car.onFoot.climbHome?.t>.3);
  await testShot(page,{path:'test-results/'+key+'-climb.png'});
  await page.waitForFunction(()=>land77.car.onFoot.homeFloor===home77.key);
  await walk('d',()=>Math.abs(land77.car.onFoot.x-home77.x)>1.3);
  await page.waitForTimeout(350);
  assert.ok(await page.evaluate(()=>Math.abs(land77.car.onFoot.x-home77.x)<=1.42));
  await testShot(page,{path:'test-results/'+key+'-upper.png'});
  await walk('a',()=>Math.abs(land77.car.onFoot.x-home77.x)<.17);
  await page.getByText('F · Xuống tầng trệt',{exact:true}).click();
  await page.waitForFunction(()=>!land77.car.onFoot.homeFloor&&!land77.car.onFoot.climbHome);
  await walk('s',()=>Math.abs(land77.car.onFoot.z-home77.z)>2.9);
  console.log('PASS',key);
 }
 assert.deepEqual(errors,[]);
}catch(e){
 console.log(await page.evaluate(()=>{const p=window.land77?.car.onFoot,h=window.home77;return [p?.x,p?.z,p?.homeFloor,h?.stair,h?.x,h?.z]}));
 await page.screenshot({path:'test-results/duplex-error.png'});
 throw e;
}finally{await page.close();await browser.close()}
