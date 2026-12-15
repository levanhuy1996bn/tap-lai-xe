import assert from 'node:assert/strict';
import test from 'node:test';
import {controls,validInput,reconcile,spawn} from '../src/game/convoy.js';
import {advanceDat,datPoint,generateDatExploration} from '../src/dat.js';
import {DAT_REGIONS} from '../src/dat-frontier.js';

test('convoy rejects replay and malformed steering, smooths wrap-around and corrects drift',()=>{
  const cmd=controls({left:.35},{gear:'D',engineOn:true,handbrake:false},7,'left');
  assert.ok(validInput(cmd,6));
  assert.equal(cmd.left,.35);
  assert.ok(!validInput(cmd,7));
  for(const right of [-1,2,NaN,Infinity,'1'])assert.ok(!validInput({...cmd,right},6));
  const car={x:0,z:0,speed:0,yaw:Math.PI-.01};
  const state={x:1,z:0,speed:1,yaw:-Math.PI+.01,clock:5};
  reconcile(car,state,0);
  assert.ok(car.x>0&&car.x<1&&car.yaw>3);
  reconcile(car,{...state,x:99},0);
  assert.equal(car.x,99);
});

test('same seed keeps two ghost runs aligned across multiple world cells',()=>{
  const runs=[0,1].map(i=>spawn(generateDatExploration('convoy-test',DAT_REGIONS),'xforce',i));
  assert.ok(Math.abs(runs[0].car.x-runs[1].car.x)>6);
  for(const at of [180,450,740,1100]){
    for(const run of runs){
      const p=datPoint(run.route.main,at,2);
      Object.assign(run.car,{x:p.x,z:p.z,yaw:-p.angle-Math.PI/2});
      advanceDat(run,{brake:true,weather:'clear'},.05);
      assert.equal(run.car.datTraffic.length,0);
      assert.equal(run.car.datWalkers.size,0);
    }
    const [a,b]=runs;
    assert.equal(a.car.x,b.car.x);
    assert.equal(a.car.z,b.car.z);
    assert.equal(a.route.heightAt(a.car.x,a.car.z),b.route.heightAt(b.car.x,b.car.z));
  }
});

test('passenger follows streamed world without accumulating driver kilometres',async()=>{
  const {followRide}=await import('../src/dat.js');
  const run=spawn(generateDatExploration('shared-ride',DAT_REGIONS),'vf3',0);
  const target=datPoint(run.route.main,run.route.main.length-30,2);
  followRide(run,{...target,speed:5,yaw:0,steer:0,clock:40});
  assert.equal(run.car.x,target.x);
  assert.equal(run.car.z,target.z);
  assert.ok(run.route.firstSector>0);
  assert.equal(run.distanceDriven,0);
  assert.equal(run.car.datTraffic.length,0);
});
