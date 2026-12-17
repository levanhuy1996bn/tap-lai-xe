import {mockConvoy} from './convoy-fixture.mjs';
import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=new URL(process.env.VDO_URL||'http://127.0.0.1:5197');
assert(['localhost','127.0.0.1'].includes(base.hostname));
const errors=[];
let disconnected=false;
const db=new PGlite();
const ids=[crypto.randomUUID(),crypto.randomUUID()];
await db.exec("create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;insert into auth.users values('"+ids.join("'),('")+"')");
await db.exec("create schema realtime;create table realtime.messages(extension text);create function realtime.topic() returns text language sql as $$select 'test'$$;");
for(const file of fs.readdirSync('supabase/migrations').sort().slice(8))await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8'));
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined,headless:true});
const ctx=await b.newContext({viewport:{width:1240,height:850}});
try{
const [a,c]=await Promise.all(ids.map(async(id,index)=>{
 const p=await ctx.newPage();
 p.setDefaultTimeout(30000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>d.accept());
 await p.exposeFunction('directory',async()=>db.transaction(async tx=>{
  await tx.exec("set local role authenticated;set local app.uid='"+id+"'");
  return {data:(await tx.query('select public.vdo_worlds() as info')).rows[0].info}
 }));
 await p.exposeFunction('localRoom',async({p_op,p_room,p_session,p_data})=>db.transaction(async tx=>{
  await tx.exec("set local role authenticated;set local app.uid='"+id+"'");
  if(index===1&&disconnected)return {error:{message:'offline'}};
  const data=(await tx.query("select public.vdo_convoy($1,$2,$3,$4) as data",[p_op,p_room,p_session,JSON.stringify(p_data)])).rows[0].data;
  if(p_op!=='sync')console.log(index,p_op,data.me)
  return {data}
 }).catch(error=>{console.log(error.message);return {error:{message:error.message,code:error.code}}}));
 await mockConvoy(p);
 await p.goto(new URL('/#doan-xe/the-gioi/coast',base).href)
 return p;
}));
const click=async(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click()
await a.getByRole('button',{name:'Vào Ven biển'}).waitFor()
await a.waitForTimeout(600)
await click(a,'Vào Ven biển')
await a.locator('.convoy-toggle').waitFor()
await click(c,'Vào Ven biển')
await c.locator('.convoy-toggle').waitFor()
await c.bringToFront();
await c.keyboard.press('Enter');
await c.getByRole('button',{name:'Vẫy tay'}).click({timeout:6000});
await a.waitForFunction(()=>[...window.net.peers.values()].some(m=>m.foot?.waving),null,{timeout:6000});
console.log('avatar received');
await c.keyboard.press('Enter');
await a.waitForFunction(()=>[...window.net.peers.values()].some(m=>!m.foot),null,{timeout:6000});
await a.locator('.convoy-toggle').filter({hasText:'2/4'}).click()
await c.locator('.convoy-toggle').click()
await click(c,/GPS tới xe/)
await c.waitForTimeout(700);
await a.bringToFront();
await a.locator('.dat-map').first().click();
await a.locator('.journey-book summary').click();
await click(a,'Thêm');
await click(a,'Chia sẻ tuyến · 1 điểm');
await c.waitForFunction(()=>window.net.team.goal?.route?.length===1);
assert.equal(await c.locator('.rally-board').getByText('Dừng tuyến chung').count(),0);
const seatBefore=await c.evaluate(()=>window.net.room.sessionId);
disconnected=true;
await c.evaluate(()=>window.net.retry());
await c.getByText('Thử nối lại',{exact:true}).waitFor();
disconnected=false;
await click(c,'Thử nối lại');
await c.waitForFunction(()=>window.net.connected&&window.net.team.goal?.route?.length===1);
assert.equal(await c.evaluate(()=>window.net.room.sessionId),seatBefore);
await click(a,'Dừng tuyến chung');
await c.waitForFunction(()=>!window.net.team.goal);
await click(a,'Tập kết tại xe tôi')
await c.waitForFunction(()=>!!window.net.team.goal)
await click(a,'Xe gần · 50 m')
await click(a,'Đợi tôi')
await c.locator('.convoy-panel p').filter({hasText:'[50 m]'}).first().waitFor()
await click(a,'Sẵn sàng')
await click(c,'Sẵn sàng')
await a.getByText('2/2 tài xế sẵn sàng').waitFor()
await click(a,'Triển lãm xe')
await click(c,'Bình chọn')
await click(a,'Bình chọn')
await click(a,'Đóng kết quả')
await c.locator('.rally-board').waitFor()
await click(a,'Sẵn sàng')
await click(c,'Sẵn sàng')
await a.getByText('2/2 tài xế sẵn sàng').waitFor()
await click(a,'Phượt 3 chặng')
await c.getByText(/Chặng 1\/3/).first().waitFor()
await click(a,'Hủy chuyến nhóm')
await c.locator('.rally-board').waitFor()
await click(c,'Chào')
await a.getByText(/Hẹn gặp trên đường/).first().waitFor({timeout:6500})
await click(a,'Báo cáo')
await a.getByText(/Đã gửi báo cáo/).first().waitFor({timeout:6500})
await click(a,'Chặn tài khoản')
await a.getByText(/Đã chặn · Bỏ chặn/).first().waitFor({timeout:6500})
assert.deepEqual(errors,[])
console.log('world UI passed')
}finally{await b.close();await db.close()}
