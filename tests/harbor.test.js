import {PerspectiveCamera,Vector3} from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborOverview,shipPose,channelClearance,ship,walkHarbor,harborZones} from '../src/game/harbor.js';
import {harborGeometry,freighterGeometry,yardGeometry} from '../src/harbor-model.js';
import {careerRun,initialProfile} from '../src/game/career.js';
import {roadGraph,navigate} from '../src/game/navigation.js';
import {datPoint} from '../src/dat-geometry.js';
import {pin,trailerStep} from '../src/game/semi.js';
import {carFootprint,overlapsFootprint} from '../src/driving.js';

test('Luồng tàu · qua đê, quay và áp mạn trong giới hạn',()=>{
  for(let i=0;i<=3000;i++)assert.equal(channelClearance(shipPose(i/3000)),null);
  assert.deepEqual(shipPose(1),{x:100,z:20,angle:0});
  assert.match(channelClearance({...shipPose(0),x:65,z:156}),/Vướng/);
  assert.match(channelClearance(shipPose(1),{...ship,draft:9}),/sâu/);
  assert.match(channelClearance(shipPose(.5),{...ship,length:90}),/quay/);
});
test('Hải Minh · đi bộ hai chiều đến đủ sáu khu và dừng ở biên',()=>{
  const person={x:0,distance:0};
  for(const q of [...harborZones,...harborZones.slice().reverse()]){
    for(let i=0;i<80;i++)walkHarbor(person,q.x-person.x,.1);
    assert.equal(person.x,q.x);
  }
  assert.ok(Math.abs(person.distance-500)<1e-8);
  for(let i=0;i<60;i++)walkHarbor(person,-10,.1);
  assert.equal(person.x,-4);
});
test('Mô hình cảng, tàu và bãi CT có hình học hợp lệ',()=>{
  for(const build of [harborGeometry,freighterGeometry,yardGeometry]){
    const model=build();
    assert.ok(Number.isFinite(model.boundingSphere.radius)&&model.boundingSphere.radius>0);
    assert.equal(model.attributes.position.count,model.attributes.color.count);
    model.dispose();
  }
});
test('Bến Cảng · xe kéo và moóc đi qua bãi, GPS nối đường chính',()=>{
  const {route}=careerRun(initialProfile()),y=route.containerYard;
  const stop=route.places.find(q=>q.id==='vdo3:3:1').stop;
  const graph=roadGraph(route);
  assert.ok(navigate(graph,stop,y.stop).metres<100);
  assert.ok(navigate(graph,y.stop,stop).metres<100);
  const road=y.road;
  for(const direction of [1,-1]){
    let car;
    for(let i=0;i<=road.length;i+=.25){
      const p=datPoint(road,direction===1?i:road.length-i);
      const next={x:p.x,z:p.z,yaw:-p.angle-direction*Math.PI/2,vehicle:{body:{front:4.8,rear:-1.3,halfWidth:1.25}}};
      assert.ok(route.pavement(p));
      for(const o of [...route.objects,...route.branchRails]){
        if(o.footprint&&Math.abs(o.x-p.x)<15)assert.ok(!overlapsFootprint(carFootprint(next),o.footprint),o.kind+' '+i);
      }
      next.semi=car?.semi??{...pin(next),yaw:next.yaw,travel:0,attached:true};
      assert.equal(trailerStep(next,car??next,route,[],[]),undefined,'Moóc tại '+i);
      car=next;
    }
  }
});

test('Toàn cảnh · tâm sáu khu nằm ngoài bảng điều khiển',()=>{
  for(const [w,h] of [[390,844],[412,915],[844,390],[768,1024],[1366,880]]){
    const camera=new PerspectiveCamera(59,w/h,.1,1100);
    harborOverview(camera,h);
    camera.updateMatrixWorld();
    for(const zone of harborZones){
      const p=new Vector3(zone.x,0,0).project(camera);
      const x=w*(p.x+1)/2,y=h*(1-p.y)/2;
      assert.ok(x>0&&x<(h<=520?w*.6-8:w)&&y>66&&y<h*.57-12,zone.name+' '+[w,h,x,y]);
    }
  }
});
