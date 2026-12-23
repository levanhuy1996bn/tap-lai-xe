import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {batch} from '../src/primitive-batch.js';
import {boom,venues} from '../src/game/festival.js';

test('Moving groups bound rotated primitives and upload only occupied slots after a hidden frame',()=>{
  const people=batch(true,[24,48,32],true);
  const [box,ball,rod]=people.meshes;
  try{
    people.update(api=>{
      api.origin(-900,0,830,Math.PI/2);
      api.box('red',0,1,2,1,1,1);
      api.ball('white',0,1,0,.25);
      api.rod('gold',0,0,0,0,2,0,.1);
    });
    assert.ok(box.boundingSphere.containsPoint(new Vector3(-898,1,830)));
    assert.ok(rod.boundingSphere.containsPoint(new Vector3(-900,2,830)));
    people.update(()=>{});
    assert.ok(people.meshes.every(m=>!m.visible));
    people.update(api=>{
      api.ball('white',1,2,3,.2);
      api.ball('blue',3,2,1,.2);
    });
    assert.ok(ball.visible&&!box.visible&&!rod.visible);
    assert.ok(ball.boundingSphere.containsPoint(new Vector3(1,2,3)));
    assert.ok(!ball.boundingSphere.containsPoint(new Vector3(-900,0,830)));
    assert.deepEqual(ball.instanceMatrix.updateRanges,[{start:0,count:32}]);
    assert.deepEqual(ball.instanceColor.updateRanges,[{start:0,count:6}]);
  }finally{people.dispose()}
});

test('Overlapping fireworks remain bounded and inaudible beyond the bay',()=>{
  for(let tick=0;tick<400;tick++){
    const hour=20+tick/800;
    assert.equal(boom(hour,{x:-2000,z:500}),0);
    for(const p of venues)assert.ok(boom(hour,p)>=0&&boom(hour,p)<=.85);
  }
});

test('Chỉ tải lại màu khi nhóm nhân vật đổi màu',()=>{
  const crowd=batch(true,[2,2,2]);
  const attr=()=>crowd.meshes[0].instanceColor.version;
  try{
    crowd.update(api=>api.box('red',0,0,0,1,1,1));
    const before=attr();
    crowd.update(api=>api.box('red',2,0,0,1,1,1));
    assert.equal(attr(),before);
    crowd.update(api=>api.box('blue',2,0,0,1,1,1));
    assert.equal(attr(),before+1);
  }finally{crowd.dispose()}
});
