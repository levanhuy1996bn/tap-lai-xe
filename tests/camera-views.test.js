import test from 'node:test';
import assert from 'node:assert/strict';
import {nextView,viewsFor} from '../src/game/camera-views.js';
import {EXPLORATION_MODELS} from '../src/vehicles.js';

test('X advances one available camera at a time and wraps to the driver',()=>{
  for(const vehicle of EXPLORATION_MODELS){
    const sequence=['driver','chase','overhead','side','front','cabin'];
    assert.deepEqual(viewsFor(vehicle).map(item=>item.id),sequence,vehicle.id);
    for(let i=0;i<sequence.length;i++)
      assert.equal(nextView(vehicle,sequence[i]),sequence[(i+1)%sequence.length],vehicle.id);
  }
});
test('A legacy vehicle without a cabin never selects an unsupported camera',()=>{
  assert.equal(nextView({},'front'),'driver');
  assert.equal(nextView({},'surround'),'driver');
});

import {PerspectiveCamera} from 'three';
import {cameraDrag} from '../src/game/camera-drag.js';

test('mouse orbit wraps through a full turn and keeps the camera above ground',()=>{
  const drag=cameraDrag();
  const frame=()=>{
    const c=new PerspectiveCamera();
    c.position.set(0,3,8);
    c.lookAt(0,1,0);
    drag.apply(c,false,{x:0,z:0},1,()=>0);
    return c;
  };
  const start=frame();
  for(let i=1;i<=4;i++){
    drag.move(250,0,1000,500);
    const cam=frame();
    assert.ok(Math.abs(cam.position.z-8*Math.cos(i*Math.PI/2))<1e-6);
    assert.ok(cam.position.distanceTo(frame().position)<1e-6);
  }
  assert.ok(frame().quaternion.angleTo(start.quaternion)<1e-6);
  drag.move(0,-500,1000,500);
  assert.ok(frame().position.y>=.58);
  drag.reset();
  assert.equal(frame().position.distanceTo(start.position),0);
});
