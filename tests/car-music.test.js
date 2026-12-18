import test from 'node:test';
import assert from 'node:assert/strict';
import {cabinMix,nextSong,radioList} from '../src/game/car-music.js';

test('car audio attenuates outdoors, follows the door animation and restores after navigation',()=>{
  const car={x:0,z:0};
  assert.equal(cabinMix(car,false,0).gain,1);
  assert.equal(cabinMix(car,true,0).gain,.22);
  car.onFoot={x:1,z:0};
  car.doorStep={at:0};
  const open=cabinMix(car,false,200),closed=cabinMix(car,false,521);
  assert.ok(open.frequency>closed.frequency&&open.gain>closed.gain);
  car.onFoot.x=18;
  assert.ok(cabinMix(car,false,600).gain<closed.gain);
  car.onFoot.x=32;
  assert.equal(cabinMix(car,false,601).gain,0);
  car.onFoot=null;
  assert.equal(cabinMix(car,false,602).gain,1);
});
test('playlist wraps and shuffle avoids playing the same song twice',()=>{
  assert.equal(nextSong(0,0,1,false),-1);
  assert.equal(nextSong(0,1,1,true),0);
  assert.equal(nextSong(0,3,-1,false),2);
  assert.equal(nextSong(2,3,1,false),0);
  for(let i=0;i<10;i++)assert.notEqual(nextSong(2,4,1,true,()=>i/10),2);
});
test('radio retains original channels and accepts unique HTTPS streams only',()=>{
  assert.equal(radioList('invalid').length,2);
  const list=radioList(JSON.stringify(['javascript:alert(1)','http://test','https://u:p@test','https://test','https://test/'].map(url=>({name:'test',url}))));
  assert.equal(list.length,3);
  assert.equal(list.at(-1).url,'https://test/');
});
