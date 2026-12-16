import {advanceDat} from '../src/dat.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {homes} from '../src/game/homes.js';
import {datPoint} from '../src/dat-geometry.js';
import {chasePose} from '../src/game/ride.js';
import {contactResponse} from '../src/dat-impact.js';

test('career home street, junctions and both wheel tracks stay continuous',()=>{
  const {route}=careerRun(initialProfile());
  const stop=route.places.find(p=>p.home==='tile').stop;
  for(const dz of [-20,-4,-2,0,2,4,20]){
    const z=stop.z+dz;
    let prev,grade;
    for(let i=0;i<=2000;i++){
      const x=homes.creek.x-38+i*.1;
      const y=route.heightAt(x,z);
      if(i){
        const slope=(y-prev)/.1;
        assert.ok(Math.abs(slope)<.05);
        if(i>1)assert.ok(Math.abs(slope-grade)<.005);
        grade=slope;
      }
      prev=y;
    }
  }
  const sector=route.sectors[0].route;
  for(let i=0;i<sector.main.length;i++){
    const p=datPoint(sector.main,i);
    assert.ok(Math.abs(sector.heightAt(p.x,p.z)-sector.baseHeightAt(p.x,p.z))<1e-6);
  }
});

test('impact distribution respects mass and bounds fast rebounds',()=>{
  const light={id:'vf3'},heavy={licence:'C1'};
  const car=contactResponse(light,heavy,4),truck=contactResponse(heavy,light,4);
  assert.ok(car.recoil>truck.recoil&&car.push<truck.push&&car.strength>truck.strength);
  assert.equal(contactResponse(light,heavy,-1).recoil,0);
  assert.ok(contactResponse(light,heavy,50).recoil<=1.65);
});

test('chase camera takes short turn across pi, settles and resets on teleport',()=>{
  const car={x:0,z:0,speed:20,yaw:Math.PI-.035},state={};
  chasePose(state,car,0,1/60);
  car.yaw=-Math.PI+.035;
  chasePose(state,car,.1,1/60);
  assert.ok(state.ground>0&&state.ground<.1);
  assert.ok(state.yaw<car.yaw&&state.yaw>car.yaw-.07);
  for(let i=0;i<120;i++)chasePose(state,car,.1,1/60);
  assert.ok(Math.abs(state.yaw-car.yaw)<1e-6);
  car.x=100;car.yaw=0;
  chasePose(state,car,5,1/60);
  assert.equal(state.yaw,0);
  assert.equal(state.ground,5);
});

test('Xforce crosses the home street both ways without a terrain kick',()=>{
  const run=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
  const {car,route}=run;
  const z=route.places.find(p=>p.home==='tile').stop.z;
  for(const dir of [-1,1]){
    Object.assign(car,{x:dir===1?300:409,z:z+1.6*dir,engineOn:true,gear:'D',
      handbrake:false,speed:11,yaw:-dir*Math.PI/2,trafficQuality:'off'});
    for(let i=0;i<1350&&Math.abs(car.x-354)<55.1;i++){
      advanceDat(run,{throttle:true,weather:'clear'},1/120);
      assert.ok(Math.abs(car.datBody.heave)<.01);
      assert.ok(Math.abs(car.datBody.pitch)<.04);
    }
    assert.ok((car.x-354)*dir>55);
  }
});
