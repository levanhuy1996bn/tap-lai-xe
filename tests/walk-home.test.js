import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {toggleOnFoot,walk,clearForPlayer} from '../src/game/on-foot.js';
import {atHome,residence,nearbyBed} from '../src/game/walk-home.js';

test('Đi bộ qua cửa chính hai chiều',()=>{
  const run=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
  const {route,car}=run;
  assert.ok(toggleOnFoot(run,0));
  const move=(key,d)=>{
    for(let i=0;i<d/1.65*120;i++)walk(route,car,{[key]:true},1/120);
  };
  move('throttle',3.7);
  move('right',5.74);
  move('brake',3.8);
  const h=atHome(route,car.onFoot);
  assert.equal(h?.key,'room');
  const clear=(x,z)=>clearForPlayer(route,car,{x:h.x+h.sign*x,z:h.z+h.sign*z});
  assert.ok(clear(0,2.68));
  assert.ok(clear(1.78,.55));
  assert.ok(!clear(1,2.68));
  assert.ok(!clear(-1,-1.55));
  move('throttle',3.8);
  assert.ok(!atHome(route,car.onFoot));
});
test('Nhà đang cho thuê và đất trống không mở cửa',()=>{
  const site={home:'tile',direction:1,x:0,z:0};
  const p={...initialProfile(),homes:['room','tile']};
  assert.equal(residence(site,p).key,'tile');
  assert.equal(residence({...site,plot:true},p),null);
  assert.equal(residence(site,{...p,estate:{leases:{tile:1}}}),null);
});

test('92 · nằm đúng phía đầu giường và giữ vị trí đứng ở hai hướng nhà',()=>{
  for(const sign of [-1,1]){
    const h=residence({home:'tile',direction:-sign,x:20,z:5},initialProfile());
    const p={x:h.x,z:h.z-sign,moving:true,running:true};
    const route={residences:[h]};
    assert.equal(nearbyBed(h,{...p,z:h.z+2*sign}),null);
    assert.equal(nearbyBed(h,{...p,homeFloor:'room'}),null);
    assert.equal(nearbyBed(h,{...p,bike:{}}),null);
    assert.equal(nearbyBed({...h,furniture:[]},p),null);
    p.resting=nearbyBed(h,p);
    assert.equal(p.resting.sign,sign);
    assert.equal(p.resting.z,h.z-1.55*sign);
    walk(route,{onFoot:p},{throttle:true},.1);
    assert.deepEqual([p.x,p.z,p.moving,p.running],[h.x,h.z-sign,false,false]);
  }
});
