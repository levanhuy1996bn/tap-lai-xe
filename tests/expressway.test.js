import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration,newDatRun,advanceDat,shiftDatGear} from '../src/dat.js';
import {admit,quote,tollStep} from '../src/game/expressway.js';
import {initialProfile,guestAction} from '../src/game/career.js';
import {cityAction} from '../src/game/city-actions.js';
import {roadGraph,navigate} from '../src/game/navigation.js';
import {DEFAULT_VEHICLE} from '../src/vehicles.js';
const route=generateDatExploration('vdo3',['city','industry','plains','coast']);
test('both directions pay by gate pair and not wheel travel',()=>{
  for(const [from,to,metres] of [['west','east',564],['east','south',362],['south','west',352]]){
    assert.equal(quote(from,to).metres,metres);
    assert.equal(quote(to,from).amount,metres*10);
  }
  const car={x:-313,z:805,speed:7};
  const p=initialProfile();
  const pay=()=>guestAction(p,'toll','west:south','id',car);
  assert.equal(pay().balance,p.balance-3520);
  assert.equal(pay().transactions[0].amount,-3520);
  car.z=830;assert.throws(pay);
  assert.throws(()=>quote('bogus','south'));
});
test('ETC records a crossed entry then queues a single payment until admitted',()=>{
  const {car}=newDatRun(route,DEFAULT_VEHICLE);
  Object.assign(car,{x:-417,z:539,yaw:Math.PI,speed:9,reports:[]});
  tollStep(route,car);
  assert.ok(car.tollPass);
  assert.ok(!car.highwayEntry);
  car.z=551;tollStep(route,car);
  assert.equal(car.highwayEntry,'west');
  Object.assign(car,{x:-203,z:561,yaw:0});
  tollStep(route,car);
  const pass=car.tollQueued;
  tollStep(route,car);
  assert.equal(pass,car.tollQueued);
  assert.equal(pass.amount,5640);
  admit(car,pass);
  car.z=549;tollStep(route,car);
  assert.equal(car.highwayEntry,null);
  assert.equal(car.tollQueued,null);
});
test('manual lane blocks forward travel up to confirmation',()=>{
  const run=newDatRun(route,DEFAULT_VEHICLE),{car}=run;
  Object.assign(car,{x:-420,z:540,yaw:Math.PI,speed:0,trafficQuality:'off'});
  shiftDatGear(car,'D',{brake:true});
  const drive=()=>{for(let i=0;i<180;i++)advanceDat(run,{throttle:true},1/60)};
  drive();
  assert.ok(car.z<550&&car.tollApproach.manual);
  assert.equal(car.speed,0);
  admit(car,car.tollApproach);
  drive();
  assert.ok(car.z>550);
  assert.equal(car.highwayEntry,'west');
});
test('GPS, rest benches, emergency lane and patrol',()=>{
  const graph=roadGraph(route);
  for(const dest of route.expressway)assert.ok(navigate(graph,{x:0,z:0},dest.stop)?.metres>0,dest.label);
  const run=newDatRun(route,DEFAULT_VEHICLE);
  Object.assign(run.car,{x:-422,z:610});
  advanceDat(run,{},1/60);
  assert.ok(run.car.highway.shoulder);
  assert.ok(run.car.blockCars.some(b=>b.patrol));
  run.car.onFoot={x:-390,z:637};
  assert.equal(cityAction(run.route,run.car).kind,'rest');
});
