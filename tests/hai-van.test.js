import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {advanceDat,newDatRun} from '../src/dat.js';
import {carFootprint,overlapsFootprint} from '../src/driving.js';
import {datPoint} from '../src/dat-geometry.js';
import {roadGraph,navigate} from '../src/game/navigation.js';
import {refugeX,tunnelLight,tunnelZ,west,east} from '../src/game/hai-van.js';

const {route,car}=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
const {pass,tunnel,sites,walls}=route.haiVan;
const graph=roadGraph(route);
test('Hải Vân nối cả hai hướng với thành phố và GPS ưu tiên hầm khi đi xuyên núi',()=>{
  for(const end of [sites[0],sites[2]]){
    assert.ok(navigate(graph,{x:354,z:-104},end).metres>0);
    assert.ok(navigate(graph,end,sites[1]).metres>780);
    assert.equal(Math.round(navigate(graph,end,sites[3]).metres),480);
    assert.equal(Math.round(navigate(graph,end,end===sites[0]?sites[2]:sites[0]).metres),960);
  }
  for(const x of refugeX)for(const side of [-1,1])assert.ok(route.pavement({x,z:tunnelZ+side*8}));
  assert.ok(pass.length>1600);
  assert.equal(route.heightAt(480,-1160),48);
  assert.ok(route.terrainAt(480,-1250)<-1);
});
test('Không có hộ lan hoặc vách cắt ngang hai làn trên cả đèo và hầm',()=>{
  for(const road of [pass,tunnel]){
    const solids=[...route.branchRails,...route.objects,...walls].filter(o=>o.z<-765);
    for(const side of [-1,1]){
      for(let at=0;at<road.length;at+=2){
        const p=datPoint(road,at,side*2);
        const box=carFootprint({...p,vehicle:car.vehicle,yaw:-p.angle-side*Math.PI/2});
        assert.ok(route.pavement(p));
        assert.ok(!solids.some(o=>overlapsFootprint(box,o.footprint)),road.scenic+' '+at+' '+side);
      }
    }
  }
});
test('Hốc dừng hai bên thông làn, chuyển sáng đối xứng ở hai cửa',()=>{
  for(const side of [-1,1]){
    const entry=side===1?west:east;
    assert.deepEqual([0,11,22].map(d=>tunnelLight(entry+side*d,tunnelZ)),[0,.5,1]);
    for(const x of refugeX){
      const box=carFootprint({x,z:tunnelZ+side*7,yaw:Math.PI/2,vehicle:car.vehicle});
      assert.ok(!walls.some(w=>overlapsFootprint(w.footprint,box)));
    }
  }
});
test('Va vách bằng mô phỏng lái từ cả hai hướng, không xuyên tường',()=>{
  for(const side of [-1,1]){
    const run=newDatRun(route,car.vehicle);
    Object.assign(run.car,{x:245,z:tunnelZ,yaw:side===1?1.2:1.2-Math.PI,speed:10,gear:'D',engineOn:true,handbrake:false});
    for(let i=0;i<150&&!run.car.impact;i++)advanceDat(run,{throttle:true},1/60);
    assert.equal(run.car.impact?.kind,'collision');
    assert.match(run.car.notice,/Vách hầm/);
    assert.ok(Math.abs(run.car.z-tunnelZ)<5.25);
    assert.equal(run.car.roads.shade,1);
    assert.ok(!run.route.frontier);
  }
});
