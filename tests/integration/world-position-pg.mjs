import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {corridors} from '../../src/game/intercity.js';
const db=new PGlite(),id=crypto.randomUUID(),other=crypto.randomUUID();
try{
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create function auth.uid() returns uuid language sql as $$select '${id}'::uuid$$;
    create table public.vdo_profiles(owner uuid primary key, vehicle text, owned text[], active jsonb, balance bigint);
    insert into public.vdo_profiles values('${id}','xforce','{xforce}',null,20000);`);
  const migration=fs.readFileSync('supabase/migrations/202612230126_world_position.sql','utf8');
  await db.exec(migration);await db.exec(migration);
  await db.exec('set role authenticated');
  const call=async(rev=null,pose=null,owner=id,vehicle='xforce')=>
    (await db.query('select public.vdo_world_position($1,$2,$3,$4) result',[owner,vehicle,rev,pose])).rows[0].result;
  assert.equal((await call()).revision,0);
  const good={x:0,z:0,yaw:1,goal:'hl'};
  await assert.rejects(call(0,good,other),/Invalid owner/);
  await assert.rejects(call(0,good,id,'truck'),/Invalid vehicle/);
  await assert.rejects(call(0,{...good,x:60000}),/Invalid position/);
  await assert.rejects(call(0,{...good,z:null}),/Invalid position/);
  await assert.rejects(db.query('select * from public.vdo_world_positions'),/permission denied/);
  assert.deepEqual((await call(0,{...good,balance:200000,owned:['truck']})).pose,good);
  await assert.rejects(call(0,good),/Stale position/);
  let rev=1;
  for(const road of corridors){
    const {x,z}=road.points[Math.floor(road.points.length/2)];
    assert.equal((await call(rev,{x,z,yaw:0})).revision,++rev);
  }
  await db.exec('reset role');
  const row=(await db.query('select balance,owned from public.vdo_profiles')).rows[0];
  assert.equal(Number(row.balance),20000);
  assert.deepEqual(row.owned,['xforce']);
  console.log('World position SQL passed',rev);
}finally{await db.close()}
