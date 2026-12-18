import test from 'node:test';
import assert from 'node:assert/strict';
import {responseReview,stretcherFrame} from '../src/game/dispatch.js';

test('Tổng đài · thời gian và an toàn độc lập, giữ dấu vết hư hỏng sau sửa xe',()=>{
  for(const kind of ['ambulance','fire']){
    const trip={kind,since:1000,damage:8};
    assert.equal(responseReview(trip,60,8,61000).timely,true);
    assert.equal(responseReview(trip,60,8,61001).timely,false);
    assert.equal(responseReview(trip,60,8,61001).safe,true);
    assert.equal(responseReview(trip,60,9,1234).safe,false);
    assert.equal(responseReview({...trip,damaged:true},60,0,1234).safe,false);
  }
  assert.equal(responseReview({kind:'taxi',since:0},1,0),null);
});
test('Cáng · cửa mở trước khi đẩy, chân gập và bàn giao ngược chiều',()=>{
  assert.equal(stretcherFrame(0,true).door,0);
  assert.equal(stretcherFrame(1,true).door,0);
  assert.equal(stretcherFrame(1,true).legs,0);
  for(let i=0;i<=100;i++){
    const f=stretcherFrame(i/100,true);
    assert.ok(Math.abs(f.offset-stretcherFrame(1-i/100,false).offset)<1e-6);
    if(Math.abs(f.offset)<.95)assert.equal(f.door,1);
    if(f.roll>0)assert.equal(f.lift,1);
  }
});
