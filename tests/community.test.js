import test from 'node:test';
import assert from 'node:assert/strict';
import {communityStore,challenge} from '../server/community.js';
import {plateNumber} from '../src/game/plate.js';

test('vehicle numbers accept short Vietnamese series and reject arbitrary public text',()=>{
  assert.equal(plateNumber('99a12345'),'99A-123.45');
  assert.equal(plateNumber('30 AB-123.45'),'30AB-123.45');
  assert.equal(plateNumber(''),'');
  for(const s of ['<script>','99A-123456','99ABC12345',12345,null,'🔥'])assert.equal(plateNumber(s),null);
});
test('only opted-in accounts, UTC challenge rollover, ranking privacy and removal',()=>{
  const db=communityStore(':memory:');
  const date=new Date('2026-12-19T00:00:00Z');
  assert.equal(challenge(date).goal,3000);
  assert.equal(db.register('guest:2','sun'),null);
  const driver=db.register('user:1','sea');
  assert.equal(db.register('user:1','sun').club,'sea');
  db.add('user:1',42,date);
  db.add('user:1',1e9,date);
  db.add('guest:2',90,date);
  const row=db.board(date).leaders[0];
  assert.equal(row.alias,driver.alias);
  assert.equal(row.today,42);
  assert.ok(!('owner' in row));
  assert.equal(db.board(new Date('2026-12-20')).leaders[0].today,0);
  assert.equal(db.board(new Date('2027-01-01')).leaders.length,0);
  db.remove('user:1');
  assert.equal(db.board(date).leaders.length,0);
  db.close();
});

test('file database retains progress and respects deletion after restart',async()=>{
  const {mkdtempSync,unlinkSync,rmdirSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const dir=mkdtempSync(join(tmpdir(),'vdo-community-'));
  const path=join(dir,'test.sqlite');
  const owner='user:test';
  const date=new Date('2026-12-15T12:10:00Z');
  let db=communityStore(path);
  try{
    const driver=db.register(owner,'forest');
    for(let i=0;i<50;i++)db.add(owner,20,date);
    db.close();
    db=communityStore(path);
    assert.deepEqual(db.progress(owner,date),{today:1000,metres:1000,goal:1000});
    assert.equal(db.board(date).leaders[0].alias,driver.alias);
    db.remove(owner);
    db.close();
    db=communityStore(path);
    assert.equal(db.board(date).leaders.length,0);
  }finally{db.close();unlinkSync(path);rmdirSync(dir)}
});
