import test from 'node:test';
import assert from 'node:assert/strict';
import {initialFloor,canTravel,nearbyVehicle,floorAction} from '../src/game/mall-floors.js';

test('B1, G, L1 · không đi xuyên tầng hoặc dùng thang cuốn xuống hầm',()=>{
  const g=initialFloor();
  assert.equal(canTravel(g,'escalator',0),false);
  assert.equal(canTravel(g,'escalator',2),true);
  const b=floorAction(g,{id:'stairs',to:0});
  assert.equal(b.floor,0);
  for(const to of [-1,3,0,'2'])assert.equal(canTravel(b,'lift',to),false);
  assert.equal(canTravel(b,'stairs',2),false);
  assert.equal(canTravel(b,'lift',2),true);
});
test('Chỉ gửi xe đã đỗ gần trung tâm, một vé tại một thời điểm',()=>{
  const site={x:20,z:0},car={onFoot:{},x:0,z:0};
  assert.equal(nearbyVehicle(car,site),'Ô tô');
  assert.equal(nearbyVehicle({...car,speed:2},site),null);
  assert.equal(nearbyVehicle({...car,careerCycle:true},site),null);
  assert.equal(nearbyVehicle({...car,parkedCycle:{x:50,z:0}},site),null);
  assert.equal(nearbyVehicle({...car,parkedCycle:{x:20,z:0}},site),'Xe đạp');
  const b=floorAction(initialFloor(),{id:'lift',to:0});
  const park={id:'park',to:'A2'};
  assert.equal(floorAction(b,park),b);
  const parked=floorAction(b,park,'Ô tô');
  assert.equal(parked.slot,'A2');
  assert.equal(floorAction(parked,{...park,to:'A1'},'Ô tô'),parked);
  assert.equal(floorAction(parked,{id:'collect'}).slot,null);
});
test('Kiện hàng chỉ nhận tại B1, vận chuyển bằng thang máy và giao một lần ở L1',()=>{
  const g=initialFloor();
  assert.equal(floorAction(g,{id:'load'}),g);
  const b=floorAction(g,{id:'lift',to:0});
  const loaded=floorAction(b,{id:'load'});
  assert.equal(floorAction(loaded,{id:'deliver'}),loaded);
  assert.equal(canTravel(loaded,'stairs',1),false);
  const l=floorAction(loaded,{id:'lift',to:2});
  assert.equal(canTravel(l,'escalator',1),false);
  const done=floorAction(l,{id:'deliver'});
  assert.equal(done.parcel,'done');
  assert.equal(floorAction(done,{id:'deliver'}),done);
  const back=floorAction(done,{id:'lift',to:0});
  assert.equal(floorAction(back,{id:'load'}),back);
});
