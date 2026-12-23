import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,guestAction} from '../src/game/career.js';
import {orderFor,serviceJobs,skillRank} from '../src/game/service-shift.js';

const start={...initialProfile(),balance:0,owned:[],vehicle:null};
const act=(p,k)=>guestAction(p,'work_shift',k,'shift');
const pick=(p,i)=>{
  const s=p.driver_life.work.shift;
  return act(p,['pick',s.done,s.step,i].join(':'));
};
test('free training with no vehicle, resume, review, promotion and one wage',()=>{
  let p=act(start,'start:0:0');
  assert.throws(()=>act(p,'finish'));
  assert.throws(()=>act(p,'start:1:0'));
  assert.throws(()=>guestAction(p,'accept','taxi','job'));
  assert.throws(()=>act(p,'pick:0:0:1'));
  p=pick(p,0);
  assert.throws(()=>act(p,'pick:0:0:0'));
  p=pick(p,1);
  for(const i of [0,1,1,0,3])p=pick(JSON.parse(JSON.stringify(p)),i);
  p=act(p,'finish');
  assert.equal(p.balance,15000);
  assert.equal(p.xp,start.xp);
  assert.equal(p.driver_life.work.review.stars,4);
  assert.equal(p.driver_life.work.review.promoted,true);
  assert.equal(p.transactions[0].amount,15000);
  assert.throws(()=>act(p,'finish'));
  const left=act(act(p,'start:1:1'),'leave');
  assert.equal(left.balance,p.balance);
  assert.equal(left.driver_life.work.shift,undefined);
});
test('all service tiers, venues and recipes, no reward on early exit',()=>{
  assert.throws(()=>act(start,'start:1:1'));
  assert.throws(()=>act({...start,active:{}},'start:1:0'));
  assert.equal(serviceJobs(0).filter(j=>!j.locked).length,2);
  let p=start;
  const names=new Set();
  for(const id of ['start:1:0','start:0:1','start:1:1','start:0:2','start:1:2']){
    p=act(p,id);
    while(p.driver_life.work.shift.step<6){
      const o=orderFor(p.driver_life.work.shift);
      names.add(o.name);
      p=pick(p,o.answer);
    }
    p=act(p,'finish');
    assert.equal(p.driver_life.work.review.stars,5);
  }
  assert.equal(names.size,4);
  assert.equal(skillRank(p.driver_life.work.points),2);
  assert.equal(p.balance,240000);
});
