import test from 'node:test';
import assert from 'node:assert/strict';
import {guestAction,initialProfile} from '../src/game/career.js';
import {businessAction,capital,companies,forecast,shiftMs} from '../src/game/business.js';
const owner=()=>({...initialProfile(),balance:250000000,xp:4000,owned:['dat-city-bike','dat-ebike','truck-c1','vf3']});
const act=(p,a,k)=>guestAction(p,a,k,crypto.randomUUID());
const reload=p=>JSON.parse(JSON.stringify(p));

test('all investments, entry gates and legacy prices',()=>{
  let p=owner(),sum=0;
  for(const [key,c] of Object.entries(companies)){
    const cost=capital(p,key);
    assert.equal(capital({...p,owned:['xforce']},key),c.cost);
    assert.throws(()=>act({...p,balance:cost-1},'invest',key));
    assert.throws(()=>act({...p,xp:c.xp-1},'invest',key));
    assert.throws(()=>act({...p,active:{}},'invest',key));
    p=act(p,'invest',key);
    sum+=cost;
    assert.throws(()=>act(p,'invest',key));
    assert.equal(p.balance,owner().balance-sum);
  }
  assert.equal(p.transactions.length,Object.keys(companies).length);
  assert.throws(()=>act(p,'invest','constructor'));
});
test('driver, garage, yard and vehicle exclusivity',()=>{
  let p=act(act(owner(),'invest','delivery'),'invest','cafe');
  p=act(p,'yard','room:truck-c1:2');
  for(const bad of ['delivery','delivery:an','delivery:an:dat-city-bike','delivery:vy:manual','delivery:bad:vf3','delivery:an:vf3:extra'])
    assert.throws(()=>act(p,'dispatch',bad));
  assert.throws(()=>act({...p,garage:{vf3:{energy:0}}},'dispatch','delivery:vy:vf3'));
  p=act(p,'dispatch','delivery:son:truck-c1');
  for(const [action,key] of [['dispatch','cafe:son:vf3'],['dispatch','cafe:an:truck-c1'],['dispatch','delivery:an:dat-ebike'],
    ['sell','truck-c1'],['select','truck-c1'],['driveout','room:truck-c1'],['yard','room:truck-c1:0']]){
    assert.throws(()=>act(p,action,key));
  }
  assert.ok(act(p,'dispatch','cafe:an:dat-ebike').business.cafe.shift);
  assert.equal(p.business.delivery.shift.net,2620000);
  assert.equal(forecast(p,'delivery','vy','truck-c1').net,2570000);
});
test('real-time settlement survives reload and rejects old shift IDs',()=>{
  let p=act(owner(),'invest','cafe');
  const before=p.balance;
  p=reload(businessAction({...p,revision:2},'dispatch','cafe',1000));
  assert.equal(p.balance,before);
  assert.throws(()=>businessAction(p,'settle','cafe:2',999+shiftMs));
  p=reload(businessAction({...p,revision:3},'settle','cafe:2',1000+shiftMs));
  assert.equal(p.balance,before+200000);
  assert.throws(()=>act(p,'settle','cafe:2'));
  p=act(p,'dispatch','cafe:vy:vf3');
  p.business.cafe.shift.due=0;
  assert.throws(()=>act(p,'settle','cafe:2'));
  p=reload(act(p,'settle','cafe:4'));
  const b=p.business.cafe;
  assert.equal(p.transactions[0].amount,b.last.net);
  assert.equal(p.balance-before,b.gross-b.expenses);
  assert.equal(b.count,2);
  assert.equal(act(p,'select','vf3').vehicle,'vf3');
});

test('in-store staff require no vehicle and cannot be paid twice',()=>{
  let p=act(act(owner(),'invest','flowers'),'invest','tea');
  const before=p.balance;
  p=businessAction(p,'dispatch','flowers:mai',0);
  const shift=p.business.flowers.shift;
  assert.equal(shift.vehicle,null);
  assert.equal(shift.net,360000);
  assert.throws(()=>businessAction(p,'dispatch','tea:mai',1));
  assert.throws(()=>businessAction(p,'dispatch','tea:vy',1));
  assert.throws(()=>businessAction(p,'settle','flowers:'+shift.id,1));
  p=businessAction(p,'settle','flowers:'+shift.id,shiftMs);
  assert.equal(p.balance,before+360000);
  assert.throws(()=>businessAction(p,'settle','flowers:'+shift.id,shiftMs));
  assert.ok(businessAction(p,'dispatch','tea:mai',shiftMs).business.tea.shift);
});

test('transport hires permanent drivers, runs parallel routes and releases once',()=>{
 let p=act(owner(),'invest','transport');
 assert.throws(()=>act(p,'dispatch','transport'));
 assert.throws(()=>act(p,'haul','vy:vf3:local'));
 for(const id of ['an','vy','son'])p=act(p,'recruit',id);
 assert.throws(()=>act(p,'recruit','son'));
 assert.throws(()=>act(p,'haul','vy:truck-c1:regional'));
 assert.throws(()=>act(p,'haul','son:truck-c1:local'));
 p=act(p,'haul','an:dat-ebike:local');
 p=act(p,'haul','vy:vf3:regional');
 p=reload(act(p,'haul','son:truck-c1:depot'));
 assert.throws(()=>act(p,'sell','vf3'));
 assert.throws(()=>act(p,'select','truck-c1'));
 const shift=p.business.fleet_vy.shift;
 assert.equal(shift.net,1800000);
 assert.equal(p.business.fleet_son.shift.net,3200000);
 const key='vy:'+shift.id;
 assert.throws(()=>businessAction(p,'payout',key,shift.due-1));
 const q=businessAction(p,'payout',key,shift.due);
 assert.equal(q.balance,p.balance+shift.net);
 assert.equal(q.business.fleet_vy.count,1);
 assert.throws(()=>businessAction(q,'payout',key,shift.due));
 assert.equal(act(q,'select','vf3').vehicle,'vf3');
 assert.throws(()=>act(q,'select','dat-ebike'));
});
