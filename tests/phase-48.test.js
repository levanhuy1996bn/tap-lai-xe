import test from 'node:test';
import assert from 'node:assert/strict';
import {trackBuffer} from '../src/game/tyre-tracks.js';
import {vehicleFinish} from '../src/drive-film.js';
import {MeshPhysicalMaterial,Mesh} from 'three';

function fixture(){
  const car={x:0,z:0,yaw:0,roadSurface:'trail',datClock:1};
  const buffer=trackBuffer(2);
  const route={pass:true,heightAt:(x,z)=>x+z};
  return {car,buffer,step:z=>buffer.sample(Object.assign(car,{z}),route,.8)};
}
test('Twin wheel strips follow the slope and stay bounded through reversing',()=>{
  const {buffer,step}=fixture();
  assert.equal(step(0),false);
  assert.equal(step(.1),false);
  assert.ok(step(-1));
  assert.equal(buffer.count,12);
  assert.ok(buffer.positions[0]<0&&buffer.positions[12]>0);
  for(let i=0;i<24;i+=3){
    const [x,y,z]=buffer.positions.slice(i,i+3);
    assert.ok(Math.abs(y-x-z-.067)<1e-5);
  }
  assert.ok(step(0));assert.ok(step(1));
  assert.equal(buffer.count,24);
  assert.equal(buffer.positions[8],1);
});
test('Tracks break across water, asphalt, dismounts, resets and teleports',()=>{
  const {buffer,car,step}=fixture();
  step(0);step(1);
  assert.equal(step(100),false);
  for(const change of [{waterDepth:.1},{roadSurface:'paved'},{onFoot:{}},{careerCycle:true}]){
    Object.assign(car,change);
    assert.equal(step(101),false);
    Object.assign(car,{waterDepth:0,onFoot:null,roadSurface:'trail',careerCycle:false});
    assert.equal(step(102),false);
  }
  car.datClock=26;step(103);
  assert.equal(buffer.count,0);
  step(104);car.datClock=0;step(105);
  assert.equal(buffer.count,0);
});
test('Rain smooths the finish and cleanup restores the original material',()=>{
  const mat=new MeshPhysicalMaterial({roughness:.34});
  const mesh=new Mesh(undefined,mat),finish=vehicleFinish(mesh,true);
  finish.update(0,0,1);
  assert.ok(mat.roughness<.34);
  finish.update(0,100,0);
  assert.ok(mat.roughness>.34);
  finish.dispose();
  assert.equal(mat.roughness,.34);
  assert.equal(mat.envMap,null);
  mesh.geometry.dispose();mat.dispose();
});
