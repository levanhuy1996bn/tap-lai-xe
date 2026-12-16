import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,guestAction} from '../src/game/career.js';
import {parkPoint} from '../src/game/parks.js';
import {cityAction,boardPassengers,startActivity,shoot,ballAt} from '../src/game/city-actions.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';
import {walk} from '../src/game/on-foot.js';

const profile={owned:['xforce'],vehicle:'xforce',balance:50000,xp:0,history:[],revision:0};
const driver=()=>({x:0,z:2,speed:0,energy:84,damage:5,datStartedAt:10*3600000,datClock:0,vehicle:{id:'coach'}});

test('career has all garden variants and a clear bridge between the two pond banks',()=>{
  const {route}=careerRun(profile);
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
  const next=guestAction(profile,'service','energy','r',car);
  assert.equal(next.balance,46800);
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
