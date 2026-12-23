import {testShot} from './media.mjs';
import fs from 'node:fs';
import {setup} from './travel-party-pg.mjs';
import {createServer} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const {db,call}=await setup();
await db.exec(fs.readFileSync('supabase/migrations/202612230121_world.sql','utf8'));
const server=process.env.WORLD82_LOCAL?null:await createServer({server:{host:'127.0.0.1',port:5634,hmr:false}});
let browser;
try{
  await server?.listen();
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL});
  const errors=[];
  const pages=[];
  for(let id=0;id<3;id++){
    const page=await browser.newPage({viewport:{width:390,height:844}});
    page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
    await page.exposeFunction('partyRPC',async a=>{
      try{return {data:await call(id,a.p_op,a.p_code,a.p_data)}}
      catch(e){console.log(e.message);return {error:{message:e.message}}}
    });
    page.setDefaultTimeout(20000);
    await page.goto((server?.resolvedUrls.local[0]??'http://localhost:5173/')+'tests/integration/travel-party.html');
    await page.locator('input').first().fill(['Lan','An','Mai'][id]);
    pages.push(page);
  }
  const click=(i,name)=>{console.log(i,name);return pages[i].getByRole('button',{name,exact:true}).click()};
  const wait=(i,re)=>pages[i].getByRole('status').filter({hasText:re}).waitFor();
  await pages[2].getByLabel('Hành lý').selectOption('2');
  await pages[0].locator('select').first().selectOption('air');
  await click(0,'Tạo nhóm và lái');
  const code=await pages[0].locator('.party-code b').innerText();
  for(const i of [1,2]){
    await pages[i].locator('input').nth(1).fill(code);
    await click(i,'Vào nhóm');
    await wait(i,/đón bạn/);
  }
  await pages[0].getByText('Mai',{exact:true}).waitFor();
  await click(0,'Khởi hành');
  await wait(1,/Đang di chuyển/);
  await click(0,'Giảm tốc ngắm cảnh');
  await db.exec('update public.vdo_travel_rooms set anchor=anchor-47000');
  await wait(2,/Vùng chuyển tiếp/);
  await testShot(pages[2],{path:'test-results/group-flight.png'});
  await click(0,'Rời nhóm');
  await wait(1,/Chờ người lái/);
  await click(1,'Tiếp tục');
  await db.exec('update public.vdo_travel_rooms set anchor=anchor-120000');
  await wait(1,/điểm nối chuyến/);
  await click(1,'Đi chặng kế tiếp');
  await wait(2,/Đang di chuyển/);
  await pages[2].reload();
  await wait(2,/Đang di chuyển/);
  await pages[2].getByText(/2 vali/).first().waitFor();
  await click(2,'Lên boong');
  await pages[2].waitForTimeout(1000);
  await testShot(pages[2],{path:'test-results/group-boat.png'});
  await pages[1].close();
  await db.exec('update public.vdo_travel_party set seen=seen-25000 where seat=0');
  await wait(2,/Chờ người lái/);
  await click(2,'Tiếp tục');
  await click(2,'Rời nhóm');
  await pages[2].locator('select').first().selectOption('coach');
  await click(2,'Tạo nhóm và lái');
  await pages[0].locator('input').nth(1).fill(await pages[2].locator('.party-code b').innerText());
  await click(0,'Vào nhóm');
  await pages[2].getByText('Lan',{exact:true}).waitFor();
  await click(2,'Khởi hành');
  await wait(0,/Đang di chuyển/);
  await testShot(pages[2],{path:'test-results/group-coach.png'});
  await pages[2].getByRole('button',{name:'Giao lái'}).click();
  await wait(0,/Chờ người lái/);
  assert.deepEqual(errors,[]);
  console.log('Party Chrome OK',browser.version());
}finally{await browser?.close();await server?.close();await db.close()}
