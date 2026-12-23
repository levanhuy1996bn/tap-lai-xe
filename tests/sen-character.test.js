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

test('Hai người dùng xương độc lập, không cộng quãng đường và trở về sau khi nhảy',async()=>{
  const bytes=await readFile(new URL('..'+lanAsset.url,import.meta.url));
  const loader=new GLTFLoader().setMeshoptDecoder(lanAsset.decoder);
  const camera=new PerspectiveCamera();
  camera.position.z=3;
  async function actor(){
    const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
    new Group().add(scene);
    const pose=lanPose(scene);
    let count=0;
    scene.traverse(n=>{
      if(!n.isSkinnedMesh)return;
      count++;
      const {skinIndex:k,skinWeight:w}=n.geometry.attributes;
      for(let i=0;i<w.count;i++){
        assert.ok(Math.abs(w.getX(i)+w.getY(i)-1)<1e-5);
        assert.ok(Math.max(k.getX(i),k.getY(i))<n.skeleton.bones.length);
      }
    });
    assert.equal(count,18);
    return {scene,pose};
  }
  const a=await actor(),b=await actor();
  const p={x:0,z:0,facing:0};
  b.pose(camera,.016,'idle',false,p);
  const still=b.scene.getObjectByName('ForearmR').rotation.clone();
  for(let i=0;i<90;i++){
    p.z-=.045;
    a.pose(camera,1/60,i===15?'jump':'run',false,{...p,waving:true});
    assert.equal(a.scene.position.z,0);
    if(i===40)assert.ok(a.scene.getObjectByName('Hips').position.y>1.1);
  }
  assert.equal(a.scene.userData.motion,'run');
  assert.ok(b.scene.getObjectByName('ForearmR').rotation.equals(still));
  assert.ok(!a.scene.getObjectByName('ForearmR').rotation.equals(still));
  for(let i=0;i<90;i++)a.pose(camera,1/60,'idle',false,p);
  assert.ok(Math.abs(a.scene.getObjectByName('Hips').position.y-.902)<.001);
});
