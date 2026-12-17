import test from 'node:test';
import assert from 'node:assert/strict';
import {laneCue,bayCue,walkingRoute} from '../src/game/trip-guidance.js';
import {handoffBay,recipient} from '../src/game/career.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {DAT_CARS} from '../src/dat-vehicle-types.js';

test('lane suggestions mirror with direction and skip opposing, bike and side lanes',()=>{
  for(const dir of [-1,1]){
    const centre={x:0,z:0,angle:0};
    const car={x:0,z:1.6*dir,yaw:-dir*Math.PI/2,speed:10};
    const points=[centre,{x:60*dir,z:0}];
    const cue=(side,metres=60)=>laneCue(car,centre,points,{side,metres});
    assert.equal(cue('trái'),'Giữ làn trái');
    assert.equal(cue('phải'),'Làn phải');
    assert.equal(cue('phải',20),null);
    assert.equal(cue('phải',120),null);
    car.z=4.8*dir;
    assert.equal(cue('phải'),'Giữ làn phải');
    for(const z of [-2,7.45,18]){
      car.z=z*dir;
      assert.equal(cue('phải'),null);
    }
    car.z=1.6*dir;
    points[1].x*=-1;
    assert.equal(cue('trái'),null);
    car.yaw=0;
    assert.equal(cue('trái'),null);
  }
});

test('the bay cue distinguishes an opposite approach from an overshoot',()=>{
  for(const side of [-1,1]){
    const bay=handoffBay({x:0,z:0,angle:0,width:8,side});
    const car={...bay,x:-40*side};
    assert.equal(bayCue(car,bay,40),'Đỗ bên phải · 40 m');
    assert.equal(bayCue(car,bay,70),null);
    assert.match(bayCue({...car,yaw:car.yaw+Math.PI},bay,40),/quay đầu/);
    assert.match(bayCue({...car,x:5*side},bay,5),/Đã qua/);
  }
});

test('walking route uses the actual parked car footprint and reaches handoff range',()=>{
  const route={bounds:{left:-50,right:50,top:-50,bottom:50},ridges:[],objects:[],places:[],branchRails:[]};
  const car={...handoffBay({x:0,z:0,angle:0,width:8,side:1}),vehicle:DAT_CARS[0],datWalkers:new Map(),datTraffic:[]};
  const start={x:1,z:car.z-1.75},end=recipient(car);
  const clear=p=>clearForPlayer(route,car,p);
  const result=walkingRoute(start,end,clear);
  assert.ok(result?.points.length>=2);
  assert.ok(result.metres>Math.hypot(start.x-end.x,start.z-end.z));
  for(let i=1;i<result.points.length;i++){
    const a=result.points[i-1],b=result.points[i];
    for(let n=0;n<=100;n++)assert.ok(clear({x:a.x+(b.x-a.x)*n/100,z:a.z+(b.z-a.z)*n/100}));
  }
  const last=result.points.at(-1);
  assert.ok(Math.hypot(last.x-end.x,last.z-end.z)<=3);
});

test('avoid a blocked route, replan when clear and stop at three metres',()=>{
  const a={x:0,z:0},b={x:8,z:0};
  assert.equal(walkingRoute(a,b,p=>p.x<2),null);
  assert.deepEqual(walkingRoute(a,b,()=>true).points,[a,b]);
  assert.ok(walkingRoute({x:5,z:0},b,()=>true).arrived);
});
