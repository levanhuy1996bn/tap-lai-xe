import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,careerRun} from '../src/game/career.js';
import {factoryAction,recipe,manifest,serial,clocked} from '../src/game/factory.js';
import {freightAction,freightSteps,freightCode} from '../src/game/sea-freight.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';
import {farmMarkers} from '../src/game/village.js';

function mill(){
 let now=100000;
 let p={...initialProfile(),driver_life:{arrival:3,visit:{back:1},village:{income:0,lots:[
  {id:1,kg:12,type:0,stage:3,quality:true,expires:200000},
  {id:2,kg:9,type:0,stage:3,quality:false,expires:200000}]}}};
 function act(...keys){
  for(const key of keys)p=factoryAction(p,key,'01234567-1234-'+p.revision,now);
  return p.driver_life.factory.batch;
 }
 return {act,profile:()=>p,wait:n=>now+=n,load:()=>p=JSON.parse(JSON.stringify(p)),
  sea:k=>p=freightAction(p,k,'ship',now)};
}
const pallets=(act,count)=>{
 for(let j=0;j<count;j++){
  act('lift:'+j+':0','drive:1:0','drive:2:0','drive:3:0');
  assert.throws(()=>act('scan:3:0'));
  act('drive:2:0','scan:2:0','lift:'+j+':0','drive:3:0','scan:3:0');
  if(j+1<count){
   assert.throws(()=>act('seal:0:0'));
   act('drive:2:0','drive:1:0','drive:0:0');
  }
 }
 act('seal:0:0');
};
test('79.1–2 mill approach, truck clearance, warehouse and pedestrian lane',()=>{
 const {route}=careerRun(initialProfile());
 assert.ok(farmMarkers(route).includes(route.mill));
 const blocked=(x,z,w,d)=>[...route.branchRails,...route.objects].some(o=>o.footprint&&overlapsFootprint(rectangleFootprint(x,z,0,w,d),o.footprint));
 for(let x=1612;x<1680;x++)assert.equal(blocked(x,540,6,2.5),false);
 for(let x=1620;x<1683;x++)assert.equal(blocked(x,555,.56,.56),false);
 for(let x=1638;x<1673;x++)assert.equal(blocked(x,534,3,1.5),false);
 for(let x=1610;x<1620;x++)assert.equal(blocked(x,670,.56,.56),false);
 assert.ok(blocked(1623,670,1,1));
 assert.ok(blocked(1637,524,.56,.56));assert.ok(blocked(1646.5,549,1,1));
});
test('79.3–4 reject bad weight, expired or low grade, one-time transfer from village',()=>{
 const {act,profile,wait}=mill();
 act('start:0:0');assert.throws(()=>act('order:12:0'));act('order:6:0','buy:2:3');
 assert.throws(()=>act('weigh:3:0'));act('reject:0:0','buy:1:3');
 assert.throws(()=>act('weigh:6:0'));act('weigh:3:0');
 assert.throws(()=>act('weigh:3:0'));
 assert.equal(profile().balance,20000);assert.equal(profile().driver_life.village.income,1200);
 act('buy:1:3');wait(100000);assert.throws(()=>act('weigh:3:0'));act('reject:0:0');
 assert.equal(profile().driver_life.village.lots[0].kg,9);
});
test('79.5–7 fault pause, repair, QA, recall and pallet trace after reload',()=>{
 const {act,wait,load}=mill();
 act('start:1:1','order:12:0','buy:1:6','weigh:6:0','buy:0:6','weigh:6:0','load:1:0','run:0:0');
 wait(2000);const partial=act('handover:0:0');load();wait(2000);
 assert.equal(clocked(partial,104000),2000);
 act('run:0:0');wait(9000);
 for(const k of ['finish','handover','fix'])assert.throws(()=>act(k+':0:0'));
 act('stop:0:0','schedule:0:0');assert.throws(()=>act('fix:0:0'));wait(5000);
 act('fix:0:0','run:0:0');wait(8000);
 act('finish:0:0','sample:0:0');assert.throws(()=>act('approve:0:0'));
 act('rework:0:0','sample:0:0','approve:0:0','lift:0:0','drive:1:0','scan:1:0','recall:0:0');
 const b=act('rework:0:0','sample:0:0','approve:0:0');
 assert.deepEqual(manifest(b),['DN-1','DN-1','HTX-'+serial(b)+'-2','HTX-'+serial(b)+'-2']);
 assert.equal(recipe(12,1).kg+recipe(12,1).waste,b.received);
 pallets(act,4);
});
test('79.8–10 appointment, second leg by rail, late cost, recall from shelf',()=>{
 const {act,wait,profile}=mill();
 act('start:0:0','order:6:0','buy:0:6','weigh:6:0','load:0:0','run:0:0');wait(12000);
 act('finish:0:0','sample:0:0','approve:0:0');pallets(act,2);
 act('book:0:3');assert.throws(()=>act('depart:0:0'));act('change:0:0','book:0:2','depart:0:0');
 wait(6000);assert.throws(()=>act('transfer:0:0'));wait(15000);
 act('transfer:0:0','book:1:0');wait(21000);act('depart:0:0');wait(9000);
 const b=act('sign:0:0');assert.equal(b.profit,1800);assert.equal(profile().balance,21800);
 assert.throws(()=>act('sign:0:0'));act('quarantine:0:0');assert.throws(()=>act('quarantine:0:0'));
 assert.equal(profile().balance,21800);act('refund:'+b.id);
 assert.equal(profile().balance,16200);assert.equal(profile().driver_life.factory.profit,-3800);
 assert.throws(()=>act('refund:'+b.id));
 act('archive:0:0');assert.equal(profile().driver_life.factory.held,5);assert.equal(profile().driver_life.factory.shelf,0);
});
test('79.8–10 sea receipt and employee pay are linked to the same container',()=>{
 const {act,wait,profile,sea}=mill();
 act('start:2:0','order:6:0');assert.throws(()=>act('buy:1:6'));
 act('buy:0:6','weigh:6:0','load:0:0','run:0:0');wait(12000);
 act('finish:0:0','sample:0:0','approve:0:0');pallets(act,2);
 act('book:0:0','depart:0:0');wait(6000);
 const b=act('transfer:0:0','book:2:0','depart:0:0');wait(12000);
 assert.equal(profile().balance,20000);assert.throws(()=>act('sign:0:0'));
 sea('start');assert.equal(freightCode(profile().driver_life.seaFreight.id),serial(b));
 for(const op of freightSteps){wait(12000);sea(['dispatch','sign'].includes(op)?op+':'+b.id:op)}
 act('sign:0:0');assert.equal(profile().balance,341000);assert.equal(profile().driver_life.factory.wages,1000);
 assert.equal(profile().driver_life.factory.profit,0);assert.equal(profile().driver_life.factory.shelf,0);
 act('refund:'+b.id);
 assert.equal(profile().balance,341000);assert.equal(profile().driver_life.factory.wages,1000);
 assert.equal(profile().driver_life.factory.shelf,0);assert.equal(profile().driver_life.factory.held,5);
});

test('79 · Hoàn đúng lô cũ đã cách ly, không trừ hai lần và không ảnh hưởng mẻ mới',()=>{
 const old={id:'old',staff:1,mode:1,size:12,step:6,profit:4000,quarantined:true};
 const factory={profit:4100,held:10,shelf:5,batch:{id:'new',step:1},history:[old]};
 const p={...initialProfile(),driver_life:{factory}};
 const issue=(p,key='refund:old')=>factoryAction(p,key,'request',777);
 assert.throws(()=>issue({...p,balance:11199}),/Insufficient funds/);
 assert.throws(()=>issue(p,'refund:new'));
 assert.throws(()=>issue(p,'refund:missing'));
 assert.equal(old.refund,undefined);
 const result=issue(p),s=result.driver_life.factory;
 assert.equal(result.balance,8800);
 assert.equal(s.held,10);assert.equal(s.shelf,5);assert.equal(s.profit,-7100);
 assert.equal(s.history[0].profit,-7200);assert.deepEqual(s.batch,factory.batch);
 assert.deepEqual(s.history[0].refund,{id:'request',amount:11200,at:777});
 assert.throws(()=>issue(JSON.parse(JSON.stringify(result))));
});

import {campus,millPost,millPosts,ring} from '../src/game/mill-map.js';
test('91 · vòng hàng, đường cứu hộ, lùi cửa kho và các điểm bàn giao',()=>{
 const {route}=careerRun(initialProfile());
 const obstacles=[...route.objects,...route.branchRails].filter(o=>o.footprint&&o.x>1590&&o.x<1960&&o.z>400&&o.z<650);
 const free=(x,z,angle,length,width)=>{
  const body=rectangleFootprint(x,z,angle,length,width);
  const hit=obstacles.find(o=>overlapsFootprint(body,o.footprint));
  assert.ok(!hit,[x,z,hit?.name].join(' '));
 };
 const roads=route.sideRoads.filter(r=>r.points[0].x===ring[0][0]&&r.width===13||r.points[0].x===1914&&r.width===8);
 assert.equal(roads.length,2);
 for(const road of roads)for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i],dx=b.x-a.x,dz=b.z-a.z;
  for(let j=0;j<Math.ceil(b.at-a.at);j++){
   const t=j/(b.at-a.at);
   free(a.x+dx*t,a.z+dz*t,Math.atan2(dz,dx),road.width===13?16:7,2.6);
  }
 }
 for(const [x,z,w,d,,h,s] of campus)if(z===504||z===574){
  for(const dx of [-8,8])for(let i=0;i<=10;i++)free(x+dx,540-s*i,Math.PI/2,14,2.6);
 }
 for(const [,p] of Object.values(millPosts(route)))free(p.x,p.z,0,.6,.6);
 assert.equal(millPost({step:2,sample:'hold'}),'hold');
 assert.equal(millPost({step:5,mode:0},'transfer'),'rail');
 assert.equal(millPost({step:4,route:[0]},'book',2),'port');
 assert.equal(millPost({step:5,mode:1},'sign'),'shop');
});
