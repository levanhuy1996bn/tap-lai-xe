import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {walk,clearForPlayer,footCamera} from '../src/game/on-foot.js';
import {houseHeight,storey} from '../src/game/parish-houses.js';

const {route,car}=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
for(const site of route.churches)for(const h of site.houses){
  test(site.name+' · '+h.title+' · các phòng, ban công và cầu thang hai chiều',()=>{
    const p=car.onFoot={x:h.x,z:h.z+13,yaw:0,facing:0,distance:0};
    const go=(axis,n)=>{
      const delta=h[axis]+n-p[axis],count=Math.ceil(Math.abs(delta)/.24);
      const key=axis==='x'?(delta<0?'left':'right'):(delta<0?'throttle':'brake');
      for(let i=0;i<count;i++){
        const y=houseHeight(h,p);
        walk(route,car,{[key]:true},Math.abs(delta)/count/1.65);
        assert.ok(Math.abs(y-houseHeight(h,p))<.15);
      }
      assert.ok(Math.abs(p[axis]-h[axis]-n)<.01,axis+' '+n+' at '+(p[axis]-h[axis]));
    };
    go('z',5.5);
    for(const level of [0,1]){
      for(const r of h.rooms.filter(r=>r.level===level)){
        go('x',r.side*2.7);
        go('z',r.z);
        go('x',r.side*5.55);
        assert.equal(houseHeight(h,p),level*storey);
        assert.ok(Number.isFinite(footCamera(route,car).z));
        go('x',r.side*2.7);
        go('z',level?-5.5:5.5);
        go('x',0);
      }
      if(!level)go('z',-5.5);
    }
    go('x',2.7);go('z',5.5);go('x',0);go('z',8.67);
    assert.equal(houseHeight(h,p),storey);
    assert.equal(clearForPlayer(route,car,{x:h.x,z:h.z+9.8}),false);
    go('z',5.5);go('x',2.7);go('z',-5.5);go('x',0);go('z',13);
    assert.equal(houseHeight(h,p),0);
    assert.equal(p.upperHouse,undefined);
  });
}

test('Vách cầu thang, lan can, cửa phòng và lối xe',()=>{
  const site=route.churches[0];
  for(const h of site.houses){
    const at=(x,z)=>({x:h.x+x,z:h.z+z});
    car.onFoot={...at(0,5),yaw:0};
    const pass=(x,z)=>clearForPlayer(route,car,at(x,z));
    assert.ok(pass(0,7.5));
    assert.ok(!pass(0,-3.6));
    assert.ok(!pass(1.45,1));
    assert.ok(!pass(4,0));
    assert.ok(pass(4,3.6));
    car.onFoot.upperHouse=h.key;
    assert.ok(!pass(0,3.6));
    assert.ok(pass(0,-3.6));
    assert.ok(!pass(h.half-.1,9));
    assert.ok(pass(0,8.9));
    car.onFoot.bike={};
    assert.ok(!pass(0,7.5));
  }
});
