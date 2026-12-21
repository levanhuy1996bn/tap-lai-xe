import test from 'node:test';
import assert from 'node:assert/strict';
import {restaurants,lobby,rooms,resortStop,resortTarget,visitResort,orderAt,payResort,stepResort} from '../src/game/resort.js';
import {datHour,datTimestamp,setWorldHour} from '../src/dat-clock.js';
import {generateDatExploration,newDatRun} from '../src/dat.js';
import {walk} from '../src/game/on-foot.js';
import {navigate,roadGraph} from '../src/game/navigation.js';
import {checkParkVisit} from '../src/game/winter-tickets.js';

const route=generateDatExploration('ho-sen',['city']);
function setup(site){
  const {car}=newDatRun(route);
  car.onFoot={x:site.x,z:site.z,yaw:0,facing:0,distance:0};
  const phone={profile:{balance:500000,revision:0},act(action,key){
    assert.equal(action,'resort');
    return phone.profile=payResort(phone.profile,key,car);
  }};
  return {car,phone};
}
test('GPS dẫn đến khu nghỉ và đi qua vạch sang đường không mất vé',()=>{
  assert.ok(navigate(roadGraph(route),{x:0,z:0},resortStop.stop)?.metres>0);
  const {car}=setup(lobby);
  car.parkPass=true;
  for(let x=-560;x<=-480;x++){
    Object.assign(car.onFoot,{x,z:628});
    checkParkVisit(car);
    assert.ok(car.parkPass);
  }
});
for(const site of restaurants)test(site.name+' phục vụ hai món, trừ tiền một lần và hồi thể lực',async()=>{
  for(const [id,,price] of site.items){
    const {car,phone}=setup(site);
    car.sprintReserve=0;
    assert.ok(visitResort(car));
    await Promise.all([orderAt(car,phone,id),orderAt(car,phone,id)]);
    assert.equal(phone.profile.balance,500000-price);
    assert.equal(phone.profile.revision,1);
    assert.equal(car.onFoot.order.phase,'serve');
    car.datClock+=5;
    stepResort(car,{});
    assert.equal(car.onFoot.order.phase,'eat');
    car.datClock+=4;
    stepResort(car,{});
    assert.ok(!car.onFoot.order&&car.sprintReserve===100);
  }
});
test('Không trừ tiền khi thiếu tiền, sai quầy hoặc giao dịch lỗi',async()=>{
  const {car,phone}=setup(lobby);
  visitResort(car);
  phone.profile.balance=0;
  await orderAt(car,phone,'garden');
  assert.ok(!car.roomKey&&car.onFoot.order.error);
  phone.profile.balance=500000;
  await orderAt(car,phone,'tea');
  await orderAt(car,{...phone,act:()=>Promise.reject()},'garden');
  assert.ok(!car.roomKey&&phone.profile.revision===0);
  stepResort(car,{left:true});
  assert.ok(!car.onFoot.order);
});
for(const room of rooms)test(room.name+' kiểm tra cửa, giường, 6h và trả phòng',async()=>{
  const {car,phone}=setup(lobby),p=car.onFoot;
  const enter=()=>{
    Object.assign(p,{x:room.x,z:room.z-7,yaw:Math.PI});
    for(let i=0;i<275;i++)walk(route,car,{throttle:true},1/60);
  };
  enter();
  assert.ok(p.z<room.z-6);
  Object.assign(p,{x:lobby.x,z:lobby.z});
  visitResort(car);
  await orderAt(car,phone,room.id);
  car.datClock+=3;stepResort(car,{});
  assert.equal(car.roomKey,room.id);
  enter();
  assert.ok(p.z>room.z);
  assert.ok(resortTarget(car)?.sleep);
  setWorldHour(car,21);
  const start=datTimestamp(car);
  visitResort(car);
  car.datClock+=3;stepResort(car,{});
  assert.equal(datHour(car),6);
  assert.equal(datTimestamp(car)-start,9*3600000);
  assert.ok(!car.roomKey&&!p.order);
  assert.equal(phone.profile.balance,500000-room.price);
});
