import test from 'node:test';
import assert from 'node:assert/strict';
import {rainStrength} from '../src/game/storm.js';
import {configure} from '../src/game/builds.js';
import {tyreCompression,dashboard} from '../src/game/instruments.js';

test('rain intensity changes continuously within the fixed particle budget',()=>{
  const values=Array.from({length:1200},(_,i)=>rainStrength(i/10));
  assert.ok(Math.max(...values)>.95&&Math.min(...values)<.42);
  assert.ok(values.every((v,i)=>v>0&&v<=1&&(!i||Math.abs(v-values[i-1])<.011)));
});
test('accessories follow body colour and ignore invalid or incompatible choices',()=>{
  const kit={wing:1,skirts:2,trim:3};
  const v=configure({id:'xforce',paint:'#fff'},kit);
  assert.equal(v.wing,v.paint);
  assert.equal(v.skirts,'#34383e');
  assert.equal(v.cabinTrim,'#8d3039');
  assert.equal(configure({commercial:true},kit).wing,null);
  assert.equal(configure({},{trim:55}).cabinTrim,null);
});
test('a severe impact compresses only one wheel, repair restores it, heading wraps',()=>{
  const tires=[true,false].flatMap(front=>[-1,1].map(x=>({x,front})));
  for(const hit of ['left','right','front','rear']){
    assert.equal(tires.filter(t=>tyreCompression(96,hit,t)>0).length,1);
    assert.ok(tires.every(t=>!tyreCompression(0,hit,t)));
  }
  assert.equal(dashboard({yaw:4.5*Math.PI}).heading,270);
});
