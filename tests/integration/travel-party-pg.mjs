import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
export async function setup(){
  const db=new PGlite();
  const ids=Array.from({length:4},()=>crypto.randomUUID());
  await db.exec(`create role anon;create role authenticated;create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;
    insert into auth.users values('${ids.join("'),('")}');`);
  const sql=fs.readFileSync('supabase/migrations/202612220106_travel_party.sql','utf8');
  await db.exec(sql);await db.exec(sql);
  const call=(id,op,code,data={})=>db.transaction(async tx=>{
    await tx.exec(`set local role authenticated;set local app.uid='${ids[id]}'`);
    return (await tx.query('select public.vdo_travel($1,$2,$3) result',[op,code,data])).rows[0].result;
  });
  return {db,call,ids};
}
if(process.argv[1]===new URL(import.meta.url).pathname){
 const {db,call,ids}=await setup();
 await db.exec('set role anon');
 await assert.rejects(db.query("select public.vdo_travel('restore')"));
 await db.exec('set role authenticated');
 await assert.rejects(db.query('select * from public.vdo_travel_party'));
 await db.exec('reset role');
 const r=await call(0,'create',null,{mode:'air',row:2,island:true,name:'Lan'});
 const code=r.code;
 const act=(id,op,data)=>call(id,op,code,data);
 await assert.rejects(act(3,'sync'));
 await assert.rejects(act(0,'go',r));
 const joined=await Promise.allSettled([1,2,3].map(i=>act(i,'join',{name:'Bạn '+i})));
 assert.deepEqual(joined.map(j=>j.value?.mine),[1,2,undefined]);
 let s=await act(0,'sync');
 await assert.rejects(act(1,'go',s));
 await assert.rejects(act(0,'go',r));
 s=await act(0,'go',s);
 assert.equal(s.phase,'moving');
 await assert.rejects(act(3,'join'));
 await db.exec('update public.vdo_travel_rooms set anchor=anchor-8000');
 s=await act(0,'give',{revision:s.revision,seat:2});
 assert.equal(s.mine,2);assert.equal(s.phase,'paused');
 assert.ok(s.elapsed>=8000);
 assert.equal((await act(2,'restore')).mine,0);
 await act(2,'go',s);
 await db.query('update public.vdo_travel_party set seen=seen-25000 where owner=$1',[ids[2]]);
 s=await act(1,'sync');
 assert.equal(s.mine,0);assert.equal(s.phase,'paused');
 assert.equal((await act(2,'restore')).mine,1);
 await act(1,'go',s);await act(1,'leave');
 s=await act(2,'sync');
 assert.equal(s.phase,'paused');assert.equal(s.mine,0);
 for(const duration of [48000,32000,32000,48000]){
   s=await act(2,'go',s);assert.equal(s.duration,duration);
   await db.exec('update public.vdo_travel_rooms set anchor=anchor-50000');
   s=await act(0,'sync');
   assert.equal(s.elapsed,duration);
   assert.equal((await act(2,'sync')).leg,s.leg);
 }
 assert.equal(s.phase,'done');await assert.rejects(act(2,'go',s));
 await act(0,'leave');await act(2,'leave');
 assert.equal(await act(0,'restore'),null);
 const pair=await call(0,'create',null,{mode:'coach',row:1,island:false});
 const bus=(id,op,data)=>call(id,op,pair.code,data);
 const guest=await bus(1,'join');
 const moving=await bus(0,'go',guest);
 const slow=await bus(0,'pace',moving);
 assert.equal(slow.pace,50);
 await db.exec('update public.vdo_travel_rooms set anchor=anchor-6000');
 const paused=await bus(0,'pause',slow);
 assert.ok(paused.elapsed>=3000&&paused.elapsed<5000);
 await bus(0,'go',paused);
 await db.exec('update public.vdo_travel_party set seen=seen-30000');
 const resume=await bus(0,'restore');
 assert.equal(resume.phase,'paused');
 assert.equal(resume.duration,24000);
 await db.close();console.log('Travel party SQL passed');
}
