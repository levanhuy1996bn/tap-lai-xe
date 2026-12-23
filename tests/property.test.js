import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,market,guestAction} from '../src/game/career.js';
import {sample,inspect,report,propertyAction,estimate} from '../src/game/property.js';
import {residence,homeRise,homeLift,climbHome,stepHome} from '../src/game/walk-home.js';

function game(partial={}){
 let p={...initialProfile(),balance:150000000,...partial},now=Date.now(),id=0;
 const act=k=>p=propertyAction(p,k,++id,market(p).homes,now);
 return {act,get:()=>p,wait:n=>now+=n};
}
test('77 walk, doors, utilities, vehicle clearance and costs by profile',()=>{
 assert.equal(inspect(sample),'');
 for(const i of [0,3,4,7,17,20,22])assert.ok(inspect(sample.slice(0,i)+'W'+sample.slice(i+1)));
 assert.equal(estimate(initialProfile(),sample,0).total,100*estimate({owned:[]},sample,0).total);
});
test('77 tenant key grants temporary access, not ownership',()=>{
 const {act,wait}=game(),site={home:'garden',x:0,z:0,direction:1};
 act('garden:view:0');assert.throws(()=>act('garden:tour'));wait(5000);act('garden:tour');
 const tenant=act('garden:rent');
 assert.equal(residence(site,tenant).key,'garden');assert.throws(()=>act('garden:rent'));
 assert.throws(()=>guestAction(tenant,'house','garden',1,{x:938,z:-89,speed:0}));
 wait(46000);act('garden:extend');const end=act('garden:return');
 assert.equal(residence(site,end),null);assert.equal(end.balance,149996000);assert.throws(()=>act('garden:return'));
});
test('77 broker holds exclusive, expire and pay only once',()=>{
 const {act,wait}=game();
 for(const s of ['mandate','show','offer:1','hold:0'])act('tile:'+s);
 assert.throws(()=>act('tile:hold:1'));assert.throws(()=>act('tile:transfer'));
 wait(60001);assert.throws(()=>act('tile:transfer'));act('tile:hold:1');
 assert.equal(act('tile:transfer').balance,150002500);assert.throws(()=>act('tile:transfer'));
});
test('77 two rooms, ownership transfer preserves escrow, items, other homes and legacy contracts',()=>{
 const old={amount:123,due:1234};
 const {act,get,wait}=game({homes:['room','garden','tile'],estate:{leases:{garden:old},rooms:{tile:{desk:2}}}});
 assert.throws(()=>act('garden:mandate'));act('tile:split:1');
 for(const i of [0,1]){
 act('tile:list:'+i+':3:2:1');assert.throws(()=>act('tile:sign:'+i));act('tile:inspect:'+i);act('tile:sign:'+i);
 }
 assert.throws(()=>act('tile:move'));assert.throws(()=>guestAction(get(),'sellhome','tile',1));
 act('tile:manage:0');act('tile:report:0');wait(108000);act('tile:renew:1');wait(12000);
 assert.throws(()=>act('tile:meter:0:12'));act('tile:repair:0');act('tile:meter:0:12');act('tile:out:0');
 const stats=report(get().estate.properties.tile);
 assert.deepEqual(stats,{occupied:1,total:2,profit:1770000,deposit:300000});
 for(const s of ['mandate','show','offer:0','hold:1'])act('tile:'+s);
 wait(11000);const p=act('tile:transfer'),archive=p.estate.transfers.tile;
 assert.equal(archive.escrow,300000);assert.equal(archive.rooms.desk,2);assert.equal(archive.units[1].items.length,2);
 assert.equal(p.balance,155270000);assert.deepEqual(p.estate.leases.garden,old);assert.deepEqual(p.homes,['room','garden']);
 assert.throws(()=>guestAction(p,'house','tile',1,{x:389,z:-112,speed:0}));
});
test('77 building resumes with paid stock, applies crew experience and makes the drawn rooms walkable',()=>{
 const {act,get}=game({construction:4,estate:{plots:{creek:'land'}}});
 act('creek:save:'+sample+':1');act('creek:hire');
 assert.throws(()=>act('creek:accept'));act('creek:order');act('creek:pause');
 assert.throws(()=>act('creek:order'));assert.throws(()=>guestAction(get(),'build','creek:modern',1));
 const restored=game(JSON.parse(JSON.stringify(get())));restored.act('creek:pause');
 for(let i=0;i<4;i++){
   if(i)restored.act('creek:order');
   restored.wait(3100);restored.act('creek:accept');
 }
 const p=restored.act('creek:finish'),house=residence({home:'creek',plot:true,design:'modern',x:0,z:0,direction:1},p);
 assert.equal(house.grid,sample);assert.equal(house.walls.length,11);
 assert.equal(p.balance,150000000-estimate(p,sample,1).total);
 assert.equal(estimate(p,sample,1).crew,18400000);
 assert.throws(()=>restored.act('creek:finish'));
});

test('77 · Hai hướng nhà, đúng ô thang, đổi tầng liên tục và hủy khi mất quyền vào nhà',()=>{
 for(const direction of [-1,1]){
  const grid=sample.slice(0,6)+'S'+sample.slice(7);
  assert.equal(inspect(grid),'');
  const profile={homes:['creek'],estate:{properties:{creek:{plan:{grid},finished:1}}}};
  const h=residence({home:'creek',plot:true,design:'duplex',x:5,z:6,direction},profile);
  const route={residences:[h]},p={x:h.x,z:h.z};
  climbHome(h,p);assert.equal(p.climbHome,undefined);
  p.x+=h.stair.x*h.sign;p.z+=h.stair.z*h.sign;
  for(const up of [true,false]){
   climbHome(h,p);assert.ok(p.climbHome);
   for(let i=0;i<27;i++){
    const y=homeLift(p);stepHome(route,p,.1);
    assert.ok(Math.abs(homeLift(p)-y)<.14);
   }
   assert.equal(homeLift(p),up?homeRise:0);
  }
  climbHome(h,p);stepHome(route,p,1);
  stepHome({residences:[]},p,.1);assert.equal(homeLift(p),0);
 }
});
