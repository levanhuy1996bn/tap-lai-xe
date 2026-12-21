import {loopSeconds} from '../src/game/sky-loop.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {winterWeather,snowPark,rides,toggleRide,stepRide,collectSnowStars,prizes} from '../src/game/winter.js';

test('Theo mùa tính theo ngày Việt Nam và tôn trọng tùy chọn trang trí',()=>{
  for(const [iso,result] of [['2026-11-30T16:59Z','clear'],['2026-11-30T17:00Z','snow'],['2026-12-24T17:00Z','snow'],['2027-01-06T17:00Z','clear']]){
    assert.equal(winterWeather(Date.parse(iso),true),result);
    assert.equal(winterWeather(Date.parse(iso),false),'clear');
  }
});
test('Mỗi ngôi sao chỉ được tính một lần khi đi bộ',()=>{
  let mask=0;
  for(const [x,z] of prizes){
    const p={x:snowPark.x+x,z:snowPark.z+z};
    assert.equal(collectSnowStars({...p,bike:{}},mask),mask);
    mask=collectSnowStars(p,mask);
    assert.equal(collectSnowStars(p,mask),mask);
  }
  assert.equal(mask,31);
});
for(const ride of rides)test(ride.name+' · chờ, lên, rời và hoàn tất vòng',()=>{
  const origin={x:snowPark.x+ride.x,z:snowPark.z+ride.z,yaw:0,facing:0};
  const car={datClock:6,onFoot:{...origin}},p=car.onFoot;
  assert.equal(toggleRide(car),false);
  p.admission={stage:'enter',id:ride.id};
  assert.ok(toggleRide(car));
  stepRide(car,{},.1);
  assert.equal(p.ride.height,undefined);
  car.datClock=ride.period+1;
  stepRide(car,{},.1);
  assert.equal(p.ride.id,ride.id);
  assert.ok(toggleRide(car));
  assert.equal(p.x,origin.x);
  assert.equal(toggleRide(car),false);
  p.admission={stage:'enter',id:ride.id};
  assert.ok(toggleRide(car));
  const duration=ride.id==='cable'?loopSeconds:ride.period;
  for(let i=1;i<duration*10;i++){
    car.datClock=p.ride.start+i/10;
    stepRide(car,{left:true},.1);
    assert.ok(Number.isFinite(p.ride.height)&&p.ride.height>0);
    if(ride.zone)assert.ok(Math.abs(p.x-snowPark.x-ride.x)<8&&Math.abs(p.z-snowPark.z-ride.z)<14);
    else if(ride.id!=='cable')assert.ok(Math.abs(p.x-snowPark.x)<37&&Math.abs(p.z-snowPark.z)<63);
  }
  if(ride.id==='ski')assert.equal(p.ride.lane,5);
  car.datClock=p.ride.start+duration;
  stepRide(car,{},.1);
  assert.equal(p.ride,undefined);
  assert.equal(p.z,origin.z);
});

test('Vịnh Ngọc · tuyến khép kín dài hơn 2 km, có đoạn trên biển và không đứt quãng',async()=>{
  const {loopMetres,skyPose,flightTime,coastX}=await import('../src/game/sky-loop.js');
  assert.ok(loopMetres>2000);
  const start=skyPose(0);
  let previous=start,overSea=0;
  for(let i=1;i<=loopSeconds*20;i++){
    const p=skyPose(flightTime(i/20));
    assert.ok(Math.hypot(previous.x-p.x,previous.y-p.y,previous.z-p.z)<.7);
    if(p.x<coastX(p.z))overSea+=.05;
    previous=p;
  }
  assert.ok(overSea>60);
  assert.equal(previous.x,start.x);
  assert.equal(previous.z,start.z);
  assert.equal(previous.y,start.y);
});

test('Cáp treo · dừng hẳn, mở cửa, khách xuống trước khi khách mới lên',async()=>{
  const {cabinPose,passengerPose,closestStop}=await import('../src/game/sky-loop.js');
  const dock=cabinPose(0);
  assert.equal(dock.door,1);
  for(let i=0;i<loopSeconds*30;i++){
    const age=i/30,c=cabinPose(age);
    const stop=closestStop(age),dock=cabinPose(stop.age);
    if(c.door>0)assert.deepEqual([c.x,c.y,c.z,c.yaw],[dock.x,dock.y,dock.z,0]);
    for(const seat of [-1,0,1]){
      const p=passengerPose(c,age,seat);
      if(p.walking&&Math.abs(p.x-c.x+1.42)<.25)assert.equal(c.door,1);
      if(Math.abs(age-stop.age)>=5){
        assert.equal(p.phase,'ride');
        assert.equal(c.door,0);
      }
    }
  }
});

test('Hai mươi trò chỉ khởi hành sau khi kiểm tra, dừng hẳn rồi mới tháo khóa và xuống',()=>{
  const seats=rides.filter(r=>r.id!=='cable');
  assert.equal(seats.length,20);
  for(const r of seats){
    const x=snowPark.x+r.x,z=snowPark.z+r.z;
    const onFoot={x,z,yaw:0,facing:0,admission:{id:r.id,stage:'enter'}};
    const car={onFoot,datClock:0};
    assert.ok(toggleRide(car));
    for(const [time,phase,inside,checked] of [
      [1,'board',false,false],[3,'check',true,false],[4.5,'ready',true,true],
      [r.period/2,'ride',true,true],[r.period-3,'release',true,false],[r.period-1,'exit',false,false]
    ]){
      car.datClock=time;
      stepRide(car,{},.016);
      const state=onFoot.ride;
      assert.deepEqual([state.phase,state.inside,state.checked],[phase,inside,checked],r.id);
      if(checked)assert.equal(state.lock,1);
      if(phase!=='ride')assert.equal(state.progress,time<5?0:1);
    }
    car.datClock=r.period;
    stepRide(car,{},.016);
    assert.deepEqual([onFoot.ride,onFoot.x,onFoot.z],[undefined,x,z]);
  }
});
