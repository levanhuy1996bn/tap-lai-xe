import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bicycles,twoWheelers,bikeControl,borrowBike,changeBikeMode,cycle,startBike} from '../src/game/bicycle.js';
import {readWorld,saveWorld} from '../src/game/world-save.js';
import {DAT_ROUTES,newDatRun,advanceDat,generateDatExploration,resumeExploration} from '../src/dat.js';
import {overlapsFootprint,rectangleFootprint} from '../src/driving.js';
import {toggleOnFoot,footCamera} from '../src/game/on-foot.js';

function ride(slope=0,model=0,objects=[]) {
  const route={...DAT_ROUTES[0],objects,places:[],ridges:[],branchRails:[],inBay:null,
    bounds:{left:-500,right:500,top:-500,bottom:500},heightAt:(x,z)=>-z*slope};
  const run=newDatRun(route);
  const {car}=run;
  Object.assign(car,{x:20,z:0,yaw:0,datWalkers:new Map(),datTraffic:[],blockCars:[],
    onFoot:{x:0,z:0,yaw:0,outfit:0}});
  assert.ok(borrowBike(route,car,twoWheelers[model]));
  const p=car.onFoot,b=p.bike;
  const step=(input,seconds=1)=>{
    for(let i=0;i<Math.round(seconds*120);i++)cycle(route,car,input,1/120);
  };
  return {run,route,car,p,b,step};
}
test('grade changes speed and stamina, wheels coast while pedals stay still',()=>{
  const flat=ride(),up=ride(.08),down=ride(-.08),sport=ride(0,1);
  for(const r of [flat,up,down,sport])r.step({throttle:true},5);
  assert.ok(up.b.speed<flat.b.speed && flat.b.speed<sport.b.speed);
  assert.ok(up.b.stamina<flat.b.stamina);
  const {crank,speed,travel}=down.b;
  down.step({});
  assert.equal(down.b.crank,crank);
  assert.ok(down.b.speed>speed && down.b.travel>travel);
  flat.step({});
  assert.ok(flat.b.speed<speed);
});
test('independent brakes, wet grip and holding on slopes',()=>{
  function braking(input){
    const r=ride(-.04);
    Object.assign(r.b,{speed:8,held:false});
    r.step(input);
    return r.b.speed;
  }
  assert.ok(braking({frontBrake:true})<braking({brake:true}));
  assert.ok(braking({bothBrakes:true})<braking({frontBrake:true}));
  assert.ok(braking({bothBrakes:true,weather:'rain'})>braking({bothBrakes:true}));
  const r=ride(-.09);
  r.step({throttle:true},2);
  r.step({bothBrakes:true},3);
  r.step({},3);
  assert.equal(r.b.speed,0);
});
test('lean, dismount, walk backwards and return the loan without moving the car',()=>{
  const {run,b,car,route,p,step}=ride();
  step({throttle:true,sprint:true},3);
  step({left:true},.4);
  assert.ok(p.yaw>0 && b.lean>0);
  assert.equal(changeBikeMode(route,car),false);
  assert.equal(toggleOnFoot(run,0),false);
  step({bothBrakes:true},3);
  assert.ok(changeBikeMode(route,car));
  assert.ok(b.side);
  const {travel,crank}=b;
  step({brake:true});
  assert.ok(b.travel<travel);
  assert.equal(b.crank,crank);
  step({});
  assert.ok(changeBikeMode(route,car,true));
  assert.equal(p.bike,null);
  assert.equal(car.x,20);
  assert.equal(car.z,0);
});
test('the front tyre cannot pass through a thin wall',()=>{
  const wall=rectangleFootprint(0,-6,0,8,.08);
  const {step,b,p}=ride(0,0,[{footprint:wall}]);
  step({throttle:true},6);
  assert.equal(b.speed,0);
  assert.ok(p.z< -4 && p.z> -6);
  assert.ok(!overlapsFootprint(p.footprint,wall));
});
test('back out of a narrow dead end before dismounting',()=>{
  const objects=[rectangleFootprint(0,-6,0,8,.08),
    ...[-.48,.48].map(x=>rectangleFootprint(x,-4.5,0,.08,3))].map(footprint=>({footprint}));
  const {step,b,p,car,route}=ride(0,2,objects);
  step({throttle:true},4);
  assert.ok(p.z< -4);
  assert.equal(changeBikeMode(route,car),false);
  step({pushBack:true},5);
  step({},.5);
  assert.ok(changeBikeMode(route,car));
  assert.ok(b.side);
  assert.ok(objects.every(o=>!overlapsFootprint(p.footprint,o.footprint)));
});
test('exploration round trip restores a stopped loan without changing car energy or damage',()=>{
  const run=newDatRun(generateDatExploration('roads512',['city']));
  const car=run.car;
  const {x,z,energy,damage}=car;
  assert.ok(startBike(run,bicycles[1],1));
  for(let i=0;i<120;i++)advanceDat(run,{throttle:true},1/120);
  assert.deepEqual([car.x,car.z,car.energy,car.damage],[x,z,energy,damage]);
  const storage={setItem(k,v){this.value=v},getItem(){return this.value}};
  const bike=car.onFoot.bike;
  Object.assign(bike,{travel:-2,frontTravel:-2.1,metres:9});
  assert.ok(saveWorld(run,'clear',storage));
  const saved=readWorld(storage);
  const next=resumeExploration(saved,car.vehicle);
  assert.ok(startBike(next,bicycles[1],1,saved.bike));
  const restored=next.car.onFoot.bike;
  assert.deepEqual([restored.travel,restored.frontTravel,restored.metres],[-2,-2.1,9]);
  const legacy=ride();
  legacy.car.onFoot=null;
  assert.ok(startBike(legacy.run,bicycles[0],0,{x:0,z:0,yaw:0,travel:7,stamina:90}));
  assert.equal(legacy.car.onFoot.bike.metres,7);
  assert.equal(legacy.car.onFoot.bike.frontTravel,7);
  assert.equal(next.car.onFoot.bike.speed,0);
  assert.equal(next.car.onFoot.bike.stamina,car.onFoot.bike.stamina);
  assert.equal(next.car.onFoot.x,car.onFoot.x);
  assert.equal(next.car.onFoot.z,car.onFoot.z);
});

test('motor speed, four gears, indicators and empty battery',()=>{
  const ebike=ride(0,2),manual=ride(0,3),auto=ride(0,4);
  for(const r of [ebike,manual,auto]){
    r.step({throttle:true},6);
    assert.ok(r.b.energy<100 && r.b.speed>5);
    assert.equal(r.b.crank,0);
    r.step({left:true},.2);
    assert.ok(r.b.lean>0);
  }
  assert.ok(auto.b.speed>ebike.b.speed && ebike.b.speed>manual.b.speed);
  for(let i=0;i<5;i++)bikeControl(manual.b,'KeyV');
  assert.equal(manual.b.gear,4);
  manual.step({throttle:true},4);
  assert.ok(manual.b.speed>10);
  bikeControl(manual.b,'KeyC');
  assert.equal(manual.b.gear,3);
  assert.equal(bikeControl(auto.b,'KeyV'),false);
  bikeControl(auto.b,'KeyL');
  bikeControl(auto.b,'KeyZ');
  assert.ok(auto.b.lights && auto.b.signal===-1);
  bikeControl(auto.b,'KeyX');
  assert.equal(auto.b.signal,1);
  bikeControl(auto.b,'KeyX');
  assert.equal(auto.b.signal,0);
  Object.assign(ebike.b,{energy:0,speed:0,held:true});
  ebike.step({throttle:true});
  assert.equal(ebike.b.speed,0);
});

test('cargo and passenger mass reduce acceleration and increase braking distance',()=>{
  const rows=[0,18,65].map(load=>{
    const {b,step}=ride(0,4);
    b.load=load;
    step({throttle:true},2);
    const speed=b.speed,begin=b.metres;
    b.speed=10;
    step({bothBrakes:true},4);
    assert.equal(b.speed,0);
    return {speed,braking:b.metres-begin};
  });
  console.log('Scooter test',rows);
  for(let i=1;i<rows.length;i++){
    assert.ok(rows[i].speed<rows[i-1].speed);
    assert.ok(rows[i].braking>rows[i-1].braking);
  }
});

for(const model of [0,1,2]){
  test(twoWheelers[model].id+' steers progressively and can foot-push away from a wall',()=>{
    const {route,p,b,step,car}=ride(0,model);
    route.bounds.top=-2;
    step({throttle:true},3);
    assert.equal(b.speed,0);
    const {travel,crank}=b;
    b.energy=0;
    step({pushBack:true},.1);
    assert.equal(b.travel,travel);
    step({pushBack:true});
    assert.ok(b.speed<0 && b.travel<travel && b.pushPhase>0 && b.push===1);
    assert.equal(b.crank,crank);
    step({},.4);
    assert.equal(b.speed,0);
    assert.equal(b.push,0);
    assert.ok(changeBikeMode(route,car));
    step({throttle:true},.2);
    assert.ok(b.speed>0);
    const r=ride(0,model);
    r.step({throttle:true},1);
    r.step({left:true},.05);
    const first=r.b.steer;
    r.step({left:true},.2);
    assert.ok(first>0 && r.b.steer>3*first && r.b.frontTravel>r.b.travel);
    r.step({pushBack:true},.1);
    assert.ok(r.b.speed>0 && r.b.braking && !r.b.push);
    assert.ok(p.z>-2);
  });
}

test('reverse straightens along a tight rail and stops for a pedestrian',()=>{
  const rail=rectangleFootprint(.355,0,0,.10,8);
  const {p,b,car,step}=ride(0,2,[{footprint:rail}]);
  step({pushBack:true,left:true},2);
  assert.ok(p.z>.8);
  assert.ok(!overlapsFootprint(p.footprint,rail));
  const z=p.z;
  car.datWalkers.set('walker',{pose:{x:p.x,z:z+1.8}});
  step({pushBack:true},2);
  assert.equal(b.speed,0);
  assert.ok(p.z<z+1);
  assert.match(car.notice,/Phía sau/);
});

for(const model of [3,4]){
  test(twoWheelers[model].id+' can push in reverse without fuel, with slower loaded pace',()=>{
    const empty=ride(0,model),loaded=ride(0,model);
    empty.b.energy=0;
    loaded.b.load=65;
    for(const r of [empty,loaded]){
      r.step({pushBack:true,throttle:true},.5);
      assert.equal(r.b.speed,0);
      r.step({pushBack:true},2);
      assert.ok(r.p.z>.5 && r.b.pushPhase>0);
      r.step({bothBrakes:true,pushBack:true},.5);
      assert.equal(r.b.speed,0);
    }
    assert.ok(empty.p.z>loaded.p.z);
    assert.equal(loaded.b.energy,100);
  });
}

test('e-bike keeps rolling past a short right rail after Z then X without crossing it',()=>{
  const rail=rectangleFootprint(.355,0,0,.1,3);
  const {b,p,step,car}=ride(0,2,[{footprint:rail}]);
  bikeControl(b,'KeyZ');
  bikeControl(b,'KeyX');
  assert.equal(b.signal,1);
  for(let i=0;i<480;i++){
    step({throttle:true,right:true},1/120);
    assert.equal(overlapsFootprint(p.footprint,rail),false);
    if(p.yaw<-.2)break;
  }
  assert.ok(p.z< -1.5&&p.yaw<-.2,JSON.stringify([p.x,p.z,p.yaw,b.speed,car.notice]));
});

test('Z then X and right still stop at a wall ahead and allow backing away',()=>{
  const wall=rectangleFootprint(0,-2,0,10,.15);
  const {b,p,step}=ride(0,2,[{footprint:wall}]);
  bikeControl(b,'KeyZ');
  bikeControl(b,'KeyX');
  step({throttle:true,right:true},2);
  assert.equal(b.speed,0);
  assert.equal(overlapsFootprint(p.footprint,wall),false);
  const z=p.z;
  step({pushBack:true},1);
  assert.ok(p.z>z);
});

test('the hidden career car does not push the camera overhead at spawn',()=>{
  const {route,car}=ride();
  car.x=0;
  car.careerCycle=true;
  assert.equal(footCamera(route,car).z,4.56);
  car.careerCycle=false;
  assert.ok(footCamera(route,car).z<1);
});
