import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {stepParish} from '../src/game/parish.js';
import {stepChurchDoors} from '../src/game/churches.js';
import {overlapsFootprint} from '../src/driving.js';
const {route,car}=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
for(const site of route.churches)test(site.id+' · giáo dân gửi xe, dự lễ và trở về',()=>{
  Object.assign(car,{x:site.x+26,z:site.z+14,datStartedAt:Date.UTC(2026,11,21,10,42),datClock:0});
  const walls=site.walls.slice(),hits=new Set(),stages=new Set();
  for(let i=0;i<7000;i++){
    car.datClock=i/20;
    stepParish(route,car,.05);
    stepChurchDoors(route,null,.05);
    if(i===0){
      assert.equal(car.liturgy.chime,0);
      assert.ok(site.traffic[0].visible);
      assert.equal(site.people.length,12);
    }
    for(const a of site.people)if(a.transport)stages.add(a.stage);
    for(const v of site.traffic)if(v.visible&&v.speed)for(const w of walls)
      if(w.footprint&&overlapsFootprint(v.footprint,w.footprint))hits.add(w.name);
    if(i===2000){
      assert.equal(site.traffic.filter(v=>v.visible).length,4);
      assert.equal(site.people.filter(a=>a.transport&&a.stage==='seated').length,4);
      assert.equal(site.traffic.filter(v=>v.bike).length,2);
    }
  }
  assert.deepEqual([...hits],[]);
  for(const stage of ['driveIn','dismount','seated','toCar','mount','driveOut','gone'])assert.ok(stages.has(stage),stage);
  assert.equal(site.walls.length,walls.length);
  assert.ok(site.traffic.every(v=>!v.visible&&!site.vehicles.includes(v)&&!site.closedWalls.includes(v)));
});

test('Người đi bộ chắn cổng, xe dừng rồi tiếp tục khi đường trống',()=>{
  const site=route.churches[0];
  Object.assign(car,{x:site.x+26,z:site.z+14,onFoot:{x:site.x+1.86,z:site.z+55}});
  for(let i=0;i<1800;i++){
    car.datClock=i/20;
    if(i===700){
      const v=site.traffic[0];
      assert.equal(v.speed,0);
      assert.ok(v.pose.z>57&&v.pose.z<59);
      car.onFoot.x=site.x+8;
    }
    stepParish(route,car,.05);
    stepChurchDoors(route,car.onFoot,.05);
  }
  assert.ok(site.traffic.every(v=>v.pose.z===6));
});

for(const site of route.churches)test(site.id+' · ba đợt chuông Chúa nhật và xe tan lễ',()=>{
  Object.assign(car,{onFoot:null,x:site.x+26,z:site.z+14,datStartedAt:Date.UTC(2026,11,20,8,42),datClock:0});
  const waves=[];
  for(let i=0;i<10400;i++){
    car.datClock=i/20;
    stepParish(route,car,.05);
    stepChurchDoors(route,null,.05);
    if([0,1600,3200].includes(i)){
      assert.equal(car.liturgy.chime,0);
      assert.ok(!site.mass);
      const drivers=site.people.filter(a=>a.transport);
      assert.ok(drivers[0].transport.visible);
      waves.push(drivers);
    }
    if([1540,3140,4740].includes(i)){
      assert.equal(site.people.filter(a=>a.stage==='seated').length,24,JSON.stringify([i,site.people.slice(8,12).map(a=>[a.stage,a.z]),site.traffic.map(v=>[v.pose?.x,v.pose?.z]),site.departing.map(a=>a.stage)]));
    }
  }
  for(const wave of waves)for(const a of wave){
    assert.equal(a.stage,'gone');
    assert.equal(a.transport.visible,false);
  }
});
