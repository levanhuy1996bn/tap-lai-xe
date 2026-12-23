import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {careerRun,parkingHint,fleet} from '../src/game/career.js';
import {navigate,roadGraph} from '../src/game/navigation.js';
import {datPoint} from '../src/dat-geometry.js';
import {rectangleFootprint,carFootprint,overlapsFootprint} from '../src/driving.js';
import {driveGPS,gpsDriver,updateGPSRoute} from '../src/game/gps-driver.js';
import {advanceDat} from '../src/dat.js';
import {snowStop} from '../src/game/winter.js';

function simulate(run,goal){
  const {car}=run;
  car.datStartedAt=Date.UTC(2026,11,24,2);
  car.trafficQuality='normal';
  const driver=gpsDriver(navigate(roadGraph(run.route),car,goal),goal);
  for(let i=0;i<5100&&!driver.done;i++){
    const input={weather:'snow',progressiveSteering:true};
    driveGPS(driver,run,input,1/30);
    advanceDat(run,input,1/30);
  }
  assert.ok(driver.done&&driver.arrived,car.notice);
  assert.ok(car.handbrake&&Math.abs(car.speed)<.1);
  assert.ok(Math.hypot(car.x-goal.x,car.z-goal.z)<4);
  assert.equal(car.damage,0);
}

test('GPS từ vị trí quay ngược đến sân tuyết có giao thông',()=>{
  simulate(careerRun(legacyProfile()),snowStop);
});
test('Tự lái đến điểm giao đơn bưu kiện, không tự nhận thưởng',()=>{
  const active={kind:'parcel',status:'picked_up',start:0,end:1};
  const run=careerRun({...legacyProfile(),active});
  simulate(run,run.drop);
  assert.equal(active.status,'picked_up');
});
test('Tự lái đón taxi đúng bên và đúng hướng ô đỗ',()=>{
  const run=careerRun({...legacyProfile(),active:{kind:'taxi',status:'accepted',start:0,end:1}});
  simulate(run,run.pickupBay);
  assert.equal(parkingHint(run.car,run.pickupBay),'');
});
test('Nhấn ga, phanh hoặc đánh lái trả điều khiển ngay',()=>{
  for(const key of ['throttle','brake','left','right']){
    const driver={},input={[key]:true};
    driveGPS(driver,{car:{vehicle:{}}},input,1/120);
    assert.equal(driver.done,true);
    assert.deepEqual(input,{[key]:true});
  }
});

function approach(dir=1){
  const run=careerRun(legacyProfile()),{route,car}=run;
  const j=route.junctions[0],line=dir===1?j.stopAt:j.reverseStopAt;
  const start=datPoint(route.main,line-dir*27,dir*1.55);
  Object.assign(car,{x:start.x,z:start.z,yaw:-dir*Math.PI/2-start.angle,
    datClock:13-j.phaseOffset,trafficQuality:'off',speed:8,gear:'D',handbrake:false,engineOn:true});
  const points=Array.from({length:18},(_,i)=>datPoint(route.main,line+dir*(4*i-27)));
  const driver=gpsDriver({points},points.at(-1));
  function step(){
    const input={weather:'rain'};
    driveGPS(driver,run,input,1/30);
    advanceDat(run,input,1/30);
  }
  return {run,car,driver,j,line,step};
}

for(const dir of [1,-1])test('Chờ hết pha đỏ, không về P và tự đi khi xanh, hướng '+dir,()=>{
  const {car,driver,line,step}=approach(dir);
  for(let i=0;i<565;i++){
    step();
    assert.ok((line-car.rules.frontAt)*dir>0);
    assert.ok(!driver.done&&!car.handbrake&&car.gear==='D');
  }
  assert.ok(Math.abs(car.speed)<.05);
  assert.match(car.notice,/đèn xanh/);
  for(let i=0;i<100;i++)step();
  assert.ok((car.rules.frontAt-line)*dir>0);
  assert.ok(!car.reports?.includes('red'));
});

test('Dừng trước rào chắn, chờ hơn 14 giây rồi đi tiếp khi dỡ rào',()=>{
  const {car,run,step,driver}=approach();
  const x=car.x-18*Math.sin(car.yaw),z=car.z-18*Math.cos(car.yaw);
  const barrier={x,z,name:'Rào thử',footprint:rectangleFootprint(x,z,-car.yaw,5,.6)};
  run.route.objects.push(barrier);
  try{
    for(let i=0;i<620;i++)step();
    assert.ok(!run.blockedBy&&!driver.done&&!car.handbrake&&car.gear==='D');
    assert.equal(car.damage,0);
    assert.ok(Math.abs(car.speed)<.05&&Math.hypot(car.x-x,car.z-z)>3.8);
    assert.match(car.notice,/đường trống/);
  }finally{run.route.objects.pop()}
  run.blockedBy=barrier;
  step();
  assert.ok(!driver.done&&!car.handbrake);
  for(let i=0;i<100;i++)step();
  assert.ok(car.speed>1&&!run.blockedBy);
});

test('GPS chờ đường đóng và nhận tuyến tránh mà không hủy chuyến',()=>{
  const {driver,run,car}=approach();
  const waypoint=driver.goal;
  updateGPSRoute(driver,{waypoint,roadGps:null});
  const input={};
  driveGPS(driver,run,input,1/30);
  assert.ok(input.brake&&!driver.stop&&!driver.done);
  const via={x:car.x+5,z:car.z+10};
  updateGPSRoute(driver,{waypoint,roadGps:{points:[car,via,waypoint],detour:'Công trường'}});
  assert.ok(!driver.routeBlocked&&driver.path[1].z===via.z);
});

test('Đường nhánh theo đèn riêng, không theo màu đèn đường chính',()=>{
  const {run,car,j}=approach();
  const start=datPoint(run.route.main,j.at,j.width+1-car.vehicle.body.front+1);
  const end=datPoint(run.route.main,j.at,-24);
  Object.assign(car,{x:start.x,z:start.z,yaw:-start.angle,speed:0});
  const driver=gpsDriver({points:[start,end]},end);
  for(const [phase,stop] of [[4,true],[23,false],[29,true]]){
    car.datClock=phase-j.phaseOffset;
    const input={};
    driveGPS(driver,run,input,1/30);
    assert.equal(input.brake,stop);
    assert.equal(input.throttle,!stop);
    assert.ok(!driver.done&&!car.handbrake);
  }
});

test('Nhường người đi bộ có pose và tiếp tục khi họ qua đường',()=>{
  const {run,car,driver}=approach();
  car.speed=0;
  const pose={x:car.x-4*Math.sin(car.yaw),z:car.z-4*Math.cos(car.yaw)};
  car.datWalkers=new Map([[1,{pose}]]);
  const input={};
  driveGPS(driver,run,input,1/30);
  assert.ok(input.brake&&!input.throttle&&!car.handbrake);
  pose.z+=6;
  const next={};
  driveGPS(driver,run,next,1/30);
  assert.ok(next.throttle&&!next.brake&&!driver.done);
});

test('Va chạm bất ngờ không kết thúc GPS hoặc tự cài P',()=>{
  const {car,run,step,driver}=approach();
  car.speed=4;
  const at=-car.vehicle.body.front+.31;
  const x=car.x-at*Math.sin(car.yaw),z=car.z-at*Math.cos(car.yaw);
  const barrier={x,z,name:'Rào thử',footprint:rectangleFootprint(x,z,-car.yaw,5,.6)};
  run.route.objects.push(barrier);
  try{
    step();
    assert.equal(run.blockedBy,barrier);
    for(let i=0;i<90;i++)step();
    assert.ok(!driver.done&&!car.handbrake&&car.gear==='D');
    assert.ok(Math.abs(car.speed)<.05);
  }finally{run.route.objects.pop()}
  for(let i=0;i<60;i++)step();
  assert.ok(!driver.done&&car.speed>1&&!run.blockedBy);
});

for(const outer of [false,true])
for(const lane of ['trống','có xe','xe áp sát từ sau'])test('Tự né rào '+(outer?'trái':'phải')+' và về làn cũ, làn bên '+lane,()=>{
  const occupied=lane!=='trống',rear=lane==='xe áp sát từ sau';
  const run=careerRun(legacyProfile());
  const {route,car}=run;
  const current=outer?4.8:1.55,adjacent=outer?1.55:4.8;
  const start=datPoint(route.main,140,current);
  Object.assign(car,{x:start.x,z:start.z,yaw:-Math.PI/2-start.angle,
    trafficQuality:'off',speed:7,gear:'D',handbrake:false,engineOn:true});
  const points=Array.from({length:18},(_,i)=>datPoint(route.main,140+4*i));
  const driver=gpsDriver({points},points.at(-1));
  const mid=datPoint(route.main,162,current);
  const barrier={...mid,footprint:rectangleFootprint(mid.x,mid.z,mid.angle,.6,2)};
  route.objects.push(barrier);
  const other=datPoint(route.main,rear?128:154,adjacent);
  const signals=[];
  const right=datPoint(route.main,162,7.45);
  if(outer)route.objects.push({footprint:rectangleFootprint(right.x,right.z,right.angle,4,1.6)});
  let max=0;
  try{
    for(let i=0;i<540;i++){
      if(occupied&&i<150)car.blockCars=[{visible:true,speed:rear?16:0,yaw:-Math.PI/2-other.angle,footprint:rectangleFootprint(other.x,other.z,other.angle,4,2)}];
      else car.blockCars=[];
      const input={};
      driveGPS(driver,run,input,1/30);
      car.blockCars=[];
      advanceDat(run,input,1/30);
      if(occupied&&i===149)assert.ok(!driver.bypass&&car.speed<.1,'wait '+car.speed);
      if(driver.indicator!==signals.at(-1))signals.push(driver.indicator);
      if(occupied&&i<150)assert.equal(driver.indicator,null);
      assert.ok(car.rules.offset>0);
      max=Math.max(max,(outer?-1:1)*(car.rules.offset-current));
      assert.ok(!run.blockedBy&&!driver.done,'blocked '+car.rules.at+' '+car.rules.offset);
      if(car.rules.at>187)break;
    }
    assert.ok(max>2.6&&car.rules.at>187&&Math.abs(car.rules.offset-current)<.45,
      JSON.stringify([max,car.rules.at,car.rules.offset,car.notice,driver.bypass]));
    assert.deepEqual(signals.filter(Boolean),outer?['left','right']:['right','left']);
    assert.equal(driver.indicator,null);
    assert.equal(car.damage,0);
  }finally{if(outer)route.objects.pop();route.objects.pop()}
});

function passingTrial(model,scenario='clear'){
  const run=careerRun(legacyProfile()),{car,route}=run;
  const start=635;
  const vehicle=fleet.find(v=>v.id===model);
  const lead={vehicle,speed:2.4,visible:true,at:start+23};
  function place(v,station,lane){
    const point=datPoint(route.main,station,lane);
    Object.assign(v,point,{yaw:-Math.PI/2-point.angle});
    v.footprint=carFootprint(v);
  }
  place(car,start,4.8);
  Object.assign(car,{trafficQuality:'off',speed:7,gear:'D',handbrake:false,engineOn:true});
  const points=Array.from({length:32},(_,i)=>datPoint(route.main,start+4*i));
  const driver=gpsDriver({points},points.at(-1));
  const signals=[];
  let min=Infinity,peak=0;
  for(let i=0;i<510;i++){
    place(lead,lead.at+lead.speed/30,4.8);
    lead.visible=true;
    lead.inQueue=scenario==='queue';
    const nearby=[lead];
    if(scenario==='rear'||scenario==='cancel'&&signals.includes('left')){
      const other={vehicle,speed:16,visible:true};
      place(other,(car.rules?.at??start)-15,1.55);
      nearby.push(other);
    }
    if(scenario==='merge'&&car.rules?.at>678){
      const other={vehicle,speed:7,visible:true};
      place(other,car.rules.at-3,4.8);
      nearby.push(other);
    }
    if(scenario==='faster'&&signals.includes('left'))lead.speed=9;
    car.datTraffic=nearby;
    const input={weather:'clear'};
    driveGPS(driver,run,input,1/30);
    if(signals.at(-1)!==driver.indicator)signals.push(driver.indicator);
    for(const bot of nearby)assert.ok(!overlapsFootprint(carFootprint(car),bot.footprint));
    car.datTraffic=[];
    advanceDat(run,input,1/30);
    peak=Math.max(peak,car.speed);
    min=Math.min(min,car.rules.offset);
    if(car.rules.at>728)break;
  }
  return {signals:signals.filter(Boolean),min,offset:car.rules.offset,at:car.rules.at,other:lead.at,peak,damage:car.damage};
}
for(const model of ['xforce','coach','truck-c1'])test('94 · Vượt '+model+' rồi nhập lại làn',()=>{
  const r=passingTrial(model);
  assert.ok(r.min<2&&r.offset>4.3&&r.at>r.other&&r.damage===0,JSON.stringify(r));
  assert.deepEqual(r.signals,['left','right']);
  assert.ok(r.peak*3.6<=50);
});

for(const scenario of ['queue','rear','cancel','faster'])test('94 · Giữ làn khi '+scenario,()=>{
  const r=passingTrial('xforce',scenario);
  assert.ok(r.min>4.2&&r.damage===0,JSON.stringify(r));
  assert.deepEqual(r.signals,['cancel','faster'].includes(scenario)?['left']:[]);
});

test('94 · Không ép nhập lại khi có xe chen vào làn cũ',()=>{
  const r=passingTrial('xforce','merge');
  assert.ok(r.offset<2&&r.damage===0,JSON.stringify(r));
  assert.deepEqual(r.signals,['left']);
});
