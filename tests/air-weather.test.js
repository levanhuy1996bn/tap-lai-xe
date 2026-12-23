import test from 'node:test';
import assert from 'node:assert/strict';
import {pilotAction,pilotPlane,advancePilot} from '../src/game/pilot.js';
import {cabinPose,airspace,airportWait,pilotWorld,runwayStrike,snapshot,resumePlane} from '../src/game/air-weather.js';
import {passengerAction,airTags,passCode} from '../src/game/air-passenger.js';

test('Both cabin routes cross the overlap at altitude, independent of reload',()=>{
  for(const back of [false,true]){
    const track=Array.from({length:481},(_,i)=>cabinPose(i/480,back));
    assert.deepEqual([...new Set(track.map(p=>p.region))],back?['Hải Minh','Vùng chuyển tiếp','Bắc Thành']:['Bắc Thành','Vùng chuyển tiếp','Hải Minh']);
    for(const p of track.filter(p=>p.region===airspace(1000)))assert.ok(p.y>300);
    for(let i=1;i<track.length;i++)assert.ok(Math.abs(track[i].y-track[i-1].y)<4);
  }
});
test('Runway truck blocks manual takeoff, assist holds short and clears it',()=>{
  const t={step:4,rain:true};
  const manual={...pilotPlane(t),assist:false};
  for(let i=0;i<150;i++)advancePilot(manual,{power:1},.05);
  assert.match(manual.reason,/Va chạm/);
  assert.ok(runwayStrike(manual));
  assert.equal(runwayStrike({...manual,y:10}),false);
  const auto=pilotPlane(t);
  for(let i=0;i<110;i++)advancePilot(auto,{},.1);
  assert.equal(auto.x,-202);
  for(let i=0;i<200;i++)advancePilot(auto,{},.1);
  assert.equal(auto.result,'pass');
});
test('Storm profiles restore paused without outcome or transient key state',()=>{
  for(const [step,maneuver] of [[3],[4],[5],[6],[6,'around'],[6,'divert'],[7]]){
    const t={step,started:5000,rain:true,diverted:maneuver==='divert',maneuver};
    const original=pilotPlane(t);
    for(let i=0;i<70;i++)advancePilot(original,{},.1);
    const raw=snapshot(t,{...original,hold:true,result:'pass'});
    const saved=resumePlane(t,pilotPlane(t),raw);
    assert.ok(saved.paused&&saved.resumed);
    assert.equal(saved.result,'');
    assert.equal(saved.hold,undefined);
    assert.equal(saved.x,original.x);
    assert.equal(saved.y,original.y);
    assert.equal(saved.speed,original.speed);
    assert.equal(saved.yaw,original.yaw);
    saved.paused=false;
    for(let i=0;i<1700&&!saved.result;i++)advancePilot(saved,{},.1);
    assert.equal(saved.result,'pass',step+' '+maneuver);
    assert.equal(resumePlane({...t,started:8000},pilotPlane(t),raw).resumed,undefined);
    assert.equal(resumePlane(t,pilotPlane(t),'bad data').resumed,undefined);
  }
});
test('Pilot region origin switches without jumping across airports',()=>{
  const b=pilotPlane({step:5,rain:true});
  for(let i=0;i<500&&!b.result;i++)advancePilot(b,{},.1);
  const last=pilotWorld(b),first=pilotWorld(pilotPlane({step:6,rain:true}));
  assert.ok(Math.hypot(last.x-first.x,last.y-first.y,last.z-first.z)<5);
  assert.equal(last.region,first.region);
  const p=pilotAction({balance:0,revision:0,driver_life:{arrival:3,visit:{},pilot:{step:0}}},'rain');
  assert.equal(p.driver_life.pilot.rain,true);
  assert.throws(()=>pilotAction(p,'rain'));
});
test('Delay deadlines persist through claims, reload and flight skip',()=>{
  let p={balance:4000,revision:0,driver_life:{airTrip:{id:'abcdef',stage:'seat',back:false,number:'TX247',claimed:[]}}};
  let now=1000;
  const send=k=>p=passengerAction(structuredClone(p),k,'id',null,now);
  send('rain');send('2D');send('bags:2');send(passCode(p.driver_life.airTrip));
  now+=11999;
  assert.throws(()=>send('A1'));
  now++;
  send('A1');send('bus');now+=6500;send('exit');send('fly');send('skip');now+=6500;send('exit');
  const [first,last]=airTags(p.driver_life.airTrip);
  now+=9000;send(first);
  assert.equal(airportWait(p.driver_life.airTrip,now),6000);
  assert.throws(()=>send(last));
  assert.throws(()=>send('ride'));
  now+=6000;send(last);
  assert.equal(p.driver_life.airTrip.stage,'complete');
});
