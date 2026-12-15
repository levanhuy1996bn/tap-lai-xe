import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,guestAction,careerRun,careerPosition,rideFare,offer} from '../src/game/career.js';

test('ordering and selling spare vehicles leave driver and selected model intact',()=>{
  const p={...initialProfile(),xp:200,balance:1500000};
  const placed=guestAction(p,'order','dat-ebike');
  assert.equal(placed.vehicle,p.vehicle);
  assert.equal(placed.balance,500000);
  assert.throws(()=>guestAction(placed,'order','dat-ebike'));
  const sale=guestAction(placed,'sell','dat-ebike');
  assert.equal(sale.balance,1100000);
  assert.deepEqual(sale.transactions.map(t=>t.amount),[600000,-1000000]);
  assert.deepEqual(sale.owned,p.owned);
  const trip=guestAction(p,'accept','paper','x');
  assert.throws(()=>guestAction(trip,'order','dat-road-bike'));
});

test('ride is paid once, spawns near destination and starts next trip there',()=>{
  const p=initialProfile();
  const car={speed:0,energy:95,damage:2};
  const ride=(profile=p,key='0:1',vehicle=car)=>guestAction(profile,'ride',key,'ride',vehicle);
  assert.throws(()=>ride(p,'invalid'));
  assert.throws(()=>ride({...p,balance:rideFare-1}));
  assert.throws(()=>ride(p,'0:1',{...car,speed:1}));
  const arrived=ride();
  assert.equal(arrived.balance,p.balance-rideFare);
  assert.equal(arrived.transactions[0].amount,-rideFare);
  const run=careerRun(arrived,null,true);
  const pos=careerPosition(run.car);
  assert.ok(Math.hypot(pos.x-381.709,pos.z+6.796)<10);
  assert.equal(offer(arrived,'paper').from,'Showroom');
  const work=guestAction(arrived,'accept','paper','a');
  assert.throws(()=>ride(work));
});

test('phone statement limits transactions and ignores zero-amount actions',()=>{
  let p={...initialProfile(),balance:10000000,xp:200};
  for(let i=0;i<12;i++)p=guestAction(guestAction(p,'order','dat-ebike'),'sell','dat-ebike');
  p=guestAction(p,'accept','paper','a');
  assert.equal(p.transactions.length,20);
  assert.equal(p.transactions[0].revision,p.revision-1);
});
