import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {roadDriver} from '../fixtures/road-driver.js';

// Extract the pre-change index into test-results/v85-base first.
async function compare(dir){
  const load=file=>import(new URL('../../'+dir+'src/'+file+'.js',import.meta.url));
  const {advance,newSession}=await load('driving');
  const {datGrip,roadSteering}=await load('dat-physics');
  const {contactResponse}=await load('dat-impact');
  const {VEHICLES}=await load('vehicles');
  const {newRoadExam,startRoadExam,advanceRoadExam,ROAD_SECONDS}=await load('road-exam');
  const model=VEHICLES.find(v=>v.id==='xforce');
  const brakes={};
  for(const weather of ['clear','rain','snow']){
    const car=newSession({id:'flat',lines:[],heightAt:()=>0,start:{x:0,z:0,yaw:0}},
      {left:-5000,right:5000,top:-5000,bottom:5000},model);
    Object.assign(car,{speed:80/3.6,gear:'D',handbrake:false,engineOn:true,clutch:0});
    const grip=datGrip('paved',weather,model);
    for(let i=0;i<2400&&car.speed>0;i++)advance(car,{openRoad:true,driveSpeed:120/3.6,datGrip:grip,
      progressiveSteering:true,...roadSteering(car,grip,{right:0}),right:0,brake:1,throttle:0,pedalPressure:{throttle:0,brake:1}},1/120);
    assert.equal(car.speed,0);
    brakes[weather]=car.travel;
  }
  const exams=[];
  for(const seed of ['song','pho','deo']){
    const run=newRoadExam(model,seed);
    startRoadExam(run);
    for(let i=0;i<ROAD_SECONDS*120&&run.status==='running';i++)advanceRoadExam(run,roadDriver(run,{}),1/120);
    exams.push({seed,status:run.status,score:run.score});
  }
  return {brakes,impact:contactResponse(model,VEHICLES.find(v=>v.id==='truck-c1'),7),exams};
}
const before=await compare('test-results/v85-base/'),after=await compare('');
assert.deepEqual(before,after);
console.log(after);
writeFileSync('docs/phase-85/physics.json',JSON.stringify({before,after},null,2));
