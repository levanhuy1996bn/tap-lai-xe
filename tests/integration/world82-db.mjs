import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
export async function worldDB(size=60,backup){
 const db=new PGlite(backup?{loadDataDir:backup}:{});
 const ids=Array.from({length:size},(_,i)=>'01000000-0000-4000-8000-'+String(i+1).padStart(12,'0'));
 if(!backup){
  await db.exec(`create role anon;create role authenticated;create schema auth;
   create table auth.users(id uuid primary key);
   create function auth.uid() returns uuid language sql as $$select current_setting('app.uid',true)::uuid$$;
   insert into auth.users values('${ids.join("'),('")}');`);
  await db.exec(fs.readFileSync('supabase/migrations/202612220106_travel_party.sql','utf8'));
  const sql=fs.readFileSync('supabase/migrations/202612230121_world.sql','utf8');
  await db.exec(sql);await db.exec(sql);
  const clock=fs.readFileSync('supabase/migrations/202612230123_world_clock.sql','utf8');
  await db.exec(clock);await db.exec(clock);
 }
 const rpc=(i,sql,args)=>db.transaction(async tx=>{
  if(!ids[i])throw Error('Unknown user');
  await tx.exec(`set local role authenticated;set local app.uid='${ids[i]}'`);
  return (await tx.query('select public.'+sql+' result',args)).rows[0].result;
 });
 return {db,ids,call:(i,op='read',data={},key=crypto.randomUUID())=>rpc(i,'vdo_world($1,$2,$3)',[op,data,key]),
 travel:(i,op,code,data={})=>rpc(i,'vdo_travel($1,$2,$3)',[op,code,data])};
}
