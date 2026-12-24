import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
const ids=[crypto.randomUUID(),crypto.randomUUID()];
await db.exec("create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;insert into auth.users values('"+ids.join("'),('")+"')");
await db.exec("create schema realtime;create table realtime.messages(extension text);create function realtime.topic() returns text language sql as $$select 'test'$$;");
await db.exec('create role supabase_auth_admin;create table auth.identities(provider text,email text);alter table auth.users add column email text');
for(const file of fs.readdirSync('supabase/migrations').sort()){
  try{await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8'))}
  catch(e){throw new Error(file+' '+e.message)}
}
try{
 await db.exec(fs.readFileSync('supabase/migrations/202612230128_online_driving.sql','utf8'));
 const audit=await db.query(fs.readFileSync('docs/kiem-tra-migrations.sql','utf8'));
 assert.equal(audit.rows.length,fs.readdirSync('supabase/migrations').filter(f=>f.endsWith('.sql')).length);
 assert.deepEqual(audit.rows.filter(row=>!row.found),[]);
 const sessions=ids.map(()=>crypto.randomUUID());
 const login=async i=>db.exec("set role authenticated; set app.uid='"+ids[i]+"'");
 await db.exec("insert into public.vdo_profiles(owner,vehicle,owned) values('"+ids[0]+"','xforce','{xforce,vf3}')");
 const save=async(rev,x,z)=>db.query("select public.vdo_world_position($1,'xforce',$2,$3)",[ids[0],rev,{x,z,yaw:1}]);
 await login(0);
 await save(0,0,0);
 await assert.rejects(save(1,-640,280),/Impossible position/);
 await save(1,390.8903,-113);
 await assert.rejects(save(1,391,-113),/Stale position/);
 await db.exec("reset role;update public.vdo_profiles set vehicle='vf3' where owner='"+ids[0]+"';update public.vdo_profiles set vehicle='xforce' where owner='"+ids[0]+"'");
 await login(0);await save(2,-640,280);
 await login(1);await assert.rejects(save(3,-640,280),/Invalid owner/);
 let room=null;
 async function op(i,action,data={}){
   await login(i);
   return (await db.query('select public.vdo_convoy($1,$2,$3,$4) as v',[action,room,sessions[i],data])).rows[0].v;
 }
 const a=await op(0,'private',{vehicle:'vf3'});
 room=a.room;
 const b=await op(1,'link',{vehicle:'xforce',invite:a.invite});
 await op(1,'askRide',{id:a.me});await op(0,'allowRide',{id:b.me});
 await assert.rejects(op(1,'takeWheel',{id:a.me}),/Consent required/);
 await op(0,'offerWheel',{id:b.me});
 await op(0,'sync',{x:7,z:2,speed:4,yaw:0});
 await assert.rejects(op(1,'takeWheel',{id:a.me}),/Wheel unavailable/);
 await op(0,'sync',{x:7,z:2,speed:0,yaw:0});
 const {team}=await op(1,'takeWheel',{id:a.me});
 assert.equal(team.members.find(m=>m.id===a.me).riding,b.me);
 assert.equal(team.members.find(m=>m.id===b.me).vehicle,'vf3');
 await assert.rejects(op(1,'takeWheel',{id:a.me}),/Consent required/);
 assert.equal((await op(0,'resume')).team.members.find(m=>m.id===a.me).riding,b.me);
 await op(1,'leave');
 assert.equal((await op(0,'resume')).team.members[0].riding,null);
 console.log('Online driving SQL OK',audit.rows.length);
}finally{await db.close()}
