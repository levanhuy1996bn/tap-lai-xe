import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh,Raycaster,Vector3} from 'three';
import {DAT_CARS} from '../src/dat-vehicle-types.js';
import {transitGeometry,transitStyles,transitWheel} from '../src/transit-body.js';
import {transitKind} from '../src/game/street-life.js';

for(const [id,style] of Object.entries(transitStyles)){
  test(id+' has valid axle positions, traffic stops and a continuous body',()=>{
    const vehicle=DAT_CARS.find(v=>v.id===id);
    const {body:{front,rear},wheelRadius,wheelbase}=vehicle;
    assert(front<-wheelbase-wheelRadius&&rear>wheelRadius);
    assert.equal(transitKind(vehicle),style.route?'station':null);
    const geometry=transitGeometry(vehicle);
    for(const attr of Object.values(geometry.attributes))assert(attr.array.every(Number.isFinite));
    const mesh=new Mesh(geometry);
    // Look across the vehicle at the old gap and between panes, from both sides.
    for(const side of [-1,1]){
      for(let z=front+.24;z<rear-.24;z+=.33){
        for(let y=.5;y<style.height-.18;y+=.085){
          if(!style.route&&z>front+1.8)continue;
          const ray=new Raycaster(new Vector3(side*3,y,z),new Vector3(-side,0,0),0,3);
          assert(ray.intersectObject(mesh).length>0,'gap at '+[y,z]);
        }
      }
    }
    mesh.material.dispose();
    geometry.dispose();
  });
}
test('transit tire radius matches the physics rotation unit',()=>{
  const wheel=transitWheel();
  wheel.computeBoundingBox();
  assert.equal(wheel.boundingBox.max.y,1);
  assert.equal(wheel.boundingBox.min.y,-1);
  wheel.dispose();
});
