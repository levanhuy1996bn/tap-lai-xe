import test from 'node:test';
import assert from 'node:assert/strict';
import {Color,InstancedMesh,Matrix4,Mesh,BoxGeometry} from 'three';
import {staticModel} from '../src/static-model.js';
import {markCrowns,seasonPart,updateCrowns,monthAt} from '../src/map-season.js';
import {stepHelm,helmCommand,practiceBoat} from '../src/game/harbor-helm.js';
import {swell,airAt} from '../src/game/landscape.js';

test('season follows game clock at midnight in Vietnam',()=>{
  const car={datStartedAt:Date.UTC(2026,8,30,16,59),datClock:0};
  assert.ok(monthAt(car)<10);
  car.datClock=1;
  assert.ok(monthAt(car)>10);
});

test('tagged foliage changes without recoloring buildings or accumulating scale',()=>{
  const m=staticModel();
  m.box('#eaccaa',0,2,0,4,4,4);
  m.treeCrown('#23864d',7,4,0,1.6);
  const tree=new Mesh(m.finish());
  const {position,color}=tree.geometry.attributes;
  const initial=color.array.slice(),points=position.array.slice();
  updateCrowns(tree,11);
  assert.deepEqual(color.array.slice(0,108),initial.slice(0,108));
  assert.notDeepEqual(color.array,initial);
  assert.notDeepEqual(position.array,points);
  updateCrowns(tree,12.6);
  updateCrowns(tree,6);
  assert.deepEqual(color.array,initial);
  assert.deepEqual(position.array,points);
});

test('forest roots remain fixed and evergreens keep their shape',()=>{
  const mesh=new InstancedMesh(new BoxGeometry(),undefined,2);
  for(const i of [0,1]){
    mesh.setMatrixAt(i,new Matrix4().makeTranslation(8,2,17));
    mesh.setColorAt(i,new Color('#224422'));
  }
  markCrowns(mesh,[seasonPart(0,1,8,5,17,5),seasonPart(1,1,8,5,17,5,true)]);
  updateCrowns(mesh,12.9);
  const a=mesh.instanceMatrix.array;
  assert.ok(a[0]<1);
  assert.equal(a[16],1);
  assert.deepEqual([...a.slice(12,15)],[8,2,17]);
});

test('surface and hull agree during approach, mooring and after mooring',()=>{
  for(const kind of ['motor','passenger']){
    const b=practiceBoat(kind);
    const run=seconds=>{
      for(let i=0;i<Math.round(seconds*60);i++){
        stepHelm(b,1/60);
        assert.ok(Math.abs(b.heave-swell(b.x,b.z,b.time,airAt(b.time)))<.001);
      }
    };
    const [out,back,stop]=kind==='motor'?[5.4,8.8,3.4]:[4.6,8.2,3.8];
    const cmd=x=>helmCommand(b,x);
    cmd('cast');cmd('up');run(out);
    cmd('down');cmd('down');run(back);
    cmd('up');cmd('up');run(stop);cmd('neutral');run(3);
    cmd('moor');assert.ok(b.docked);run(90);
  }
});

import {clearDrop} from '../src/map-season.js';
import {rectangleFootprint} from '../src/driving.js';
test('entire leaf path has clearance from rotated buildings',()=>{
  const walls=[rectangleFootprint(12,6,Math.PI/2,10,2)];
  assert.equal(clearDrop({x:14,z:9},walls),false);
  assert.equal(clearDrop({x:15,z:9},walls),true);
});

import {dropObstacles} from '../src/map-season.js';
import {installChurches} from '../src/game/churches.js';
test('all parish roofs and both wings exclude autumn leaf paths',()=>{
  const route={};
  installChurches(route);
  assert.equal(route.churches.length,11);
  for(const church of route.churches){
    const center={x:church.x,z:church.z-11};
    for(const p of [center,...church.houses])
      assert.equal(clearDrop(p,dropObstacles(route,p)),false,church.name);
  }
});
test('only tagged foliage bends in a merged scene with buildings',()=>{
  const m=staticModel('tagged');
  m.bush('#ff7755',1,4,0,2);
  m.treeCrown('#448833',6,5,0,2);
  const {canopy}=m.finish().attributes;
  const half=canopy.count/2;
  assert.ok(canopy.array.slice(0,half).every(v=>v===0));
  assert.ok(canopy.array.slice(half).every(v=>v>0));
});
