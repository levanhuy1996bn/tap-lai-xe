import test from 'node:test';
import assert from 'node:assert/strict';
import {award,round,tick,launch,score} from '../src/game/arcade.js';
import {scopeAccount} from '../src/game/cloud.js';

function shoot(s){
  launch(s);
  launch(s);
  for(let i=0;i<900;i++){
    const prize=tick(s,1/120);
    if(!s.moving)return prize;
  }
  assert.fail('Shot did not finish');
}
test('Bowling · strike, ném lệch và lượt thứ hai',()=>{
  const s=round('bowling');
  s.aim=20;
  assert.equal(shoot(s),undefined);
  assert.equal(score(s),0);
  assert.equal(s.shots,1);
  s.aim=0;
  assert.equal(shoot(s),'strike');
  assert.equal(score(s),10);
  assert.ok(s.done);
  const straight=round('bowling');
  straight.aim=0;
  assert.equal(shoot(straight),'strike');
});
test('Bi-a · va chạm, ghi điểm và đặt lại bi cái',()=>{
  const s=round('pool');
  s.balls[1].y=64;s.balls[1].x=270;
  s.balls[0].x=270;s.balls[0].y=144;s.aim=-90;
  shoot(s);
  assert.equal(score(s),1);
  assert.ok(!s.balls[0].out);
  s.balls[0].x=270;s.balls[0].y=100;
  shoot(s);
  assert.equal(s.balls[0].x,114);
  for(const b of s.balls.slice(2))b.out=true;
  assert.equal(shoot(s),'eight');
});
test('Gắp thú · căn giữa và giới hạn 3 lượt',()=>{
  const s=round('claw');
  s.claw=50;
  for(let i=0;i<3;i++)assert.equal(shoot(s),undefined);
  assert.ok(s.done);
  assert.equal(shoot(round('claw')),'berry');
});
test('Quà · không trùng, giữ bộ sưu tập cũ và tách tài khoản',()=>{
  const data=new Map([['vdo:souvenirs','{"city":true}']]);
  const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.ok(award('strike',store));
  assert.ok(!award('strike',store));
  assert.throws(()=>award('balance',store));
  scopeAccount('alice');
  try{assert.ok(award('mint',store))}finally{scopeAccount(null)}
  assert.deepEqual(JSON.parse(data.get('vdo:souvenirs')),{city:true,strike:true});
  assert.equal(data.size,2);
});
