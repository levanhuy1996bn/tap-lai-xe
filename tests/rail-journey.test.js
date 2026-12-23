import test from 'node:test';
import assert from 'node:assert/strict';
import {railMission,passengerState,railDoor} from '../src/game/rail-journey.js';
import {newEngine,drive,driveInfo} from '../src/game/rail-drive.js';
import {dispatch} from '../src/game/intercity-rail.js';
const slot=1760000000000;
const ticket={id:'a',from:0,to:1,slot,depart:slot,coach:2,seat:7,paid:true};
const car={careerCycle:true,speed:0};
const p={balance:3000,revision:0,driver_life:{rail:ticket}};
const act=(p,k,value,seconds)=>railMission(p,'rail_'+k,value,'abc',car,slot+seconds*1000);
test('check the paid ticket and door, luggage, timed stop, missed stop and reload',()=>{
 assert.throws(()=>act(p,'check','a|2A|none',-2));
 assert.throws(()=>act(p,'check','a|2B|none',0));
 assert.throws(()=>act({...p,driver_life:{rail:{...ticket,paid:false}}},'check','a|2B|none',-2));
 const checked=act(p,'check','a|2B|none',-2);
 assert.throws(()=>act(checked,'exit','a',49));
 const stored=act(checked,'store','a',4);
 const requested=act(stored,'request','a',43);
 assert.throws(()=>act(requested,'exit','a',47));
 assert.equal(act(JSON.parse(JSON.stringify(requested)),'exit','a',98).driver_life.railMiddle,true);
 assert.equal(act(stored,'exit','a',49).driver_life.railMiddle,true);
 assert.throws(()=>act(stored,'exit','a',52));
 assert.ok(passengerState(ticket,slot+52000).missed);
 assert.equal(act(stored,'exit','a',104).driver_life.arrival,3);
});
test('announcement and position at each station for both directions',()=>{
 for(let from=0;from<3;from++)for(let to=0;to<3;to++)if(to!==from){
   const t={...ticket,from,to,depart:slot+(from===1?52000:0)};
   const arrival=slot+(to===1?48000:104000);
   assert.equal(railDoor(t),'2B');
   assert.equal(passengerState(t,arrival-6000).arriving,true);
   const s=passengerState(t,arrival);
   assert.ok(s.canExit);assert.equal(s.next,to);
   assert.equal(dispatch(s.time).trains[s.view].s,[-83.5,280,643.5][to]);
 }
});
test('driver cannot skip checks, signal, stop marker or door side, paid once',()=>{
 let profile=act({balance:0,revision:0},'shift','BT',0);
 assert.throws(()=>act(profile,'signal','abc',5));
 profile=act(profile,'inspect','power:brake:radio',1);
 assert.throws(()=>act(profile,'signal','abc',3));
 for(let leg=0;leg<2;leg++){
   profile=act(profile,'signal','abc',5+leg*60);
   const e=car.railEngine=newEngine(leg);
   const end=55+leg*60;
   assert.throws(()=>act(profile,'doors','R:100',end));
   e.assist=true;
   for(let i=0;i<3600;i++)drive(e,1/60);
   const info=driveInfo(e);
   assert.ok(info.aligned&&!e.failed&&info.score>80);
   assert.throws(()=>act(profile,'doors','L:'+info.score,end));
   profile=act(profile,'doors','R:'+info.score,end);
 }
 assert.equal(profile.balance,profile.driver_life.railResult.pay);
 assert.throws(()=>act(profile,'doors','R:100',130));
});
test('manual traction, service brake and protection against overspeed',()=>{
 const e=newEngine(0);
 e.power=.7;drive(e,4);assert.ok(e.v>2);
 e.power=0;e.brake=1;drive(e,5);assert.equal(e.v,0);
 e.brake=0;e.power=1;drive(e,20);assert.equal(e.failed,true);
});
test('a missing parking pose still preserves the starter bike on leaving the rail screen',async()=>{
 const {careerRun,initialProfile,careerPosition}=await import('../src/game/career.js');
 const p=initialProfile();
 p.driver_life={arrival:0,parking:{pose:'none',vehicle:p.vehicle,origin:0}};
 const run=careerRun(p);
 assert.ok(run.car.parkedCycle?.bike);
 assert.equal(careerPosition(run.car).speed,0);
});
