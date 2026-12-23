import {streetLightLevel} from '../src/dat-clock.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DAT_ROUTES,newDatRun } from '../src/dat.js';
import { path } from '../src/exam-layout.js';
import { advanceDatTraffic,trafficDensity } from '../src/dat-traffic.js';
import { DAT_CARS,DAT_BICYCLES,DAT_MOTORCYCLES } from '../src/dat-vehicle-types.js';
import { overlapsFootprint } from '../src/driving.js';
import { mergeClear,followingSpeed,approachingCrosswalk,blockPriority,motorcycleOffset } from '../src/game/traffic-decisions.js';

const spec=(vehicle,at,speed,cruising=speed,outerLane=true)=>({vehicle,at,speed,cruising,direction:1,outerLane});
function scene(trafficPlan,options={}){
  const route={...DAT_ROUTES[0],main:path('road',null,[[0,0],[620,0]]),width:4.3,wideRoad:false,
    highwayAt:undefined,objects:[],bridges:[],junctions:[],sideRoads:[],townSections:[],trafficPlan,...options};
  const {car}=newDatRun({...route,exploration:false});
  Object.assign(car,{x:0,z:20,datClock:0});
  const step=()=>{car.datClock+=1/60;advanceDatTraffic(route,car,car.x,1/60)};
  return {car,bots:car.datTraffic,step};
}

test('a motorcycle passes a bicycle on its own side and returns',()=>{
  const {bots:[bike,moto],step}=scene([spec(DAT_BICYCLES[0],85,4),spec(DAT_MOTORCYCLES[0],68,7,10)]);
  let shifted=false;
  for(let i=0;i<600;i++){
    step();
    assert.ok(moto.z>moto.vehicle.body.halfWidth);
    assert.ok(!overlapsFootprint(bike.footprint,moto.footprint));
    shifted ||= moto.indicator===-1;
  }
  assert.ok(shifted && moto.at>bike.at+5 && !moto.laneShift);
});

test('divided road pass signals both ways and waits for faster traffic behind',()=>{
  const plans=[spec(DAT_CARS[1],110,6),spec(DAT_CARS[0],85,10,14)];
  const options={wideRoad:true,exploration:true};
  const {bots:[slow,fast],step}=scene(plans,options);
  const signals=new Set();
  for(let i=0;i<960;i++){
    step();
    signals.add(fast.indicator);
    assert.ok(!overlapsFootprint(fast.footprint,slow.footprint));
  }
  assert.ok(signals.has(-1)&&signals.has(1)&&fast.outerLane&&fast.at>slow.at);
  const busy=scene([...plans,spec(DAT_CARS[2],54,18,18,false)],options);
  busy.step();
  assert.equal(busy.bots[1].outerLane,true);
  assert.ok(!mergeClear(-31,10,18,false));
  assert.ok(followingSpeed(10,4,.6)<followingSpeed(10,4,1));
});

test('queue beyond green light holds the stop line until the exit clears',()=>{
  const junction={at:100,stopAt:92,reverseStopAt:108,crossingAt:94,phaseOffset:0,people:[]};
  const {bots:[stopped,follower],step}=scene([spec(DAT_CARS[1],112,0),spec(DAT_CARS[0],75,6,10)],{junctions:[junction]});
  for(let i=0;i<300;i++)step();
  assert.ok(follower.at-follower.vehicle.body.front<=92 && follower.speed<.1);
  stopped.cruising=11;
  for(let i=0;i<300;i++)step();
  assert.ok(follower.at>100);
});

test('pedestrian already on zebra finishes when signal changes',()=>{
  const person={cross:true,delay:0,path:path('walk',null,[[80,-6],[80,6]])};
  const {car,step}=scene([],{junctions:[{at:80,phaseOffset:0,people:[person]}]});
  car.datClock=15;
  const walker=car.datWalkers.get(person);
  step();
  assert.ok(walker.pose);
  car.datClock=23;
  for(let i=0;i<500;i++)step();
  assert.equal(walker.pose,null);
  assert.ok(walker.distance>11);
});

test('a faster car overtakes slow traffic only with an open opposing lane',()=>{
  for(const opposing of [false,true]){
    const plans=[spec(DAT_CARS[1],105,5),spec(DAT_CARS[0],85,9,14)];
    if(opposing)plans.push({...spec(DAT_CARS[2],185,0),direction:-1});
    const {bots:[slow,fast],step}=scene(plans);
    for(let i=0;i<600;i++){
      step();
      assert.ok(!overlapsFootprint(slow.footprint,fast.footprint));
      if(opposing)assert.ok(fast.z>0);
    }
    assert.equal(fast.at>slow.at,!opposing);
  }
});

test('a side road car yields to a pedestrian and continues once clear',async()=>{
  const {advanceBlockCars}=await import('../src/game/block-traffic.js');
  const {car}=scene([]);
  const bot={...spec(DAT_CARS[0],42,6),road:path('block',null,[[0,0],[200,0]]),travel:0,visible:true};
  car.blockCars=[bot];
  car.datWalkers.set('person',{pose:{x:56,z:0,angle:0}});
  for(let i=0;i<240;i++)advanceBlockCars({},car,1/60,false);
  assert.ok(bot.braking && bot.speed===0 && bot.at<53);
  car.datWalkers.clear();
  for(let i=0;i<240;i++)advanceBlockCars({},car,1/60,false);
  assert.ok(bot.at>56);
});

test('a rain queue drains across successive green lights without overlapping',()=>{
  const junction={at:100,stopAt:92,reverseStopAt:108,crossingAt:94,phaseOffset:14,people:[]};
  const plans=Array.from({length:5},(_,i)=>spec(DAT_CARS[0],85-11*i,0,10));
  const {bots,step,car}=scene(plans,{junctions:[junction]});
  car.drivingWeather='rain';
  const cleared=new Set();
  for(let frame=0;frame<60*85;frame++){
    step();
    for(const [i,bot] of bots.entries()){
      if(bot.at>108)cleared.add(bot);
      if(i&&bot.footprint&&bots[i-1].footprint)
        assert.ok(!overlapsFootprint(bot.footprint,bots[i-1].footprint));
    }
  }
  assert.equal(cleared.size,5);
});


test('crosswalk checks the approach in either direction and accounts for rain',()=>{
  const a={x:80,z:-5},b={x:80,z:5};
  const v={x:58,z:2,yaw:-Math.PI/2,speed:10};
  assert.equal(approachingCrosswalk(v,a,b,false),false);
  assert.equal(approachingCrosswalk(v,a,b,true),true);
  assert.equal(approachingCrosswalk({...v,speed:-10},a,b,true),false);
  assert.equal(approachingCrosswalk({...v,x:89,speed:-10},b,a,false),true);
  assert.equal(approachingCrosswalk({...v,z:15},a,b,true),false);
});
test('pedestrian waits for fast approach even during the all-red phase',()=>{
  const person={cross:true,delay:0,path:path('walk',null,[[80,-6],[80,6]])};
  const {car,step}=scene([],{junctions:[{at:80,phaseOffset:0,people:[person]}]});
  Object.assign(car,{datClock:14,x:68,z:1,yaw:-Math.PI/2,speed:10});
  step();
  assert.equal(car.datWalkers.get(person).crossing,null);
  car.speed=0;
  step();
  assert.ok(car.datWalkers.get(person).crossing>0);
});
test('lane change warns first and cancels if rear gap closes',()=>{
  const {step,bots}=scene([spec(DAT_CARS[1],110,6),spec(DAT_CARS[0],85,10,14),spec(DAT_CARS[2],42,10,12,false)],{wideRoad:true,exploration:true});
  const [,fast,rear]=bots;
  step();
  assert.equal(fast.indicator,-1);
  assert.equal(fast.outerLane,true);
  rear.at=73;
  step();
  assert.equal(fast.indicator,0);
  assert.equal(fast.outerLane,true);
});
test('near ties favour the earlier queue and never give both cars priority',()=>{
  const a={id:'a',queuedAt:6},b={id:'b',queuedAt:4};
  assert.equal(blockPriority(a,b,8,9),false);
  assert.equal(blockPriority(b,a,9,8),true);
  assert.equal(blockPriority(a,b,3,8),true);
  assert.equal(blockPriority(b,a,8,3),false);
});
test('motorcycles respect shoulder room and stay centred in rain',()=>{
  const bot={speed:2,densityRank:.9};
  assert.ok(motorcycleOffset(bot,.15,false)>0&&motorcycleOffset(bot,.15,false)<=.15);
  assert.equal(motorcycleOffset(bot,.5,true),0);
  assert.equal(motorcycleOffset({...bot,speed:8},.5,false),0);
});
test('street lights fade at twilight and peak density survives high graphics settings',()=>{
  assert.equal(streetLightLevel(12),0);
  assert.equal(streetLightLevel(0),1);
  assert.ok(streetLightLevel(18)>0&&streetLightLevel(18)<1);
  assert.ok(streetLightLevel(12,.85)>streetLightLevel(12));
  for(const q of ['low','normal','high','ultra'])assert.ok(trafficDensity('city',8,q)>trafficDensity('city',12,q));
});

test('simultaneous side street arrivals both clear without contact',async()=>{
  const {advanceBlockCars}=await import('../src/game/block-traffic.js');
  for(const reverse of [false,true]){
    const {car}=scene([]);
    const cars=['east','south'].map((id,i)=>({
      ...spec(DAT_CARS[0],36,7,8),id,travel:0,visible:true,
      road:path(id,null,i?[[50,-50],[50,150]]:[[0,0],[200,0]])
    }));
    car.blockCars=reverse?cars.reverse():cars;
    let yielded=false;
    for(let i=0;i<600;i++){
      car.datClock+=1/60;
      advanceBlockCars({},car,1/60,false);
      yielded ||= cars.some(bot=>bot.braking);
      assert.ok(!overlapsFootprint(cars[0].footprint,cars[1].footprint));
    }
    assert.ok(yielded);
    assert.ok(cars.every(bot=>bot.at>58),JSON.stringify(cars.map(b=>b.at)));
  }
});

test('a stopped player can be passed on a clear divided road but fog holds the lane',()=>{
 for(const fog of [false,true]){
   const {car,bots:[bot],step}=scene([spec(DAT_CARS[0],80,8,10)],{id:'dual',wideRoad:true,exploration:true});
   Object.assign(car,{x:118,z:4.8,speed:0,yaw:-Math.PI/2,drivingWeather:fog?'fog':'clear'});
   let signalled=false;
   for(let i=0;i<480;i++){
     step();
     signalled ||= bot.indicator===-1;
   }
   assert.equal(signalled,!fog);
   assert.equal(bot.at>car.x,!fog);
 }
});

test('side road yields before the player reaches its lane, then resumes',async()=>{
  const {advanceBlockCars}=await import('../src/game/block-traffic.js');
  for(const reverse of [false,true]){
    const {car}=scene([]);
    const bot={...spec(DAT_CARS[0],40,9),road:path('block',null,[[0,0],[200,0]]),travel:0,visible:true};
    car.blockCars=[bot];
    Object.assign(car,{x:52,z:14,yaw:reverse?Math.PI:0,speed:reverse?-10:10});
    advanceBlockCars({},car,1/60,false);
    assert.ok(bot.braking && bot.speed<9);
    for(let i=0;i<300;i++){
      car.z-=10/60;
      advanceBlockCars({},car,1/60,false);
      if(Math.abs(car.z)<2)assert.ok(bot.at<49);
    }
    assert.ok(bot.at>52 && !bot.braking);
  }
});

test('merge leaves room for a bus behind and longer warning on wet pavement',async()=>{
  const {mergeSpace,signalReady}=await import('../src/game/traffic-decisions.js');
  const bot=spec(DAT_CARS[0],80,10);
  const bus=spec(DAT_CARS.find(v=>v.id==='dat-bus'),61,10);
  assert.ok(mergeSpace(bot,bot,-19,false));
  assert.ok(!mergeSpace(bot,bus,-19,false));
  assert.ok(!mergeSpace(bot,bot,-19,true));
  assert.ok(mergeSpace(bot,bus,-45,true));
  assert.equal(signalReady(bot,1,1,true),false);
  assert.equal(signalReady(bot,1,1.7,true),false);
  assert.equal(signalReady(bot,1,2,true),true);
});

test('pedestrian waits for a narrow bike between sample points, then for its approach',async()=>{
  const {rectangleFootprint}=await import('../src/driving.js');
  const person={cross:true,delay:0,path:path('walk',null,[[80,-8],[80,8]])};
  const {car,step}=scene([],{junctions:[{at:80,phaseOffset:0,people:[person]}]});
  car.datClock=14;
  const walker=car.datWalkers.get(person);
  car.onFoot={x:80,z:1.6,yaw:-Math.PI/2,bike:{vehicle:DAT_BICYCLES[0],speed:0},
    footprint:rectangleFootprint(80,1.6,0,1.8,.6)};
  step();
  assert.equal(walker.crossing,null);
  Object.assign(car.onFoot,{x:72,footprint:rectangleFootprint(72,1.6,0,1.8,.6)});
  car.onFoot.bike.speed=6;
  step();
  assert.equal(walker.crossing,null);
  car.onFoot.bike.speed=0;
  step();
  assert.ok(walker.crossing>0);
});

test('wet pavement keeps a passing car in its lane during the longer warning',()=>{
  for(const wet of [false,true]){
    const {car,bots:[leader,bot],step}=scene([spec(DAT_CARS[1],110,6),spec(DAT_CARS[0],85,10,14)],{wideRoad:true,exploration:true});
    car.roadWet=wet ? .7 : 0;
    for(let i=0;i<48;i++)step();
    assert.equal(bot.outerLane,wet);
    for(let i=0;i<40;i++){
      step();
      assert.ok(!overlapsFootprint(bot.footprint,leader.footprint));
    }
    assert.equal(bot.outerLane,false);
  }
});

test('side street anticipates a ridden bike even when the parked car is far away',async()=>{
  const {advanceBlockCars}=await import('../src/game/block-traffic.js');
  const {rectangleFootprint}=await import('../src/driving.js');
  const {car}=scene([]);
  const bot={...spec(DAT_CARS[0],40,9),road:path('block',null,[[0,0],[200,0]]),travel:0,visible:true};
  car.blockCars=[bot];
  car.onFoot={x:52,z:10,yaw:0,bike:{vehicle:DAT_BICYCLES[0],speed:7},footprint:rectangleFootprint(52,10,Math.PI/2,1.8,.6)};
  advanceBlockCars({},car,1/60,false);
  assert.ok(bot.braking);
  car.onFoot.yaw=Math.PI;
  advanceBlockCars({},car,1/60,false);
  assert.ok(!bot.braking);
});

test('a moving queue slows the same lane outside rush hour and releases gradually',()=>{
  const {bots:[a,b,c],car,step}=scene([spec(DAT_CARS[0],125,2),spec(DAT_CARS[1],107,2),spec(DAT_CARS[2],85,8,14)],{exploration:true});
  car.datStartedAt=Date.UTC(2026,0,1,5);
  for(let i=0;i<90;i++)step();
  assert.ok(c.inQueue&&c.queueLoad>.95&&!c.passing);
  a.cruising=b.cruising=13;
  for(let i=0;i<360;i++)step();
  assert.ok(!c.inQueue&&c.queueLoad===0);
});

test('driver gives a single horn reminder for a stationary obstruction away from a junction',()=>{
  for(const red of [false,true]){
    const junctions=red?[{at:99,stopAt:91,crossingAt:93,phaseOffset:0,people:[]}]:[];
    const {bots:[bot],car,step}=scene([spec(DAT_CARS[0],85,0,8)],{exploration:true,junctions});
    Object.assign(car,{datStartedAt:Date.UTC(2026,0,1,5),x:91,z:bot.z,yaw:bot.yaw});
    for(let i=0;i<150;i++)step();
    assert.ok(!car.trafficHorn);
    for(let i=0;i<180;i++)step();
    const horn=car.trafficHorn;
    assert.equal(!!horn,!red);
    for(let i=0;i<800;i++)step();
    assert.equal(car.trafficHorn,horn);
  }
});

test('fallen rider is bypassed only after signalling and checking the opposite lane',async()=>{
  const {bumpDatTraffic}=await import('../src/dat-impact.js');
  for(const busy of [false,true]){
    const plan=[spec(DAT_MOTORCYCLES[0],110,4),spec(DAT_CARS[0],85,7,13)];
    if(busy)plan.push({...spec(DAT_CARS[2],150,0),direction:-1});
    const {bots:[bike,car],step}=scene(plan,{exploration:true});
    bumpDatTraffic(bike,{x:1,z:0},3);
    let signalAt,moveAt;
    for(let i=0;i<560;i++){
      step();
      if(car.indicator===-1)signalAt??=i;
      if(car.laneShift<0)moveAt??=i;
      assert.ok(!overlapsFootprint(car.footprint,bike.footprint));
      assert.ok(!overlapsFootprint(car.footprint,bike.crash.riderFootprint));
    }
    assert.equal(car.at>bike.at,!busy);
    if(!busy)assert.ok(moveAt-signalAt>=38);
  }
});

test('ambulance gets space at a side street and a clear approach on the main road',()=>{
  const ambulance={...DAT_CARS[1],emergency:true};
  assert.ok(blockPriority({vehicle:ambulance},{vehicle:DAT_CARS[0]},12,9));
  assert.ok(!blockPriority({vehicle:DAT_CARS[0]},{vehicle:ambulance},9,12));
  const {bots:[lead,responder],step}=scene([spec(DAT_CARS[0],115,7,12),spec(ambulance,90,11,15)],{exploration:true});
  for(let i=0;i<60;i++)step();
  assert.ok(lead.laneShift>0&&responder.laneShift<0);
});

test('cars use a connected side road around a crash in either direction',async()=>{
  const {bumpDatTraffic}=await import('../src/dat-impact.js');
  for(const direction of [1,-1]){
    const branch=Object.assign(path('road',null,[[100,0],[110,25],[150,25],[160,0]]),{at:100,rejoins:160,width:4.3});
    const {bots:[bike,car],step}=scene([spec(DAT_MOTORCYCLES[0],130,0),
      {...spec(DAT_CARS[0],direction===1?92:168,4,9),direction}],
      {exploration:true,trafficRoad:null,sideRoads:[branch],infrastructure:[]});
    bumpDatTraffic(bike,{x:1,z:0},3);
    bike.crash.age=2;
    let used=false;
    for(let i=0;i<1700;i++){
      step();
      used ||= car.z>18;
      if(used&&!car.detour)break;
    }
    assert.ok(used&& !car.detour && (car.at-130)*direction>35,JSON.stringify([direction,car.x,car.z,car.at]));
  }
});
