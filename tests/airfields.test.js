import test from 'node:test';
import assert from 'node:assert/strict';
import {bacThanh,haiMinh,trialPose} from '../src/game/airfields.js';
import {buildRegion,scan} from '../tools/hai-minh-survey.mjs';
import {flight} from '../src/game/airport.js';
import {islandGeometry} from '../src/airfield-model.js';

test('Bắc Thành · runway, turnoffs and parallel taxiway stay level and clear',()=>{
  const w=buildRegion(0);
  for(const zone of [bacThanh,{...bacThanh,z:-909,length:420,width:15},
    ...[1043,1447].map(x=>({x,z:-888,length:16,width:42}))]){
    const report=scan(w,zone);
    assert.equal(report.solid+report.rails,0);
    assert.deepEqual(report.frontier,[]);
    assert.equal(Math.abs(report.min)+Math.abs(report.max),0);
  }
  for(const dir of [-1,1])for(const landing of [false,true]){
    for(let d=0;d<=1240;d+=2){
      const p=trialPose(bacThanh,d,dir,landing);
      for(const dz of [-18,0,18])assert.ok(p.y>=w.terrainAt(p.x,p.z+dz),JSON.stringify(p));
    }
  }
  for(let ms=0;ms<120000;ms+=100){
    const f=flight(ms);
    assert.ok(f.y>=w.terrainAt(f.x,-867));
  }
});
test('Hải Minh · both trial directions stop inside the pavement',()=>{
  const mesh=islandGeometry();
  assert.ok(Number.isFinite(mesh.boundingSphere.radius));
  mesh.dispose();
  for(const dir of [-1,1]){
    for(let d=0;d<=720;d+=5){
      const p=trialPose(haiMinh,d,dir,false),q=trialPose(haiMinh,d,-dir,true);
      assert.equal(p.x,q.x);
      assert.equal(p.y,q.y);
      if(!p.y)assert.ok(Math.abs(p.x)+12<=haiMinh.length/2);
    }
  }
});
