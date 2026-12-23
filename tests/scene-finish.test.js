import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,InstancedMesh} from 'three';
import {lakeBank} from '../src/sen-ground.js';
import {frontages,populateBatch} from '../src/sen-facades.js';
import {frontageLevel,partLevel,trafficRadius,incomingRoad} from '../src/game/scenery-detail.js';
import {lowBridge} from '../src/game/river-piers.js';
import {streets} from '../src/lake-geometry.js';

test('Bờ hồ có vòng kín, pháp tuyến hướng lên, mép chìm vào nước và cỏ',()=>{
  const g=lakeBank(),{position:p,normal:n}=g.attributes;
  const edges=new Map();
  for(let i=0;i<p.count;i++){
    assert.ok(n.getY(i)>.9);
    assert.ok(Math.abs(p.getX(i)+480)>27.4||Math.abs(p.getZ(i)-326)>23.4);
  }
  for(let i=0;i<g.index.count;i+=3)for(let j=0;j<3;j++){
    const a=g.index.getX(i+j),b=g.index.getX(i+(j+1)%3);
    const key=Math.min(a,b)+':'+Math.max(a,b);
    edges.set(key,(edges.get(key)??0)+1);
  }
  for(const [key,count] of edges){
    if(count===2)continue;
    assert.equal(count,1);
    const [a,b]=key.split(':').map(Number);
    assert.ok([a,b].every(v=>p.getY(v)<.06)||[a,b].every(v=>p.getY(v)>.12&&p.getY(v)<.145));
  }
  g.dispose();
});

test('Kè không lấn khoảng thông thuyền dưới cầu',()=>{
  const g=streets(),p=g.attributes.position;
  const {pierSpacing,pierWidth,waterTop,deckY,slab,z}=lowBridge;
  for(let i=0;i<p.count;i++){
    if(Math.abs(p.getX(i)+325)>=(pierSpacing-pierWidth)/2||Math.abs(p.getZ(i)-z)>6.5)continue;
    assert.ok(p.getY(i)<=waterTop+.001||p.getY(i)>=deckY-slab/2-.001);
  }
  g.dispose();
});

test('Ba mức chi tiết giữ phần nhà chính và không đổi liên tục ở ngưỡng',()=>{
  const eye={x:0,z:0};
  const level=(x,previous,low=false)=>frontageLevel(x,0,eye,eye,low,previous);
  assert.deepEqual([15,55,120].map(x=>level(x,-1)),[2,1,0]);
  assert.equal(level(39,2),2);
  assert.equal(level(39,1),1);
  assert.equal(level(80,1,true),0);
  const {solid}=frontages();
  const batch=new InstancedMesh(new BoxGeometry(),undefined,solid.length);
  for(let i=0;i<3;i++){
    const parts=solid.filter(p=>partLevel(p)<=i);
    assert.ok(parts.length>0);
    if(i<2)assert.ok(parts.length<solid.length);
    batch.count=parts.length;
    populateBatch(batch,parts);
    assert.ok(Number.isFinite(batch.boundingSphere.radius));
  }
  batch.dispose();batch.geometry.dispose();batch.material.dispose();
});

test('Ưu tiên đường phía trước và xe đang đến, kể cả khi chạy lùi',()=>{
  const focus={x:0,z:0,yaw:0,speed:20};
  const far={points:[{x:0,z:-28}]},back={points:[{x:0,z:28}]};
  assert.equal(incomingRoad([back,far],focus),far);
  assert.equal(incomingRoad([far,back],{...focus,speed:-20}),back);
  const bot={x:0,z:-140,yaw:Math.PI,speed:12};
  assert.ok(trafficRadius(focus,bot,true)>140);
  assert.ok(trafficRadius(focus,{...bot,yaw:0},true)<140);
  assert.equal(trafficRadius(focus,bot,false),160);
});
