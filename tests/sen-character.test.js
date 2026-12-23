import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Box3,Group,PerspectiveCamera,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {lanAsset,lanPose} from '../src/sen95/lan.js';

test('Lan giữ đủ thân, đầu, nón và tay chân ở ba mức chi tiết',async()=>{
  const bytes=await readFile(new URL('..'+lanAsset.url,import.meta.url));
  assert.ok(bytes.length<=lanAsset.limit);
  const {scene}=await new GLTFLoader().setMeshoptDecoder(lanAsset.decoder)
    .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const parent=new Group(),camera=new PerspectiveCamera(),pose=lanPose(scene);
  parent.add(scene);
  const sizes=new Map(),materials=new Set();
  let last=Infinity;
  for(const [lod,d] of [4,10,22].entries()){
    camera.position.z=d;
    pose(camera,.016,'idle',false);
    assert.equal(scene.userData.lod,lod);
    scene.updateMatrixWorld(true);
    let count=0,triangles=0;
    const box=new Box3();
    scene.traverseVisible(n=>{
      if(!n.isMesh)return;
      count++;
      materials.add(n.material);
      triangles+=n.geometry.index.count/3;
      const bounds=new Box3().setFromObject(n,true);
      box.union(bounds);
      const size=bounds.getSize(new Vector3()).toArray();
      if(!lod)sizes.set(n.parent.name,size);
      size.forEach((v,i)=>assert.ok(v>=sizes.get(n.parent.name)[i]*.9,n.name));
    });
    assert.equal(count,6);
    assert.ok(triangles<last);
    last=triangles;
    assert.ok(Math.abs(box.min.y)<.01&&Math.abs(box.max.y-lanAsset.heightWithHat-.004)<.01);
  }
  assert.equal(materials.size,1);
  camera.position.z=16;
  pose(camera,.016,'idle',false);
  assert.equal(scene.userData.lod,2);
  camera.position.z=4;
  pose(camera,.016,'idle',false);
  assert.equal(scene.userData.lod,0);
});
