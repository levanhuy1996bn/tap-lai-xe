import assert from 'node:assert/strict';
import test from 'node:test';
import {guestAction,initialProfile,careerRun,readGuest} from '../src/game/career.js';
import {kiosks} from '../src/game/trip-stops.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {parkCycle} from '../src/game/dealer.js';
import {tripAction,parkingKey,nearStop,stops} from '../src/game/city-trips.js';

test('Vé khách · đặt, lưu, khôi phục, chỉ hoàn một lần',()=>{
  const p=initialProfile();
  for(const key of ['0:0:1:0','0:4:1:0','0:1:0:1','1:2:2:3'])
    assert.throws(()=>guestAction(p,'trip_book',key,'1'));
  assert.throws(()=>guestAction({...p,balance:0},'trip_book','0:1:3:2','1'));
  const paid=guestAction(p,'trip_book','0:1:3:2','1');
  const saved=readGuest({getItem:()=>JSON.stringify(paid)});
  assert.equal(saved.balance,p.balance-3000);
  assert.throws(()=>guestAction(saved,'trip_book','0:2:3:2','2'));
  const back=guestAction(saved,'trip_cancel','1','3');
  assert.equal(back.balance,p.balance);
  assert.deepEqual(back.transactions.map(e=>e.amount),[3000,-3000]);
  assert.throws(()=>guestAction(back,'trip_cancel','1','4'));
});

for(const vehicle of [initialProfile().vehicle,'xforce',null]){
  test('Hành khách · lưu giữa chặng và trở về · '+vehicle,()=>{
    let p={...initialProfile(),vehicle,owned:vehicle?[vehicle]:[]};
    const {car,route}=careerRun(p);
    for(const kiosk of kiosks){
      assert.ok(nearStop(kiosk)>=0);
      assert.equal(clearForPlayer(route,car,kiosk),false);
    }
    if(car.onFoot?.bike)parkCycle(car);
    car.onFoot={...stops[0]};
    const key=parkingKey(car);
    p=tripAction(p,'trip_book','0:2:2:1','out',car);
    assert.throws(()=>tripAction(p,'trip_board',key,'x',{...car,onFoot:stops[1]}));
    p=tripAction(p,'trip_board',key,'go',car,0);
    assert.throws(()=>tripAction(p,'trip_cancel','out','x',car));
    assert.throws(()=>tripAction(p,'trip_arrive','out','x',car,19999));
    p=JSON.parse(JSON.stringify(p));
    const restored=careerRun(p).car;
    assert.equal(nearStop(restored.onFoot),0);
    assert.equal(parkingKey(restored),key);
    p=tripAction(p,'trip_arrive','out','end',restored,20000);
    const arrived=careerRun(p).car;
    assert.equal(nearStop(arrived.onFoot),2);
    assert.equal(parkingKey(arrived),key);
    p=tripAction(p,'trip_book','2:0:3:0','in',arrived);
    p=tripAction(p,'trip_board',key,'go',arrived,30000);
    assert.equal(p.driver_life.parking.origin,0);
    p=tripAction(p,'trip_arrive','in','end',arrived,50000);
    assert.equal(nearStop(careerRun(p).car.onFoot),0);
  });
}

test('Hải Minh · khứ hồi, khôi phục phòng và xe gửi',()=>{
  let p=initialProfile();
  const car={onFoot:stops[1],x:383,z:-16,yaw:0};
  const doTrip=(action,key,time=0)=>tripAction(p,action,key,'id',car,time);
  assert.throws(()=>doTrip('trip_book','3:1:2:0'));
  p=doTrip('trip_book','1:3:2:0');
  assert.equal(p.balance,8000);
  p=doTrip('trip_board',parkingKey(car));
  p=doTrip('trip_arrive','id',34000);
  assert.equal(p.driver_life.visit.back,1);
  assert.throws(()=>doTrip('trip_book','3:0:1:0'));
  assert.throws(()=>doTrip('trip_collect','return'));
  assert.throws(()=>doTrip('trip_coast','room'));
  car.onFoot={x:-16,z:0};
  p=doTrip('trip_coast','room');
  assert.throws(()=>doTrip('trip_coast','room'));
  p=JSON.parse(JSON.stringify(p));
  assert.equal(p.driver_life.visit.room,true);
  p=doTrip('trip_book','3:1:2:0');
  assert.throws(()=>doTrip('trip_board',parkingKey(car)));
  car.onFoot={x:0,z:0};
  p=doTrip('trip_board',parkingKey(car));
  p=doTrip('trip_arrive','id',34000);
  assert.equal(p.driver_life.arrival,1);
  assert.equal(p.driver_life.visit,undefined);
  assert.equal(p.driver_life.parking.pose,parkingKey(car));
  assert.equal(p.balance,4000);
});

test('Bến Ngọc · chỉ giao dịch tại quầy, giữ quà sau chuyến về',()=>{
  let p={...initialProfile(),balance:7000,driver_life:{arrival:3,visit:{back:0}}};
  const car={careerCycle:true,onFoot:{x:16,z:0}};
  const buy=key=>tripAction(p,'trip_coast',key,'order',car);
  for(const key of ['room','claim','back','unknown'])assert.throws(()=>buy(key));
  car.onFoot.x=19.01;
  assert.throws(()=>buy('gift'));
  car.onFoot.x=19;
  p=buy('store');
  assert.throws(()=>buy('store'));
  p=buy('claim');
  assert.equal(p.driver_life.visit.locker,false);
  for(const key of ['gift','salt','shell','card','lime','soup']){
    p=buy(key);
    assert.throws(()=>buy(key));
  }
  assert.equal(p.balance,0);
  p=buy('store');
  p=JSON.parse(JSON.stringify(p));
  assert.equal(p.driver_life.visit.locker,true);
  p=tripAction(p,'trip_book','3:0:1:0','return',car,0);
  car.onFoot.x=0;
  p=tripAction(p,'trip_board',parkingKey(car),'board',car,0);
  p=tripAction(p,'trip_arrive','return','home',car,40000);
  assert.equal(p.driver_life.visit,undefined);
  assert.deepEqual(p.driver_life.benNgoc,{shell:1,card:1});
});

test('Bến Ngọc · không đủ tiền không ghi nhận quà',()=>{
  const p={...initialProfile(),balance:499,driver_life:{arrival:3,visit:{back:0}}};
  assert.throws(()=>tripAction(p,'trip_coast','card','id',{onFoot:{x:16,z:0}}));
  assert.deepEqual(p.driver_life,{arrival:3,visit:{back:0}});
});
