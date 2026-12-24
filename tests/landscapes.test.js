import test from 'node:test';
import assert from 'node:assert/strict';
import {regions,routes,landscape,bankBlocked,dockPoint,embark,sail,regionalPhoto,tide} from '../src/game/landscapes.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {careerRun,initialProfile} from '../src/game/career.js';
import {advanceDat} from '../src/dat.js';

test('Cảnh quan · tọa độ đường, nhãn album và thủy triều',()=>{
  assert.equal(regions.length,23);
  for(const r of regions){
    const p=r.point(-3,45);
    assert.equal(landscape(p),r);
    assert.ok(Math.abs(r.local(p).f-45)<1e-6);
    assert.equal(regionalPhoto(p).city,r.name);
  }
  assert.ok(tide(40)>tide(120));
});

test('Qua cầu và đi tàu hai chiều giữ xe, vị trí người và hành lý',()=>{
  const run=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
  const {car}=run;
  for(const r of regions.filter(r=>routes[r.id]||r.bridge)){
    Object.assign(car,{x:r.x,z:r.z,yaw:r.yaw,speed:0,onFoot:null});
    advanceDat(run,{weather:'clear'},1/30);
    const {route}=run;
    if(r.bridge){
      assert.equal(bankBlocked(route,r.point(0,54)),false,r.id);
      continue;
    }
    const origin=dockPoint(r);
    car.onFoot={...origin,yaw:r.yaw};
    assert.ok(clearForPlayer(route,car,origin),r.id);
    assert.ok(bankBlocked(route,r.point(35,6)),r.id);
    embark(car);
    Object.assign(car.coastalTrip,{phase:'out',bags:2});
    sail(car,22);
    assert.equal(car.coastalTrip.phase,'island');
    assert.ok(clearForPlayer(route,car,r.point(163,6)));
    assert.ok(!clearForPlayer(route,car,r.point(163,11)));
    assert.ok(regionalPhoto(car).place.includes(routes[r.id][1]));
    Object.assign(car.coastalTrip,{phase:'return',elapsed:0});
    sail(car,22);
    assert.equal(car.coastalTrip,undefined);
    assert.match(car.notice,/2 kiện/);
    assert.equal(car.onFoot.x,origin.x);
    assert.equal(car.onFoot.z,origin.z);
    assert.equal(car.x,r.x);
  }
});

test('29 · Công trình không đè lên cả tuyến chính lẫn đường tránh',async()=>{
  const {corridorAt}=await import('../src/game/intercity.js');
  for(const r of regions)for(const b of r.solids){
    assert.equal(corridorAt(r.point(b.x,b.f),21),undefined,r.name);
  }
});

test('132 · Khúc cua, điểm tránh, lan can, đường mòn và cứu hộ trên đèo',async()=>{
  const {datPoint}=await import('../src/dat-geometry.js');
  const {equipment,garageAction}=await import('../src/game/garage.js');
  const run=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
  const {car}=run;
  const peaks=regions.filter(r=>r.pass);
  assert.equal(peaks.length,4);
  for(const r of peaks){
    Object.assign(car,r.point(1,0),{yaw:r.yaw,onFoot:null,speed:0});
    advanceDat(run,{weather:'clear'},1/30);
    const {route}=run;
    const at=d=>r.road.from===r.id?d:r.road.length-d;
    const path=Array.from({length:130},(_,i)=>r.local(datPoint(r.road,at(5*i))));
    const side=Math.sign(path.reduce((a,b)=>Math.abs(a.x)>Math.abs(b.x)?a:b).x);
    assert.ok(path.some(p=>p.x*side>60)&&path.some(p=>p.x*side< -45),r.name);
    const y=route.heightAt(r.x,r.z);
    assert.ok(y>18,r.name);
    assert.ok(!bankBlocked(route,r.point(7,r.pass.stop)),r.name);
    assert.ok(bankBlocked(route,r.point(11,r.pass.stop),true),r.name);
    car.onFoot={...r.point(-7,0),yaw:r.yaw};
    for(let f=0;f<66;f++)assert.ok(clearForPlayer(route,car,r.point(-7.2-.55*Math.sin(f*.17),f)),r.name+f);
    assert.match(regionalPhoto(car).place,new RegExp(r.pass.view));
  }
  const profile={...initialProfile(),vehicle:'xforce',owned:['xforce'],garage:{xforce:{energy:0,damage:100}}};
  const recovered=garageAction(profile,'rescue');
  assert.equal(equipment(recovered).energy,10);
  assert.equal(equipment(recovered).damage,85);
});
test('133 · Tràng An, Tam Cốc, vòm hang và trở về đúng bến',()=>{
  const r=regions.find(r=>r.id==='nb'),origin=dockPoint(r);
  const car={onFoot:{...origin,yaw:r.yaw}};
  embark(car);
  assert.ok(car.coastalTrip.river);
  car.coastalTrip.phase='out';
  const names=new Set();
  for(let i=0;i<479;i++){
    const {x,z}=car.onFoot;
    sail(car,.1);
    assert.ok(Math.hypot(x-car.onFoot.x,z-car.onFoot.z)<1||!i);
    const pos=r.local(car.onFoot);
    assert.ok(Math.abs(pos.x-27-5*Math.sin(pos.f*.047))<2.11);
    names.add(regionalPhoto(car).place);
  }
  assert.deepEqual([...names],['Tràng An','Tràng An · Hang xuyên núi','Tam Cốc']);
  sail(car,.2);
  assert.equal(car.coastalTrip,undefined);
  assert.equal(car.onFoot.x,origin.x);
  assert.equal(car.onFoot.z,origin.z);
  assert.match(regionalPhoto(r.point(-14,48)).place,/Bái Đính/);
  const route={national:true,pavement:()=>false};
  assert.ok(bankBlocked(route,r.point(15,61),true));
  assert.ok(!bankBlocked(route,origin,true));
  for(const id of ['dn','ha','hue']){
    const region=regions.find(r=>r.id===id);
    assert.match(regionalPhoto(region).place,/Cầu/);
  }
});

test('133 · Đi bộ qua Chùa Cầu, chặn hai bên và không đi xuyên nhà ven kênh',()=>{
  const r=regions.find(r=>r.id==='ha'),bridge=r.solids[0];
  const route={national:true,pavement:()=>false};
  for(let i=-11;i<=11;i++)assert.equal(bankBlocked(route,r.point(bridge.x+i,bridge.f),true),false);
  assert.ok(bankBlocked(route,r.point(bridge.x,bridge.f+3),true));
  for(const b of r.solids.slice(1))assert.ok(bankBlocked(route,r.point(b.x,b.f),true));
});

test('134 · Đáy thấp hơn triều, đi qua ranh ô không nhảy cao độ và cầu thông',()=>{
  const run=careerRun({...initialProfile(),vehicle:'vf3',owned:['vf3']});
  for(const r of regions.filter(r=>r.sea||r.bridge)){
    Object.assign(run.car,{x:r.x,z:r.z,yaw:r.yaw,speed:0});
    advanceDat(run,{weather:'clear'},1/30);
    const {route}=run;
    const datum=route.heightAt(r.x,r.z);
    for(const edge of [32,64,128]){
      const sample=d=>r.bridge?r.point(d,54):r.point(48,d);
      const levels=[edge-.01,edge+.01].map(d=>{
        const p=sample(d);
        return route.terrainAt(p.x,p.z);
      });
      assert.ok(Math.abs(levels[0]-levels[1])<.05,r.id);
      assert.ok(levels[0]<datum-1.35+tide(120),r.id);
    }
    if(r.bridge)assert.equal(bankBlocked(route,r.point(0,54)),false);
    if(r.sea){
      // The second road at qn crosses the water at f=0, not at f=-15.
      assert.equal(bankBlocked(route,r.point(19,-15),true),true,r.id);
      if(r.id==='qn')assert.equal(bankBlocked(route,r.point(19,0),true),false);
    }
  }
});

test('135 · Bốn tuyến giữ vé và xe qua tải lại ở từng chặng, đi từ bến vào đảo',async()=>{
 const {coastSnapshot,restoreCoast}=await import('../src/game/coastal-save.js');
 const {passagePin,atLanding}=await import('../src/game/coast.js');
 const {places}=await import('../src/game/atlas.js');
 const {walk}=await import('../src/game/on-foot.js');
 const {route}=careerRun({...initialProfile(),vehicle:'vf3',owned:['vf3']});
 for(const r of regions.filter(r=>routes[r.id])){
   const parked=r.point(1.7,5),destination=places[routes[r.id][0]];
   let car={...parked,yaw:r.yaw,onFoot:{...dockPoint(r),yaw:r.yaw}};
   const reload=()=>{
     const raw=coastSnapshot(car);
     car={};
     assert.ok(restoreCoast(car,raw,0),r.id);
     assert.equal(car.coastalTrip.bags,2);
     assert.deepEqual([car.x,car.z],[parked.x,parked.z]);
   };
   embark(car);
   car.coastalTrip.bags=2;
   reload();
   car.coastalTrip.phase='out';
   sail(car,11);reload();
   assert.ok(Math.abs(passagePin(car.coastalTrip).x-(places[r.id].x+destination.x)/2)<1e-6);
   sail(car,11);reload();
   assert.equal(passagePin(car.coastalTrip).y,destination.y);
   assert.ok(atLanding(car.coastalTrip,car.onFoot));
   for(let j=0;j<410;j++)walk(route,car,{throttle:1},1/30);
   assert.ok(r.local(car.onFoot).x>181,r.id);
   reload();
   assert.ok(!atLanding(car.coastalTrip,car.onFoot));
   for(let j=0;j<410;j++)walk(route,car,{brake:1},1/30);
   assert.ok(atLanding(car.coastalTrip,car.onFoot));
   Object.assign(car.coastalTrip,{elapsed:0,phase:'return'});
   sail(car,8);reload();sail(car,14);
   assert.equal(coastSnapshot(car),null);
   assert.equal(car.onFoot.x,dockPoint(r).x);
   assert.match(car.notice,/2 kiện/);
 }
 assert.equal(restoreCoast({},'{"id":"hl","phase":"island"}',0),false);
});
