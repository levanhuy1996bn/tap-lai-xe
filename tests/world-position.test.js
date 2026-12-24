import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {places} from '../src/game/atlas.js';
import {cityStops,cityAt,projectWorld,worldPoint} from '../src/game/world-map.js';
import {restorePosition,savePosition} from '../src/game/world-position.js';
import {navigate,roadGraph} from '../src/game/navigation.js';

test('Hai mốc GPS trên cùng mạng đường và phép chiếu bản đồ Việt Nam',()=>{
  const {route}=careerRun(initialProfile());
  const graph=roadGraph(route);
  for(const [id,p] of Object.entries(cityStops)){
    assert.equal(cityAt(p),id);
    const {x,y}=places[id];
    assert.deepEqual(projectWorld(p),{x,y});
    const back=worldPoint({x,y});
    assert.ok(Math.hypot(back.x-p.x,back.z-p.z)<1e-6);
    assert.equal(route.inBay(p),false);
    const plan=navigate(graph,cityStops[id==='bn'?'hn':'bn'],p);
    assert.ok(plan.metres>1000&&plan.metres<2000);
    assert.ok(Math.hypot(plan.points.at(-1).x-p.x,plan.points.at(-1).z-p.z)<.5);
  }
});

test('Khôi phục xe đứng yên đúng hướng và đích, tách tài khoản và bỏ qua bản lưu hỏng',()=>{
  const profile={...initialProfile(),owned:['xforce'],vehicle:'xforce'};
  const run=careerRun(profile);
  const records=new Map(),storage={getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v)};
  const pose={...cityStops.hn,yaw:3.1};
  Object.assign(run.car,pose);
  run.worldDestination='bn';
  assert.ok(savePosition(storage,'a',run,profile));
  run.car.x=0;
  assert.equal(restorePosition(storage,'b',run,profile),false);
  assert.equal(restorePosition(storage,'a',run,{...profile,active:{}}),false);
  assert.equal(run.car.x,0);
  assert.ok(restorePosition(storage,'a',run,profile));
  for(const [k,v] of Object.entries(pose))assert.equal(run.car[k],v);
  assert.equal(run.car.gear,'P');
  assert.equal(run.car.speed,0);
  assert.equal(run.homeDestination.cityId,'bn');
  for(const raw of ['{','null','{}',JSON.stringify({...pose,x:1e8})]){
    records.set(records.keys().next().value,raw);
    assert.equal(restorePosition(storage,'a',run,profile),false);
  }
});

import {positionSync} from '../src/game/world-position.js';

test('Cloud · phục hồi bản hỏng, giữ mốc offline cùng phiên và chặn ghi cũ',async()=>{
  const profile={...initialProfile(),owned:['xforce'],vehicle:'xforce'},run=careerRun(profile);
  let record='broken',writes=0;
  const storage={getItem:()=>record,setItem:(_,v)=>{record=v}};
  const remote={pose:{...cityStops.hn,yaw:2},revision:5};
  const sync=positionSync({rpc:(_,params)=>({abortSignal:async()=>{
    if(!params.p_pose)return {data:remote};
    writes++;
    assert.equal(params.p_revision,5);
    return {error:{message:'Stale position'}};
  }})},'a');
  await sync.load(profile);
  assert.ok(restorePosition(storage,'a',run,profile,remote));
  assert.equal(run.car.x,cityStops.hn.x);
  run.car.x++;
  assert.ok(savePosition(storage,'a',run,profile,5));
  assert.ok(restorePosition(storage,'a',run,profile,remote));
  assert.equal(run.car.x,cityStops.hn.x+1);
  assert.equal(savePosition(storage,'a',run,{...profile,owned:[]}),false);
  await sync.push(run,profile);
  await sync.push(run,profile);
  assert.equal(writes,1);
  assert.ok(restorePosition(storage,'a',run,profile,{...remote,revision:6}));
  assert.equal(run.car.x,cityStops.hn.x);
});

test('136 · Phiên cũ không ghi đè mốc mới và nhận lại xác nhận bị mất',async()=>{
  const profile={...initialProfile(),owned:['xforce'],vehicle:'xforce'},run=careerRun(profile);
  let saved=JSON.stringify({revision:8});
  const storage={getItem:()=>saved,setItem:(_,v)=>{saved=v}};
  assert.equal(savePosition(storage,'u',run,profile,7),false);
  let remote={revision:8},calls=0;
  const sync=positionSync({rpc:(_,params)=>({abortSignal:async()=>{
    if(!params.p_pose)return {data:remote};
    calls++;
    if(calls===1){
      remote={revision:9,pose:params.p_pose};
      return {error:Error('offline')};
    }
    return {error:Error('Stale position')};
  }})},'u');
  await sync.load(profile);
  await sync.push(run,profile);
  await sync.push(run,profile);
  assert.equal(sync.revision,9);
  assert.equal(sync.writable,true);
  await sync.push(run,profile);
  assert.equal(calls,2);
});

test('136 · Phản hồi đọc từ xe cũ không thay đổi phiên của xe mới',async()=>{
  let finish;
  const sync=positionSync({rpc:(_,p)=>({abortSignal:()=>p.p_vehicle==='vf3'?
    new Promise(resolve=>{finish=resolve}):Promise.resolve({data:{revision:4}})})},'u');
  const old=sync.load({vehicle:'vf3'});
  await sync.load({vehicle:'xforce'});
  finish({data:{revision:18}});
  await old;
  assert.equal(sync.vehicle,'xforce');
  assert.equal(sync.revision,4);
});
