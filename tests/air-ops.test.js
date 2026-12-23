import test from 'node:test';
import assert from 'node:assert/strict';
import {airOpsAction,bagList,palletCode,starts} from '../src/game/air-ops.js';
import {guestAction} from '../src/game/career.js';
import {pilotPlane,advancePilot,pilotSteps,pilotAction} from '../src/game/pilot.js';

const base={balance:8000,revision:0,driver_life:{arrival:3,visit:{back:1},parking:{origin:1}}};
const start=(role=0)=>airOpsAction(base,'start:'+role,'abcdef',0);
test('NPC handoffs do not pay the skipped roles',()=>{
  for(const [i,step] of starts.entries()){
    const p=start(i);
    assert.equal(p.driver_life.airOps.step,step);
    assert.equal(p.balance,8000);
    if(i)assert.equal(bagList(p.driver_life.airOps).length,3);
    assert.throws(()=>guestAction(p,'pilot','TX246','id'));
    assert.throws(()=>guestAction(p,'air_trip','taxi:none','id',{}));
    assert.throws(()=>guestAction(p,'air_ops','start:3','id'));
    assert.deepEqual(guestAction(p,'air_ops','abort','id').driver_life,base.driver_life);
  }
});
test('Manifest survives reload, validates seats, tag order, load and handoff pay',()=>{
  let p=start();
  const send=(key,now=10000)=>p=airOpsAction(structuredClone(p),key,'id',now);
  assert.throws(()=>send('seat:1D:2'));
  send('seat:1D:1');
  assert.throws(()=>send('seat:1D:2'));
  send('seat:1C:2');
  assert.throws(()=>send('seat:2D:0',4999));
  send('seat:2D:0');
  assert.equal(p.balance,43000);
  assert.throws(()=>send('board:1A'));
  for(const key of ['board:1D','board:1C','board:2D','serve:1D:0','serve:1C:1','serve:2D:2'])send(key);
  send('secure',16000);
  assert.equal(p.balance,85000);
  assert.throws(()=>send('stand:B2'));
  send('stand:H2',17000);
  const m=p.driver_life.airOps;
  assert.deepEqual(bagList(m),['TX246C-ABCDEF-1D-1','TX246C-ABCDEF-1C-1','TX246C-ABCDEF-1C-2']);
  for(const tag of bagList(m)){
    send('load:'+tag,18000);
    assert.throws(()=>send('load:'+tag,18000));
  }
  assert.throws(()=>send(palletCode(m,0)+':B'));
  send(palletCode(m,0)+':A',19000);
  send(palletCode(m,1)+':B',19000);
  send('clear',22000);
  assert.equal(p.balance,133000);
  assert.throws(()=>send('weight:840'));
  send('weight:780',23000);
  assert.equal(p.driver_life.pilot.cargo,m.id);
  assert.throws(()=>send('abort'));
  p=guestAction(p,'pilot','abort','id');
  assert.equal(p.driver_life.airOps.step,17);
  assert.equal(p.balance,133000);
});
for(const diverted of [true,false])test('Cargo pilot · '+(diverted?'diversion':'delivery'),()=>{
  let now=1000,p=airOpsAction(start(3),'weight:780','id',now);
  for(const [step,key] of pilotSteps.entries()){
    if(diverted&&step===6)p=pilotAction(p,'divert',null,now);
    const b=pilotPlane(p.driver_life.pilot);
    if(step>=3){
      for(let i=0;i<5000&&!b.result;i++){advancePilot(b,{},.04);now+=40}
      assert.equal(b.result,'pass');
    }
    p=pilotAction(p,key,b,now);
  }
  assert.equal(p.driver_life.airOps,undefined);
  assert.equal(p.driver_life.pilot,undefined);
  assert.equal(p.driver_life.airOpsReceipt.paid,diverted?240000:480000);
  assert.equal(p.driver_life.airOpsReceipt.diverted,diverted);
  assert.throws(()=>guestAction(p,'pilot','park','id'));
});
