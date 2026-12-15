import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnostics,recordFps,recordError,newerBuild} from '../src/game/beta.js';
test('feedback omits private URLs, invite tokens and exception messages',()=>{
  recordFps(38);
  recordError(new TypeError('secret email'),99);
  assert.equal(diagnostics('#doan-xe/secret',360,800,true),'doan-xe · Cảm ứng · 360×800 · 38 FPS · JS TypeError L99');
  recordError('secret');
  assert.ok(!diagnostics('#secret',800,360,false).includes('secret'));
});
test('only a different valid build triggers the update notice',()=>{
  assert.ok(newerBuild('9.9.abc','10.0.xyz'));
  assert.ok(!newerBuild('9.9.abc','9.9.abc'));
  assert.ok(!newerBuild('9.9.abc','<html>'));
});
