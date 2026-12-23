import {senBenchModel} from './model-catalog.js';
import {Box3,Vector3} from 'three';

export const benchSite={x:-468,z:241.15,width:senBenchModel.width,depth:.64};
export const maxBenchBytes=senBenchModel.limit;

export function checkBench(scene){
  const root=scene.getObjectByName('SenBench');
  if(!root||root.getWorldPosition(new Vector3()).length()>.001)throw Error('Sai tâm ghế');
  const bounds=new Box3().setFromObject(scene,true);
  const size=bounds.getSize(new Vector3());
  if(Math.abs(size.x-benchSite.width)>.002||Math.abs(bounds.min.y)>.002||
     Math.abs(size.y-.865)>.01||Math.max(-bounds.min.z,bounds.max.z)>benchSite.depth/2||size.z<.5)throw Error('Sai kích thước ghế');
  const wood=root.getObjectByName('Teak');
  if(!wood?.isMesh||!root.getObjectByName('Frame')?.isMesh)throw Error('Thiếu bộ phận ghế');
  const point=new Vector3(),positions=wood.geometry.attributes.position;
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i).applyMatrix4(wood.matrixWorld);
    if(point.y>.5&&point.z>-.15)throw Error('Sai chiều tựa lưng');
  }
  return scene;
}

export function disposeBench(scene){
  scene.traverse(o=>{
    if(!o.isMesh)return;
    o.geometry.dispose();
    o.material.dispose();
  });
}
