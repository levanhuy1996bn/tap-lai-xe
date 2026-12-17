import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeRoom,decodeRoom,estateAction,arrangeRoom} from '../src/game/homes.js';
import {readDecor,presets} from '../src/game/decor.js';

test('every preset handles every inventory without overlapping or granting items',()=>{
  for(const [,,code] of presets){
    const pattern=decodeRoom(code);
    assert.equal(encodeRoom(pattern),code);
    for(let i=0;i<32;i++){
      const room=Object.fromEntries(Object.keys(pattern).flatMap((id,n)=>!n||i&(1<<(n-1))?[[id,n]]:[]));
      const next=arrangeRoom(room,pattern);
      assert.deepEqual(Object.keys(next),Object.keys(room));
      assert.deepEqual(decodeRoom(encodeRoom(next)),next);
    }
  }
  assert.deepEqual(arrangeRoom({bed:0,plant:3},{bed:3}),{bed:3,plant:0});
});
test('guest arrangements preserve balance, other homes and inventory',()=>{
  const p={homes:['room'],balance:125,estate:{rooms:{room:{bed:1,plant:0},tile:{bed:0}}}};
  const apply=k=>estateAction(p,'arrange',k);
  const result=apply('room:rose:01xxxx');
  assert.equal(result.balance,125);
  assert.equal(result.estate.themes.room,'rose');
  assert.deepEqual(result.estate.rooms,{room:{bed:0,plant:1},tile:{bed:0}});
  for(const key of ['room:oak:00xxxx','room:sea:012xxx','room:sea:0xxxxx','tile:sea:0xxxxx','room:bad:10xxxx'])
    assert.throws(()=>apply(key));
});
test('invalid local layouts and lighting are discarded',()=>{
  globalThis.localStorage={getItem:()=>JSON.stringify({lights:{living:'soft',bedroom:'bad'},slots:[{code:'00xxxx',theme:'oak'}]})};
  try{assert.deepEqual(readDecor('test'),{lights:{living:'soft'},slots:[null,null,null]})}
  finally{delete globalThis.localStorage}
});
