import {test} from 'node:test';
import assert from 'node:assert/strict';
import {actorDetail} from '../src/game/avatar-expression.js';
import {twoWheelers,borrowBike} from '../src/game/bicycle.js';
import {EXPLORATION_MODELS,WORK_VEHICLES} from '../src/vehicles.js';
import {newDatRun,advanceDat,generateDatExploration} from '../src/dat.js';

test('180 pedestrians retain detail across small camera oscillations',()=>{
  const crowd=Array.from({length:180},(_,i)=>actorDetail(i%60));
  assert.deepEqual([0,1,2].map(l=>crowd.filter(x=>x===l).length),[60,78,42]);
  assert.deepEqual(crowd.map((level,i)=>actorDetail(i%60-.5,level)),crowd);
  assert.ok(crowd.every(level=>actorDetail(5,level)===0));
});

test('Bắc Ninh – Hà Nội streams around the moving vehicle',()=>{
  const route=generateDatExploration('vdo3',['city','industry','plains','coast']);
  for(const id of ['xforce','truck-c1','coach',twoWheelers[0].id,twoWheelers[2].id]){
    const bike=twoWheelers.find(v=>v.id===id);
    const run=newDatRun(route,[...EXPLORATION_MODELS,...WORK_VEHICLES].find(v=>v.id===(bike?'xforce':id)));
    const {car}=run;
    const start={x:-158,z:90.72,yaw:1.33375};
    Object.assign(car,start,{speed:5,gear:'D',engineOn:true,handbrake:false,datTraffic:[]});
    if(bike){
      car.x=-140;
      car.onFoot={...start,outfit:0};
      assert.ok(borrowBike(route,car,bike));
      Object.assign(car.onFoot.bike,{held:false,speed:5});
    }
    for(let i=0;i<50;i++)advanceDat(run,{weather:'clear'},1/60);
    const rider=car.onFoot??car;
    assert.ok(rider.x< -160 && rider.x> -164,id+' '+rider.x);
    assert.equal(run.route.frontier?.i,-1,id);
    assert.equal((car.onFoot?.bike??car).vehicle.id,id);
  }
});
