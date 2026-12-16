import test from 'node:test';
import assert from 'node:assert/strict';
import {mapView} from '../src/game/minimap.js';
import {worldPoint} from '../src/driving.js';

test('heading up keeps turns on the correct side and pins visible through a full rotation',()=>{
  for(let i=-16;i<=16;i++){
    const car={x:-42,z:81,yaw:i*Math.PI/8};
    const view=mapView(car.x,car.z,car.yaw,2,264,176);
    for(const side of [-1,1])for(const forward of [-1,1]){
      const [x,y]=view.project(worldPoint(car,side*3,-forward*5));
      assert.ok(Math.abs(x-side*6)<1e-6&&Math.abs(y+forward*10)<1e-6);
      const [u,v]=view.pin(worldPoint(car,side*400,-forward*700),12);
      assert.ok(Math.abs(u)<=120.001&&view.anchorY+v>=11.999&&view.anchorY+v<=164.001);
    }
    const north=view.project({x:car.x,z:car.z-.5});
    assert.ok(Math.hypot(north[0]-view.north[0],north[1]-view.north[1])<1e-6);
  }
});
