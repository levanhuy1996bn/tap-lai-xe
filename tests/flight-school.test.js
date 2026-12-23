import test from 'node:test';
import assert from 'node:assert/strict';
import {circuit,trainer,flightInput,flyStep,instruction} from '../src/game/flight-school.js';

for(const dir of [-1,1])for(const wind of [-3,0,3]){
  test('Full guided pattern · '+dir+' wind '+wind,()=>{
    const b=trainer('circuit',dir,wind);
    let peak=0,bank=0;
    while(!b.result&&b.elapsed<160){
      flyStep(b,{},1/30);
      peak=Math.max(peak,b.y);
      bank=Math.max(bank,Math.abs(b.roll));
    }
    assert.equal(b.index,circuit.length);
    assert.ok(peak>60&&peak<75&&bank>.35);
    assert.ok(b.touched&&!b.airborne&&b.speed<.4&&Math.abs(b.z)<2&&Math.abs(b.x)<236);
    assert.equal(b.result,'pass');
    const saved={...b};
    flyStep(b,{power:1},2);
    assert.deepEqual(b,saved);
  });
}
test('Separate takeoff and final lessons, pause and resume',()=>{
  for(const lesson of ['takeoff','landing']){
    const b=trainer(lesson,-1,3);
    b.paused=true;
    flyStep(b,{},12);
    assert.equal(b.elapsed,0);
    b.paused=false;
    flyStep(b,{},50);
    assert.equal(b.result,'pass');
  }
});
test('Manual thrust, rotation, yaw, bank and drag',()=>{
  const b=trainer('takeoff',1,0,false);
  flyStep(b,{power:1},7.5);
  assert.ok(b.speed>21&&!b.airborne);
  flyStep(b,{pitch:.8},2);
  assert.ok(b.airborne&&b.vertical>0&&b.lift>0&&b.drag>0);
  flyStep(b,{bank:.5,yaw:.3,pitch:.6},.8);
  assert.ok(b.roll>.2&&b.yaw>0&&b.z<0);
  const before=b.speed;
  flyStep(b,{power:-1,pitch:.4},2);
  assert.ok(b.speed<before);
});
test('Crosswind drifts, wrong approach and runway excursions end the attempt',()=>{
  const b=trainer('landing',1,3,false);
  flyStep(b,{},1);
  assert.ok(b.z>2);
  b.speed=15;
  assert.match(instruction(b),/thấp/);
  flyStep(b,{},20);
  assert.equal(b.result,'fail');
  const hard=Object.assign(trainer('landing'),{x:0,y:.1,vertical:-6});
  flyStep(hard,{},.1);
  assert.match(hard.reason,/mạnh/);
  const off=trainer('takeoff',1,0,false);
  flyStep(off,{power:1,yaw:1},9);
  assert.equal(off.result,'fail');
});
test('Keyboard, touch key codes and standard gamepad axes',()=>{
  const keys=new Set(['KeyW','ArrowDown','ArrowLeft','KeyD','Space']);
  const pad={axes:[-1,1,1],buttons:[{value:1},null,null,null,null,null,null,{value:1}]};
  assert.deepEqual(flightInput(keys),flightInput(new Set(),pad));
  assert.equal(flightInput(new Set(),{axes:[.05]}).bank,0);
});
