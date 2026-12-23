import test from 'node:test';
import assert from 'node:assert/strict';
import {plans,tourAction,drives,seconds,fee} from '../src/game/tour.js';
import {initialProfile} from '../src/game/career.js';

test('three-region schedules match all fares, nights, baggage and one-way drop-off',()=>{
 for(const n of [2,3,4,5])for(const b of [0,1])for(const plan of plans(n,b)){
  let now=100,p=initialProfile();
  const step=k=>{p=tourAction(p,k,null,now)};
  step('start:'+plan.m+':'+n+':'+b+':0');
  assert.equal(p.balance,20000-plan.cost);
  for(let i=0;i<4;i++){
   assert.equal(drives(p.driver_life.tour),plan.m===0||plan.m===4&&i<3);
   assert.throws(()=>step('rest'));
   now+=seconds[plan.m][i]*500;step('rest');
   assert.throws(()=>step('visit'));
   p=JSON.parse(JSON.stringify(p));
   now+=seconds[plan.m][i]*500;step('visit');
   step(i===3?'home':'next');
  }
  assert.equal(now,100+plan.end);
  assert.equal(p.driver_life.lastTour.b,b);
  assert.equal(p.driver_life.lastTour.n,n);
  assert.equal(Object.keys(p.driver_life.passport).length,3);
  assert.throws(()=>step('home'));
 }
});
test('guide must recover guest and reschedule missed connection, no duplicate pay',()=>{
 let p={...initialProfile(),vehicle:null,owned:[]},now=0;
 const step=k=>{p=tourAction(p,k,null,now)};
 for(const k of ['start:0:2:0:1','start:1:0:1:0','start:4:5:1:2'])assert.throws(()=>step(k));
 step('start:1:2:1:1');
 for(let i=0;i<4;i++){
  now=p.driver_life.tour.due;step('rest');step('visit');
  if(i===3)break;
  step('food');assert.throws(()=>step('food'));
  if(i===1){
   assert.throws(()=>step('count'));step('find');
   now+=120001;
  }
  assert.throws(()=>step('next'));step('count');step('talk');
  if(i===1){
   assert.throws(()=>step('next'));
   const {balance,driver_life:{tour}}=p;step('change');
   assert.equal(p.balance,balance-fee(tour));assert.throws(()=>step('change'));
  }
  step('next');
 }
 step('home');assert.equal(p.balance,20000-7500-360-300+8100);
 assert.throws(()=>step('home'));
});
