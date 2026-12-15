import test from 'node:test';
import assert from 'node:assert/strict';
import {engineFrame} from '../src/game/engine-sound.js';
import {poweredBikes,bicycles} from '../src/game/bicycle.js';
import {WORK_VEHICLES,DAT_EXPLORATION_VEHICLES} from '../src/vehicles.js';

const car={vehicle:{id:'xforce'},gear:'D',driveGear:1,speed:5,engineOn:true};
const gas={throttle:true};
test('driving school and world engines respond to load, shift, reverse and shutdown',()=>{
  const low=engineFrame(car,{}),high=engineFrame(car,gas);
  assert.ok(high.hz>low.hz&&high.level>low.level&&high.cutoff>low.cutoff);
  assert.ok(engineFrame({...car,driveGear:2},gas).hz<high.hz);
  assert.ok(engineFrame({...car,gear:'R',speed:-4},gas).hz>26);
  assert.equal(engineFrame({...car,engineOn:false},gas),null);
  assert.equal(engineFrame({...car,onFoot:{}},gas),null);
  const manual={...car,vehicle:{id:'manual',transmission:'manual'},gear:'1'};
  assert.equal(engineFrame(manual,gas,1800).hz,60);
});
test('work vehicles and bus have separate voices, electric motors are silent when stopped',()=>{
  const voices=new Set();
  for(const vehicle of [...DAT_EXPLORATION_VEHICLES,...WORK_VEHICLES,{serviceBus:true}]){
    const frame=engineFrame({...car,vehicle},gas);
    assert.ok(Number.isFinite(frame.hz)&&frame.level>0&&frame.level<.1);
    if(vehicle.motor==='electric')assert.equal(engineFrame({...car,vehicle,speed:0},gas),null);
    if(vehicle.transitId||vehicle.serviceBus)voices.add(frame.voice);
  }
  assert.equal(voices.size,4);
});
test('two wheelers use their own drive, pushing or pedalling is silent',()=>{
  const ride=(vehicle,side=0,gear=1)=>engineFrame({...car,engineOn:false,onFoot:{bike:{vehicle,side,gear,speed:5,energy:90}}},gas);
  assert.equal(ride(bicycles[0]),null);
  for(const vehicle of poweredBikes){
    assert.ok(ride(vehicle).hz>0);
    assert.equal(ride(vehicle,1),null);
    if(vehicle.ratios)assert.ok(ride(vehicle,0,2).hz<ride(vehicle).hz);
  }
});
