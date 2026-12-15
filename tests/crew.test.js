import test from 'node:test';
import assert from 'node:assert/strict';
import {startCrew,crewProgress,seatAction,detach} from '../server/crew.js';
const player=(id,x)=>({id,ready:true,identity:'user:'+id,run:{car:{x,z:0,speed:0},distanceDriven:0,progress:10,
  route:{main:{length:3000,points:[{at:0,x:0,z:0},{at:3000,x:3000,z:0}]}}}});
const pair=()=>new Map([['A',player('A',10)],['B',player('B',18)]]);
test('consenting stopped driver only, no circular rides',()=>{
  const group=pair(),a=group.get('A'),b=group.get('B');
  assert.equal(seatAction(group,a,b,'allowRide'),false);
  b.run.car.x=40;
  assert.equal(seatAction(group,b,a,'askRide'),false);
  b.run.car.x=18;
  assert.equal(seatAction(group,b,a,'askRide'),true);
  a.run.car.speed=5;
  assert.equal(seatAction(group,a,b,'allowRide'),false);
  a.run.car.speed=0;
  assert.equal(seatAction(group,a,b,'allowRide'),true);
  assert.equal(b.riding,'A');
  assert.equal(seatAction(group,a,b,'askRide'),false);
  assert.equal(startCrew(group,a,'freight',true),null);
  detach(b);
  assert.equal(b.riding,null);
});
test('freight completion needs actual driving and all drivers present, only once',()=>{
  const group=pair(),a=group.get('A'),b=group.get('B');
  const trip=startCrew(group,a,'freight',true);
  assert.equal(trip.share,277200);
  for(const p of group.values())Object.assign(p.run.car,trip.stops[0]);
  assert.equal(crewProgress(trip,group),false);
  for(const p of group.values())p.run.distanceDriven=600;
  b.away=true;
  assert.equal(crewProgress(trip,group),false);
  b.away=false;
  assert.equal(crewProgress(trip,group),true);
  assert.equal(trip.stage,'paying');
  assert.equal(crewProgress(trip,group),false);
});
test('practice and three-stop tour',()=>{
  const group=pair(),a=group.get('A');
  a.identity='guest:A';
  assert.equal(startCrew(group,a,'freight',true).share,0);
  const tour=startCrew(group,a,'tour',true);
  for(const stop of tour.stops){
    for(const p of group.values()){
      Object.assign(p.run.car,stop);
      p.run.distanceDriven+=350;
    }
    assert.equal(crewProgress(tour,group),true);
  }
  assert.equal(tour.stage,'done');
});
