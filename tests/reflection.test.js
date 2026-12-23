import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,MeshPhysicalMaterial,Texture,WebGLCoordinateSystem} from 'three';
import {reflectionProbe} from '../src/strada/reflection.js';

function rig(quality,road){
  const body=new Group(),shell=new Group(),scene=new Group();
  scene.add(body);body.add(shell);
  const mat=new MeshPhysicalMaterial({envMap:new Texture()});
  shell.add(new Mesh(undefined,mat));
  const probe=reflectionProbe(quality,road),faces=[],previous={};
  let target=previous,restored=0;
  const gl={
    coordinateSystem:WebGLCoordinateSystem,shadowMap:{autoUpdate:true},
    getRenderTarget:()=>target,getActiveCubeFace:()=>3,getActiveMipmapLevel:()=>1,
    setRenderTarget(next,face,level){
      target=next;
      if(next===previous){
        assert.deepEqual([face,level],[3,1]);
        restored++;
      }else {this.cube=next;faces.push(face)}
    },
    render(world,camera){
      assert.equal(world,scene);
      assert.ok(camera.isPerspectiveCamera);
      assert.equal(body.visible,false);
      assert.equal(this.shadowMap.autoUpdate,false);
      assert.equal(target.width,quality==='ultra'?128:64);
    }
  };
  return {probe,faces,mat,gl,body,shell,restored:()=>restored,
    step:(enabled=true,dt=.017)=>probe.update(gl,scene,body,shell,dt,enabled)};
}

test('local reflection is optional and respects frame pressure and hidden bodywork',()=>{
  for(const level of ['low','normal'])assert.equal(reflectionProbe(level),null);
  const {probe,step,shell,faces}=rig('high');
  step(false);step(true,.08);
  shell.visible=false;step();
  assert.deepEqual(faces,[]);
  shell.visible=true;
  step();step();
  assert.deepEqual(faces,[0]);
  probe.dispose();
});

test('six views before blending, preserves existing shaders and releases the cube',()=>{
  const {probe,step,mat,faces,restored,gl}=rig('ultra');
  const compile=mat.onBeforeCompile=shader=>{shader.uniforms.stripe={value:1}};
  const key=mat.customProgramCacheKey;
  step();
  const shader={uniforms:{},fragmentShader:'#include <opaque_fragment>'};
  mat.onBeforeCompile(shader);
  const {stripe,localGain,localSky}=shader.uniforms;
  assert.equal(stripe.value,1);
  assert.equal(localGain.value,0);
  let disposed=false;
  assert.equal(localSky.value,gl.cube.texture);
  gl.cube.addEventListener('dispose',()=>disposed=true);
  for(let i=0;i<60&&faces.length<6;i++)step();
  assert.deepEqual(faces,[0,1,2,3,4,5]);
  assert.equal(restored(),6);
  assert.ok(localGain.value>0);
  step(false);
  assert.equal(localGain.value,0);
  probe.dispose();
  assert.ok(disposed);
  assert.equal(mat.onBeforeCompile,compile);
  assert.equal(mat.customProgramCacheKey,key);
});

test('a failed cube render restores player, shadows and render target',()=>{
  const {probe,step,gl,restored,body}=rig('high');
  gl.render=()=>{throw Error('interrupted')};
  assert.throws(()=>step(),/interrupted/);
  assert.ok(body.visible&&gl.shadowMap.autoUpdate);
  assert.equal(restored(),1);
  probe.dispose();
});

test('wet pavement reads only complete cube views and cannot sample the framebuffer being written',()=>{
  const road={roadCube:{value:null},roadBlend:{value:0}};
  const {probe,step,gl,faces}=rig('high',road);
  const render=gl.render;
  gl.render=function(...args){
    assert.equal(road.roadCube.value,null);
    assert.equal(road.roadBlend.value,0);
    render.apply(this,args);
  };
  for(let i=0;i<120&&faces.length<8;i++){
    step();
    if(faces.length<6)assert.equal(road.roadCube.value,null);
  }
  assert.equal(faces.length,8);
  assert.equal(road.roadCube.value,gl.cube.texture);
  assert.ok(road.roadBlend.value>0);
  step(false);
  assert.equal(road.roadCube.value,null);
  assert.equal(road.roadBlend.value,0);
  probe.dispose();
});

test('road shader shares the vehicle cube only in the detailed variant',async()=>{
  const {roadFinish}=await import('../src/road-finish.js');
  const {ShaderLib}=await import('three');
  const road={roadCube:{value:null},roadBlend:{value:0}};
  const detailed=roadFinish(road),standard=roadFinish();
  assert.notEqual(detailed.key,standard.key);
  for(const finish of [standard,detailed]){
    const shader={...ShaderLib.standard,uniforms:{}};
    finish.compile(shader);
    assert.equal(shader.uniforms.roadWet,finish.u.roadWet);
    assert.equal(shader.uniforms.roadCube,finish===standard?undefined:road.roadCube);
    assert.equal(shader.fragmentShader.includes('textureCube(roadCube'),finish===detailed);
  }
});

test('93 · unbinding the last reflective panel removes the previous road image',()=>{
  const road={roadCube:{value:null},roadBlend:{value:0}};
  const {probe,step,shell,faces}=rig('high',road);
  for(let n=0;n<60&&faces.length<6;n++)step();
  assert.ok(road.roadBlend.value>0);
  shell.clear();
  for(let n=0;n<12;n++)step();
  assert.equal(road.roadCube.value,null);
  assert.equal(road.roadBlend.value,0);
  probe.dispose();
});
