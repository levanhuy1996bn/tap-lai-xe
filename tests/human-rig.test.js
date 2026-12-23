import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {humanRig} from '../src/human-rig.js';

test('human skin has normalized, connected joint weights',()=>{
  const rig=humanRig(),{skinWeight:w,skinIndex:k}=rig.mesh.geometry.attributes;
  let mixed=0;
  for(let i=0;i<w.count;i++){
    assert.ok(Math.abs(w.getX(i)+w.getY(i)-1)<1e-6);
    assert.ok(k.getX(i)<rig.mesh.skeleton.bones.length&&k.getY(i)<rig.mesh.skeleton.bones.length);
    if(w.getY(i)>0&&w.getY(i)<1)mixed++;
  }
  assert.ok(mixed>100);
  rig.dispose();
});

test('feet planted during sitting, fingers move with wrists and poses reset',()=>{
  const rig=humanRig(),pos=name=>rig.joints[name].getWorldPosition(new Vector3());
  const start=pos('digit0:1');
  for(let i=0;i<=10;i++){
    rig.pose({sit:i/10,grip:i/10});
    for(const s of [-1,1]){
      assert.ok(Math.abs(pos('ankle'+s).y-.08)<1e-6);
      assert.ok(Math.abs(pos('ankle'+s).z)<1e-6);
      assert.ok(Math.abs(pos('wrist'+s).distanceTo(pos('elbow'+s))-.26)<1e-6);
      for(let d=0;d<5;d++)assert.ok(pos('digit'+d+':'+s).distanceTo(pos('wrist'+s))<.09);
    }
  }
  assert.ok(Math.abs(pos('knee1').y-pos('pelvis').y)<1e-6);
  rig.pose({lift:1,bend:1});
  assert.ok(pos('wrist1').y>pos('elbow1').y);
  rig.pose();
  assert.ok(pos('digit0:1').distanceTo(start)<1e-6);
  rig.dispose();
});
