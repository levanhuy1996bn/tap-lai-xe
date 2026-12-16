import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newerBuild} from '../src/game/beta.js';

const json=name=>JSON.parse(readFileSync(new URL('../'+name,import.meta.url),'utf8'));

test('version metadata can refresh independently of hashed Vercel assets',()=>{
  const {headers}=json('vercel.json');
  for(const rule of headers){
    assert.equal(typeof rule.source,'string');
    for(const entry of rule.headers){
      assert.equal(typeof entry.key,'string');
      assert.equal(typeof entry.value,'string');
    }
  }
  const cache=path=>headers.find(h=>h.source===path)?.headers.find(v=>v.key==='Cache-Control')?.value;
  assert.equal(cache('/version.json'),'no-store');
  assert.match(cache('/assets/:path*'),/immutable/);
});

test('release version matches lockfile and supports update and rollback notifications',()=>{
  const {version}=json('package.json');
  const lock=json('package-lock.json');
  assert.equal(lock.version,version);
  assert.equal(lock.packages[''].version,version);
  const current=version+'.build1',previous='9.9.1.older';
  assert.ok(newerBuild(previous,current));
  assert.ok(newerBuild(current,previous));
  assert.ok(!newerBuild(current,current));
});
