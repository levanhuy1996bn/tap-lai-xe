import test from 'node:test';
import assert from 'node:assert/strict';
import {guestAction} from '../src/game/career.js';
import {freightSteps,freightAction,freightCode} from '../src/game/sea-freight.js';

const base={revision:1,balance:500,driver_life:{arrival:3,visit:{back:1},freightQueue:['abcd-1234','second']}};
test('HM03 keeps the truck seal and pays only once after unloading at VN01',()=>{
  let p=freightAction(base,'start','npc',Date.now()-300000);
  assert.equal(freightCode(p.driver_life.seaFreight.id),'CT-ABCD1234');
  assert.deepEqual(p.driver_life.freightQueue,['second']);
  assert.throws(()=>guestAction(p,'bay_trip','A1'));
  assert.throws(()=>freightAction(p,'dispatch:second'));
  assert.throws(()=>freightAction(p,'release'));
  for(const [i,op] of freightSteps.entries()){
    const key=['dispatch','sign'].includes(op)?op+':abcd-1234':op;
    const t=p.driver_life.seaFreight;
    assert.equal(t.step,i);
    assert.equal(p.balance,500);
    if([10,11,12].includes(i))assert.throws(()=>freightAction(p,key,null,t.started+5999));
    p=op==='sign'?guestAction(p,'sea_freight',key,'finish'):freightAction(structuredClone(p),key,null,t.started+12000);
  }
  assert.equal(p.balance,320500);
  assert.equal(p.transactions[0].amount,320000);
  assert.equal(p.driver_life.freightReceipt.id,'abcd-1234');
  assert.equal(p.driver_life.visit.back,1);
  assert.throws(()=>freightAction(p,'sign:abcd-1234'));
  assert.equal(freightAction(p,'start','npc').driver_life.seaFreight.id,'second');
});
test('freight requires an available visitor and accepts an NPC load',()=>{
  for(const extra of [{arrival:1},{visit:null},{captain:{}},{work:{shift:{}}},{ticket:{}},{bayTrip:{}}])
    assert.throws(()=>freightAction({...base,driver_life:{...base.driver_life,...extra}},'start','npc'));
  const p=freightAction({...base,driver_life:{...base.driver_life,freightQueue:[]}},'start','npc');
  assert.equal(p.driver_life.seaFreight.id,'npc');
});
