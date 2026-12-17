import test from 'node:test';
import assert from 'node:assert/strict';
import {weekend,marketFair,newBoard,flip} from '../src/game/neighborhood.js';
import {activities} from '../src/game/neighbors.js';
import {cityAction} from '../src/game/city-actions.js';

const at=(day,hour)=>({datStartedAt:Date.UTC(2026,11,day,hour-7),datClock:0,onFoot:{x:3,z:2}});
test('Vietnam weekend and market opening boundaries',()=>{
  assert.equal(weekend(at(19,0)),true);
  assert.equal(weekend(at(21,0)),false);
  const route={cityLots:[{type:'market',x:0,z:0,angle:0}]};
  for(const [day,hour,expected] of [[18,7,false],[19,5,false],[19,6,true],[20,11,true],[20,12,false]]){
    const car=at(day,hour);
    assert.equal(marketFair(car),expected);
    const action=cityAction(route,car);
    assert.equal(action.fair,expected);
    assert.ok(action.open);
  }
});
test('school, market and park adapt to weekends and weather',()=>{
  assert.equal(activities({type:'school'},7,'clear',true).length,0);
  assert.equal(activities({type:'school'},7,'clear',false).length,4);
  const count=w=>activities({type:'market'},8,w,true).length;
  assert.equal(count('clear'),count('rain')+2);
  assert.ok(activities({},10,'clear',true).some(j=>j.role==='reader'));
  assert.equal(activities({},10,'rain',true).length,0);
});
test('matching game only at playgrounds on foot',()=>{
  const car={...at(19,8),onFoot:{x:2,z:0}};
  const park={x:0,z:0,angle:0,court:false};
  const action=()=>cityAction({parks:[park]},car);
  assert.equal(action().kind,'pairs');
  park.court=true;
  assert.equal(action().kind,'ball');
});
test('pairs reject repeated flips and lock while mismatched',()=>{
  let b=newBoard(()=>.999);
  const first=flip(b,0);
  assert.equal(flip(first,0),first);
  const miss=flip(first,2);
  assert.equal(flip(miss,1),miss);
  for(let i=0;i<8;i++)b=flip(b,i);
  assert.equal(b.moves,4);
  assert.equal(b.found.length,8);
});
