import test from 'node:test';
import assert from 'node:assert/strict';
import {passengerFrame,passengerPath} from '../src/game/boarding.js';
import {DEFAULT_VEHICLE,WORK_VEHICLES} from '../src/vehicles.js';
import {worldPoint} from '../src/driving.js';

for(const vehicle of [DEFAULT_VEHICLE,...WORK_VEHICLES.filter(v=>v.id!=='tipper')]){
  test(vehicle.id+' passengers use an open door and avoid the body in both directions',()=>{
    for(const yaw of [0,1.7])for(const side of [-1,1]){
      const car={x:17,z:22,yaw,vehicle};
      const path=passengerPath(car,worldPoint(car,3*side,-1));
      assert.equal(path.sign,path.bus?1:side);
      let stepped=false;
      for(let i=0;i<=200;i++){
        const t=i/200;
        const p=passengerFrame(car,path,t,true);
        const reverse=passengerFrame(car,path,1-t,false);
        assert.ok(Math.hypot(p.x-reverse.x,p.z-reverse.z)<1e-6);
        const x=(p.x-car.x)*Math.cos(yaw)-(p.z-car.z)*Math.sin(yaw);
        const z=(p.x-car.x)*Math.sin(yaw)+(p.z-car.z)*Math.cos(yaw);
        const {front,rear,halfWidth}=vehicle.body;
        assert.ok(Math.abs(x)>halfWidth||z<front||z>rear);
        if(p.step>0&&!p.seated){
          stepped=true;
          assert.equal(p.open,1);
          assert.ok(p.bend>0);
        }
      }
      assert.ok(stepped);
      assert.equal(passengerFrame(car,path,1,true).seated,true);
      assert.equal(passengerFrame(car,path,1,false).open,0);
    }
  });
}
