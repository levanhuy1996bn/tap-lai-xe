import assert from 'node:assert/strict';
import test from 'node:test';
import {pilotAction,pilotSteps,pilotPlane,advancePilot} from '../src/game/pilot.js';
import {guestAction} from '../src/game/career.js';
const base={balance:100,revision:1,driver_life:{arrival:3,visit:{back:1},parking:{id:'car'}}};
for(const maneuver of ['direct','around','divert']){
  test('TX246 · '+maneuver+' · actual physics through parking and single payment',()=>{
    let now=1000,p=pilotAction(base,'TX246',null,now);
    for(const [step,key] of pilotSteps.entries()){
      if(step===6&&maneuver!=='direct')p=pilotAction(p,maneuver,null,now);
      p=JSON.parse(JSON.stringify(p));
      const t=p.driver_life.pilot;
      assert.equal(t.step,step);
      const b=pilotPlane(t);
      if(step>=3){
        assert.throws(()=>pilotAction(p,key,b,now));
        if(b.route){
          const x=b.x;
          advancePilot(b,{brake:true},.1);
          assert.equal(b.x,x);
        }
        for(let i=0;i<6000&&!b.result;i++){
          advancePilot(b,{},.04);
          now+=40;
        }
        assert.equal(b.result,'pass',key+' '+b.reason);
        assert.throws(()=>pilotAction(p,key,{...b,x:5555},now));
        assert.throws(()=>pilotAction(p,key,b,t.started));
      }
      p=pilotAction(p,key,b,now);
      if(step<7)assert.equal(p.balance,100);
    }
    assert.equal(p.balance,maneuver==='divert'?240100:480100);
    assert.equal(p.driver_life.pilotReceipt.retries,Number(maneuver==='around'));
    assert.equal(p.driver_life.parking.id,'car');
    assert.equal(p.driver_life.visit.back,1);
    assert.throws(()=>pilotAction(p,'park'));
  });
}
test('Crew cannot bypass checks, double-book or earn from cancellation',()=>{
  const start=p=>guestAction(p,'pilot','TX246','a');
  for(const extra of [{arrival:1},{ticket:{}},{seaFreight:{}},{bayTrip:{}},{captain:{}},{work:{shift:{}}}])
    assert.throws(()=>start({...base,driver_life:{...base.driver_life,...extra}}));
  const p=start(base);
  assert.throws(()=>start(p));
  assert.throws(()=>guestAction(p,'sea_freight','start','b'));
  for(const key of ['instruments','takeoff','park','divert','around'])assert.throws(()=>pilotAction(p,key));
  const cancelled=guestAction(p,'pilot','abort','c');
  assert.equal(cancelled.balance,100);
  assert.equal(cancelled.driver_life.pilot,undefined);
});
test('Unassisted overrun ends without a valid checkpoint',()=>{
  const b=pilotPlane({step:4});
  b.assist=false;
  for(let i=0;i<500&&!b.result;i++)advancePilot(b,{power:1},.1);
  assert.equal(b.result,'fail');
});
