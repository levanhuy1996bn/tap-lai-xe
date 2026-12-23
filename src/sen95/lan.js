import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

import {senTrialModels} from '../game/model-catalog.js';
export const lanAsset={...senTrialModels.lan,decoder:MeshoptDecoder};

export function lanPose(scene){
  const pivots=['Head','Tunic','SleeveL','SleeveR','SilkL','SilkR'].map(name=>scene.getObjectByName(name));
  if(pivots.some(p=>!p||p.children.length!==3))throw Error('GLB Hồ Sen thiếu điểm xoay hoặc mức chi tiết');
  const [head,tunic,left,right,legL,legR]=pivots;
  for(const pivot of pivots){
    for(const [i,mesh] of pivot.children.entries()){
      if(!mesh.isMesh||mesh.name!==pivot.name+'_LOD'+i)throw Error('Sai cấu trúc LOD '+pivot.name);
      mesh.visible=i===0;
    }
  }
  const [middle,far]=lanAsset.lod;
  let phase=0,stride=0,time=0,jump=0;
  return (camera,dt,motion,reduced)=>{
    const m=scene.parent.matrixWorld.elements;
    const d=Math.hypot(camera.position.x-m[12],camera.position.y-m[13],camera.position.z-m[14]);
    const previous=scene.userData.lod;
    // Use different return thresholds to avoid flicker at the boundary.
    const useFar=d>(previous===2?far-2:far);
    const useMiddle=d>(previous===0||previous==null?middle:middle-1);
    const lod=useFar?2:useMiddle?1:0;
    if(previous!==lod){
      for(const pivot of pivots)for(const mesh of pivot.children)mesh.visible=mesh.name.endsWith('_LOD'+lod);
      scene.userData.lod=lod;
    }
    if(reduced)jump=stride=time=0;
    else {
      time+=dt;
      phase+=dt*(motion==='run'?11:7);
      stride+=((motion==='run' ? .22 : motion==='walk' ? .15 : 0)-stride)*(1-Math.exp(-12*dt));
      if(motion==='jump'&&!jump)jump=.83;
      jump=Math.max(0,jump-dt);
    }
    const swing=Math.sin(phase)*stride;
    legL.rotation.x=-swing;
    legR.rotation.x=swing;
    left.rotation.x=swing*1.5;
    right.rotation.x=-swing*1.5;
    head.rotation.y=.045*Math.sin(time*1.4);
    tunic.rotation.y=.18*swing;
    scene.position.y=.004+Math.abs(swing)*.052+.36*Math.sin(Math.PI*jump/.83);
    scene.userData.motion=jump?'jump':motion;
  };
}
