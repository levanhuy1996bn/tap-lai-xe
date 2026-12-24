import test from 'node:test';
import assert from 'node:assert/strict';
import {places,edges,path,itinerary,fold,stop,restore,tours,bill,roomChange,roomRate} from '../src/game/atlas.js';
import {passage,travelFrame} from '../src/game/atlas-motion.js';
import {atlasLand,landmarks,sectionWindow} from '../src/atlas-land.js';
import {mapView} from '../src/game/minimap.js';

test('Tìm kiếm không dấu và vé theo phương tiện, ô tô không vượt biển',()=>{
 assert.equal(fold('  Đèo Mã Pí Lèng'), 'deo ma pi leng');
 for(const id of Object.keys(places)){
   assert.ok(path('hn',id));
   assert.ok(path(id,'hn'));
 }
 for(const id of ['cb','pq','cd'])assert.equal(path('hn',id,'road'),null);
 assert.equal(path('sg','pq','air')[0].mode,'air');
 assert.equal(path('rg','pq','sea')[0].mode,'sea');
 assert.equal(path('hn','nb','rail')[0].mode,'rail');
 assert.ok(path('hn','nb','auto',['road-hn-nb']).every(l=>l.id!=='road-hn-nb'));
 assert.equal(stop('nb','Tràng An').mode,'row');
 assert.equal(stop('nb','Bái Đính').mode,'walk');
 assert.equal(stop('hn','Cầu Thê Húc').mode,'walk');
});

test('Khôi phục đúng mã chặng, bỏ dữ liệu hỏng và đứt tuyến',()=>{
 const legs=itinerary(['hn','nb','hl']);
 const saved={legs,index:1,progress:.65};
 assert.deepEqual(restore(JSON.parse(JSON.stringify(saved))),saved);
 for(const bad of [null,{}, {...saved,legs:[legs[0],legs.at(-1)]},{...saved,progress:NaN},{...saved,index:99},
  {...saved,legs:[null,null]}, {...saved,legs:[{},{}]}])assert.equal(restore(bad),null);
});

test('Tự đi, nghỉ chân và chuyển vùng qua mọi tuyến và điểm tham quan',()=>{
 for(const leg of [...edges,...Object.values(places).flatMap(p=>p.items.map(item=>stop(p.id,item)))]){
  const r=passage(leg),m={s:0,offset:0,speed:0,stamina:100};
  for(let k=0;k<2400&&m.s<r.length;k++){
   if(!m.stamina)m.stamina=100;
   travelFrame(r,m,{},.05,true,'fog');
   assert.ok(Number.isFinite(r.turn(m.s)+r.height(m.s)+r.heading(m.s)));
   assert.ok(Math.abs(m.offset)<r.width/2);
  }
  assert.equal(m.s,r.length,leg.id);
  assert.equal(m.speed,0);
 }
});

test('Hình học mẫu không có tọa độ vô hạn',()=>{
 for(const leg of [stop('nb','Tràng An'),stop('sp','Fansipan'),...Object.values(places).flatMap(p=>p.items.filter(item=>item.includes('Cầu')).map(item=>stop(p.id,item))),stop('nb','Bái Đính'),stop('ha','Phố đèn lồng'),...itinerary(['hn','nb'])]){
  const r=passage(leg);
  for(const g of [atlasLand(r),landmarks(r,true)]){
   if(!g)continue;
   assert.ok(g.attributes.position.count>0);
   assert.ok(g.attributes.position.array.every(Number.isFinite));
   g.userData.leaves?.dispose();g.dispose();
  }
 }
});
test('Điểm ngoài màn hình phải nằm bên trong vành bản đồ tròn',()=>{
 for(let i=0;i<64;i++){
  const {pin,anchorY}=mapView(0,0,i/10,1,264,264);
  const [x,y]=pin({x:450,z:-990},12);
  assert.ok(Math.hypot(x,y+anchorY-132)<=120.00001);
 }
});

test('Nối chặng và khôi phục thời tiết, sức đi bộ',()=>{
 for(const [,legs] of tours)for(let index=0;index<legs.length;index++){
   const saved={legs,index,progress:.5,night:true,weather:'fog',stamina:0};
   assert.deepEqual(restore(JSON.parse(JSON.stringify(saved))),saved);
 }
 assert.equal(path('nb','hl','road')[0].to,'hp');
});

test('Phòng mô phỏng chỉ hoàn một lần, chỉ nhận khi đến và khôi phục từ mã chặng',()=>{
 const trip={legs:path('hn','nb'),index:0,progress:.4};
 const booked=roomChange(trip,'book');
 assert.equal(roomChange(booked,'book'),booked);
 assert.equal(roomChange(booked,'stay'),booked);
 const cancelled=roomChange(booked,'cancel');
 assert.equal(roomChange(cancelled,'cancel'),cancelled);
 assert.equal(bill(cancelled).total,bill(trip).total);
 const used=roomChange({...booked,progress:1,night:true},'stay');
 assert.equal(used.night,false);
 assert.equal(roomChange(used,'cancel'),used);
 assert.equal(bill(restore({...used,nights:1234})).total,bill(trip).total+roomRate);
});

test('Địa hình chia ô giữ đủ tam giác gần xe, có thể quay lại sau đổi tầm nhìn',()=>{
 const r=passage(path('hue','pn','road')[0]);
 const g=landmarks(r,false);
 for(const mesh of [g,g.userData.leaves]){
   const update=sectionWindow(mesh);
   const pos=mesh.attributes.position;
   for(const at of [0,180,r.length,0]){
     update(at,116,15);
     const {start,count}=mesh.drawRange;
     assert.ok(count>0&&count<pos.count);
     assert.equal(count%3,0);
     const ids=mesh.index.array;
     let expected=0,actual=0;
     for(let i=0;i<pos.count;i+=3){
       const station=-pos.getZ(i);
       if(station>=at&&station<=at+116)expected++;
       const sorted=-pos.getZ(ids[i]);
       if(i>=start&&i<start+count&&sorted>=at&&sorted<=at+116)actual++;
     }
     assert.equal(actual,expected);
   }
   mesh.dispose();
 }
});

import {hub,mapUnit,countryZoom,worldPoint,projectWorld,worldView,positionLabel} from '../src/game/world-map.js';
import {islandPoints} from '../src/game/island-points.js';
import {readFileSync} from 'node:fs';

test('Bắc Ninh và toàn quốc dùng chung tọa độ, không làm mất điểm đến khi đổi tỉ lệ',()=>{
 const focus={x:391,z:-113};
 assert.equal(hub.x,places.bn.x);
 assert.equal(hub.y,places.bn.y);
 assert.equal(positionLabel(focus,'Đô thị',[{name:'Khu nhà trọ',x:394,z:-113}]),'Đô thị · Khu nhà trọ · 3 m');
 for(const point of [focus,{x:-420,z:283},{x:2780,z:89}]){
   const local=worldPoint(projectWorld(point));
   assert.ok(Math.hypot(local.x-point.x,local.z-point.z)<1e-6);
 }
 const view=worldView(countryZoom,focus);
 assert.ok(Math.abs(view.h*mapUnit-540)<1e-6);
 assert.ok(path('bn','nb','road').length);
 assert.ok(islandPoints.some(p=>p.name==='Bạch Long Vĩ'));
 for(const group of ['Hoàng Sa','Trường Sa'])assert.ok(islandPoints.some(p=>p.group===group));
 for(const island of islandPoints){
   const p=worldPoint(island);
   assert.ok(Math.abs(p.x-view.x)<view.w/2&&Math.abs(p.z-view.z)<view.h/2,island.name);
 }
});

test('GLB có đủ sáu phần, vật liệu nhúng, mô hình đặt trên mặt đất và có dự phòng',()=>{
 const blob=readFileSync(new URL('../src/valley.glb',import.meta.url));
 assert.equal(blob.toString('ascii',0,4),'glTF');
 assert.equal(blob.readUInt32LE(8),blob.length);
 const json=JSON.parse(blob.toString('utf8',20,20+blob.readUInt32LE(12)));
 for(const name of ['TreeWood','TreeLeaves','KarstRock','KarstForest',...['Home','Loft','Court','Shop','Studio','Garden'].flatMap(k=>['Walls','Gate','Door'].map(s=>k+s))])
   assert.ok(json.nodes.some(n=>n.name===name),name);
 assert.ok(json.images.every(im=>im.bufferView!=null&&!im.uri));
 assert.equal(json.materials.find(m=>m.name==='Canopy').alphaMode,'MASK');
 for(const leg of [path('hn','nb','road')[0],stop('bn','Làng tranh Đông Hồ'),stop('hl','Hòn Trống Mái'),stop('nb','Hang Múa')]){
   const r=passage(leg),sites=[];
   const g=landmarks(r,false,sites);
   assert.ok(sites.length>0);
   assert.ok(sites.every(o=>[o.x,o.y,o.z,o.angle,...o.scale].every(Number.isFinite)));
   if(leg.to==='nb'&&!leg.item)assert.deepEqual(new Set(sites.map(p=>p.kind)),new Set(['Tree','Home','Court','Loft','Shop','Garden','Studio','Karst']));
   g.userData.leaves?.dispose();g.dispose();
   const fallback=landmarks(r,false);
   assert.ok(fallback.attributes.position.count>0);
   fallback.userData.leaves?.dispose();fallback.dispose();
 }
});

test('Đường Bắc Ninh và các tuyến ô tô liên tỉnh đều có lối đi tiếp',async()=>{
 const {careerRun,initialProfile}=await import('../src/game/career.js');
 const {roadGraph}=await import('../src/game/navigation.js');
 const {route}=careerRun(initialProfile());
 const nodes=new Set(roadGraph(route).flat());
 assert.ok(nodes.size>100);
 for(const node of nodes)assert.ok(node.links.size>=2,[node.x,node.z].join(','));
 for(const id of Object.keys(places)){
   const destinations=new Set(edges.filter(e=>e.mode==='road'&&e.from===id).map(e=>e.to));
   if(!['cb','cd','pq'].includes(id))assert.ok(destinations.size>=2,id);
 }
});

test('Nhà dân có lối đi hai chiều qua cổng, sân và cửa riêng',async()=>{
 const {careerRun,initialProfile}=await import('../src/game/career.js');
 const {lots,activeLots,atLot,tallLot}=await import('../src/game/courtyard.js');
 const {clearForPlayer}=await import('../src/game/on-foot.js');
 const {route,car}=careerRun(initialProfile());
 car.onFoot.bike=null;
 const homes=lots(route);
 assert.ok(homes.size>600);
 assert.equal(new Set([...homes.values()].map(h=>h.kind)).size,6);
 for(const lot of homes.values())activeLots.add(lot);
 for(const h of homes.values()){
   const point=z=>({x:h.x-z*h.s*h.scale[2],z:h.z+z*h.c*h.scale[2]});
   const clear=z=>clearForPlayer(route,car,point(z));
   assert.equal(clear(3.46),false);
   assert.equal(atLot(route,point(4.6))?.label,'Mở cổng');
   h.gate=true;
   assert.equal(clear(1.07),false);
   assert.equal(atLot(route,point(2.05))?.label,'Mở cửa nhà');
   h.door=true;
   // The last 40 cm are now occupied by the enclosed staircase.
   if(tallLot(h))assert.equal(clear(-2.4),false);
   for(let z=tallLot(h)?-1.6:-2;z<=5;z+=.1)assert.ok(clear(z),[h.x,h.z,z].join(','));
   assert.equal(atLot(route,point(1.07))?.label,null);
   assert.equal(atLot(route,point(.2))?.label,'Đóng cửa nhà');
   assert.equal(clear(-3.55),false);
   h.gate=h.door=false;
 }
});

test('Cùng phương tiện thì khớp mặt đường, độ cao và tốc độ khi chuyển chặng',async()=>{
 const {corridor,through}=await import('../src/game/atlas-motion.js');
 for(const a of edges)for(const b of edges.filter(e=>e.from===a.to)){
   if(a.mode!==b.mode){assert.equal(through(a,b),false);continue}
   const A=corridor([a,b],0),B=corridor([a,b],1);
   for(const attr of ['turn','height','heading'])assert.ok(Math.abs(A[attr](A.length)-B[attr](0))<1e-6);
   const m={s:A.length-.001,offset:0,speed:8,stamina:100};
   travelFrame(A,m,{},.05,true,'clear');
   assert.equal(m.s,A.length);
   assert.ok(m.speed>7);
 }
});

test('Thăm nhà trên chặng du lịch, lên xuống cầu thang, khép cửa và trở về cổng',async()=>{
 const {prepareVisits,arrive,moveVisitor}=await import('../src/game/atlas-visit.js');
 const {useEntry,tallLot}=await import('../src/game/courtyard.js');
 const kinds=new Set();
 for(const leg of [stop('bn','Làng tranh Đông Hồ'),path('hn','nb','road')[0]]){
   const sites=[],g=landmarks(passage(leg),false,sites);
   const a={};
   const homes=prepareVisits(a,sites);
   assert.ok(homes.length);
   for(const h of homes){
     kinds.add(h.kind);
     const p=arrive(h),step=keys=>moveVisitor(h,p,keys,1/30);
     const run=(keys,n)=>{for(let j=0;j<n;j++)step(keys);return step({})};
     let e=run({KeyW:true},45);
     assert.equal(e.label,'Mở cổng');
     useEntry(e,p);
     e=run({KeyW:true},55);
     assert.equal(e.label,'Mở cửa nhà');
     useEntry(e,p);
     e=run({KeyW:true},65);
     assert.ok(e.z<-.5);
     if(tallLot(h)){
       assert.equal(e.label,'Lên tầng 2');
       useEntry(e,p);
       e=run({},220);
       assert.equal(e.label,'Xuống tầng trệt');
       assert.equal(p.lotLift,3.33);
       useEntry(e,p);
       e=run({},220);
       assert.ok(!p.lotUpper&&!p.lotLift);
     }
     e=run({KeyS:true},130);
     assert.equal(e.label,'Đóng cổng');
     useEntry(e,p);
     assert.equal(h.gate,false);
   }
   g.userData.leaves?.dispose();g.dispose();
 }
 assert.equal(kinds.size,6);
});

test('Cửa ngõ Hà Nội giữ kiểu nhà theo lô và hạ vỉa hè trước cổng',async()=>{
  const {careerRun,initialProfile}=await import('../src/game/career.js');
  const {lots}=await import('../src/game/courtyard.js');
  const {locationOnPath}=await import('../src/exam-layout.js');
  const {datSidewalkClear,DAT_SIDEWALK_WIDTH}=await import('../src/dat-streets.js');
  const {route}=careerRun(initialProfile());
  const road=route.sideRoads.find(r=>r.worldId==='-2/0/z');
  const strips=route.kerbs.filter(k=>k.roadId===road.worldId);
  assert.ok(strips.length>300);
  for(const {sidewalk} of strips)assert.ok(datSidewalkClear(route.pavement,sidewalk,sidewalk.length,DAT_SIDEWALK_WIDTH));
  const homes=r=>[...lots(r).values()].filter(h=>locationOnPath(road,h).distance<19);
  const local=homes(route);
  assert.ok(new Set(local.map(h=>h.kind)).size>=4);
  for(const h of local){
    const {at}=locationOnPath(road,h);
    assert.ok(strips.some(k=>k.lowered&&Math.abs(k.at-at)<1));
  }
  const appearance=h=>[h.x,h.z,h.kind,h.facade];
  assert.deepEqual(homes(careerRun(initialProfile()).route).map(appearance),local.map(appearance));
});
