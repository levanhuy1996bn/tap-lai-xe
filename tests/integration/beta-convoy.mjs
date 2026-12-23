import {testShot} from './media.mjs';
import {mockConvoy} from './convoy-fixture.mjs';
import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=new URL(process.env.VDO_URL||'http://localhost:5173');
assert(['localhost','127.0.0.1'].includes(base.hostname));
const site=process.argv.includes('--site');
const company=site||process.argv.includes('--company');
const errors=[];
let disconnected=false;
const db=new PGlite();
const ids=[crypto.randomUUID(),crypto.randomUUID()];
await db.exec("create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;insert into auth.users values('"+ids.join("'),('")+"')");
await db.exec("create schema realtime;create table realtime.messages(extension text);create function realtime.topic() returns text language sql as $$select 'test'$$;");
await db.exec('create role supabase_auth_admin;create table auth.identities(provider text,email text);alter table auth.users add column email text');
for(const file of fs.readdirSync('supabase/migrations').sort()){
  try{await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8'))}
  catch(e){throw new Error(file+' '+e.message)}
}
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined,headless:true});
const ctx=await b.newContext({viewport:{width:1240,height:850}});
try{
const [a,c]=await Promise.all(ids.map(async(id,index)=>{
 const p=await ctx.newPage();
 p.setDefaultTimeout(30000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.text().includes('Shader Error'))errors.push(m.text())});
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
 // The career shell now clears legacy hashes. Mount the convoy screen directly in this fixture.
 await p.route('**/src/career.jsx*',r=>r.fulfill({contentType:'application/javascript',body:`
   import Convoy from '/src/convoy.jsx';
   export default function World(){return Convoy({route:'doan-xe/the-gioi/coast'})}
 `}));
 await p.goto(base.href)
 return p;
}));
const click=async(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'}).first().click()
await a.getByRole('button',{name:'Vào Ven biển'}).waitFor()
if(company){
  await a.getByLabel('Xe tự động').selectOption(site?'pro-digger':'pro-tow');
  await c.getByLabel('Xe tự động').selectOption(site?'pro-roller':'pro-flatbed');
}
await a.waitForTimeout(600)
await click(a,'Vào Ven biển')
await a.locator('.convoy-toggle').waitFor()
await click(c,'Vào Ven biển')
await c.locator('.convoy-toggle').waitFor()
if(company){
  await a.locator('.convoy-toggle').filter({hasText:'2/4'}).click();
  await c.locator('.convoy-toggle').click();
  await a.getByLabel('Tên công ty').fill('Đèo Mây');
  await click(a,'Thành lập');
  await click(a,'Mời thuê');
  await click(c,'Nhận việc');
  await c.getByText('Nghỉ việc',{exact:true}).waitFor();
  for(const p of [a,c])await click(p,'Sẵn sàng');
  await click(a,site?'Thi công':'Cứu hộ');
  await c.waitForFunction(kind=>window.net.team.trip?.contract===kind,site?'site':'rescue');
  await a.keyboard.press('u');
  await c.waitForFunction(()=>[...window.net.peers.values()].some(m=>m.tool));
  await a.keyboard.press('u');
  await c.waitForFunction(()=>[...window.net.peers.values()].every(m=>!m.tool));
  const {room,goal}=await a.evaluate(()=>({room:net.room.roomId,goal:net.team.goal}));
  // Skip the drive, retaining both the real equipment controls and RPC validation.
  await db.query("update public.vdo_rooms set trip=trip||jsonb_build_object('since',now()-interval '30 seconds') where id=$1",[room]);
  await db.query('update public.vdo_seats set x=$1,z=$2,metres=baseline+605 where room=$3',[goal.x,goal.z,room]);
  for(const [index,p] of [a,c].entries())await p.evaluate(async index=>{
    const {datPoint}=await import('/src/dat-geometry.js');
    const {locationOnPath}=await import('/src/exam-layout.js');
    const path=net.run.route.main;
    const {at}=locationOnPath(path,net.team.goal);
    const pt=datPoint(path,at+(index?3:-6),index?-.8:1.5);
    Object.assign(net.run.car,{x:pt.x,z:pt.z,yaw:-pt.angle-Math.PI/2});
  },index);
  await a.keyboard.press('u');
  if(process.env.CAPTURE){
    await a.bringToFront();
    await a.locator('.convoy-toggle').click();
    await a.waitForTimeout(1850);
    await testShot(a,{path:'/tmp/'+(site?'site':'rescue')+'49.png',clip:await a.locator('canvas').first().boundingBox()});
    await a.locator('.convoy-toggle').click();
  }
  await click(a,site?'Xúc đất':'Tời xe');
  await c.waitForFunction(()=>net.team.trip.step===1);
  await c.keyboard.press('u');
  await click(c,site?'Lu nền':'Đưa xe lên sàn');
  for(const p of [a,c])await p.waitForFunction(()=>net.team.trip.stage==='done');
  const paid=await db.query("select amount from public.vdo_ledger where action='freight'");
  assert.deepEqual(paid.rows.map(r=>Number(r.amount)),[277200,277200]);
  assert.deepEqual(errors,[]);
  console.log('Company UI passed');
}else{
await c.bringToFront();
await c.keyboard.press('Enter');
await c.getByRole('button',{name:'Vẫy tay'}).click({timeout:6000});
await a.waitForFunction(()=>[...window.net.peers.values()].some(m=>m.foot?.waving),null,{timeout:6000});
console.log('avatar received');
// Compare the same instant, independent of Chrome throttling a background tab.
const instant=Date.now();
const roadStates=await Promise.all([a,c].map(page=>page.evaluate(async now=>{
  const {updateInfrastructure}=await import('/src/game/infrastructure.js');
  const {car,route}=window.net.run;
  const copy={...car,roads:null,datTraffic:[]};
  const realNow=Date.now;
  try{
    Date.now=()=>now;
    updateInfrastructure({route,car:copy},0);
    return {epoch:car.datStartedAt,signals:route.infrastructure.filter(s=>['works','lift'].includes(s.kind)).map(s=>{
      const light=copy.roads.signals.get(s.id);
      return [s.id,s.kind,s.kind==='works'?light.direction:light.phase];
    })};
  }finally{Date.now=realNow}
},instant)));
assert.ok(roadStates[0].signals.length);
assert.deepEqual(roadStates[0],roadStates[1]);
console.log('shared road signals',roadStates[0].signals.length);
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
// Restore connectivity on the click itself. Otherwise the automatic retry
// can remove the button while Playwright is waiting for it to settle.
await c.exposeFunction('restoreNetwork',()=>{disconnected=false});
await c.getByRole('button',{name:'Thử nối lại'}).evaluate(el=>{
  el.addEventListener('click',()=>window.restoreNetwork(),{once:true,capture:true});
});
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
}
}finally{await b.close();await db.close()}
