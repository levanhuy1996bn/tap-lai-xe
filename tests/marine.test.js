import test from 'node:test';
import assert from 'node:assert/strict';
import {seaReport,freightAction,freightSteps} from '../src/game/sea-freight.js';
import {deckStep} from '../src/game/bay-trip.js';

const go=(p,key,ms=0)=>freightAction(p,key,'npc',1000+ms);
function crossing(mode){
  let p=go({driver_life:{arrival:3,visit:{back:1},freightQueue:['load','next']},balance:100,revision:1},'start:'+mode);
  p=go(p,'dispatch:load');
  if(mode==='hazard'){
    assert.throws(()=>go(p,'unlock'));
    p=go(p,'inspect');
    assert.throws(()=>go(p,'inspect'));
  }
  for(const key of freightSteps.slice(1,10))p=go(p,key);
  return p;
}
test('pause preserves position, tide and traffic through reload',()=>{
  const p=crossing('hazard');
  const saved=JSON.parse(JSON.stringify(go(p,'save',3000)));
  assert.throws(()=>go(saved,'return',50000));
  const again=go(saved,'resume',50000);
  assert.equal(seaReport(again.driver_life.seaFreight,51000).elapsed,3000);
  assert.throws(()=>go(again,'south-10',55000));
  const diverted=go(again,'divert',59000);
  assert.equal(diverted.driver_life.seaFreight.diverted,true);
  assert.equal(go(diverted,'south-10',59000).driver_life.seaFreight.step,11);
});
test('low tide grounds the vessel, waiting permits normal passage',()=>{
  const p=crossing('tide');
  const stuck=go(p,'south-10',12000);
  assert.throws(()=>go(stuck,'south-10',19000));
  assert.equal(go(stuck,'return',20000).driver_life.freightReturn.reason,'grounded');
  assert.equal(go(p,'south-10',15000).driver_life.seaFreight.step,11);
});
test('storm closes channel and returns truck manifest once without pay',()=>{
  const p=crossing('storm');
  assert.throws(()=>go(p,'south-10',12000));
  const home=go(p,'return',12000);
  assert.equal(home.balance,100);
  assert.equal(home.driver_life.freightReturn.reason,'storm');
  assert.deepEqual(home.driver_life.freightQueue,['load','next']);
  assert.throws(()=>go(home,'return',12000));
});
test('bow walk remains inside rail and forward of cabin',()=>{
  let p={x:0,z:-7};
  for(let i=0;i<30;i++)p=deckStep(p,.6,-.6);
  assert.deepEqual(p,{x:2.25,z:-9.45});
  assert.deepEqual(deckStep(p,-40,40),{x:-2.25,z:-5.8});
});
