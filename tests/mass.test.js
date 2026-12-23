import assert from 'node:assert/strict';
import test from 'node:test';
import {installChurches,togglePew} from '../src/game/churches.js';
import {stepParish} from '../src/game/parish.js';
import {canReceive,joinCommunion,procession} from '../src/game/mass.js';
const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)test(site.id+' · ghế cuối, hiệp lễ và trở về',()=>{
  const p={x:site.x+1.18,z:site.z-4.25};
  const car={onFoot:p,datStartedAt:Date.UTC(2026,11,21,11,0),datClock:0};
  function advance(t,seconds=1){
    car.datClock=t;
    for(let i=0;i<seconds*30;i++){
      stepParish(route,car,1/30);
      car.datClock+=1/30;
    }
  }
  advance(0);
  assert.ok(togglePew(route,p));
  const seat={...p.activity.seat};
  advance(2);
  assert.equal(p.activity.rite.sit,0);
  advance(20,.65);
  assert.equal(site.mass.gesture.label,'Làm dấu Thánh Giá');
  assert.ok(p.activity.rite.cross.high>.95);
  advance(34);
  assert.equal(p.activity.rite.sit,1);
  advance(139);
  assert.equal(p.activity.rite.kneel,1);
  assert.ok(site.people.every(a=>a.kneel===1));
  assert.ok(!joinCommunion(site,p));
  advance(151.5,.75);
  assert.equal(site.mass.gesture.label,'Chúc bình an');
  assert.ok(p.activity.rite.turn>.95&&p.activity.rite.bow>.95);
  assert.equal(site.mass.invite,false);
  advance(172);
  assert.ok(joinCommunion(site,p));
  assert.ok(!joinCommunion(site,p));
  let seen=false;
  for(let i=0;i<780;i++){
    stepParish(route,car,1/30);
    car.datClock+=1/30;
    if(site.giving>.95)seen=true;
  }
  assert.ok(seen);
  assert.deepEqual(p.activity.seat,seat);
  assert.ok(!p.activity.procession);
  advance(180);
  assert.ok(!canReceive(site,p));
  advance(218,.75);
  assert.ok(site.mass.gesture.blessing&&p.activity.rite.cross.amount>.95);
  assert.equal(site.mass.pose,'stand');
  advance(240);
  assert.ok(!p.activity.rite);
  assert.ok(togglePew(route,p));
  car.datStartedAt=Date.UTC(2026,11,24,12);
  advance(2);
  assert.ok(!site.mass);
  car.datStartedAt=Date.UTC(2026,11,24,14);
  advance(2);
  assert.equal(site.mass.pose,'stand');
  advance(site.duration-60);
  assert.ok(togglePew(route,p));
  assert.ok(canReceive(site,p));
});
test('Lối rước lễ từ hai bên không xuyên qua băng ghế',()=>{
  for(const {dx,dz} of route.churches[0].pews){
    for(let step=0;step<=250;step++){
      const pos=procession(dx,dz,step/10);
      if(!pos)continue;
      if(Math.abs(pos.x)>1.3)assert.ok(Math.abs(pos.z-dz+.82)<.01);
    }
  }
});
