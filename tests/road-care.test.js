import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {washBay} from '../src/game/maintenance.js';
import {monitorRoad,crashSide,stationQuote,assistance,reputation} from '../src/game/road-care.js';
import {careerRun,guestAction,canDrive} from '../src/game/career.js';
const p={owned:['xforce'],vehicle:'xforce',balance:500000,xp:500,revision:0};
const route={main:{length:100,points:[{at:0,x:0,z:0},{at:100,x:100,z:0}]},
  junctions:[{at:50,stopAt:43,reverseStopAt:57,phaseOffset:0}]};
const driver=()=>({speed:8,yaw:-Math.PI/2,z:2,x:42,roadLimit:50,datClock:16,reports:[]});
test('red light only on crossing, not while stopped or backing up',()=>{
 const c=driver();
 monitorRoad(c,route,42,true,.1);
 c.speed=0;c.handbrake=true;
 monitorRoad(c,route,42,true,8);
 assert.deepEqual(c.reports,[]);
 c.speed=5;
 monitorRoad(c,route,43,true,.1);
 monitorRoad(c,route,44,true,.1);
 assert.deepEqual(c.reports,['red']);
 c.speed=-3;c.z=-2;
 monitorRoad(c,route,42,true,5);
 assert.deepEqual(c.reports,['red']);
 c.speed=0;
 monitorRoad(c,route,50,true,6);
 assert.deepEqual(c.reports,['red','park']);
});
test('sustained speeding is one ticket, wrong lane needs time',()=>{
 const c=driver();
 c.speed=17;
 monitorRoad(c,route,20,true,1);
 assert.deepEqual(c.reports,[]);
 monitorRoad(c,route,21,true,2);
 c.datClock+=60;
 monitorRoad(c,route,22,true,2);
 assert.deepEqual(c.reports,['speed']);
 c.z=-2;
 monitorRoad(c,route,23,true,3);
 assert.deepEqual(c.reports,['speed','wrong']);
});
test('VIP unlocks again after paying an outstanding ticket once',()=>{
 const q={...p,road:{due:['speed','red','park']}};
 assert.equal(canDrive(q,'vip'),false);
 const paid=guestAction(q,'fine','red','r');
 assert.equal(paid.balance,460000);
 assert.equal(reputation(paid),80);
 assert.equal(canDrive(paid,'vip'),true);
 assert.throws(()=>guestAction(paid,'fine','red','s'));
});
test('damage zones, single-use insurance and delivery damage survive a repair',()=>{
 const car={speed:0,damage:0,energy:90,yaw:0};
 assert.equal(crashSide(car,{x:-1,z:0}),'left');
 assert.equal(crashSide(car,{x:0,z:1}),'rear');
 const q=guestAction({...p,active:{status:'picked_up',damage:0}},'insure',null,'i',car);
 car.damage=20;
 const r=guestAction(q,'roadfix',null,'j',car);
 assert.equal(q.balance-r.balance,12500);
 assert.equal(r.active.damaged,true);
 assert.equal(r.garage.xforce.damage,0);
 assert.equal(assistance({...r,garage:{xforce:{damage:20}}},false),20000);
});
test('vdo3 pump inventory agrees with SQL and fuel expenses stay on the contract',()=>{
 const {car,route}=careerRun(p);
 const washes=fs.readFileSync('supabase/migrations/202612160032_fleet_wash.sql','utf8');
 const points=route.places.filter(site=>site.kind==='garage').map(site=>Object.values(washBay(site)).map(n=>+n.toFixed(4)));
 assert.deepEqual(JSON.parse(washes.match(/jsonb_array_elements\('([^']+)'/)[1]),points);
 const sql=fs.readFileSync('supabase/migrations/202612160031_road_care.sql','utf8');
 assert.deepEqual(JSON.parse(sql.match(/station:='(.*?)'/)[1]),car.stations.slice(0,23).map(s=>[+s.x.toFixed(2),+s.z.toFixed(2)]));
 const extra=fs.readFileSync('supabase/migrations/202612230127_rest_stations.sql','utf8');
 assert.deepEqual(JSON.parse(extra.match(/station:='([^']+)'/)[1]),car.stations.slice(23).map(s=>[+s.x.toFixed(3),+s.z.toFixed(3)]));
 const q=stationQuote({...p,garage:{xforce:{energy:71}}},0);
 assert.equal(q.unit,stationQuote(p,1).unit);
 assert.equal(q.unit,stationQuote(p,0,Date.now()+86400000).unit);
 Object.assign(car,car.stations[0],{energy:71,speed:0});
 const next=guestAction({...p,active:{kind:'tea'}},'fuel',q.key,'f',car);
 assert.equal(next.active.fuelPaid,29*q.unit);
 assert.equal(next.garage.xforce.energy,100);
 assert.throws(()=>guestAction(p,'fuel','1:10','g',car));
 assert.ok(car.datTraffic.some(b=>b.patrol));
});

import {fillAmount,atPump,pumpPosition} from '../src/game/fuel.js';
test('fuel meter caps at tank size and accepts decimal litres',()=>{
 const q=fillAmount('xforce',50,5125);
 assert.equal(q.cost,92250);
 assert.equal(fillAmount('xforce',q.after).ml,15875);
 assert.equal(fillAmount('xforce',99,5000).ml,420);
 assert.equal(fillAmount('vf3',10).cost,0);
 assert.throws(()=>fillAmount('xforce',50,-10));
});
test('pump access on either side of a rotated road excludes through traffic',()=>{
 for(const direction of [1,-1]){
   const site={x:112,z:-60,angle:.78,direction};
   assert.ok(atPump(site,pumpPosition(site,4,.5)));
   assert.ok(atPump(site,pumpPosition(site,-4,7)));
   assert.ok(!atPump(site,pumpPosition(site,4,-3)));
 }
});

test('scooter uses its own tank, position and wallet when pumping',()=>{
 const profile={...p,owned:['dat-scooter'],vehicle:'dat-scooter',garage:{'dat-scooter':{energy:60}}};
 const car={x:400,z:350,energy:60,careerCycle:true,stations:[{x:21,z:10}],
   onFoot:{x:21,z:15,bike:{speed:0,side:true,vehicle:{id:'dat-scooter'}}}};
 const q=stationQuote(profile,0,Date.now(),1500);
 assert.equal(q.capacity,5);
 const next=guestAction(profile,'fuel',q.key,'scooter',car);
 assert.equal(next.garage['dat-scooter'].energy,90);
 assert.equal(next.balance,profile.balance-27000);
 assert.throws(()=>guestAction({...profile,balance:200},'fuel',q.key,'poor',car));
 assert.throws(()=>guestAction(profile,'fuel','0:18000:2001','over',car));
});
