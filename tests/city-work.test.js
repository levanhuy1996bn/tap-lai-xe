import test from 'node:test';
import assert from 'node:assert/strict';
import {finishSite,municipal,workSite} from '../src/game/municipal.js';
import {startFailure,breakdownStep,repairPoint,repairAction} from '../src/game/breakdowns.js';
import {DEFAULT_VEHICLE} from '../src/vehicles.js';
const make=()=>({vehicle:DEFAULT_VEHICLE,x:0,z:0,yaw:0,speed:0,handbrake:true,engineOn:true});
test('Dịch vụ · chỉ xác nhận đúng nơi, thứ tự và phanh tay',()=>{
  for(const kind of Object.keys(municipal)){
    const p={active:{kind,completed:0,status:'picked_up'}};
    const car={...make(),...workSite(p.active)};
    assert.throws(()=>finishSite(p,'1',car));
    assert.throws(()=>finishSite(p,'0',{...car,handbrake:false}));
    assert.throws(()=>finishSite(p,'0',{...car,speed:1}));
    const next=finishSite(p,'0',car);
    assert.throws(()=>finishSite(next,'1',car));
    assert.equal(workSite(finishSite(next,'1',{...car,...workSite(next.active)}).active),undefined);
  }
});
test('Sự cố · bật tắt, khoảng cách, xe điện',()=>{
  const c=make();
  breakdownStep(c,false,4000,1);
  assert.ok(!c.failure);
  breakdownStep(c,true,2999,1);
  assert.ok(!c.failure);
  breakdownStep(c,true,1,1);
  assert.ok(c.failure);
  breakdownStep(c,false,0,1);
  assert.ok(!c.failure);
  assert.equal(startFailure({...c,vehicle:{motor:'electric'}},'heat'),false);
});
for(const kind of ['puncture','battery','heat'])test('Sửa cạnh xe · '+kind,()=>{
  const c=make();
  startFailure(c,kind);
  c.onFoot={x:32,z:12};
  repairAction(c);
  assert.ok(!c.failure.checked&&!c.failure.hood);
  c.onFoot=repairPoint(c);
  if(kind!=='puncture'){repairAction(c);assert.ok(c.failure.hood)}
  repairAction(c);repairAction(c);
  breakdownStep(c,true,0,1);
  assert.equal(c.failure.elapsed,1);
  c.onFoot=null;
  breakdownStep(c,true,0,1);
  assert.equal(c.failure.elapsed,0);
  c.onFoot=repairPoint(c);
  repairAction(c);
  breakdownStep(c,true,0,7);
  assert.ok(!c.failure&&!c.engineOn);
});
