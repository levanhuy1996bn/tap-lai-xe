import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {initialProfile} from '../../src/game/career.js';
const browser=await chromium.launch({channel:'chrome'});
try{
 const p=await browser.newPage({viewport:{width:1366,height:880}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,260))});
 const click=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click();
 await p.addInitScript(profile=>{if(!localStorage.getItem('vdo:career:guest:1'))localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile))},initialProfile());
 await p.goto('http://localhost:5173/');
 await click('Điện thoại');await click('Xuyên Việt');
 await p.evaluate(async()=>{
  const {travelAlbum}=await import('/src/game/travel-album.js');
  const image=await new Promise(r=>document.createElement('canvas').toBlob(r));
  await travelAlbum(null,'add',{date:1,place:'Phố cũ',image});
  await travelAlbum(null,'add',{date:2,place:'Bến mới',city:'Ninh Bình',region:0,image});
 });
 await click('Bản đồ ảnh');
 await click(/Ninh Bình · 1/);
 assert.equal(await p.locator('.travel-grid button').count(),1);
 await click(/Bắc Thành · 1/);
 await p.getByText('Phố cũ',{exact:true}).waitFor();
 await click('Đóng album');
 for(const mode of [/Máy bay ·/,/Tàu thủy ·/,/Thuê một chiều ·/,/Tự lái ·/]){
  console.log(mode);
  await click(mode);await p.locator('.vnWorld canvas').waitFor();await p.waitForTimeout(1300);
  p.once('dialog',d=>d.accept());await click('Dừng chuyến');
  await p.locator('.vnWorld').waitFor({state:'hidden'});
  await p.evaluate(()=>{const k='vdo:career:guest:1',v=JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify({...v,balance:20000}))});
  await p.reload();await click('Điện thoại');await click('Xuyên Việt');
 }
 assert.deepEqual(errors,[]);console.log('OK');
}finally{await browser.close()}
