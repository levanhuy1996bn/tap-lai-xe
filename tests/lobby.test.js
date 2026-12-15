import {test} from 'node:test';
import assert from 'node:assert/strict';
import {badges,checkIn,continuation,dayInVietnam,lobbyKey} from '../src/game/lobby.js';

test('lobby prefers active work, then the last playable mode with a valid save',()=>{
  const fresh={xp:0,revision:0};
  assert.equal(continuation(fresh,null,null,true)[1],'Chơi ngay với khách');
  assert.equal(continuation(fresh,null,null,false)[1],'Bắt đầu hành trình');
  assert.equal(continuation(fresh,{},'explore',true)[0],'kham-pha/tiep-tuc');
  assert.equal(continuation({...fresh,active:{kind:'parcel'}},{},'explore',true)[0],'nghe-nghiep/tiep-tuc');
  assert.equal(continuation(fresh,{},'career',true)[0],'nghe-nghiep/tiep-tuc');
  assert.equal(continuation(null,{},'career',false)[0],'nghe-nghiep');
  assert.notEqual(lobbyKey(null,'last'),lobbyKey('account','last'));
});

test('Vietnam midnight, repeat attendance, missed days and persistent milestones',()=>{
  const t=Date.parse('2026-12-15T17:00:00Z');
  const day=dayInVietnam(t);
  assert.equal(dayInVietnam(t-1),day-1);
  const first=checkIn({day:-1,streak:0,total:0},day);
  assert.equal(checkIn(first,day),first);
  const third=checkIn(checkIn(first,day+1),day+2);
  assert.equal(third.streak,3);
  assert.ok(badges(null,third).at(-1)[2]);
  const next=checkIn(third,day+4);
  assert.equal(next.streak,1);
  assert.equal(next.total,4);
  assert.ok(badges({xp:400,homes:['a'],owned:['a','b']},next).every(b=>b[2]));
});
