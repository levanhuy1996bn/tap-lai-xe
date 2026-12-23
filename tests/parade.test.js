import test from 'node:test';
import assert from 'node:assert/strict';
import {paradeAt,paradePeriod,onAvenue,souvenirPlace} from '../src/game/parade.js';
import {districts,avenueX} from '../src/game/lotus-park.js';
import {islands} from '../src/game/islands.js';
import {photoPose,photoDefaults} from '../src/game/photo.js';

test('Đoàn dừng đủ năm khu, chuyển giữa tung hứng, chụp ảnh và diễu hành',()=>{
  assert.deepEqual(paradeAt(paradePeriod),paradeAt(0));
  const stops=new Set();
  for(let t=0;t<paradePeriod;t+=48){
    const stop=paradeAt(t);
    stops.add(stop.place);
    assert.equal(stop.show,'Tung hứng');
    assert.equal(paradeAt(t+10).show,'Chụp cùng linh vật');
    assert.equal(paradeAt(t+18).show,'Diễu hành');
    assert.equal(stop.z,paradeAt(t+18).z);
    assert.ok(Math.abs(paradeAt(t+47.99).z-paradeAt(t+48).z)<.02);
  }
  assert.deepEqual([...stops],districts.map(d=>d.name));
});
test('Ảnh theo khu và đảo, chụp đi bộ xa xe giữ đúng vị trí',()=>{
  for(const p of islands)assert.equal(souvenirPlace(p),p.name);
  for(const d of districts){
    const p={x:avenueX,z:d.z,yaw:0};
    assert.ok(onAvenue(p));
    assert.equal(souvenirPlace(p),d.name);
    const car={x:0,z:0,onFoot:p,datClock:5,vehicle:{body:{front:-3,rear:1}}};
    const shot=photoDefaults(car,'clear');
    assert.deepEqual(photoPose(car,shot,()=>0).target,[p.x,.85,p.z]);
    assert.deepEqual(photoPose(car,{...shot,group:{...p,x:p.x+1}},()=>0).target,[p.x+1,.85,p.z]);
  }
});
