import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {initialProfile} from '../../src/game/career.js';
import {tourAction} from '../../src/game/tour.js';

const browser=await chromium.launch({channel:'chrome'});
try{
 let now=Date.now()-300000,profile=initialProfile();
 const step=k=>{profile=tourAction(profile,k,null,now)};
 step('start:1:2:1:0');
 for(const [i,pair] of [['Dạo phố cổ','Bến thuyền ven núi'],['Ga ven biển','Đi bộ phố đèn lồng'],['Metro đến bến xe','Chợ nổi và miệt vườn']].entries()){
  const page=await browser.newPage({viewport:{width:1366,height:880}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,250))});
  const click=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first().click();
  now=profile.driver_life.tour.due;step('rest');step('visit');
  await page.addInitScript(profile=>localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile)),profile);
  await page.goto('http://localhost:5173/');
  for(const [j,name] of pair.entries()){
   console.log(name);await click(name);await page.keyboard.down('w');
   await page.getByText(/· (?:[5-9]|\d{2})%/).first().waitFor();
   await page.keyboard.up('w');await testShot(page,{path:'docs/phase-81/visit'+i+(j?'b':'a')+'.jpg'});
   await click('Trở về bến');
  }
  await click(new RegExp('Lỡ chuyến .*'+(4-i)+'00 đ'));
  await page.getByRole('button',{name:/Tiếp tục →/}).waitFor();
  const p=await page.evaluate(()=>JSON.parse(localStorage.getItem('vdo:career:guest:1')));
  assert.equal(p.balance,profile.balance-(4-i)*100);
  assert.deepEqual(errors,[]);await page.close();step('next');
 }
 console.log('Stops passed');
}finally{await browser.close()}
