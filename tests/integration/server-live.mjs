// Opt in only. Creates two disposable Auth users. Never use existing player credentials.
import assert from 'node:assert/strict'
import {createClient} from '@supabase/supabase-js'
const {VITE_SUPABASE_URL:url,VITE_SUPABASE_PUBLISHABLE_KEY:key,SUPABASE_SECRET_KEY:secret}=process.env
assert(process.argv.includes('--live') && url.startsWith('https://') && key && secret)
const client=k=>createClient(url,k,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
const admin=client(secret),users=[],times=[],uuid=()=>crypto.randomUUID()
async function ok(req){const {error,data}=await req;if(error)throw error;return data}
async function login(u){
 const {properties,user}=await ok(admin.auth.admin.generateLink({type:'magiclink',email:u.email}))
 assert.equal(user.id,u.id)
 u.c=client(key)
 const auth=await ok(u.c.auth.verifyOtp({token_hash:properties.hashed_token,type:'magiclink'}))
 assert.equal(auth.user.id,u.id)
}
async function rpc(i,name,args){
 const start=performance.now()
 try{return await ok(users[i].c.rpc('vdo_'+name,args))}
 finally{times.push(Math.round(performance.now()-start))}
}
async function test(name,fn){
 try{await fn();console.log('PASS',name)}
 catch(e){process.exitCode=1;console.log('FAIL',name,e.code,e.code==='ERR_ASSERTION'?e.stack.split('\n').find(x=>x.includes('.mjs')):e.message?.replace(/[\w.-]+@[\w.-]+|[a-f0-9-]{32,}/gi,'…').slice(0,100))}
}
const travel=(i,p_op,p_code=null,p_data={})=>rpc(i,'travel',{p_op,p_code,p_data})
const world=(i,p_op='read',p_data={},p_nonce=uuid())=>rpc(i,'world',{p_op,p_data,p_nonce})
const market=process.argv.includes('--market')
try{
 if(market){
 const list=await ok(admin.auth.admin.listUsers({perPage:1000}))
 const pair=list.users.filter(u=>u.app_metadata.vdo_qa==='market82'&&/^vdo-market-qa-[a-f0-9-]{36}@example[.]com$/.test(u.email))
 assert.equal(pair.length,2)
 for(const {id,email} of pair){users.push({id,email});await login(users.at(-1))}
 }else for(let i=0;i<2;i++){
 const email='vdo-test-'+uuid()+'@example.com'
 const {user}=await ok(admin.auth.admin.createUser({email,email_confirm:true,app_metadata:{vdo_qa:"temporary"}}))
 users.push({id:user.id,email,sid:uuid()})
 await login(users[i])
 }
 console.log('Auth OK')
 if(!market){
 await test('0106 + 0121',async()=>{
 const a=await travel(0,'create',null,{row:1,mode:'air',bags:2})
 const b=await travel(1,'join',a.code,{bags:1})
 await travel(0,'go',a.code,{revision:b.revision})
 await login(users[1])
 assert.equal((await travel(1,'restore')).members[1].bags,1)
 await travel(0,'leave',a.code)
 assert.equal((await travel(1,'restore')).mine,0)
 await travel(1,'leave',a.code)
 })
 await test('0109',async()=>{
 let p_room=null
 const call=(i,p_op,p_data={})=>rpc(i,'convoy',{p_session:users[i].sid,p_room,p_op,p_data})
 const a=await call(0,'private',{vehicle:'vf3'})
 p_room=a.room
 const b=await call(1,'link',{vehicle:'vf3',invite:a.invite})
 await call(0,'weather',{value:'season'})
 const {x,z}=b.team.members.find(m=>m.id===b.me)
 assert.equal((await call(1,'sync',{x,z,speed:0,yaw:0})).team.weather,'season')
 await call(1,'leave');await call(0,'leave')
 })
 await test('0108',async()=>{
 const sync=p_patch=>rpc(0,'sync',{p_owner:users[0].id,p_patch})
 await sync({look:{revision:0,value:{skin:1,hair:1,pants:1,accessory:1,build:2}}})
 assert(JSON.stringify(await sync({})).includes('"build":2'))
 })
 }
 if(market&&process.argv.includes('--recovery'))await test('recovery',async()=>{
 const a=await travel(0,'create',null,{row:1,mode:'air',bags:2})
 try{
 const b=await travel(1,'join',a.code,{bags:1})
 await travel(0,'go',a.code,{revision:b.revision})
 const start=Date.now()
 for(let n=0;n<30;n++){
 const pair=await Promise.all([world(0),world(1)])
 for(const x of pair){assert.equal(x.me.cash,10000);assert.equal(x.me.stock,10)}
 }
 const reads=times.slice(-60).sort((a,b)=>a-b)
 console.log('60 market read RPC median/p95 ms',reads[29],reads[56])
 await new Promise(r=>setTimeout(r,Math.max(0,21500-Date.now()+start)))
 const c=await travel(1,'restore')
 assert.equal(c.mine,0);assert.equal(c.phase,'paused');assert.equal(c.members[0].bags,1)
 await login(users[0])
 const d=await travel(0,'restore')
 assert.equal(d.mine,1);assert.equal(d.members[1].bags,2)
 }finally{
 await travel(0,'leave',a.code);await travel(1,'leave',a.code)
 }
 })
 else if(market)await test('0121',async()=>{
 for(const a of await Promise.all([world(0),world(1)])){
 assert.equal(a.firm,null);assert.equal(a.me.stock,10);assert.equal(a.me.cash,10000)
 }
 const a=await world(0,'create')

 await world(1,'join',{code:a.firm.invite})
 const nonce=uuid()
 const result=await Promise.all([world(0,'fund',{qty:100},nonce),world(0,'fund',{qty:100},nonce),world(1,'store',{qty:2})])
 assert.equal(result.filter(r=>r.replay).length,1)
 const [b,c]=await Promise.all([world(0),world(1)])
 assert.equal(b.me.cash,9900);assert.equal(c.me.stock,8)
 assert.equal(c.firm.cash,100);assert.equal(b.firm.stock,2)
 await login(users[1])
 assert.equal((await world(1)).firm.stock,2)
 await world(0,'withdraw',{qty:100});await world(0,'role',{target:c.me.tag,qty:3});await world(1,'collect',{qty:2})
 await world(0,'leave');await world(1,'leave')
 const final=await Promise.all([world(0),world(1)])
 for(const a of final){assert.equal(a.me.stock,10);assert.equal(a.me.cash,10000);assert.equal(a.firm,null)}
 assert.equal(final.reduce((s,a)=>s+a.me.cash,0),20000)

 })
 if(!market){
 const career=async(i,p_action='read',p_key=null,p_revision=null)=>{await new Promise(r=>setTimeout(r,210));return rpc(i,'career',{p_action,p_key,p_revision,p_id:uuid(),p_x:394,p_z:-113,p_speed:0})}
 const profile=await career(0)
 const checks={
 river:'Invalid quay',deck:'Wrong ferry terminal',captain:'Invalid captain voyage',bay_trip:'Invalid bay passage',
 sea_freight:'Invalid freight operation',pilot:'Invalid pilot duty',air_trip:'Invalid flight passage',air_ops:'Invalid airport duty',
 carrier:'Invalid carrier duty',trip_change:'Invalid coach departure',rail_hold:'Invalid rail ticket',rail_check:'Invalid rail journey',
 rail_staff:'Invalid rail network',hospital:'Invalid hospital action',academy:'Invalid academy action',household:'Invalid household action',
 property:'Invalid property action',village:'Invalid village action',factory:'Invalid factory action',bank:'Invalid bank action',vntrip:'Invalid tour action'}
 for(const [op,message] of Object.entries(checks))await test(op,()=>assert.rejects(
   career(0,op,'invalid',profile.revision),e=>e.message===message))
 async function coast(i){
 const a=await career(i,'trip_book','0:3:'+(i+1)+':0',(await career(i)).revision)
 const b=await career(i,'trip_board','none',a.revision)
 const t=b.driver_life.ticket
 const wait=t.until-Date.now()+800
 assert(wait>0&&wait<60000)
 await new Promise(r=>setTimeout(r,wait))
 return career(i,'trip_arrive',t.id,b.revision)
 }
 await Promise.all([
 test('0100',async()=>{
 const a=await career(0,'sea_freight','start:tide',(await coast(0)).revision)
 assert.equal(a.driver_life.seaFreight.mode,'tide')
 }),
 test('0104',async()=>{
 const a=await career(1,'pilot','TX246',(await coast(1)).revision)
 const b=await career(1,'pilot','rain',a.revision)
 assert.equal(b.driver_life.pilot.rain,true)
 })])
 }
}catch(e){console.log('ERROR',e.code,e.message?.slice(0,80));process.exitCode=1}
finally{
 times.sort((a,b)=>a-b)
 console.log('RPC count/median/p95 ms',times.length,times[Math.floor(times.length/2)],times[Math.ceil(times.length*.95)-1])
 if(market)for(const u of users)await test('logout',()=>ok(u.c.auth.signOut({scope:'local'})))
 if(!market)for(const u of users)await test('cleanup',()=>ok(admin.auth.admin.deleteUser(u.id)))
}
