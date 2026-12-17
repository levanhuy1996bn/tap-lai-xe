import test from 'node:test';
import assert from 'node:assert/strict';
import {setupSemi,pull,containerHint,tow,trailerStep,hitchAngle} from '../src/game/semi.js';
const depot={x:0,z:0,angle:0},port={x:100,z:0,angle:0};
test('Container · khóa chốt, tải trọng, bàn giao đúng hướng',()=>{
  const c={speed:0,handbrake:true,freight:{kg:3200}};
  setupSemi(c,depot,port,false);
  Object.assign(c,c.semi.origin);
  assert.ok(!containerHint(c,true));
  tow(c,true);
  assert.ok(containerHint(c,false));
  tow(c,false);
  assert.equal(c.freight,null);
  tow(c,true);
  assert.equal(c.freight.kg,3200);
  Object.assign(c,c.semi.destination);
  c.semi=pull(c.semi,c);
  assert.ok(!containerHint(c,false));
  c.yaw+=.4;
  assert.ok(containerHint(c,false));
});
test('Container · moóc theo chậm khi tiến, gập dần khi lùi, chặn gập quá mức',()=>{
  const t={x:0,z:0,yaw:.25,travel:0};
  const c={x:0,z:-1,yaw:0};
  assert.ok(pull(t,c).yaw<t.yaw);
  c.z=1;
  assert.ok(pull(t,c).yaw>t.yaw);
  c.semi={...t,attached:true,yaw:1.14};
  assert.ok(trailerStep(c,{yaw:0},{},[],[]));
  assert.equal(hitchAngle(c,c.semi),-1.14);
});

test('Container · moóc lùi chạm vật cản, không đổi pose khi bị chặn',()=>{
  const c={x:0,z:.2,yaw:0,semi:{x:0,z:.32,yaw:0,attached:true,travel:0}};
  const route={places:[],objects:[{footprint:{x:0,z:7.1,halfLength:1,halfWidth:.2,cos:1,sin:0}}]};
  assert.match(trailerStep(c,{yaw:0},route,[],[]),/vướng/);
  assert.equal(c.semi.travel,0);
  c.z=-.2;
  assert.equal(trailerStep(c,{yaw:0},route,[],[]),undefined);
  assert.ok(c.semi.travel>0);
});
