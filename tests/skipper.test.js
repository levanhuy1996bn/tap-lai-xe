import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {pierZ} from '../src/game/river-piers.js';
import {riverX} from '../src/game/ferry.js';
import {canMoor,pilotControl,skipperAction,steerSkiff,syncSkipper,targetGap} from '../src/game/skipper.js';

function duty(side=-1){
  let p=initialProfile(),car={onFoot:{x:riverX+side*32,z:pierZ}};
  function act(k){
    p=skipperAction(p,k,car,k==='moor'?15000:0);
    syncSkipper(car,p.driver_life.skipper);
    return p;
  }
  function reload(){car=careerRun(JSON.parse(JSON.stringify(p))).car;return car.skiff}
  function tick(n){for(let i=0;i<n;i++)steerSkiff(car,1/60)}
  return {act,reload,tick,get boat(){return car.skiff}};
}
for(const side of [-1,1])test('Lái đò · bù dòng và trả tiền sau khi neo '+side,()=>{
  const d=duty(side);
  d.act('hire');
  assert.throws(()=>d.act('load:7'));
  d.act('load:6');
  assert.throws(()=>d.act('cast'));
  d.act('collect');
  assert.throws(()=>d.act('collect'));
  d.act('cast');
  assert.throws(()=>d.act('finish'));
  assert.throws(()=>d.act('moor'));
  const b=d.reload();
  assert.equal(b.count,6);
  for(const key of ['assist','up','up','up'])pilotControl(b,key);
  for(let i=0;i<1000&&targetGap(b)>5.5;i++)d.tick(1);
  pilotControl(b,'stop');
  d.tick(100);
  assert.ok(canMoor(b));
  for(const patch of [{angle:.22},{z:pierZ+2},{speed:1},{gear:1},{elapsed:4},{x:riverX-side*32}])
    assert.ok(!canMoor({...b,...patch}));
  assert.equal(d.act('moor').balance,20000);
  assert.equal(d.boat.side,-side);
  assert.throws(()=>d.act('moor'));
  d.act('load:3');d.act('collect');d.act('cast');
  const paid=d.act('abort');
  assert.equal(paid.balance,32000);
  assert.equal(paid.driver_life.skipperStats.passengers,6);
  assert.throws(()=>d.act('finish'));
});
test('Tập lái · trôi, chỉnh lái và va bến quá tốc độ',()=>{
  const d=duty();
  d.act('practice');
  assert.throws(()=>d.act('load:1'));
  d.act('cast');
  const b=d.boat;
  for(let i=0;i<4;i++)pilotControl(b,'up');
  d.tick(300);
  assert.ok(Math.abs(b.z-pierZ)>.1);
  pilotControl(b,'left');d.tick(10);
  assert.ok(b.angle>0);
  pilotControl(b,'center');d.tick(380);
  assert.equal(b.speed,0);
  assert.ok(targetGap(b)>2);
  assert.ok(!canMoor(b));
  assert.equal(d.act('abort').balance,20000);
});
