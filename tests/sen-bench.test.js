import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {checkBench,disposeBench,maxBenchBytes} from '../src/game/sen-bench.js';

async function loadBench(){
  const data=readFileSync(process.env.SEN_BENCH_GLB||'public/models/sen-bench.glb');
  assert.ok(data.length<=maxBenchBytes);
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'');
  return scene;
}

test('Hồ Sen · GLB đúng kích thước, vật liệu và điểm xoay, tựa lưng ở -Z',async()=>{
  const scene=await loadBench();
  assert.equal(checkBench(scene),scene);
  assert.equal(scene.getObjectByName('Teak').material.color.getHex(),0xa56339);
  assert.equal(scene.getObjectByName('Frame').material.color.getHex(),0x384e59);
  scene.rotation.y=Math.PI;
  assert.throws(()=>checkBench(scene),/tựa lưng/);
  scene.position.y=1;
  assert.throws(()=>checkBench(scene),/tâm/);
  disposeBench(scene);
});

test('Quy đổi trục ghế Y lên sang Z lên và trở về trong Three.js',async()=>{
  const scene=await loadBench();
  scene.rotateX(Math.PI/2);
  const bounds=new Box3().setFromObject(scene,true);
  const spans=bounds.getSize(new Vector3()).toArray();
  assert.ok(spans.every((value,i)=>Math.abs(value-[1.8,.562,.865][i])<.002));
  assert.ok(Math.abs(bounds.min.z)<.001);
  const point=new Vector3();
  scene.traverse(node=>{
    if(!node.isMesh)return;
    const positions=node.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i).applyMatrix4(node.matrixWorld);
      if(point.z>.5)assert.ok(point.y>.15);
    }
  });
  scene.rotateX(-Math.PI/2);
  assert.equal(checkBench(scene),scene);
  disposeBench(scene);
});
