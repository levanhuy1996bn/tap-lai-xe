import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {clearForPlayer,walk,footCamera} from '../src/game/on-foot.js';
import {stepChurchDoors} from '../src/game/churches.js';
import {schoolSchedule,schoolX,schoolZ,schools,familyAt,visitLength,slidePose} from '../src/game/preschool.js';

const {route,car}=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
const at=(h,m,day=21)=>({datClock:0,datStartedAt:Date.UTC(2026,11,day,h-7,m)});
test('Lịch học, nghỉ và đưa đón theo giờ Việt Nam',()=>{
  for(const [h,m,phase] of [[6,29,'closed'],[6,30,'arrival'],[8,0,'play'],[9,30,'class'],
    [11,30,'nap'],[14,0,'class'],[15,0,'play'],[16,0,'pickup'],[17,30,'closed']])
    assert.equal(schoolSchedule(at(h,m)).phase,phase);
  for(const d of [19,20])assert.equal(schoolSchedule(at(8,15,d)).phase,'closed');
  for(let i=0;i<4;i++){
    const arrival={phase:'arrival'},pickup={phase:'pickup'};
    const end=visitLength(i);
    assert.equal(familyAt(i,arrival,2).riding,true);
    assert.equal(familyAt(i,arrival,5).door,i<2?1:0);
    assert.ok(familyAt(i,arrival,end/2-1).child.z<0);
    assert.ok(familyAt(i,pickup,2).child.z<0);
    assert.equal(familyAt(i,pickup,end-.1).riding,true);
    assert.equal(familyAt(i,pickup,end),null);
    for(const [s,t] of [[arrival,9],[pickup,end-10]]){
      const {child,adult,hand}=familyAt(i,s,t);
      assert.ok(hand);
      for(const actor of [child,adult])assert.ok(Math.hypot(actor.x-hand.x,actor.z-hand.z)<.34);
    }
  }
  for(let j=1;j<=1000;j++){
    const a=slidePose((j-1)/100),b=slidePose(j/100);
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.05);
  }
});
for(const site of route.churches)test(site.name+' · đi qua cổng và vào ba lớp, sân chơi, bãi đón trẻ',()=>{
  const x=site.x+schoolX,z=site.z+schoolZ;
  assert.ok(schools[site.id]);
  const atPoint=(u,v)=>({x:x+u,z:z+v});
  const p=car.onFoot={...atPoint(0,12),yaw:0,facing:0,distance:0};
  function go(axis,dest){
    const delta=(axis==='x'?x:z)+dest-p[axis];
    const n=Math.ceil(Math.abs(delta)/.2);
    const key=axis==='x'?(delta<0?'left':'right'):(delta<0?'throttle':'brake');
    for(let j=0;j<n;j++)walk(route,car,{[key]:true},Math.abs(delta)/n/1.65);
    assert.ok(Math.abs((axis==='x'?x:z)+dest-p[axis])<.01,axis+' '+dest);
  }
  go('z',1.72);
  for(const u of [-8,0,8]){
    go('x',u);go('z',-5.5);
    assert.ok(Number.isFinite(footCamera(route,car).z));
    assert.equal(clearForPlayer(route,car,atPoint(u,-7.3)),false);
    assert.equal(clearForPlayer(route,car,atPoint(u+2.48,-3.37)),false);
    go('z',1.72);
  }
  go('x',0);go('z',12);
  for(const u of [-10,-6,6,10])assert.equal(clearForPlayer(route,car,atPoint(u,5.8)),false);
  stepChurchDoors(route,p,.01,at(6,36));
  assert.equal(clearForPlayer(route,car,atPoint(-8,16.96)),false);
  stepChurchDoors(route,p,.01,at(12,30));
  assert.equal(clearForPlayer(route,car,atPoint(-8,16.96)),true);
});

test('Không đặt xe phụ huynh lên người hoặc xe đang chiếm chỗ',()=>{
  const site=route.churches[0],bay=site.familyCars[0];
  const parked={...at(6,36),x:bay.x,z:bay.z};
  stepChurchDoors(route,null,.01,parked);
  assert.ok(!site.vehicles.includes(bay));
  stepChurchDoors(route,parked,.01,at(6,36));
  assert.ok(!site.walls.includes(bay));
  for(let i=0;i<3;i++)stepChurchDoors(route,null,.01,at(6,36));
  for(const blocks of [site.walls,site.closedWalls,site.vehicles])
    assert.equal(blocks.filter(o=>o===bay).length,1);
  stepChurchDoors(route,null,.01,at(17,30));
  assert.ok(!site.vehicles.includes(bay));
});

import {overlapsFootprint} from '../src/driving.js';
for(const site of route.churches)test(site.name+' · bốn gia đình đến, bàn giao và rời bãi cả hai ca',()=>{
  const sx=site.x+schoolX,sz=site.z+schoolZ;
  const visitor={x:sx,z:sz+12};
  const map={churches:[site]};
  stepChurchDoors(map,visitor,.05,at(12,0));
  const walls=site.vehicles.slice();
  for(const [hour,minute] of [[6,30],[16,0]]){
    const clock={...at(hour,minute),x:sx-15,z:sz+12};
    const seen=new Set(),rooms=new Set(),left=new Set();
    for(let tick=0;tick<1200;tick++){
      clock.datClock=tick/20;
      stepChurchDoors(map,visitor,.05,clock);
      for(const v of site.familyCars){
        if(!v.visible)continue;
        seen.add(v);
        if(v.pair.adult?.z<0&&v.pair.child?.z<0)rooms.add(v);
        if(v.pair.vehicle.reverse)left.add(v);
        for(const w of walls)assert.ok(!overlapsFootprint(v.footprint,w.footprint));
        for(const w of site.familyCars)if(w.visible&&w!==v)assert.ok(!overlapsFootprint(v.footprint,w.footprint));
      }
    }
    for(const set of [seen,rooms,left])assert.equal(set.size,4);
    for(const v of site.familyCars){
      assert.equal(v.visible,false);
      assert.ok(!site.walls.includes(v)&&!site.closedWalls.includes(v)&&!site.vehicles.includes(v));
    }
  }
});
test('Phụ huynh chờ người đi bộ tránh đường rồi tiếp tục',()=>{
  const site=route.churches[0],v=site.familyCars[0];
  const clock=at(6,30),p={x:site.x+schoolX-8,z:site.z+schoolZ+16.96};
  for(let j=0;j<120;j++){
    clock.datClock=j/20;
    stepChurchDoors(route,p,.05,clock);
  }
  assert.ok(v.visible&&v.time<4&&v.pair.riding);
  p.z-=5;
  for(let j=120;j<260;j++){
    clock.datClock=j/20;
    stepChurchDoors(route,p,.05,clock);
  }
  assert.ok(v.pair.hand);
});
