import {testShot} from './media.mjs';
import {chromium} from 'playwright';
import {worldDB} from './world82-db.mjs';
import {initialProfile} from '../../src/game/career.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const {db,call}=await worldDB(3);
const browser=await chromium.launch({channel:'chrome'});
const pages=[],errors=[],folder='docs/phase-82/';
fs.mkdirSync(folder,{recursive:true});
let cut=false;
const button=(i,name)=>pages[i].getByRole('button',{name,exact:true}).first();
const click=async(i,name)=>{console.log(i,name);await button(i,name).click()};
const shot=(i,name)=>testShot(pages[i].locator('.career-phone').first(),{path:folder+name+'.png'});
async function open(i){
 const p=pages[i];await p.goto('http://localhost:5173/');
 await click(i,'Điện thoại');await click(i,'Chợ liên vùng');
 await p.locator('.w82 header').waitFor();
}
try{
 for(let i=0;i<3;i++){
  const page=await browser.newPage({viewport:{width:1280,height:840}});
  pages.push(page);page.setDefaultTimeout(18000);
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  page.on('dialog',d=>d.accept());
  await page.addInitScript(profile=>localStorage.setItem('vdo:career:guest:1',JSON.stringify(profile)),initialProfile());
  await page.exposeFunction('marketRPC',async({p_op,p_data,p_nonce})=>{
   try{
    const data=await call(i,p_op,p_data,p_nonce);
    if(cut&&p_op==='pay'){cut=false;throw Error('Disconnected')}
    return {data};
   }catch(e){return {error:{message:e.message,code:e.code}}}
  });
  if(i===0){
   await open(i);await page.getByText(/Đăng nhập để tham gia chợ/).waitFor();
  }
  await page.route(/\/src\/world-client\.js(\?|$)/,r=>r.fulfill({contentType:'application/javascript',body:
   'export function worldClient(){return {owner:"test",request:window.marketRPC}}'}));
  await open(i);await button(i,'HTX').waitFor();
 }
 await click(0,'HTX');await click(0,'Mở hợp tác xã');
 const code=await pages[0].locator('.w82 input[readonly]').inputValue();
 await click(1,'HTX');await pages[1].getByLabel('Mã mời').fill(code);await click(1,'Gia nhập');
 await button(1,'Góp quỹ').waitFor();
 await pages[0].getByLabel('Số lượng').fill('300');await click(0,'Góp quỹ');
 await pages[0].getByText('Góp quỹ thành công.').waitFor();
 await pages[0].getByLabel('Số lượng').fill('1');await click(0,'Nhập kho');
 await pages[0].getByText('Nhập kho thành công.').waitFor();
 await click(0,'Đăng bán');await pages[0].getByText('Đăng bán thành công.').waitFor();
 await click(0,'Ký quỹ hợp đồng');await pages[0].getByText('Ký quỹ thành công.').waitFor();await shot(0,'firm');
 await click(1,'Việc');await click(1,'Làm mới');await click(1,'Đóng gói · +60');
 await pages[1].getByText('Đóng gói thành công.').waitFor();
 await click(0,'Việc');await pages[0].getByLabel('Khu giao nhận').selectOption('1');
 await click(0,'Giao hàng · +40');await pages[0].getByText('Giao hàng thành công.').waitFor();
 await click(2,'Làm mới');await click(2,'Giữ 30 giây');
 await button(2,'Trả 100 điểm').waitFor();await shot(2,'market');
 cut=true;await click(2,'Trả 100 điểm');await pages[2].getByText(/Mất mạng/).waitFor();
 await open(2);await click(2,'Đối chiếu giao dịch');
 await pages[2].getByText(/chỉ ghi một lần/).waitFor();
 await click(2,'Sổ');await shot(2,'receipts');
 assert.equal((await call(2)).me.cash,9900);assert.equal((await call(2)).me.stock,11);
 assert.equal((await call(0)).firm.cash,300);assert.equal((await call(0)).firm.stock,1);
 assert.deepEqual(errors,[]);console.log('Chrome passed');
}catch(e){
 for(const [i,p] of pages.entries())console.log(i,(await p.locator('body').innerText()).slice(-380));
 await pages.at(-1)?.screenshot({path:'test-results/failure82.jpg'});throw e;
}finally{await browser.close();await db.close()}
