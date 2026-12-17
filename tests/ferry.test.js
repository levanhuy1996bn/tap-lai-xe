import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceDat,generateDatExploration,newDatRun,shiftDatGear} from '../src/dat.js';
import {roadGraph,navigate} from '../src/game/navigation.js';
import {boardFerry,ports,offDeck,riverX,fare,advanceFerry} from '../src/game/ferry.js';
import {guestAction,initialProfile} from '../src/game/career.js';
import {saveWorld,readWorld} from '../src/game/world-save.js';
import {DEFAULT_VEHICLE} from '../src/vehicles.js';
const route=generateDatExploration('vdo3',['city','industry','plains','coast']);
test('GPS reaches both terminals without crossing open water',()=>{
  const graph=roadGraph(route);
  for(const port of route.ports){
    assert.ok(navigate(graph,{x:0,z:0},port.stop)?.metres>0);
    assert.ok(route.pavement(port.stop));
  }
});
test('single ticket, stopped at the matching terminal, debits the guest ledger',()=>{
  const p={...initialProfile(),vehicle:'xforce',owned:['xforce']};
  const car={...ports[0].stop,speed:0};
  const buy=()=>guestAction(p,'ferry','west','id',car);
  assert.equal(buy().balance,p.balance-fare);
  assert.equal(buy().transactions[0].amount,-fare);
  car.speed=2;assert.throws(buy);
  car.speed=0;car.x=-274;assert.throws(buy);
  car.x=-376;p.balance=0;assert.throws(buy);
});
for(const port of ports)test('board, sail and disembark '+port.id,()=>{
  const run=newDatRun(route,DEFAULT_VEHICLE),{car}=run;
  const yaw=port.side*Math.PI/2;
  Object.assign(car,{...port.stop,yaw});
  assert.ok(offDeck(route,car,{x:riverX+28*port.side,z:480}));
  boardFerry(car,port);
  const tick=(n,input)=>{for(let i=0;i<n;i++)advanceDat(run,input,1/60)};
  shiftDatGear(car,'D',{brake:true});
  for(let i=0;i<600&&Math.abs(car.x-riverX)>34;i++)tick(1,{throttle:true});
  assert.ok(Math.abs(car.x-riverX)<35,car.notice);
  car.x=riverX+29*port.side;
  car.speed=0;
  const travel=car.travel;
  tick(420,{brake:true});
  assert.ok(Math.abs(car.x-riverX)<2,car.notice);
  assert.equal(car.travel,travel);
  const store=new Map();
  saveWorld(run,'auto',{setItem:(k,v)=>store.set(k,v)});
  assert.equal(readWorld({getItem:k=>store.get(k)}).x,port.x);
  tick(430,{brake:true});
  assert.equal(car.ferry.phase,'arrived');
  tick(480,{throttle:true});
  assert.equal(car.ferry,undefined);
  assert.ok((riverX-car.x)*port.side>50);
});
test('bike stays on deck without moving the parked car',()=>{
  const p={...ports[0].stop,yaw:-Math.PI/2,bike:{speed:0,vehicle:{body:{front:-1,rear:1,halfWidth:.3}}}};
  const car={x:0,onFoot:p};
  boardFerry(car,ports[0]);
  p.x=riverX-28;
  advanceFerry(car,14);
  assert.equal(p.x,riverX+28);
  assert.equal(car.x,0);
});
