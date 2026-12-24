import {parkPaths} from '../src/game/park-guide.js';
import {parkPoint} from '../src/game/parks.js';
import {activeLots,housingReport,lots,setLocal} from '../src/game/courtyard.js';
import {walkingRoute} from '../src/game/trip-guidance.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {returnAccess,serviceAccess,nextAccess,accessLabel} from '../src/game/service-access.js';
import {cityAction} from '../src/game/city-actions.js';
import {roadGraph,snapDestination} from '../src/game/navigation.js';
import {footCamera,clearForPlayer,toggleOnFoot} from '../src/game/on-foot.js';
import {resortTarget} from '../src/game/resort.js';
import {findStops} from '../src/game/journeys.js';

const run=careerRun({...initialProfile(),vehicle:"xforce",owned:["xforce"]});
const {route,car}=run;
const sites=serviceAccess(route);
test('service stops retain a road approach and unobstructed walking targets',()=>{
  const graph=roadGraph(route);
  assert.equal(new Set(sites.map(s=>s.id)).size,sites.length);
  assert.ok(sites.some(s=>s.stop.park));
  for(const site of sites){
    const stop=site.stop;
    const road=snapDestination(graph,stop.street??stop);
    assert.ok(road,site.id);
    Object.assign(car,road,{speed:0,gear:'P',onFoot:null,yaw:site.angle!=null?-site.angle-Math.PI/2:0});
    assert.ok(toggleOnFoot(run,0)&&car.onFoot,site.id);
    const outside={x:car.onFoot.x,z:car.onFoot.z};
    assert.ok(toggleOnFoot(run,0)&&!car.onFoot,site.id);
    if(stop.park){
      assert.ok(parkPaths(route,stop.park)(stop),site.id);
      continue;
    }
    const reverse=returnAccess(stop.access,outside);
    assert.deepEqual(reverse.steps.at(-1),outside);
    assert.deepEqual(reverse.steps[0],stop.access.steps.at(-1));
    let previous=outside;
    for(const end of stop.access.steps){
      assert.ok(Math.hypot(previous.x-end.x,previous.z-end.z)<=24,site.id);
      car.onFoot={...previous,yaw:0};
      assert.ok(walkingRoute(previous,end,p=>clearForPlayer(route,car,p)),site.id);
      car.onFoot={...end,yaw:0};
      // A road stop may coincide with the parked car. Check static clearance separately.
      assert.ok(clearForPlayer(route,car,end,true),site.id);
      assert.ok(walkingRoute(end,previous,p=>clearForPlayer(route,car,p)),site.id+' return');
      previous=end;
    }
    assert.equal(nextAccess(stop.access,previous),previous);
    if(['school','hospital','mall','library','flats'].includes(site.type))assert.equal(cityAction(route,car)?.kind,site.type);
    if(site.entrance?.name?.startsWith('Sảnh ga'))assert.equal(cityAction(route,car)?.kind,'rail-hall');
    if(site.id==='sen-resort')assert.equal(resortTarget(car)?.label,'Thuê phòng');
  }
});
test('hours and search use the same venue as the walking guide',()=>{
  const desk=type=>sites.find(s=>s.type===type).stop.access;
  assert.match(accessLabel(desk('school'),18),/Đã đóng/);
  assert.doesNotMatch(accessLabel(desk('hospital'),0),/Đã đóng/);
  assert.match(accessLabel(desk('mall'),9),/9–22/);
  assert.ok(findStops(sites,'dong nam',car).length>=3);
  assert.ok(findStops(sites,'khach san',car).length);
  assert.deepEqual(serviceAccess({}),[]);
});

test('reception desk, side walls, closing time and egress',()=>{
 const visited=new Set();
 for(const o of route.objects){
   if(!o.lobby)continue;
   const {site}=o.lobby;
   visited.add(site.type);
   const at=(z,x=0)=>parkPoint(site,x,z);
   car.datClock=0;
   car.datStartedAt=3*3600000;
   car.onFoot=at(3.2);
   for(let i=32;i>=-9;i--)assert.ok(clearForPlayer(route,car,at(i/10)),site.id);
   assert.ok(!clearForPlayer(route,car,at(-1.5)));
   assert.ok(!clearForPlayer(route,car,at(0,2)));
   car.onFoot={...at(-.9),yaw:-site.angle};
   assert.ok(Number.isFinite(footCamera(route,car,{}).x));
   assert.equal(cityAction(route,car)?.kind,site.type);
   car.datStartedAt=16*3600000;
   assert.ok(clearForPlayer(route,car,at(2.5)));
   car.onFoot=at(3.2);
   assert.equal(clearForPlayer(route,car,at(2.5)),!['school','mall'].includes(site.type));
 }
 assert.equal(visited.size,5);
});
test('housing audit counts stable walkable models and upper floors',()=>{
 const report=[...housingReport(route).values()];
 assert.equal(report.reduce((n,r)=>n+r.open,0),lots(route).size);
 assert.ok(report.some(r=>r.upper&&r.open>r.checkAccess));
 const rebuilt=lots({...route});
 for(const [o,l] of lots(route)){
   assert.equal(rebuilt.get(o).kind,l.kind);
   assert.equal(rebuilt.get(o).variant,l.variant);
 }
});

test('walking access in both directions between the roadside and each gate',()=>{
 const homes=lots(route);
 for(const h of homes.values())activeLots.add(h);
 try{
   for(const h of homes.values()){
     const at=(x,z)=>{
       const p={};
       setLocal(h,p,x/h.scale[0],z/h.scale[2]);
       return p;
     };
     const gate=at(0,4.6*h.scale[2]);
     car.onFoot=gate;
     const clear=p=>clearForPlayer(route,car,p);
     const connects=[0,2,-2,4,-4,6,-6].some(x=>{
       const curb=at(x,(h.frontage||12)+.55);
       return clear(curb)&&walkingRoute(curb,gate,clear)&&walkingRoute(gate,curb,clear);
     });
     assert.ok(connects,[h.kind,h.x,h.z].join(' '));
   }
 }finally{
   for(const h of homes.values())activeLots.delete(h);
 }
});
