import test from 'node:test';
import assert from 'node:assert/strict';
import {stormAt,windAt,wipeAngle,wipePass,beadOpacity} from '../src/game/storm.js';

test('a single soft flash precedes each rumble, including across cycles',()=>{
  for(let cycle=0;cycle<6;cycle++){
    const samples=Array.from({length:310},(_,i)=>stormAt(31*cycle+i/10));
    const flash=samples.findIndex(s=>s.flash>.8);
    const sound=samples.findIndex(s=>s.thunder>.1);
    assert.ok(flash>0&&sound-flash>=15&&sound-flash<40);
    assert.equal(samples.filter((s,i)=>s.flash>.8&&samples[i-1]?.flash<=.8).length,1);
  }
});
test('each blade clears beads twice per stroke and leaves unswept glass alone',()=>{
  for(const pivot of [340,785]){
    const pass=wipePass(pivot,250);
    assert.ok(Math.abs(wipeAngle(pass))<1e-8);
    assert.equal(beadOpacity(pass,pass),0);
    assert.equal(beadOpacity(.92-pass,pass),0);
    assert.ok(beadOpacity(.99,pass)>.2);
  }
  assert.equal(wipePass(990,10),null);
  assert.equal(wipePass(340,460),null);
});
test('wind speed follows the rain field without a jump during gusts',()=>{
  for(let t=0;t<=120;t++){
    const rate=(windAt(t+.001).drift-windAt(t).drift)*1000;
    assert.ok(Math.abs(rate-windAt(t).speed)<.001);
  }
});
