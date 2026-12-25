import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hubs,corridors} from '../src/game/intercity.js';
import {townLots,townSites,inTown} from '../src/game/towns.js';
import {locationOnPath} from '../src/exam-layout.js';
import {bank,regions} from '../src/game/landscapes.js';
import {careerRun,initialProfile} from '../src/game/career.js';
import {advanceDat} from '../src/dat.js';
import {roadGraph,navigate,snapDestination} from '../src/game/navigation.js';
import {bikeDriver,driveBikeGPS,updateGPSRoute} from '../src/game/gps-driver.js';
import {activities} from '../src/game/neighbors.js';
import {generateDatExploration} from '../src/dat.js';
import {congregationSize} from '../src/game/congregation.js';

test('Phố tỉnh · có nhà mặt phố, không lấn đường, không đứng dưới nước hoặc chồng nhau',()=>{
  let total=0;
  for(const hub of hubs){
    const lots=townLots(hub.id),region=regions.find(r=>r.id===hub.id);
    total+=lots.length;
    if(hub.id!=='hv')assert.ok(lots.length>=10,hub.id+' '+lots.length);
    for(const [i,o] of lots.entries()){
      for(const road of corridors){
        const [l,r,t,b]=road.bounds;
        if(o.x<l-20||o.x>r+20||o.z<t-20||o.z>b+20)continue;
        assert.ok(locationOnPath(road,o).distance>road.width+4,hub.id+' '+road.worldId);
      }
      const q=region.local(o);
      if(Math.hypot(q.x,q.f)<440)assert.ok(bank(region,q.x,q.f)>=9);
      for(const p of lots.slice(i+1))assert.ok(Math.hypot(p.x-o.x,p.z-o.z)>=11.4);
    }
  }
  assert.ok(total>700);
  assert.equal(inTown(hubs[0]),true);
  assert.equal(inTown({x:0,z:-9000}),false);
});

test('Phố tỉnh · vào Huế có nhà, vỉa hè, người đi bộ và xe',()=>{
  const run=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']}),{car}=run;
  const hue=hubs.find(h=>h.id==='hue');
  Object.assign(car,{x:hue.x+30,z:hue.z,speed:0,trafficQuality:'normal'});
  car.datStartedAt=Date.UTC(2026,11,25,10);
  for(let i=0;i<20;i++)advanceDat(run,{weather:'clear'},.05);
  assert.ok(run.route.objects.filter(o=>o.town==='hue'&&o.kind==='building').length>30);
  assert.ok(run.route.townSites.length>10);
  assert.ok(car.neighbors.some(n=>n.site.street));
  assert.ok(car.blockCars.length>3);
  for(const o of run.route.objects.filter(o=>o.town==='hue'))assert.ok(!run.route.pavement(o,{margin:3}));
  assert.equal(car.roadLimit<=50,true);
});

test('Vỉa hè đông giờ cao điểm, vắng ban đêm',()=>{
  const site={...townSites(townLots('hue'))[0],rank:0},count=h=>activities(site,h,'clear').length;
  assert.ok(count(17)>count(14));
  assert.equal(count(2),0);
  assert.ok(activities(site,17,'rain').length<count(17));
});

test('Đô thị có nhiều xe hơn đường ngoài phố',()=>{
  const route=generateDatExploration('vdo3',['city','industry','plains','coast']);
  const density=s=>route.trafficPlan.filter(b=>b.at>=s.at&&b.at<s.at+s.route.main.length).length/s.route.main.length;
  const city=route.sectors.filter(s=>s.route.biome==='city'),rural=route.sectors.filter(s=>s.route.biome==='plains');
  for(const a of city)for(const b of rural)assert.ok(density(a)>1.3*density(b));
});

for(const vehicle of ['dat-city-bike','dat-scooter'])test('Tự lái xe hai bánh tới nhà thờ · '+vehicle,()=>{
  const run=careerRun({...initialProfile(),vehicle,owned:[vehicle]}),{car}=run,p=car.onFoot;
  car.trafficQuality='normal';car.datStartedAt=Date.UTC(2026,11,25,2);
  const graph=roadGraph(run.route),goal=snapDestination(graph,run.route.churches[0].stop);
  let plan=navigate(graph,p,goal),key='';
  const driver=bikeDriver({...plan,origin:{x:p.x,z:p.z}},goal,p);
  let time=0;
  while(time<420&&!driver.done){
    const next=Math.floor(p.x/4)+','+Math.floor(p.z/4);
    if(next!==key){key=next;plan=navigate(graph,p,goal)}
    const input={weather:'clear'};
    updateGPSRoute(driver,{waypoint:goal,roadGps:plan});
    driveBikeGPS(driver,run,input,1/30);
    advanceDat(run,input,1/30);
    time+=1/30;
  }
  assert.ok(driver.arrived,'time '+time);
  assert.ok(Math.hypot(p.x-goal.x,p.z-goal.z)<3);
  assert.equal(car.notice,'Đã tới điểm GPS');
});

test('Người chơi chạm điều khiển thì xe đạp dừng tự lái',()=>{
  const run=careerRun(initialProfile()),p=run.car.onFoot;
  const goal={x:p.x+40,z:p.z};
  const driver=bikeDriver({points:[{x:p.x,z:p.z},goal]},goal,p);
  driveBikeGPS(driver,run,{left:true},1/60);
  assert.ok(driver.done);
});

test('Nhà thờ đông hơn vào Chúa nhật và lễ lớn, máy yếu giảm số người',()=>{
  const site={duration:234};
  const weekday=congregationSize(site,{title:'Thường niên'}),sunday=congregationSize(site,{sun:true}),feast=congregationSize(site,{title:'Chúa Giáng sinh'});
  assert.ok(weekday>=20&&sunday>weekday&&feast===sunday);
  assert.ok(congregationSize(site,{sun:true},'low')<weekday);
  assert.equal(congregationSize(site,{sun:true},'off'),0);
});

test('Bản đồ nhỏ hiện giờ và danh sách địa điểm có nút tự lái',()=>{
  const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
  assert.match(read('dat-map.jsx'),/aria-label="Giờ trong game"/);
  assert.match(read('journey-book.jsx'),/Tự lái đến/);
});
