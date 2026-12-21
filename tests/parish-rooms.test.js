import test from 'node:test';
import assert from 'node:assert/strict';
import {installChurches} from '../src/game/churches.js';
import {stepParish} from '../src/game/parish.js';
import {community} from '../src/game/parish-life.js';
import {canEnterHouse} from '../src/game/parish-houses.js';
import {rectangleFootprint} from '../src/driving.js';

const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)for(const h of site.houses)test(site.name+' · '+h.title+' · lịch phòng và hướng ngồi',()=>{
  const delay=community(site).delay;
  const p={x:h.x,z:h.z+5};
  const car={onFoot:p,datClock:0};
  function visit(hour,index){
    const room=h.rooms[index];
    Object.assign(p,{x:h.x+5*room.side,z:h.z+room.z,upperHouse:room.level?h.key:undefined});
    car.datStartedAt=Date.UTC(2026,11,21,hour-7,delay+1);
    stepParish(route,car,.05);
    return h.occupants.filter(a=>a.room===room);
  }
  const seen=new Set();
  for(let hour=0;hour<24;hour++){
    visit(hour,0);
    for(const a of h.occupants){
      seen.add(a.room);
      assert.ok(Math.abs(a.x)>4.5&&Math.abs(a.x)<h.half);
      assert.ok(Math.abs(a.z-a.room.z)<3);
      if(['student','piano','read','pray','cook'].includes(a.job))assert.ok(Math.sin(a.yaw)*a.room.side<0);
      if(a.job==='teacher'||a.job==='clerk')assert.ok(Math.sin(a.yaw)*a.room.side>0);
    }
  }
  assert.equal(seen.size,8);
  assert.equal(h.occupants.length,0);
  if(h.side<0){
    assert.equal(visit(8,4).length,9);
    assert.equal(visit(8,5).length,0);
    const both=visit(9,5);
    assert.equal(both.length,9);
    assert.equal(h.occupants.filter(a=>a.answer).length,2);
    const teacher=both[0];
    const point={x:h.x+teacher.x,z:h.z+teacher.z};
    assert.equal(canEnterHouse(route,p,point,rectangleFootprint(point.x,point.z,0,.3,.3)),false);
    assert.equal(visit(9,0)[0].job,'clerk');
    assert.match(car.roomActivity,/Văn phòng/);
    visit(12,0);
    assert.match(car.roomActivity,/Giờ tiếp nhận/);
  }else{
    assert.equal(visit(12,1).length,4);
    assert.equal(visit(12,3).length,0);
    assert.equal(visit(20,6).length,4);
  }
  p.x=site.x;p.z=site.z;
  stepParish(route,car,.05);
  assert.equal(car.roomActivity,null);
});
