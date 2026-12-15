import test from 'node:test';
import assert from 'node:assert/strict';
import {newId} from '../src/uuid.js';

test('IDs work on LAN without randomUUID and keep UUID v4 bits',()=>{
  const source={getRandomValues:bytes=>bytes.fill(255)};
  assert.equal(newId(source),'ffffffff-ffff-4fff-bfff-ffffffffffff');
  assert.notEqual(newId(),newId());
});
