import test from 'node:test';
import assert from 'node:assert/strict';
import {wildlife,safari,dolphinShow,dolphinPose,outsideGate,wildlifeBlocks} from '../src/game/wildlife.js';
import {guestAtCounter,ticketStation,worldStation} from '../src/game/winter-tickets.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';

test('Cá heo diễn đồng bộ năm suất, hết suất tối chuyển sang sáng mai',()=>{
  for(const h of [9,12,15,18,21]){
    assert.equal(dolphinShow(h-.01).next,h);
    assert.equal(dolphinShow(h).active,true);
    assert.equal(dolphinShow(h+.75).active,false);
    const show=dolphinShow(h+.075);
    const a=dolphinPose(0,20,show),b=dolphinPose(1,30,show);
    assert.ok(a.y>5&&b.y>5&&Math.abs(a.x+b.x)<.001);
    assert.equal(dolphinPose(0,3,dolphinShow(h+1)).jump,0);
  }
  assert.equal(dolphinShow(23).next,9);
});
test('Cổng chỉ soát chiều vào, không bán lại bên trong và lối giữa thông tới khán đài',()=>{
  const before=worldStation(safari,0,-3),after=worldStation(safari,0,0);
  assert.equal(ticketStation(before),safari);
  assert.equal(ticketStation(after),undefined);
  assert.ok(outsideGate(before,after));
  for(let t=130;t<150;t++){
    const guest=guestAtCounter(safari,0,t/10);
    assert.equal(guest.x,safari.x);
    assert.ok(guest.z>=safari.z-3&&guest.z<=safari.z);
  }
  assert.ok(!outsideGate(after,before));
  const path=rectangleFootprint(wildlife.x,732,0,1.2,150);
  wildlifeBlocks((name,x,z,w,d)=>assert.ok(!overlapsFootprint(path,rectangleFootprint(x,z,0,w,d)),name));
});

import {feeders,feeding,wildlifeAction,wildlifeTarget,performance as act} from '../src/game/wildlife.js';
test('Máng ăn và máy thả cá chỉ hoạt động gần người chơi và có thời gian nghỉ',()=>{
  for(const f of feeders){
    const car={onFoot:{x:wildlife.x+f.s*3,z:f.z},datClock:30};
    assert.ok(wildlifeAction(car));
    assert.equal(car.feed.i,f.i);
    car.datClock+=3;
    assert.equal(feeding(f,car).blend,1);
    wildlifeAction(car);
    assert.equal(car.feed.start,30);
    car.datClock+=5;
    wildlifeAction(car);
    assert.equal(car.feed.start,38);
    assert.ok(!wildlifeTarget({...car.onFoot,x:wildlife.x}));
    assert.ok(feeding(f,car).player);
  }
});
test('Ngồi hai bên khán đài, đứng lại đúng chỗ, không ngồi giữa lối đi',()=>{
  for(const s of [-1,1])for(let row=0;row<4;row++){
    const p={x:wildlife.x+s*8,z:807-row*1.42},car={onFoot:p};
    assert.ok(wildlifeAction(car));
    assert.equal(p.activity.seat.z,p.z);
    assert.ok(wildlifeAction(car));
    assert.ok(!p.activity);
    assert.equal(p.x,wildlife.x+s*8);
  }
  assert.ok(!wildlifeTarget({...wildlife,z:805}));
});
test('Hiệu lệnh trước cú nhảy, đúng tâm vòng, bóng bay lên rồi khán giả vỗ tay',()=>{
  const at=time=>({time,active:true});
  assert.ok(act(at(1)).cue>.9);
  for(let i=0;i<2;i++){
    const p=dolphinPose(i,0,at(3));
    assert.equal(Math.abs(p.x),4);
    assert.equal(p.z,821);
    assert.ok(Math.abs(p.y-5.81)<1e-6);
    assert.equal(p.ball,null);
    const hit=dolphinPose(i,0,at(9));
    assert.ok(hit.ball.y>hit.y+2);
  }
  assert.equal(act(at(3)).clap,0);
  assert.ok(act(at(4)).clap);
  assert.equal(act(dolphinShow(4)).clap,0);
});

import {reserves,reservePose,inWildlife} from '../src/game/wildlife.js';
import {generateDatExploration} from '../src/dat.js';
import {parkPlaces,parkPaths} from '../src/game/park-guide.js';
import {waterAt} from '../src/game/aqua.js';

test('Mười sinh cảnh riêng, vật nuôi và đàn cá nằm trong từng khu',()=>{
  assert.equal(new Set(reserves.map(e=>e.habitat)).size,10);
  for(const e of reserves){
    for(let j=0;j<(e.i>=8?17:2);j++)for(let t=0;t<90;t+=.23){
      const p=reservePose(e,j,t);
      assert.ok(Math.abs(p.x-e.x)<18&&Math.abs(p.z-e.z)<11);
      assert.ok(p.y>(p.depth?-.6:0)&&p.y<7);
    }
  }
});
test('Đi từ khán đài vòng qua hồ đến hai bể mới và tìm lại quầy 27',()=>{
  const world=generateDatExploration('ho-sen',['city']);
  const obstacles=[...world.objects,...world.branchRails].filter(o=>o.footprint&&o.z>785&&o.x< -500);
  const path=[[-601,800],[-585.45,800],[-585.45,854.75],[-576,854.75],[-576,996]];
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[c,d]=path[j],steps=Math.ceil(Math.hypot(a-c,b-d)*4);
    for(let k=0;k<=steps;k++){
      const x=a+(c-a)*k/steps,z=b+(d-b)*k/steps;
      assert.ok(inWildlife(x,z)&&!waterAt(x,z,0)&&Math.abs(world.heightAt(x,z))<.01);
      const body=rectangleFootprint(x,z,0,.6,.6);
      const hit=obstacles.find(o=>overlapsFootprint(o.footprint,body));
      assert.ok(!hit,[x,z,hit?.name].join(' '));
    }
  }
  assert.ok(parkPaths(world,parkPlaces.find(p=>p.id==='safari'))({x:-576,z:982}));
});

test('Hà mã và cá sấu đi từ bờ xuống nước, nổi và quay lại bờ liên tục',()=>{
  for(const i of [1,6])for(let j=0;j<2;j++){
    let land=false,swim=false,returned=false,last;
    for(let n=0;n<4200;n++){
      const p=reservePose(reserves[i],j,n*.05);
      if(last)assert.ok(Math.abs(p.y-last.y)<.04);
      if(!p.depth)land=true;
      if(land&&p.depth===1)swim=true;
      if(swim&&!p.depth)returned=true;
      last=p;
    }
    assert.ok(returned);
  }
});

test('Nền bờ không che mặt nước hai hồ nuôi',async()=>{
  const {reserveGround}=await import('../src/reserve-land.js');
  const {Mesh,Raycaster,Vector3}=await import('three');
  const {lagoon}=await import('../src/game/wildlife.js');
  const mesh=new Mesh(reserveGround());
  for(const i of [1,6]){
    const e=reserves[i];
    const ray=new Raycaster(new Vector3(e.x+e.s*lagoon.offset,3,e.z),new Vector3(0,-1,0));
    const hit=ray.intersectObject(mesh)[0];
    assert.ok(Math.abs(hit.point.y-lagoon.surface)<.001);
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});
