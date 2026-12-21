import test from 'node:test';
import assert from 'node:assert/strict';
import {waterAt,slidePoint,slideGuest,stepSlide} from '../src/game/aqua.js';
import {slideStations} from '../src/game/winter-guests.js';
import {ticketAction,worldStation,stepAdmission,buyTicket,checkParkVisit} from '../src/game/winter-tickets.js';
import {generateDatExploration,newDatRun} from '../src/dat.js';
import {walk} from '../src/game/on-foot.js';

const route=generateDatExploration('ho-sen',['city']);
function player(x,z){
  const {car}=newDatRun(route);
  car.onFoot={x,z,yaw:Math.PI,facing:Math.PI,distance:0};
  car.parkPass=true;
  return car;
}
function advance(car,input,seconds){
  for(let i=0;i<seconds*60;i++){
    car.datClock+=1/60;
    walk(route,car,input,1/60);
    checkParkVisit(car);
  }
}
test('Đi từ bờ vào hồ, lội, bơi và lên bờ mà vẫn giữ vé',()=>{
  const car=player(-555,649);
  advance(car,{throttle:true},1);
  assert.ok(car.onFoot.water.depth>0&&car.onFoot.water.depth<1);
  advance(car,{throttle:true},6);
  assert.equal(car.onFoot.water.id,'lap');
  assert.ok(car.onFoot.water.stroke>.95);
  advance(car,{throttle:true},8);
  assert.ok(!car.onFoot.water&&car.parkPass);
});
test('Sóng nâng người bơi và mép hồ vẫn phẳng',()=>{
  const a=waterAt(-555,689,.69),b=waterAt(-555,689,2.04);
  assert.ok(a.surface-b.surface>.3&&a.vz>0&&b.vz<0);
  assert.equal(waterAt(-555,676,1),undefined);
});
test('Sông lười đưa người chơi đi hết vòng và cho phép bơi ngược dòng vào đảo',()=>{
  const car=player(-538,737);
  advance(car,{},26);
  assert.ok(car.onFoot.z>760&&car.onFoot.water.id==='river');
  advance(car,{},78.72);
  assert.ok(Math.hypot(car.onFoot.x+538,car.onFoot.z-737)<1);
  advance(car,{right:true},5);
  assert.ok(!car.onFoot.water&&car.parkPass);
});
for(const r of slideStations)test(r.name+' · xếp hàng, mua vé, trượt, tiếp nước, bơi lên bờ',async()=>{
  const p=worldStation(r,0,0),car=player(p.x,p.z);
  delete car.parkPass;
  const phone={profile:{balance:10000,revision:0},act(_,id){
    return phone.profile=buyTicket(phone.profile,id,car.onFoot);
  }};
  assert.ok(ticketAction(car,phone));
  for(let i=0;i<2000&&car.onFoot.admission.stage!=='counter';i++){
    car.datClock+=1/30;stepAdmission(car,1/30);
  }
  assert.equal(car.onFoot.admission.stage,'counter');
  ticketAction(car,phone);await Promise.resolve();
  assert.equal(phone.profile.balance,0);
  advance(car,{},12);
  assert.equal(car.onFoot.slide.lane.id,r.id);
  car.datClock=car.onFoot.slide.start+8;
  stepSlide(car,.01);
  const top=slidePoint(r.lane,0);
  assert.equal(car.onFoot.slide.height,top.y);
  for(let i=0;i<=100;i++){
    const pose=slidePoint(r.lane,i/100);
    assert.ok(Math.abs(pose.x-r.lane.x)<4&&pose.y>0);
  }
  advance(car,{},7.1);
  assert.equal(car.onFoot.water.id,'landing');
  assert.ok(!car.onFoot.slide);
  advance(car,{throttle:true},8);
  assert.ok(car.onFoot.z>847&&!car.onFoot.water);
});
test('Vé trọn gói dùng được ở cả bốn máng, NPC qua quầy và xuống hồ',()=>{
  assert.equal(slideStations.length,4);
  for(const r of slideStations){
    const {x,z}=worldStation(r,-5,-8.5),car=player(x,z);
    assert.ok(ticketAction(car,{profile:{balance:0}}));
    advance(car,{},44);
    assert.ok(car.parkPass&&car.onFoot.slide);
    const phases=new Set();
    for(let i=0;i<2400;i++){
      const g=slideGuest(r,0,i/20);
      phases.add(g.phase);
      assert.ok(Number.isFinite(g.x+g.y+g.z+g.yaw));
    }
    for(const phase of ['queue','ticket','ticketed','board','ride','return'])assert.ok(phases.has(phase));
  }
});

import {swimAction,swimTarget,laneGuest} from '../src/game/swimming.js';
import {clearForPlayer} from '../src/game/on-foot.js';
test('Nhảy, lặn khi đang bơi, tự ngoi thở và trèo lên thành hồ',()=>{
  const car=player(-555,649.25),p=car.onFoot;
  const action=()=>swimAction(car,q=>clearForPlayer(route,car,q));
  assert.equal(swimTarget(p).kind,'jump');
  assert.ok(swimAction(car,()=>false));
  assert.ok(!p.bank);
  assert.ok(action());
  advance(car,{},.5);
  assert.equal(p.bank.kind,'jump');
  advance(car,{},.6);
  assert.equal(p.water.id,'lap');
  assert.ok(action());
  advance(car,{throttle:true},1.5);
  assert.equal(p.dive.depth,1);
  assert.ok(p.z>654);
  advance(car,{},5.6);
  assert.ok(p.dive.breath>.8);
  advance(car,{},1);
  assert.ok(!p.dive);
  action();
  advance(car,{},1);
  assert.equal(swimTarget(p).kind,'rise');
  action();
  advance(car,{},1.8);
  assert.ok(!p.dive);
  for(let i=0;i<360&&!p.bank;i++)advance(car,{brake:true},1/60);
  assert.equal(p.bank.kind,'climb');
  advance(car,{},1.25);
  assert.ok(!p.water&&!p.bank&&p.z<650);
});
test('Khách bơi theo nhịp riêng, lên bờ rồi trở lại vị trí nhảy',()=>{
  for(let i=0;i<4;i++){
    const guest=t=>laneGuest(i,24-i*6+t);
    assert.ok(guest(.5).pose.y>.5);
    assert.equal(guest(5).dive,1);
    assert.ok(guest(8).breath>.9);
    assert.ok(guest(20.3).pose.reach>.5);
    assert.ok(guest(23.9).z<650);
  }
});

import {waterRig,transitionRig} from '../src/game/swimming.js';
test('Tư thế bám bờ bắt đầu từ chính độ cao và góc nghiêng lúc bơi',()=>{
  const car=player(-555,651.12),p=car.onFoot;
  advance(car,{brake:true},.2);
  assert.equal(p.bank.kind,'climb');
  p.bank.u=0;
  assert.deepEqual(transitionRig(p),p.bank.from);
  p.bank.u=1;
  assert.ok(Math.abs(transitionRig(p).y-.08)<1e-6);
  assert.ok(Number.isFinite(waterRig(p).y));
});
test('Cấm nhảy vào bể nuôi cá, lặn sát mép và nhảy khi dắt xe',()=>{
  assert.equal(swimTarget({x:-601,z:808,yaw:Math.PI}),undefined);
  assert.equal(swimTarget({x:-555,z:649,yaw:Math.PI,bike:{}}),undefined);
  assert.equal(swimTarget({water:waterAt(-555,650.3,0)}),undefined);
});
