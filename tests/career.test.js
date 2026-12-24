import {legacyProfile} from './legacy-profile.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {offer,levelInfo,careerRun,guestAction,readGuest,canDrive} from '../src/game/career.js';
import {navigate,roadGraph} from '../src/game/navigation.js';

test('guest trip, stop checks, single reward, garage and reload',()=>{
  let p=legacyProfile();
  const change=(a,k,car,goal)=>{p=guestAction(p,a,k,'job',car,goal)};
  const goal={x:5,z:5}, car={...goal,speed:0};
  assert.throws(()=>change('accept','taxi'));
  assert.throws(()=>change('buy','vf3'));
  change('accept','parcel');
  assert.throws(()=>change('deliver',null,car,goal));
  assert.throws(()=>change('pickup',null,{...car,speed:1},goal));
  assert.throws(()=>change('pickup',null,{...car,x:16},goal));
  change('pickup',null,car,goal);
  change('deliver',null,car,goal);
  assert.throws(()=>change('deliver',null,car,goal));
  assert.equal(p.balance,190000);
  assert.equal(p.xp,65);
  assert.throws(()=>change('buy','vf3'));
  p.balance=35050000;
  change('buy','vf3');
  change('paint','#246b84');
  assert.deepEqual(readGuest({getItem:()=>JSON.stringify(p)}),{...p,homes:[]});
  assert.equal(p.balance,50000);
  assert.equal(p.paints.vf3,'#246b84');
  change('accept','taxi');
  assert.throws(()=>change('sell','vf3'));
  change('cancel');
  change('sell','vf3');
  assert.equal(p.balance,21050000);
  assert.equal(p.vehicle,'xforce');
  assert.equal(canDrive({...p,xp:150},'cargo'),false);
  assert.equal(canDrive({...p,xp:150,vehicle:'truck-c1'},'cargo'),false);
});

test('vdo3 GPS, pickup resume and server stop coordinates stay aligned',()=>{
  for(const [kind,x,z,dx,dz] of [['parcel',142.366,-13.134,381.709,-6.796],['taxi',381.709,-6.796,909.615,-27.721]]){
    const r=careerRun({...legacyProfile(),active:{kind,status:'picked_up'}});
    assert.ok(Math.hypot(r.pickup.x-x,r.pickup.z-z)<.001);
    assert.ok(Math.hypot(r.drop.x-dx,r.drop.z-dz)<.001);
    assert.ok(Math.hypot(r.car.x-x,r.car.z-z)<3);
    assert.ok(navigate(roadGraph(r.route),r.car,r.drop)?.metres>200);
  }
});

test('level payout is applied once and new job starts at last destination',()=>{
  let p={...legacyProfile(),xp:65,station:1};
  const car={x:0,z:0,speed:0,damage:0};
  p=guestAction(p,'accept','taxi','a');
  const trip=offer(p,'taxi');
  assert.notEqual(trip.start,trip.end);
  p=guestAction(p,'pickup',null,'a',car,car);
  p=guestAction(p,'deliver',null,'a',car,car);
  assert.equal(p.history[0].bonuses.tip,15000);
  assert.equal(p.balance,335000+(p.history[0].rush??0)+p.history[0].demand+Math.max(0,trip.metres-500)*20);
  assert.equal(p.xp,160);
  assert.equal(levelInfo(p.xp).percent,60);
  assert.equal(offer(p,'parcel').start,trip.end);
  assert.throws(()=>guestAction(p,'deliver',null,'a',car,car));
  assert.equal(readGuest({getItem:()=>JSON.stringify({...p,active:{kind:'cargo'}})}).active,null);
});

test('parcel moves through the rear opening and stays inside the closed boot',async()=>{
  const {trunkPose}=await import('../src/game/trunk.js');
  const {fleet}=await import('../src/game/career.js');
  for(const vehicle of fleet){
    const car={vehicle,x:0,z:0,yaw:0};
    const stored=trunkPose(car,true,1);
    assert.equal(stored.open,0);
    assert.equal(stored.inside,1);
    assert.ok(stored.position.z+.175<vehicle.body.rear);
    assert.equal(trunkPose(car,false,0).inside,1);
    assert.equal(trunkPose(car,false,.7).open,1);
    assert.equal(trunkPose(car,false,1).inside,0);
    assert.equal(trunkPose(car,false,1).open,0);
  }
});

test('branch jobs resume on the correct road and match GPS distances',()=>{
  const profile={...legacyProfile(),xp:350};
  const run=careerRun({...profile,active:{kind:'food',status:'accepted',start:0,end:4}});
  const graph=roadGraph(run.route);
  assert.ok(run.route.places.filter(p=>p.id.startsWith('vdo3:repair:')).length>3);
  for(let start=0;start<8;start++){
    for(let end=0;end<8;end++){
      if(start===end)continue;
      const p={...profile,station:start,active:{kind:'parcel',status:'accepted',start,end}};
      careerRun(p,run);
      assert.equal(Math.round(navigate(graph,run.pickup,run.drop).metres),offer(p,'parcel').metres);
    }
  }
  const resumed=careerRun({...profile,station:4,active:{kind:'parcel',status:'accepted',start:4,end:1}});
  assert.ok(Math.hypot(resumed.car.x-resumed.pickup.x,resumed.car.z-resumed.pickup.z)<3);
  assert.ok(Math.abs(resumed.car.z)>300);
});
test('roadside repairs charge current wear once and retain trip damage history',()=>{
  const p={...legacyProfile(),active:{kind:'parcel',id:'trip',start:0,end:1,status:'picked_up',damage:0}};
  const car={speed:0,damage:8.5,energy:90};
  assert.throws(()=>guestAction(p,'service','repair','fee',{...car,speed:2}));
  const next=guestAction(p,'service','repair','fee',car);
  assert.equal(next.balance,p.balance-4500);
  assert.equal(next.garage.xforce.damage,0);
  assert.equal(next.garage.xforce.energy,90);
  assert.equal(next.active.damaged,true);
  assert.throws(()=>guestAction(next,'service','repair','fee2',{...car,damage:0}));
});

test('free drive uses the job world without accepting a contract or resetting the car',()=>{
  const profile=legacyProfile();
  const run=careerRun(profile);
  assert.equal(run.pickup,null);
  const stops=run.route.places.filter(p=>p.id.includes('district:'));
  assert.ok(new Set(stops.map(p=>p.kind)).size>=4);
  const parked=guestAction(profile,'park','roam','save',{energy:85,damage:3});
  assert.equal(parked.garage.xforce.energy,85);
  assert.equal(parked.active,null);
  run.car.x=310;
  const next=careerRun(guestAction(profile,'accept','food','f'),run);
  assert.equal(next.car.x,310);
  assert.ok(next.drop.z < -300);
});

test('a purchased home restores free drive in the parking bay without moving jobs',async()=>{
  const {homes,homeBay,inHomeBay}=await import('../src/game/homes.js');
  const {fleet}=await import('../src/game/career.js');
  const car={...homeBay('tile'),vehicle:fleet[0],speed:0};
  const owner=guestAction(legacyProfile(),'house','tile','a',car);
  assert.equal(owner.balance,100000-homes.tile.price);
  assert.throws(()=>guestAction(owner,'homepark','tile','b',{...car,x:0}));
  const saved=guestAction(owner,'homepark','tile','c',car);
  const run=careerRun(saved);
  assert.ok(inHomeBay(run.car,'tile'));
  assert.equal(run.route.places.filter(p=>p.home&&!p.plot).length,2);
  assert.equal(run.route.places.filter(p=>p.plot).length,2);
  assert.equal(run.route.branchRails.some(r=>Math.hypot(r.x-car.x,r.z-car.z)<5),false);
});
