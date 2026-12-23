import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceAt,equipmentPosition,recoveryPose} from '../src/game/rescue.js';
import {SPECIAL_VEHICLES} from '../src/vehicles.js';

const job=(kind,completed=0)=>({kind,status:'picked_up',id:'response',completed});
test('Service steps are limited to the right job, vehicle and checkpoint',()=>{
  for(const [model,kind,steps] of [
    ['tow','assist',['hook','winch']],['flatbed','assist',['ramp','loadCar','secure']],
    ['ladder','fire',['extinguish','raise','rescue']],['refuse','refuse',['collect','compact']],
    ['sweeper','sweep',['brush','wash']],['spray','sweep',['brush','wash']],['tanker','sweep',['brush','wash']]
  ]){
    const active=job(kind),id='pro-'+model;
    assert.equal(serviceAt({...active,status:'accepted'},null,id),null);
    let cursor;
    for(const [i,type] of steps.entries()){
      const op=serviceAt(active,cursor,id);
      assert.equal(op.type,type);
      assert.equal(op.index,i);
      assert.equal(Boolean(op.next),i<steps.length-1);
      assert.equal(serviceAt({...active,id:'other'},op.next,id).index,0);
      if(op.action==='work_site'){
        assert.equal(serviceAt(job(kind,1),op.next,id).index,0);
        assert.equal(serviceAt(job(kind,2),op.next,id),null);
      }
      cursor=op.next;
    }
  }
  assert.equal(serviceAt(job('assist'),null,'xforce'),null);
  assert.equal(serviceAt(job('mechanic'),null,'pro-tow'),null);
  assert.equal(serviceAt(job('fire'),null,'pro-fire'),null);
});

test('Recovery cable and slide bed maintain load pose between button presses',()=>{
  for(const model of ['tow','flatbed']){
    const vehicle=SPECIAL_VEHICLES.find(v=>v.special===model);
    let op=serviceAt(job('assist'),null,vehicle.id),prev;
    while(op){
      const car={operation:op,vehicle,workingAt:0};
      for(let i=0;i<=100;i++){
        const now=i*op.duration/100,p=recoveryPose(car,now);
        assert.ok(Object.values(p).every(Number.isFinite));
        assert.ok(p.y>=0&&equipmentPosition(car,now)>=0&&equipmentPosition(car,now)<=1);
        if(prev&&i===0)for(const key of ['y','z','angle'])assert.ok(Math.abs(prev[key]-p[key])<1e-6);
        prev=p;
      }
      op=op.next&&serviceAt(job('assist'),op.next,vehicle.id);
    }
    const load=recoveryPose({vehicle,operation:{type:'haul',group:model}},5000);
    for(const key of ['y','z','angle'])assert.ok(Math.abs(prev[key]-load[key])<1e-6);
    if(model==='flatbed'){
      assert.equal(prev.angle,0);
      assert.ok(prev.y>1&&prev.z<vehicle.body.rear-1.85);
    }else assert.ok(prev.z>vehicle.body.rear+1.85&&prev.angle>0);
  }
});
