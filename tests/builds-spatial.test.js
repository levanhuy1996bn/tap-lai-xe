import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {buildFor,configure,quote,readBuilds,saveBuilds} from '../src/game/builds.js';
import {tuned} from '../src/game/garage.js';
import {roadGear} from '../src/game/drivetrain.js';
import {nearbySounds} from '../src/game/spatial.js';
import {cabinEvents} from '../src/game/engine-sound.js';

const model={id:'xforce',paint:'#101010',acceleration:2.65};
test('quote counts only missing stages and cannot install unowned upgrades',()=>{
  const p={...legacyProfile(),garage:{xforce:{engine:1}}};
  const draft=buildFor(model,p,{engine:3,brakes:1,tyres:7,springs:-1});
  assert.deepEqual(quote(p,draft),{price:195000,accel:24,grip:0,brake:6,sway:0});
  const car=configure(tuned(model,p),{...draft,acceleration:99,energy:999,shift:123});
  assert.equal(car.acceleration,2.65*1.08);
  assert.equal(car.shiftOffset,0);
  assert.equal(car.energy,undefined);
  assert.equal(p.balance,100000);
});
test('slots are separate per owner and vehicle and reject invalid fields',t=>{
  const store=new Map();
  const old=globalThis.localStorage;
  Object.defineProperty(globalThis,'localStorage',{value:{setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)},configurable:true});
  t.after(()=>{Object.defineProperty(globalThis,'localStorage',{value:old,configurable:true})});
  saveBuilds('a:xforce',{active:{shift:2},slots:[{paint:'#abcdef'},{paint:'bad',rim:'invalid'},{stance:1}]});
  const book=readBuilds('a:xforce',model,legacyProfile());
  assert.equal(book.slots[0].paint,'#abcdef');
  assert.equal(book.slots[1].paint,model.paint);
  assert.equal(book.slots[1].rim,'stock');
  assert.equal(book.slots[2].stance,1);
  for(const k of ['a:vf3','b:xforce'])assert.equal(readBuilds(k,model,legacyProfile()).active.shift,0);
});
test('shift modes change upshift point only on compatible cars',()=>{
  const gear=shift=>{
    const car={speed:6.2,engineOn:true,gear:'D',vehicle:configure(model,{shift})};
    roadGear(car,.5,.01);
    return car.driveGear;
  };
  assert.equal(gear(1),2);
  assert.equal(gear(2),1);
  for(const props of [{motor:'electric'},{transmission:'manual'}])
    assert.equal(configure({...model,...props},{shift:2}).shiftOffset,0);
});
const bot=x=>({x,z:0,speed:10,yaw:Math.PI/2,visible:true,vehicle:{kind:'car'}});
test('camera yaw swaps sides, speed changes pitch and distance reduces gain',()=>{
  const car={x:0,z:0,yaw:0,speed:0,datTraffic:[bot(18),bot(5),bot(-5)]};
  const [right,left,far]=nearbySounds(car);
  assert.ok(right.x>0&&left.x<0&&right.hz>left.hz&&right.gain>far.gain);
  car.soundYaw=Math.PI;
  assert.ok(nearbySounds(car)[0].x<0);
  car.onFoot={x:100,z:0};
  assert.equal(nearbySounds(car).length,0);
});
test('nearest four audible engines only, including side streets',()=>{
  const car={x:0,z:0,datTraffic:[{...bot(1),visible:false},{...bot(2),crash:true},bot(60),bot(12),bot(14)],
    blockCars:[bot(4),bot(7),bot(9)]};
  assert.deepEqual(nearbySounds(car).map(v=>v.d),[4,7,9,12]);
});
test('equipment cues play once per toggle',()=>{
  const events=cabinEvents(),car={vehicle:model};
  assert.deepEqual(events(car,false,{lit:false,wiping:false}),[]);
  assert.deepEqual(events(car,false,{lit:true,wiping:true}),['lights','wipe']);
  assert.deepEqual(events(car,false,{lit:true,wiping:true}),[]);
});
