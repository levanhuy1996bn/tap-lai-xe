import test from 'node:test';
import assert from 'node:assert/strict';
import {DAT_ROUTES,advanceDat,newDatRun,generateDatExploration,datMainSpeedLimit,postedSpeedLimit,datPoint} from '../src/dat.js';
import {cameraResponse,filmLevels,createDriveFilm} from '../src/drive-film.js';
import {QUALITY} from '../src/driving-settings.js';
import {roadSteering,datGrip} from '../src/dat-physics.js';

const dt=1/120;
function flatRun(kmh,exploration=true){
  const road={...DAT_ROUTES[0],townSections:[{from:22,to:140}],villageSidewalks:[],objects:[],junctions:[],trafficPlan:[],heightAt:()=>0};
  const run=newDatRun(road);
  road.exploration=exploration;
  run.distanceDriven=0;
  run.online=true;
  Object.assign(run.car,{speed:kmh/3.6,gear:'D',engineOn:true,handbrake:false,datTraffic:[],blockCars:[],damage:0,energy:100});
  return run;
}
test('holding throttle across town line keeps momentum and updates posted limit in free driving',()=>{
  const run=flatRun(78);
  let previous=run.car.speed,limits=new Set();
  for(let i=0;i<240;i++){
    advanceDat(run,{throttle:true,progressiveSteering:true,weather:'clear'},dt);
    limits.add(run.car.roadLimit);
    assert.ok(run.car.speed>=previous-.01);
    previous=run.car.speed;
  }
  assert.deepEqual([...limits],[80,50]);
  assert.ok(run.car.speed>80/3.6);
  const training=flatRun(78,false);
  for(let i=0;i<160;i++)advanceDat(training,{throttle:true,weather:'clear'},dt);
  assert.equal(training.car.roadLimit,50);
  assert.ok(training.car.speed<=50/3.6);
});
test('brief steering corrections and release at high speed, full lock when parking',()=>{
  for(const speed of [50,80,110]){
    const run=flatRun(speed),c=run.car,initial=c.yaw;
    for(let i=0;i<120;i++){
      c.speed=speed/3.6;
      advanceDat(run,{right:i<24,progressiveSteering:true,weather:'clear'},dt);
    }
    const degrees=Math.abs(c.yaw-initial)*180/Math.PI;
    assert.ok(degrees>.1&&degrees<.65,String(degrees));
    assert.equal(c.steer,0);
    const dry=datGrip('paved','clear',c.vehicle);
    const tap=roadSteering(c,dry,{right:.25,analogSteering:true});
    const full=roadSteering(c,dry,{right:true});
    assert.ok(tap.steeringAngleScale<full.steeringAngleScale);
    assert.ok(roadSteering(c,datGrip('paved','rain',c.vehicle),{right:true}).steeringAngleScale<full.steeringAngleScale);
    c.speed=2;
    assert.equal(roadSteering(c,dry,{left:true}).steeringAngleScale,1);
  }
});
test('town signs agree with the transition and face approaching traffic on each side',()=>{
  const road=generateDatExploration('street',['city']);
  const signs=road.objects.filter(s=>s.boundary>25);
  for(const direction of [-1,1])for(const style of ['R.420','R.421']){
    assert.ok(signs.some(s=>s.direction===direction&&s.style===style));
  }
  for(const s of signs){
    const pos=datPoint(road.main,s.at);
    const offset=(s.z-pos.z)*Math.cos(pos.angle)-(s.x-pos.x)*Math.sin(pos.angle);
    assert.ok(offset*s.direction>0);
    assert.ok(Math.sin(s.angle-pos.angle)*s.direction>.99);
    assert.equal(datMainSpeedLimit(road,s.boundary+.01*s.direction),s.style==='R.420'?50:80);
    assert.equal(postedSpeedLimit(road,s.at-.05*s.direction,-s.angle),s.style==='R.420'?80:50);
    assert.equal(postedSpeedLimit(road,s.at+.05*s.direction,-s.angle),s.style==='R.420'?50:80);
    assert.equal(road.pavement(s.footprint,{margin:.5}),false);
  }
});
test('quality presets, HDR fallback and camera bounds',()=>{
  assert.deepEqual(Object.keys(QUALITY),Object.keys(filmLevels));
  assert.equal(createDriveFilm({},'low'),null);
  assert.equal(createDriveFilm({extensions:{has:()=>false}},'ultra'),null);
  assert.equal(cameraResponse(0,1).zoom,0);
  assert.equal(cameraResponse(65,.5).zoom,7);
  assert.ok(Math.abs(cameraResponse(32,.7).roll)<.03);
});

test('a direction reversal passes through neutral without steering whip',()=>{
  const run=flatRun(90),car=run.car;
  const step=input=>advanceDat(run,{...input,progressiveSteering:true,weather:'clear'},dt);
  for(let i=0;i<31;i++)step({right:true});
  assert.ok(car.steer>0);
  for(let i=0;i<50&&car.steer>0;i++)step({left:true});
  assert.equal(car.steer,0);
  step({left:true});
  assert.ok(car.steer<0 && car.steer>-.0001);
});

test('Small turns build gently and a low-speed reversal settles at neutral',()=>{
  for(const controls of [{},{touchSteering:true},{analogSteering:true}]){
    const run=flatRun(12),c=run.car;
    const step=input=>advanceDat(run,{...controls,...input,progressiveSteering:true,weather:'clear'},dt);
    const grip=datGrip('paved','clear',c.vehicle);
    const start=roadSteering(c,grip,{...controls,right:1});
    const release=roadSteering(c,grip,controls);
    assert.ok(start.steeringResponse<=.58);
    assert.ok(release.steeringResponse>=.72);
    for(let i=0;i<24;i++)step({right:true});
    if(!controls.analogSteering)assert.ok(c.steer>0&&c.steer<.019);
    for(let i=0;i<120&&c.steer>0;i++)step({left:true});
    assert.equal(c.steer,0);
    step({left:true});
    assert.ok(c.steer<0);
  }
});

test('Repeated short corrections on a moving car return to straight without building steering angle',()=>{
  for(const [kmh,limit] of [[20,1.04],[30,.8],[50,.39],[80,.2],[110,.13]]){
    const run=flatRun(kmh),c=run.car;
    const peaks=[];
    for(let tap=0;tap<8;tap++){
      let peak=0;
      for(let i=0;i<60;i++){
        c.speed=kmh/3.6;
        advanceDat(run,{progressiveSteering:true,weather:'clear',right:tap%2===0&&i<24,left:tap%2===1&&i<24},dt);
        peak=Math.max(peak,Math.abs(c.steer)*180/Math.PI);
      }
      assert.ok(peak>0&&peak<limit,kmh+' km/h, '+peak+' degrees');
      assert.equal(c.steer,0);
      peaks.push(peak);
    }
    assert.ok(Math.max(...peaks) < Math.min(...peaks)*1.02);
  }
});
