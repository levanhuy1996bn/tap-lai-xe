import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=new URL(process.env.VDO_URL||'http://127.0.0.1:5197');
assert(['localhost','127.0.0.1'].includes(base.hostname));
const errors=[];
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
  const data=(await tx.query("select public.vdo_convoy($1,$2,$3,$4) as data",[p_op,p_room,p_session,JSON.stringify(p_data)])).rows[0].data;
  if(p_op!=='sync')console.log(index,p_op,data.me)
  return {data}
 }).catch(error=>{console.log(error.message);return {error:{message:error.message,code:error.code}}}));
 await p.route('**/src/account.jsx*',async r=>r.fulfill({contentType:'application/javascript',body:`
 export const useProgress=()=>({user:{id:"test"},authReady:true});export const socialRpc=()=>null;export const AccountButton=()=>null;export const AccountProvider=({children})=>children;export const careerRpc=()=>null;export const yardAttempts=()=>null;export const deliveryRpc=()=>null;export const datRpc=()=>null;export const manualProfile=()=>null;
 export const supabase={rpc:(name,data)=>name==='vdo_worlds'?window.directory():name==='vdo_sync'?{abortSignal:async()=>({data:{fields:{},conflicts:[]}})}:({abortSignal:()=>window.localRoom(data)}),channel(topic){
 const ch=new BroadcastChannel(topic),handlers={};
 ch.onmessage=e=>handlers[e.data.event]?.(e.data);
 return {on(type,{event},cb){handlers[event]=cb;return this},subscribe(cb){cb("SUBSCRIBED")},track(){},send(m){ch.postMessage(m)},close(){ch.close()},presenceState(){return {}}}
 },removeChannel(c){c.close()}};
 `}))
 await p.route('**/src/game/realtime-convoy.js*',async r=>{
 const response=await r.fetch();
 await r.fulfill({response,body:(await response.text()).replace('return net;','window.net=net;return net;')})})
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
await click(a,'Tập kết tại xe tôi')
await c.waitForFunction(()=>!!window.net.team.goal)
await click(a,'Đợi tôi')
await c.locator('.convoy-panel p').filter({hasText:'Đợi tôi'}).first().waitFor()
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
