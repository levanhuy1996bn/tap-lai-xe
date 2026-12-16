import test from 'node:test';
import assert from 'node:assert/strict';
import {roomInvite} from '../src/game/room-invite.js';

test('public room IDs and both generations of invitation links',()=>{
  const room='00000000-0000-4000-8000-000000000001';
  const invite='00000000-0000-4000-8000-000000000002';
  assert.deepEqual(roomInvite(room),{room,invite:undefined});
  for(const prefix of ['https://example.org/doan-xe#room/','/#doan-xe/','']){
    assert.deepEqual(roomInvite(prefix+room+'/'+invite),{room,invite});
  }
  for(const input of ['','wrong',room+'/bad',room+'/'+invite+'/more','#access_token='+room]){
    assert.equal(roomInvite(input),null);
  }
});
