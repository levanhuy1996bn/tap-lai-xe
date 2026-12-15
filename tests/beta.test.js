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
test('patch releases can notify players of a different deployment',()=>{
  assert.equal(newerBuild('9.9.1.old','9.9.1.new'),true);
});

import {challengeError,isLoopback} from '../src/game/beta.js';
test('Turnstile dev mode is restricted to loopback hosts',()=>{
  for(const host of ['localhost','127.0.0.1','[::1]'])assert.ok(isLoopback(host));
  for(const host of ['localhost.example.com','tap-lai-xe.vercel.app','192.168.0.2'])assert.ok(!isLoopback(host));
  assert.match(challengeError('110200','example.com'),/example.com.*110200/);
  assert.match(challengeError(200500,'example.com'),/challenges.cloudflare.com/);
  assert.ok(!challengeError('private text','example.com').includes('private text'));
});
