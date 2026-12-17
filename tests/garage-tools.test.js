import test from 'node:test';
import assert from 'node:assert/strict';
import {ownershipCosts,testDrive} from '../src/game/garage-tools.js';
import {localServices,logService} from '../src/game/maintenance.js';

const p={owned:['dat-city-bike'],vehicle:'dat-city-bike',balance:500,garage:{coach:{damage:90}}};
test('garage estimates use profile economy and stock equipment',()=>{
  assert.equal(ownershipCosts(p,p.vehicle).energy,0);
  assert.equal(ownershipCosts(p,'xforce').repair,45000);
  assert.equal(ownershipCosts({...p,owned:['xforce']},'xforce').price,0);
  assert.equal(ownershipCosts(p,'dat-ebike').range,12);
});
test('unowned trial is independent of the career',()=>{
  const before=structuredClone(p);
  const {run}=testDrive(p,'coach');
  assert.equal(run.car.damage,0);
  run.car.damage=42;
  assert.deepEqual(p,before);
  assert.throws(()=>testDrive({...p,active:{}},'coach'));
  assert.throws(()=>testDrive(p,'missing'));
});
test('local logs keep 20 newest services per vehicle',()=>{
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  try{
    for(let i=0;i<24;i++)logService('car','service','repair',i);
    logService('car','sell','coach',100);
    assert.equal(localServices('car').length,20);
    assert.equal(localServices('car')[0].cost,23);
    assert.deepEqual(localServices('bike'),[]);
  }finally{delete globalThis.localStorage}
});
