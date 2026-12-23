import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration,newDatRun,datPoint,advanceDat,shiftDatGear} from '../src/dat.js';
import {advanceDatTraffic} from '../src/dat-traffic.js';
import {nearbyRail,trainState} from '../src/game/railway.js';
import {carFootprint} from '../src/driving.js';

const route=generateDatExploration('vdo3',['city','industry','plains','coast']);
const site=route.railway[0];
test('crossings have GPS approaches and avoid intersections',()=>{
  assert.ok(site);
  for(const p of route.railway){
    assert.ok(p.stop.at<p.at-10);
    assert.ok(route.junctions.every(j=>Math.abs(j.at-p.at)>=42));
  }
});
test('bell precedes descent, gates stay down until the train clears both lanes',()=>{
  const car={...site,datStartedAt:3600000,datClock:0};
  const state=t=>{car.datClock=t;return nearbyRail(route,car)};
  assert.equal(state(-11).down,0);
  assert.ok(state(-11).warning);
  assert.equal(state(-8).down,2/3);
  assert.equal(state(0).z,0);
  assert.equal(state(0).obstacles.length,4);
  assert.equal(state(5).down,1);
  assert.equal(state(10).warning,false);
  assert.equal(state(80).z,0);
  assert.equal(nearbyRail(route,{...car,x:site.x+300}),null);
});
for(const direction of [-1,1])test('NPCs queue then restart in direction '+direction,()=>{
  const {car}=newDatRun(route);
  const spec=car.datTraffic.find(b=>b.direction===direction&&b.vehicle.kind==='car'&&!b.vehicle.emergency);
  car.datStartedAt=3600000;
  car.datClock=-10;
  car.datTraffic=[18,32].map(distance=>{
    const at=site.at-distance*direction;
    const p=datPoint(route.main,at,direction*1.6);
    const bot={...spec,...p,at,active:true,outerLane:false,densityRank:0,speed:6,yaw:-p.angle-direction*Math.PI/2};
    bot.footprint=carFootprint(bot);
    return bot;
  });
  const [first,last]=car.datTraffic;
  function run(time){
    for(let i=0;i<time*30;i++){
      car.datClock+=1/30;
      advanceDatTraffic(route,car,site.at,1/30);
    }
  }
  run(10);
  assert.ok(trainState(car).passing);
  assert.ok((site.at-first.at)*direction+first.vehicle.body.front>=5.5);
  assert.ok((first.at-last.at)*direction>3);
  assert.ok(first.speed<.1&&last.speed<.1);
  run(19);
  assert.ok((last.at-site.at)*direction>0);
});
test('player stops at a lowered barrier and can drive on once it lifts',()=>{
  const run=newDatRun(route);
  const {car}=run;
  const p=datPoint(route.main,site.at-6+car.vehicle.body.front,2.3);
  Object.assign(car,{x:p.x,z:p.z,yaw:-p.angle-Math.PI/2,datStartedAt:3600000,datClock:-5,datTraffic:[]});
  shiftDatGear(car,'D',{brake:true});
  const drive=()=>{for(let i=0;i<120;i++)advanceDat(run,{throttle:true},1/60)};
  drive();
  assert.match(car.notice,/barie/);
  const {x,z}=car;
  car.datClock=11;
  drive();
  assert.ok(Math.hypot(car.x-x,car.z-z)>1);
});

import {dispatch,siding} from '../src/game/intercity-rail.js';
test('intercity blocks, points, portal timing and train identity for a full DAT day',()=>{
  let last;
  const zones=new Set();
  for(let i=0;i<9600;i++){
    const t=i/10;
    const {trains,sections,switches}=dispatch(t);
    const [a,b]=trains;
    zones.add(a.zone);
    assert.ok(!sections.some(p=>p.conflict));
    assert.ok(Math.abs(a.s-b.s)>27||siding(a.s)===6&&siding(b.s)===6);
    for(const p of trains){
      assert.ok(sections.some(s=>s.owner===p.id));
      if(Math.abs(p.s)<55){
        const crossing=trainState({datClock:t});
        assert.equal(crossing.direction,p.dir);
        assert.ok(Math.abs(p.s+p.dir*13.5-crossing.z*p.dir)<1e-6);
        if(Math.abs(p.s)<18)assert.equal(crossing.down,1);
      }
      if(p.s>=176&&p.s<=244||p.s>=316&&p.s<=384){
        const point=switches[Number(p.s>280)];
        assert.ok(point.locked);
        assert.equal(point.branch,p.branch);
      }
    }
    if(last)assert.ok(Math.abs(a.s-last.s)<1);
    last=a;
  }
  assert.equal(zones.size,3);
  assert.ok(dispatch(40).trains.every(p=>p.stopped&&p.s===280));
});
