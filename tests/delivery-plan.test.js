import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,guestAction,offer} from '../src/game/career.js';
import {deliveryPlans,pickupCounter,energyBudget,legSummary} from '../src/game/delivery-plan.js';
import {stationQuote} from '../src/game/road-care.js';

const driver={...initialProfile(),vehicle:'xforce',owned:['xforce'],xp:900,station:0};
test('compare available bundles without changing contract order or charging the player',()=>{
  const p=structuredClone(driver);
  for(const [sort,key,sign] of [['profit','profit',-1],['short','metres',1],['rate','perKm',-1]]){
    const rows=deliveryPlans(p,sort);
    assert.equal(rows.length,3);
    for(const [i,row] of rows.entries()){
      if(i)assert.ok((row[key]-rows[i-1][key])*sign>=0);
      assert.equal(row.profit,row.gross-row.energy);
      const order=guestAction(p,'accept',row.key,'bundle');
      const desk=pickupCounter(order);
      assert.deepEqual(desk.legs.map(x=>x.to),row.legs.map(x=>x.to));
      assert.equal(desk.legs[0].item,offer(order,order.active.kind).item);
      assert.deepEqual(deliveryPlans(order,sort),[]);
      assert.equal(pickupCounter({...order,active:{...order.active,status:'picked_up'}}),null);
    }
  }
  assert.deepEqual(driver,p);
});
test('counter is limited to matching pickups and respects bike jobs',()=>{
  const p=initialProfile();
  assert.equal(energyBudget(p,1200),0);
  assert.equal(pickupCounter(guestAction(p,'accept','bread','a')).legs.length,1);
  assert.equal(pickupCounter(guestAction(driver,'accept','parcel','b')),null);
  const ebike={...p,vehicle:'dat-ebike',owned:[p.vehicle,'dat-ebike']};
  assert.equal(energyBudget(ebike,1200,123456),stationQuote(ebike,0,123456).unit*10);
});
test('receipts separate paid fuel from estimated costs, excluding previous damage',()=>{
  const p={...driver,active:{damage:5,fuelPaid:22000}};
  const summary=legSummary(p,{metres:1200},{damage:8},110000);
  assert.equal(summary.repair,1500);
  assert.equal(summary.cash,88000);
  assert.equal(summary.profit,110000-1500-summary.energy);
  assert.equal(legSummary(p,{metres:100},{damage:3},100).repair,0);
});

test('one pickup covers three legs and parcel labels stay stable after earning XP',()=>{
  const stop={x:0,z:0,speed:0,energy:95,damage:0};
  let p=guestAction(driver,'accept','food,parcel,express','combo');
  const {legs}=pickupCounter(p);
  assert.throws(()=>guestAction(p,'pickup',null,p.active.id,{...stop,speed:2},stop));
  p=guestAction(p,'pickup',null,p.active.id,stop,stop);
  assert.throws(()=>guestAction(p,'pickup',null,p.active.id,stop,stop));
  for(const leg of legs){
    const current=offer(p,p.active.kind);
    assert.deepEqual([current.to,current.item],[leg.to,leg.item]);
    const next=guestAction(p,'deliver',null,p.active.id,stop,stop);
    assert.equal(next.balance-p.balance,next.history[0].reward);
    p=next;
  }
  assert.equal(p.active,null);
  assert.equal(p.history.length,3);
});
