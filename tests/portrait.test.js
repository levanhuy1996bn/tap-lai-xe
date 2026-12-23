import test from 'node:test';
import assert from 'node:assert/strict';
import {portraits,expression,neckLimit,builds} from '../src/game/avatar-expression.js';
import {lookIndex,validLook,footPose,outfitSlots,readOutfit,readLook} from '../src/game/appearance.js';
import {scopeAccount} from '../src/game/cloud.js';

test('wardrobe, multiplayer and regional reload retain look and shirt',()=>{
  const old={hair:2,pants:0,skin:1,accessory:0};
  assert.ok(validLook(old));
  assert.equal(lookIndex(old,'build'),0);
  for(const build of [4,-1,1.2,'3',null])assert.ok(!validLook({...old,build}));
  assert.equal(new Set(portraits.map(p=>p.build)).size,builds.length);
  const original=globalThis.localStorage;
  try{
    scopeAccount('traveller');
    for(const [shirt,look] of portraits.entries()){
      assert.ok(validLook(look));
      const data={'vdo:user:traveller:vdo:look':JSON.stringify(look),'vdo:user:traveller:vdo:outfit':String(shirt)};
      globalThis.localStorage={getItem:key=>data[key]??null};
      assert.deepEqual(readLook(),look);
      assert.equal(readOutfit(),shirt);
      assert.deepEqual(footPose({look}).look,look);
      assert.deepEqual(outfitSlots([{...look,shirt}])[0],{...look,shirt});
    }
  }finally{scopeAccount(null);globalThis.localStorage=original}
});

test('neck wraps across north, softens turns and relaxes after eye contact',()=>{
  const m={};
  for(let i=0;i<80;i++){
    expression(m,i/60,8,1/60,Math.PI+.02);
    assert.ok(Math.abs(m.yaw)<=neckLimit);
  }
  assert.ok(m.yaw<-.8&&m.smile>.9);
  for(let i=0;i<80;i++)expression(m,i/60,8,1/60);
  assert.ok(Math.abs(m.yaw)<.15&&m.smile<.45);
  assert.ok(Math.abs(expression({},1,2,.1,2*Math.PI-.01).yaw)<.01);
});
test('blinks vary by person and reopen',()=>{
  const times=[1,2,3,4].map(seed=>{
    const frames=Array.from({length:360},(_,i)=>expression({},i/60,seed,1/60).open);
    assert.ok(Math.min(...frames)<.2&&Math.max(...frames)===1);
    return frames.findIndex(v=>v<.3);
  });
  assert.equal(new Set(times).size,4);
});
