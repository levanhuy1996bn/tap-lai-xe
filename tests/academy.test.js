import test from 'node:test';
import assert from 'node:assert/strict';
import {academyAction,assignment,qualified,venue,courses} from '../src/game/academy.js';
import {guestAction,initialProfile} from '../src/game/career.js';
import {legacyProfile} from './legacy-profile.js';
import {qualificationProgress} from '../src/qualification.js';

function learner(profile=initialProfile()){
  let p=profile,now=1000000;
  const step=k=>{
    p=academyAction(JSON.parse(JSON.stringify(p)),k,'request-'+p.revision,now);
    return p.driver_life.academy.course;
  };
  return {get p(){return p},get c(){return p.driver_life.academy.course},step,
    wait:ms=>now+=ms,answer(){return step('pick:'+assignment(this.c).answer)}};
}
for(const [i,[name]] of courses.entries())test('75 · '+name+' → thực tập → thi lại → ca sáng',()=>{
  const s=learner(),n=[1,2].includes(i)?2:1;
  const {id}=s.step('join:'+i+':'+n+':1');
  assert.throws(()=>s.step('attend'));
  s.wait(151000);assert.throws(()=>s.step('attend'));
  s.step('now');s.step('pause');assert.throws(()=>s.step('attend'));
  s.step('resume');s.step('attend');
  let count=0;
  while(s.c.phase==='study'){
    if(i>=3)assert.equal(!!assignment(s.c).hint,count<6);
    s.answer();count++;
    if(!i&&count===1){assert.throws(()=>s.answer());s.wait(5000)}
    assert.ok(count<=12);
  }
  assert.equal(count,i<3?5:12);
  s.step('submit');s.step('place:0');assert.throws(()=>s.step('place:1'));
  s.wait(30000);assert.throws(()=>s.answer());s.step('place:1');
  for(let j=0;j<3;j++)s.answer();
  assert.throws(()=>s.answer());s.wait(5000);s.answer();
  assert.equal(s.p.balance,21500-(i===0?0:n*1000));
  s.answer();s.step('pick:'+(assignment(s.c).answer+1)%3);assert.equal(s.c.step,0);
  assert.throws(()=>s.answer());s.wait(5000);
  for(let j=0;j<3;j++)s.answer();
  const cert=s.p.driver_life.academy.certs[i];
  assert.deepEqual([cert.tries,cert.site,cert.absent,cert.code],[2,1,1,'BM-'+id]);
  assert.throws(()=>s.step('join:'+i+':1:0'));
  assert.ok(qualified(s.p,i));
  const p=guestAction(s.p,'work_shift','start:'+venue(i)+':1','job');
  assert.equal(p.driver_life.work.shift.venue,venue(i));
});
test('75 · Bảo toàn tay nghề, hồ sơ sát hạch và ca đang làm',()=>{
  const p={...legacyProfile(),driver_life:{work:{skills:{12:8},shift:{venue:12,mode:2}}}};
  assert.ok(qualified(p,3));
  const s=learner(p);s.step('join:3:1:0');assert.throws(()=>s.step('attend'));
  assert.deepEqual(s.p.driver_life.work,p.driver_life.work);assert.equal(s.p.balance,p.balance-2000);
  const records=Object.fromEntries(['theory','yard','road'].map(kind=>['history:'+kind,{value:{kind,qualification:'hang-b',passed:true}}]));
  assert.equal(qualificationProgress(records).completed,true);
  assert.throws(()=>learner({...p,balance:50}).step('join:1:1:1'));
  assert.throws(()=>learner().step('join:5:2:0'));
});
test('75 · Hai ca dạy học, chấm điểm, chặn nhận lương lặp',()=>{
  const s=learner();
  for(const i of [0,1]){
    s.step('teach:'+i);
    s.step('pick:'+(i+1)%3);
    for(let j=0;j<4;j++)s.answer();
    assert.throws(()=>s.step('grade'));s.wait(10000);s.step('grade');
    assert.equal(s.p.driver_life.academy.review.score,90);
    assert.throws(()=>s.step('grade'));
  }
  assert.equal(s.p.balance,25000);
});
