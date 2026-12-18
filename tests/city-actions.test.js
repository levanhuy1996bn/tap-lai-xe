import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,guestAction} from '../src/game/career.js';
import {parkPoint} from '../src/game/parks.js';
import {nearestCourts,shotNotice,cityAction,boardPassengers,startActivity,shoot,ballAt} from '../src/game/city-actions.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';
import {walk} from '../src/game/on-foot.js';

const profile={owned:['xforce'],vehicle:'xforce',balance:50000,xp:0,history:[],revision:0};
const driver=()=>({x:0,z:2,speed:0,energy:84,damage:5,datStartedAt:10*3600000,datClock:0,vehicle:{id:'coach'}});

test('career has all garden variants and a clear bridge between the two pond banks',()=>{
  const {route}=careerRun(profile);
  for(const type of ['night','mall','school','hospital'])assert.ok(route.cityLots.some(l=>l.type===type),type);
  assert.deepEqual(new Set(route.parks.map(p=>p.feature)),new Set(['pond','football','badminton','fountain']));
  for(const site of route.parks.filter(p=>p.feature==='pond')){
    const props=route.objects.filter(o=>o.parkId===site.id);
    for(let x=-10;x<=-2;x++){
      const pt=parkPoint(site,x,0);
      const foot=rectangleFootprint(pt.x,pt.z,site.angle,.56,.56);
      assert.ok(!props.some(o=>overlapsFootprint(o.footprint,foot)));
    }
    assert.equal(props.filter(o=>o.name==='hồ sen').length,2);
  }
});

test('guest supplies use fixed prices, limits and no negative inventory',()=>{
  const buy=p=>guestAction(p,'supply','water','r');
  const next=buy(profile);
  assert.equal(next.balance,42000);
  assert.equal(next.transactions[0].amount,-8000);
  assert.equal(next.supplies.water,1);
  assert.equal(guestAction(next,'consume','water','u').supplies.water,0);
  assert.throws(()=>guestAction(profile,'consume','coffee','u'));
  assert.throws(()=>guestAction(profile,'supply','constructor','u'));
  assert.throws(()=>buy({...profile,balance:1}));
  assert.throws(()=>buy({...profile,supplies:{water:9}}));
});

test('charge uses current energy, requires a stopped vehicle and keeps damage',()=>{
  const car=driver();
  car.onFoot={x:0,z:1};
  const route={places:[{kind:'energy',x:0,z:1,width:4,stop:{x:0,z:0}}]};
  assert.equal(cityAction(route,car).kind,'energy');
  const next=guestAction({...profile,balance:200000},'service','energy','r',car);
  assert.equal(next.balance,79040);
  assert.equal(next.garage.xforce.energy,100);
  assert.equal(next.garage.xforce.damage,5);
  car.speed=3;
  assert.equal(cityAction(route,car),undefined);
  assert.throws(()=>guestAction(profile,'service','energy','r',car));
});

test('bus picks up and drops off at different stations during operating hours',()=>{
  const site={id:'one',kind:'station',x:0,z:1,width:4,stop:{x:0,z:0}};
  const route={places:[site]},car=driver();
  assert.equal(cityAction(route,car).kind,'bus');
  boardPassengers(car,site);
  assert.equal(cityAction(route,car),undefined);
  car.datClock=6;
  const next={...site,id:'two'};
  assert.equal(cityAction({places:[next]},car).label,'Trả khách');
  boardPassengers(car,next);
  assert.equal(car.passengers,null);
  car.datStartedAt=16*3600000;
  assert.equal(cityAction(route,car),undefined);
});

test('rotated café reserves a free stool, movement ends rest and sports use the local hoop',()=>{
  const site={type:'cafe',x:30,z:10,angle:1.5};
  const car=driver(),route={cityLots:[site]};
  car.onFoot={...parkPoint(site,-3,4),yaw:0,facing:0};
  const choice=cityAction(route,car);
  assert.equal(choice.kind,'cafe');
  startActivity(car,{...choice,kind:'rest'});
  assert.equal(cityAction(route,car).label,'Đứng dậy');
  walk({bounds:{left:0,right:1,top:0,bottom:1}},car,{left:true},.1);
  assert.ok(!car.onFoot.activity);
  const shot=shoot(car,site,.5);
  const hoop=parkPoint(site,7.66,0);
  assert.deepEqual(ballAt(shot,1),{...hoop,y:3.08});
  assert.equal(ballAt(shot,2),null);
  assert.equal(shoot(car,site,.9).scored,false);
});

test('sports select the closest playable park per discipline, even when shared',()=>{
  const car=driver();
  const far={x:100,z:2,court:true,feature:'badminton'};
  const near={x:2,z:2,court:true,feature:'football'};
  assert.deepEqual(nearestCourts([far,near],car).map(c=>c.site),[near,near,far]);
  assert.deepEqual(nearestCourts([],car),[]);
});

test('park sports require walking, respect rotation and block repeat shots during flight',()=>{
  for(const feature of ['football','badminton']){
    const site={x:13,z:52,angle:1.25,feature};
    const car=driver(),route={parks:[site]};
    car.onFoot=parkPoint(site,-3.3,0);
    assert.equal(cityAction(route,car).kind,feature);
    car.onFoot.bike={side:true,speed:0};
    assert.equal(cityAction(route,car),undefined);
    delete car.onFoot.bike;
    const shot=shoot(car,site,.5,feature);
    assert.equal(cityAction(route,car),undefined);
    assert.ok(ballAt(shot,.5).y>(feature==='football'?.6:1.6));
    assert.deepEqual(shot.target,parkPoint(site,feature==='football'?-10:-8.6,0));
    assert.equal(ballAt(shot,2),null);
    car.datClock=2;
    assert.equal(cityAction(route,car).kind,feature);
  }
});

test('five attempts per sport, inclusive green edges, new round without wallet changes',()=>{
  const car=driver(),site={x:0,z:0,angle:0};
  car.onFoot={x:-3,z:0};
  for(const accuracy of [.35,.65,.5,.2,.8]){
    shoot(car,site,accuracy,'football');
    car.datClock+=2;
  }
  assert.match(shotNotice(car),/Kết quả · 3\/5/);
  shoot(car,site,.5,'badminton');
  assert.equal(car.sportRounds.football.length,5);
  shoot(car,site,.1,'football');
  assert.deepEqual(car.sportRounds.football,[false]);
  assert.deepEqual(car.sportRounds.badminton,[true]);
  assert.equal(car.balance,undefined);
});

test('city counters follow Vietnam hours and remain reachable at a rotated entrance',()=>{
  for(const [type,x,z,start,end] of [['night',3,2,17,24],['mall',0,4,9,22],['hospital',0,4,0,24],['school',0,4,6,18]]){
    const site={type,x:4,z:12,angle:1.2};
    for(const h of [0,5,6,9,16,17,18,21,22,23]){
      const car={...driver(),datStartedAt:(h+17)*3600000,onFoot:parkPoint(site,x,z)};
      const action=cityAction({cityLots:[site]},car);
      assert.equal(action.kind,type);
      assert.equal(action.open,h>=start&&h<end);
    }
  }
});

import {serviceDesk} from '../src/game/service-desks.js';
import {sportChallenge} from '../src/game/city-actions.js';

test('service desks use existing contract and vehicle restrictions',()=>{
  const p={...profile,xp:400};
  assert.equal(serviceDesk('hospital',profile).contract,null);
  assert.equal(serviceDesk('hospital',p).contract.title,'Cứu thương');
  assert.equal(serviceDesk('mall',p).contract,null);
  assert.ok(serviceDesk('mall',{...p,vehicle:'truck-c1'}).contract);
  assert.equal(serviceDesk('mart',p).kind,'mechanic');
  assert.equal(serviceDesk('mart',{...p,active:{}}),null);
  assert.equal(serviceDesk('school',p),null);
});

test('three sport challenge counts full rounds and retains best per drive',()=>{
  const car={...driver(),onFoot:{x:0,z:0}};
  const play=(kind,x)=>shoot(car,{x:0,z:0,angle:0},x,kind);
  for(const kind of ['football','ball','badminton']){
    for(let i=0;i<4;i++)play(kind,i<3?.5:0);
    assert.equal(sportChallenge(car).complete,false);
    play(kind,0);
  }
  assert.equal(sportChallenge(car).complete,true);
  assert.match(shotNotice(car),/chinh phục/);
  for(let i=0;i<5;i++)play('ball',0);
  assert.equal(car.sportBest.ball,3);
  assert.equal(car.shot.champion,false);
  assert.equal(sportChallenge(driver()).complete,false);
});
