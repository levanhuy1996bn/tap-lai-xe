import test from 'node:test';
import assert from 'node:assert/strict';
import {diveView} from '../src/game/dive-view.js';
import {waterAt,basins} from '../src/game/aqua.js';
import {islands} from '../src/game/islands.js';
import {poolShell,seabed} from '../src/dive-scenery.js';
import {waterRig,stepDive} from '../src/game/swimming.js';

test('Camera xuống theo người bơi, không xuyên bờ khi xoay sát thành hồ và sông lười',()=>{
  for(const [x,z] of [[-555,652],[-539,689],[-575,840],[-540,737],[-555,709],[-535,737],[-534.8,737],[-541.2,737]]){
    const p={x,z,yaw:0,water:waterAt(x,z,0),dive:{depth:1}};
    for(let i=0;i<64;i++){
      const v=diveView(p,i*Math.PI/32,Math.sin(i));
      assert.ok(v.under&&v.y<p.water.surface&&v.y> -3.8);
      assert.equal(waterAt(v.x,v.z,0)?.id,p.water.id);
    }
    assert.ok(waterRig(p).y> -3.86);
    p.dive.depth=.12;
    assert.ok(!diveView(p).under);
    delete p.dive;
    assert.equal(diveView(p),undefined);
  }
});
test('Đáy hồ và rạn san hô nằm dưới người lặn ở cả ba đảo',()=>{
  for(const pool of [...basins,{id:'river'}]){
    const g=poolShell(pool.id);
    g.computeBoundingBox();
    assert.ok(g.boundingBox.min.y< -3.8&&g.boundingBox.max.y>.4);
    g.dispose();
  }
  for(const a of islands){
    const x=a.x+36,z=a.z;
    const p={x,z,water:waterAt(x,z,0),yaw:-Math.PI/2,dive:{depth:1}};
    assert.ok(diveView(p).sea);
    const g=seabed(a,true);
    g.computeBoundingBox();
    assert.ok(g.boundingBox.min.y<waterRig(p).y);
    assert.ok(g.boundingBox.containsPoint({x,y:-5,z}));
    g.dispose();
  }
});

test('Ngoi sát hai bờ sông lười nâng camera, quay về phía nước sâu giữ góc lặn',()=>{
  for(const [x,yaw] of [[-534.8,Math.PI/2],[-541.2,-Math.PI/2]]){
    const water=waterAt(x,737,0);
    const p={x,z:737,yaw,water,dive:{depth:water.depth}};
    const v=diveView(p);
    assert.ok(!v.under&&v.y>water.surface+2);
    assert.equal(waterAt(v.x,v.z,0).id,'river');
    assert.ok(diveView(p,Math.PI).under);
  }
});

test('Camera ngoi theo thời gian dù độ sâu của sông thay đổi ở khúc cua',()=>{
  const p={x:-538,z:737,yaw:0,water:waterAt(-538,737,0),dive:{start:0,depth:1}};
  p.water.depth=.75;
  stepDive(p,2);
  let lift=0,pull=0,settle=0;
  for(let i=0;i<=97;i++){
    const t=2+i/60;
    p.water.depth=.72+.15*Math.cos(i*.24);
    stepDive(p,t);
    const v=diveView(p,0,0,t);
    assert.equal(v.depth,1);
    assert.ok(v.liftMix>=lift&&v.liftMix-lift<.03);
    assert.ok(v.pullMix>=pull&&v.pullMix-pull<.025);
    assert.ok(v.settle>=settle&&v.settle-settle<.03);
    if(i<35)assert.equal(v.pullMix,0);
    settle=v.settle;
    lift=v.liftMix;
    pull=v.pullMix;
  }
  assert.equal(lift,1);
  assert.equal(pull,1);
  assert.equal(settle,1);
});

test('Kéo qua tiếp tuyến bờ trong không làm camera bật ra xa hoặc cắt qua bờ',()=>{
  for(let k=0;k<24;k++){
    const angle=k*Math.PI/12;
    for(const radius of [.812,.834,.85,.92]){
      const x=-555+17*radius*Math.cos(angle),z=737+25*radius*Math.sin(angle);
      const p={x,z,yaw:0,water:waterAt(x,z,0),dive:{depth:1}};
      let last=diveView(p);
      for(let i=1;i<=180;i++){
        const v=diveView(p,i*Math.PI/90);
        assert.ok(Math.hypot(v.x-last.x,v.y-last.y,v.z-last.z)<.18);
        for(const f of [.25,.5,.75,1]){
          assert.equal(waterAt(x+(v.x-x)*f,z+(v.z-z)*f,0)?.id,'river');
        }
        last=v;
      }
    }
  }
});

test('Camera thu vào trước khi chìm và giữ chuyển động liên tục khi ngoi sớm ở sông lười',()=>{
  const p={x:-538,z:737,yaw:0,water:waterAt(-538,737,0),dive:{start:0,depth:0}};
  let last=0;
  for(let i=1;i<=54;i++){
    const t=i/60;
    stepDive(p,t);
    const v=diveView(p,0,.7,t);
    assert.ok(v.entry>=last&&v.entry-last<.03);
    assert.ok(v.retract>=v.entry);
    if(i>=24)assert.equal(v.retract,1);
    last=v.entry;
  }
  assert.equal(last,1);
  p.dive={start:1,depth:0};
  stepDive(p,1.25);
  const before=diveView(p,0,-.7,1.25);
  p.dive.up=1.25;
  stepDive(p,1.25);
  const after=diveView(p,0,-.7,1.25);
  assert.equal(after.entry,before.entry);
  assert.equal(after.retract,before.retract);
});
