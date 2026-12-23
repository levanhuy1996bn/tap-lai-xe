import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration,newDatRun,advanceDat} from '../src/dat.js';
import {roadGraph,navigate} from '../src/game/navigation.js';
import {DEFAULT_VEHICLE} from '../src/vehicles.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';

const route=generateDatExploration('ho-sen',['city']);
test('Hồ Sen connects to the original GPS network and has clear driving lanes',()=>{
  const graph=roadGraph(route);
  assert.deepEqual(route.district.map(p=>p.id),[
    ...Array.from({length:8},(_,i)=>'sen-'+i),'sen-pier-0','sen-pier-1'
  ]);
  for(const p of route.district){
    assert.ok(navigate(graph,{x:0,z:0},p.stop)?.metres>0,p.label);
    assert.ok(route.pavement(p,{surface:'paved'}),p.label);
  }
  const blocks=[...route.objects,...route.branchRails].filter(o=>o.footprint&&o.x< -180&&o.x> -570&&o.z> -15&&o.z<415);
  for(const road of route.sideRoads.filter(r=>r.district)){
    for(let i=1;i<road.points.length;i++){
      const a=road.points[i-1],b=road.points[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));
      for(let j=0;j<n;j++){
        const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
        const area=rectangleFootprint(x,z,0,3,3);
        assert.ok(!blocks.some(o=>overlapsFootprint(area,o.footprint)),[x,z].join());
      }
    }
  }
});
test('Hồ Sen slopes are continuous and limits survive frontier streaming',()=>{
  const run=newDatRun(route,DEFAULT_VEHICLE);
  for(const [x,z,y,limit] of [[-478,252,0,50],[-325,390,4,90],[-275,315,4.2,10],[-275,343,0,10],[-275,301,4.2,10],[-275,357,0,10],[-205,320,-3,50]]){
    Object.assign(run.car,{x,z,yaw:-Math.PI/2});
    advanceDat(run,{},1/60);
    assert.equal(run.car.roadLimit,limit);
    assert.equal(run.route.heightAt(x,z),y);
    assert.equal(run.surface,'paved');
    for(let d=limit===10?-140:-80;d<(limit===10?15:80);d+=.25){
      const sample=t=>x===-205?route.heightAt(x,z+t):route.heightAt(x+t,z);
      assert.ok(Math.abs(sample(d)-sample(d+.25))<.03);
    }
  }
});
