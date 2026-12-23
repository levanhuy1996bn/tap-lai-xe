import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {initialProfile} from '../../src/game/career.js';
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(p=>{
   p.driver_life={railDuty:{id:'manual',leg:0,score:0,start:Date.now(),stage:'run'}};
   localStorage.setItem('vdo:career:guest:1',JSON.stringify(p));
 },initialProfile());
 await page.goto('http://localhost:5173/');
 const lever=page.getByRole('slider',{name:'Lực kéo'});
 await lever.press('End');
 const speed=()=>page.evaluate(()=>parseFloat(document.querySelector('.rail-journey section > b').innerText));
 await page.waitForFunction(()=>parseFloat(document.querySelector('.rail-journey section > b').innerText)>9,null,{timeout:16000});
 const peak=await speed();
 await testShot(page,{path:'docs/phase-73/manual.jpg'});
 assert.ok(await page.getByRole('button',{name:'Mở cửa phải'}).isDisabled());
 await page.getByRole('slider',{name:'Phanh'}).press('End');
 await page.waitForFunction(()=>parseFloat(document.querySelector('.rail-journey section > b').innerText)===0);
 assert.equal(await lever.inputValue(),'0');
 assert.deepEqual(errors,[]);console.log('Manual km/h',peak,await speed());
}finally{await browser.close()}
