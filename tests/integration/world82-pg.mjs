import {worldDB} from './world82-db.mjs';
import assert from 'node:assert/strict';
const stress=process.argv.includes('--stress');
const size=stress?108:60;
let {db,call,travel,ids}=await worldDB(size);
const sql=async s=>(await db.query(s)).rows[0];
async function audit(){
 const row=await sql(`select
 (select sum(cash) from w82_members)+(select sum(cash) from w82_firms)+
 (select coalesce(sum(case when stage='made' then price-price*6/10 else price end),0) from w82_orders where kind='job' and stage in ('open','made'))-
 (select count(*)*10000 from w82_members)-(select coalesce(sum(money),0) from w82_log where op in ('npcBuy','npcSell')) as coins,
 (select sum(stock)-count(*)*10 from w82_members)+(select sum(stock) from w82_firms)+
 (select coalesce(sum(qty),0) from w82_orders where kind='sale' and stage in ('open','held') or stage='made')+
 (select supply-issued from w82_clock) as goods`);
 assert.equal(Number(row.coins),0);assert.equal(Number(row.goods),0);return row;
}
const user=(i,op,qty)=>call(i,op,{qty});
const a=await call(0,'create');
assert.ok(!a.me.uid);
const join=async i=>call(i,'join',{code:a.firm.invite});
const worker=await join(1);await join(2);
await assert.rejects(user(1,'withdraw',1));
await assert.rejects(call(1,'job',{qty:1,price:20}));
await user(0,'fund',500);
await call(0,'role',{target:worker.me.tag,qty:2});
await call(1,'job',{qty:2,price:101});
await call(2,'make',{lot:1});await audit();
await user(2,'zone',1);await assert.rejects(call(2,'deliver',{lot:1}));
await user(1,'zone',1);await call(1,'deliver',{lot:1});
assert.equal((await call(1)).me.cash,10041);
await call(0,'job',{qty:1,price:100});await user(2,'zone',0);
await call(2,'make',{lot:2});await call(1,'cancel',{lot:2});await audit();
await call(0,'sale',{qty:3,price:500});
const lot={lot:3};
await call(3,'block',{target:a.me.tag});assert.equal((await call(3)).orders.length,0);
await assert.rejects(call(3,'hold',lot));await call(3,'block',{target:a.me.tag});
await call(3,'hold',lot);
await db.exec('update w82_orders set until_at=1 where id=3');
await assert.rejects(call(3,'pay',lot));await call(4,'hold',lot);
await call(4,'report',{...lot,issue:'fraud'});
await db.exec("select w82_control('freeze',3)");
await assert.rejects(call(4,'pay',lot));
const room=await travel(0,'create',null,{row:1,mode:'air',bags:2});
const joined=await travel(1,'join',room.code,{bags:1});
await travel(0,'go',room.code,{revision:joined.revision});
await db.exec("update vdo_travel_rooms set anchor=anchor-18000");
const stop=await travel(1,'restore');
assert.ok(stop.elapsed>=18000);assert.equal(stop.members[1].bags,1);
await travel(0,'leave',room.code);
const promoted=await travel(1,'restore');
assert.equal(promoted.mine,0);assert.equal(promoted.members[0].bags,1);
await db.exec("update vdo_travel_party set seen=seen-91000");
assert.equal(await travel(1,'restore'),null);
await db.exec("select w82_control('resolve',3,'ok');select w82_control('rate',1);update w82_clock set tick=tick-100000");
const supply0=Number((await sql('select supply from w82_clock')).supply);
const expected=await call(4);
assert.equal(expected.world.supply,Math.min(60,supply0+12));
assert.equal(expected.cases[0].decision,'ok');
await audit();
await db.exec("set role authenticated");
await assert.rejects(sql("select w82_control('rate',2)"));
await assert.rejects(sql("select * from w82_members"));
await db.exec('reset role');
const key=crypto.randomUUID();
const restart=async()=>{
 const backup=await db.dumpDataDir('none');await db.close();
 ({db,call,travel}=await worldDB(size,backup));
};
await restart();
assert.ok((await call(4)).orders[0].held);
const paid=await call(4,'pay',lot,key);
await restart();
const replay=await call(4,'pay',lot,key);
assert.equal(replay.me.cash,9500);assert.equal(replay.me.stock,13);
assert.equal(replay.me.cash,paid.me.cash);assert.equal(replay.replay,true);
await assert.rejects(call(4,'pay',lot));await audit();
await call(0,'leave');assert.equal((await call(1)).me.grade,3);
const bench=[];
for(const count of (stress?[1,4,12,24]:[1,4,12])){
 const times=[],start=performance.now(),cpu=process.cpuUsage();
 const run=async(...args)=>{
  const t=performance.now();
  try{return await (args[0]===travel?travel(...args.slice(1)):call(...args))}finally{times.push(performance.now()-t)}
 };
 await Promise.all(Array.from({length:count},async(_,i)=>{
  const u=5+3*i;
  if(!(await run(u)).firm){
   const firm=await run(u,'create');
   await run(u+1,'join',{code:firm.firm.invite});
  }
  const room=await run(travel,u,'create',null,{row:1,mode:'coach'});
  const guest=await run(travel,u+1,'join',room.code,{bags:2});
  await run(travel,u,'go',room.code,{revision:guest.revision});
  await run(u,'zone',{qty:i%3});
  await run(u,'store',{qty:1});
  const s=await run(u,'sale',{qty:1,price:100});
  const lot={lot:s.orders.find(x=>x.ours&&x.stage==='open').id};
  const candidates=[u+2,(stress?80:45)+i];
  const race=await Promise.allSettled(candidates.map(n=>run(n,'hold',lot)));
  assert.equal(race.filter(x=>x.status==='fulfilled').length,1);
  const winner=candidates[race.findIndex(x=>x.status==='fulfilled')];
  await run(winner,'pay',lot);
  await assert.rejects(run(winner,'pay',lot));
  await db.query("update vdo_travel_rooms set anchor=anchor-17000 where code=$1",[room.code]);
  const moved=await run(travel,u+1,'restore');
  assert.ok(moved.elapsed>=17000);assert.equal(moved.members[1].bags,2);
  await run(travel,u,'leave',room.code);await run(travel,u+1,'leave',room.code);
 }));
 const elapsed=performance.now()-start,used=process.cpuUsage(cpu);
 times.sort((a,b)=>a-b);
 bench.push({groups:count,rpcs:times.length,p95ms:+times[Math.ceil(times.length*.95)-1].toFixed(2),
 elapsedMs:Math.round(elapsed),cpuMs:Math.round((used.user+used.system)/1000),rssMiB:Math.round(process.memoryUsage().rss/1048576),difference:await audit()});
}
// Move the test clock into closing time then advance into the next opening.
await db.exec("update w82_clock set tick=tick-tick%12+22");
await assert.rejects(user(0,'npcBuy',1));
await db.exec("update w82_clock set tick=tick+2");
const before=await call(0);
const buy=await user(0,'npcBuy',2);
assert.equal(buy.world.sunk,before.world.sunk+240);
assert.equal(buy.world.inventory,before.world.inventory+2);
const sell=await user(0,'npcSell',2);
assert.equal(sell.world.minted,before.world.minted+160);
assert.equal(sell.world.inventory,before.world.inventory);
await audit();
// Restore the loaded database, including the receipt journal, without writing a dump to disk.
if(stress){
 const totals=()=>sql(`select (select count(*) from w82_log) entries,
 (select count(*) from w82_orders) orders,(select sum(stock) from w82_members) stock,
 (select sum(cash) from w82_members) cash`);
 const snapshot=await totals(),start=performance.now();
 await restart();
 assert.deepEqual(await totals(),snapshot);
 assert.equal((await call(4,'pay',lot,key)).replay,true);
 assert.deepEqual(await totals(),snapshot);
 await audit();
 console.log({restoreMs:Math.round(performance.now()-start),snapshot});
}
console.log(bench);await db.close();
