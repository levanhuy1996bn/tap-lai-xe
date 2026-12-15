import test from 'node:test';
import assert from 'node:assert/strict';
import {signalSeconds,datSignal} from '../src/dat-streets.js';
test('each countdown ends at the colour change, including side red at phase wrap',()=>{
  const junction={phaseOffset:3.75};
  for(let time=0;time<64;time+=.25){
    for(const axis of ['main','side']){
      const state=datSignal(junction,time);
      const n=signalSeconds(state.phase,axis);
      assert.ok(n>=1);
      assert.equal(datSignal(junction,time+n-1)[axis],state[axis]);
      assert.notEqual(datSignal(junction,time+n)[axis],state[axis]);
    }
  }
});
