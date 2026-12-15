import test from 'node:test';
import assert from 'node:assert/strict';
import { DAT_ROUTES,newDatRun } from '../src/dat.js';
import { path } from '../src/exam-layout.js';
import { advanceDatTraffic } from '../src/dat-traffic.js';
import { DAT_CARS,DAT_BICYCLES,DAT_MOTORCYCLES } from '../src/dat-vehicle-types.js';
import { overlapsFootprint } from '../src/driving.js';
import { mergeClear,followingSpeed } from '../src/game/traffic-decisions.js';

const spec=(vehicle,at,speed,cruising=speed,outerLane=true)=>({vehicle,at,speed,cruising,direction:1,outerLane});
function scene(trafficPlan,options={}){
  const route={...DAT_ROUTES[0],main:path('road',null,[[0,0],[620,0]]),width:4.3,wideRoad:false,
    highwayAt:undefined,objects:[],bridges:[],junctions:[],sideRoads:[],townSections:[],trafficPlan,...options};
  const {car}=newDatRun({...route,exploration:false});
  Object.assign(car,{x:0,z:20,datClock:0});
  const step=()=>{car.datClock+=1/60;advanceDatTraffic(route,car,0,1/60)};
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
