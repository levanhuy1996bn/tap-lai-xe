import test from 'node:test';
import assert from 'node:assert/strict';
import {visitorLook,visitorGesture} from '../src/game/parish-visitors.js';
import {residents} from '../src/game/parish-life.js';

const reader=visitorLook(0,0);
const seated={stage:'seated',i:0};
const hymn={phase:3};
test('Mười giáo xứ có ngoại hình ổn định cho cả hai nhóm 12 và 24 người',()=>{
  for(const [id] of Object.keys(residents).entries()){
    for(const size of [12,24]){
      const looks=Array.from({length:size},(_,i)=>visitorLook(i,id));
      for(const key of ['gray','glasses','bun','scarf','reader']){
        assert.ok(looks.some(l=>l[key])&&looks.some(l=>!l[key]));
      }
      assert.equal(looks[0],visitorLook(0,id));
    }
  }
});
test('Giáo dân theo nhịp ca đoàn, không hát khi thinh lặng hoặc đang thực hiện nghi thức',()=>{
  const singing=visitorGesture(seated,hymn,reader,false);
  assert.ok(singing.mouth>0&&singing.book===1);
  for(const site of [{phase:24},{phase:3,silent:true},{phase:3,mass:{passion:true}}]){
    assert.equal(visitorGesture(seated,site,reader,false).book,0);
    assert.equal(visitorGesture(seated,site,reader,false).mouth,0);
  }
  for(const key of ['kneel','receive','bow','hidden']){
    const pose=visitorGesture({...seated,[key]:1},hymn,reader,false);
    assert.equal(pose.book+pose.mouth,0);
  }
  assert.equal(visitorGesture(seated,hymn,reader,true).mouth,0);
});
test('Chào đúng phía người đón khách, không vẫy trong nhà thờ hoặc khi giảm chuyển động',()=>{
  const a={stage:'enter',x:.83,z:3.6,yaw:0};
  const site={life:{actors:[{job:'welcome',x:3.85,z:3.6},{job:'sweep',x:.9,z:4}]}};
  const enter=visitorGesture(a,site,reader,false);
  assert.ok(enter.wave>0&&enter.turn<0);
  assert.ok(visitorGesture({...a,stage:'exit',yaw:Math.PI},site,reader,false).wave<0);
  assert.equal(visitorGesture(a,site,reader,true).wave,0);
  assert.equal(visitorGesture({...a,z:1},site,reader,false).wave,0);
});
