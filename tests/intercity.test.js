import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceDat} from '../src/dat.js';
import {datPoint} from '../src/dat-geometry.js';
import {careerRun,initialProfile} from '../src/game/career.js';
import {navigate,roadGraph,snapDestination} from '../src/game/navigation.js';
import {corridors,destinations as towns,regionAt,truckCuts,junctions,signs} from '../src/game/intercity.js';
import {gpsDriver,updateGPSRoute} from '../src/game/gps-driver.js';
import {savePosition,restorePosition} from '../src/game/world-position.js';

const profile={...initialProfile(),vehicle:'xforce',owned:['xforce']};
const run=careerRun(profile),graph=roadGraph(run.route);

test('25 mainland anchors and rest loops have a return route',()=>{
  assert.equal(Object.keys(towns).length,25);
  for(const [id,p] of Object.entries(towns)){
    assert.equal(regionAt(p),id);
    if(id==='bn')continue;
    const road=snapDestination(graph,p),origin=snapDestination(graph,towns.bn);
    const out=navigate(graph,origin,road),back=navigate(graph,road,origin);
    assert.ok(out?.metres>0&&Math.abs(out.metres-back.metres)<.01,id);
  }
  for(const s of junctions)assert.ok(navigate(graph,s.stop,towns.hn)?.metres>0);
  for(const p of new Set(graph.flat()))assert.ok(p.links.size>=2);
  assert.ok(signs.some(s=>s.restricted)&&signs.some(s=>s.text.includes('Quay đầu')));
});

test('flood, closure, heavy truck and wrong turn change the active route',()=>{
  const road=corridors.find(r=>r.worldId==='vn/nb/vinh');
  const stop=datPoint(road,road.length*.45);
  const direct=navigate(graph,towns.nb,towns.vinh);
  for(const closed of [true,false]){
    const plan=navigate(graph,towns.nb,towns.vinh,{stop,name:'Sự cố',closed,span:14});
    assert.equal(plan.detour,'Sự cố');
    assert.ok(plan.metres>direct.metres);
  }
  assert.ok(navigate(graph,towns.ha,towns.tn,null,truckCuts).detour);
  const driver=gpsDriver(direct,towns.vinh);
  const off=datPoint(corridors.find(r=>r.worldId==='vn/nb/vinh/bypass'),500);
  const roadGps=navigate(graph,off,towns.vinh);
  updateGPSRoute(driver,{waypoint:towns.vinh,roadGps});
  assert.ok(Math.hypot(driver.path[0].x-off.x,driver.path[0].z-off.z)<1);
});

test('stream and resume north, central, highlands and southern anchors both ways',()=>{
  const storage={setItem(k,v){this.value=v},getItem(){return this.value}};
  const ids=['bn','hn','nb','vinh','pn','hue','hv','dn','ha','tn','dl','sg','mt','ct','cm'];
  for(const id of [...ids,...ids.reverse()]){
    const {car}=run;
    Object.assign(car,towns[id],{speed:0,gear:'P',yaw:0});
    advanceDat(run,{weather:'clear'},1/30);
    assert.equal(run.surface,'paved',id);
    assert.equal(regionAt(car),id);
    run.worldDestination='sg';
    assert.ok(savePosition(storage,null,run,profile),id);
    car.x=0;
    assert.ok(restorePosition(storage,null,run,profile));
    assert.equal(run.homeDestination.cityId,'sg');
    assert.ok(Math.abs(car.x-towns[id].x)<.01);
  }
});

import {pumpPosition,atPump} from '../src/game/fuel.js';
import {clearForPlayer} from '../src/game/on-foot.js';

test('29 · Cả hai cửa trạm liền đường, quầy đi bộ được và có chỗ đỗ cạnh trụ',()=>{
  assert.equal(junctions.length,28);
  const trip=careerRun(profile),{car}=trip;
  for(const j of junctions){
    Object.assign(car,j.stop,{yaw:-j.angle-Math.PI/2,speed:0,onFoot:null});
    advanceDat(trip,{weather:'clear'},1/30);
    const route=trip.route;
    const site=route.places.find(p=>p.id===j.id+'/energy');
    assert.ok(site?.layBy,j.id);
    const spur=corridors.find(e=>e.worldId===j.id);
    for(let m=0;m<=spur.length;m++)assert.ok(route.pavement(datPoint(spur,m)),j.id);
    const parent=corridors.find(e=>e.worldId===j.id.slice(0,-5));
    for(const p of [spur.points[0],spur.points.at(-1)]){
      const q=snapDestination(roadGraph({main:parent,sideRoads:[]}),p);
      assert.ok(q&&Math.hypot(q.x-p.x,q.z-p.z)<.01,j.id);
    }
    const park=pumpPosition(site,0,1.7);
    assert.ok(atPump(site,park)&&!route.inBay?.(park),j.id);
    car.onFoot={...pumpPosition(site,0,6),yaw:car.yaw};
    assert.ok(clearForPlayer(route,car,car.onFoot),j.id);
  }
});

test('29 · Tấp phải cả hai chiều và bỏ qua kết quả GPS đã tụt xa sau xe',()=>{
  for(const sign of [1,-1]){
    const goal={x:sign*100,z:0,cityId:'hn'};
    const driver=gpsDriver({points:[{x:0,z:0},goal]},goal);
    assert.ok(driver.path.at(-1).z*sign>=2);
    assert.equal(goal.z,0);
    driver.car={x:sign*60,z:0};
    const path=driver.path;
    updateGPSRoute(driver,{waypoint:goal,roadGps:{points:[{x:0,z:20},goal]}});
    assert.equal(driver.path,path);
    driver.car={x:0,z:20};
    updateGPSRoute(driver,{waypoint:goal,roadGps:{points:[{x:0,z:20},goal]}});
    assert.equal(driver.path[0].z,20);
  }
});

test('29 · Giá xăng và trụ không đè lên đường tránh Phong Nha, giữ xe nền qua ranh giới',()=>{
  const trip=careerRun(profile),{car}=trip;
  Object.assign(car,{x:1474.89,z:9679.31,speed:0,trafficQuality:'normal'});
  advanceDat(trip,{weather:'clear'},1/30);
  const near=trip.route.places.filter(p=>p.kind==='energy'&&Math.hypot(p.x-car.x,p.z-car.z)<300);
  for(const p of near)for(const o of p.obstacles){
    assert.ok(!trip.route.pavement(o,{margin:1}),p.id);
  }
  const fleet=car.blockCars.filter(b=>b.national);
  assert.ok(fleet.length>0);
  const road=corridors.find(r=>r.worldId==='vn/hue/pn');
  const closest=road.points.reduce((a,b)=>Math.hypot(a.x-car.x,a.z-car.z)<Math.hypot(b.x-car.x,b.z-car.z)?a:b);
  const previous=trip.route.frontier;
  Object.assign(car,datPoint(road,closest.at-430));
  advanceDat(trip,{weather:'clear'},1/30);
  assert.notEqual(trip.route.frontier,previous);
  assert.ok(car.blockCars.some(b=>fleet.includes(b)));
});

test('Hà Nội – Ninh Bình keeps both lanes above the western seabed',()=>{
  const road=corridors.find(r=>r.worldId==='vn/hn/nb');
  for(const side of [-1,0,1]){
    for(let at=130;at<=205;at+=2){
      const {x,z}=datPoint(road,at,side*(road.width-.2));
      assert.ok(run.route.heightAt(x,z)>=0,[at,side].join('/'));
    }
  }
  const p=datPoint(road,155,1.5);
  assert.ok(run.route.heightAt(p.x,p.z)>.1);
  assert.ok(run.route.terrainAt(p.x,p.z)<0);
});
