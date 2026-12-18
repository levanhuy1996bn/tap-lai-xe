import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,axisValue,pedalValue,tiltAngle,combine,selectedPad,deviceState} from '../src/device-input.js';

test('steering dead zone, sensitivity, inversion and limit',()=>{
  assert.equal(axisValue(.12,defaults),0);
  assert.equal(axisValue(.56,defaults).toFixed(2),'0.50');
  assert.equal(axisValue(-.9,{...defaults,invert:true,gain:200}),1);
  assert.equal(axisValue(undefined,defaults),0);
});
test('wheel pedals can use either polarity and partial triggers',()=>{
  const pad={buttons:[{value:.525}],axes:[1,-1]};
  assert.equal(pedalValue(pad,'+0'),1);
  assert.equal(pedalValue(pad,'-1'),1);
  assert.equal(pedalValue(pad,'-0'),0);
  assert.equal(pedalValue(pad,'none'),0);
  assert.equal(pedalValue(pad,'b0').toFixed(1),'0.5');
});
test('phone rotation in both landscape directions',()=>{
  const e={beta:15,gamma:6};
  assert.deepEqual([0,90,-90,180].map(r=>tiltAngle(e,r)),[6,15,-15,-6]);
  assert.equal(tiltAngle({gamma:null,beta:1},0),null);
});
test('manual override and disconnect',()=>{
  const sample={steer:-.7,gas:.4,brake:0};
  assert.equal(combine({},sample).left,.7);
  assert.equal(combine({right:true},sample).left,undefined);
  assert.equal(combine({touchSteering:true},sample).left,undefined);
  assert.equal(combine({},sample).gasLevel,.4);
  assert.equal(combine({},sample).throttle,true);
  assert.deepEqual(combine({},null),{});
});
test('wheel requires explicit selection',()=>{
  const pads=[{id:'wheel'},{id:'xbox',mapping:'standard'}];
  deviceState.mode='auto';
  assert.equal(selectedPad(pads),pads[1]);
  deviceState.mode='pad:wheel';
  assert.equal(selectedPad(pads),pads[0]);
  deviceState.mode='auto';
});
