import {advanceStride,strideState} from '../game/stride.js';
import {expression} from '../game/avatar-expression.js';
import {fitSole} from '../game/sole-ground.js';
import {bindLan} from './skeleton.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

import {senTrialModels} from '../game/model-catalog.js';
export const lanAsset={...senTrialModels.lan,decoder:MeshoptDecoder};

export function lanPose(scene){
  const pivots=['Head','Tunic','SleeveL','SleeveR','SilkL','SilkR'].map(name=>scene.getObjectByName(name));
  if(pivots.some(p=>!p||p.children.length!==3))throw Error('GLB Hồ Sen thiếu điểm xoay hoặc mức chi tiết');

  for(const pivot of pivots){
    for(const [i,mesh] of pivot.children.entries()){
      if(!mesh.isMesh||mesh.name!==pivot.name+'_LOD'+i)throw Error('Sai cấu trúc LOD '+pivot.name);
      mesh.visible=i===0;
    }
  }
  const [middle,far]=lanAsset.lod;
  const rig=bindLan(scene,pivots),stride=strideState(),face={};
  let time=0,jump=0,elapsed=0,greeting=0;
  return (camera,dt,motion,reduced,p,visual)=>{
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
    elapsed+=dt;
    if(previous===lod&&motion!=='jump'&&elapsed<(lod===2?1/12:lod===1?1/30:0))return;
    dt=elapsed;elapsed=0;
    if(reduced){jump=time=0;stride.x=undefined}
    else {
      time+=dt;
      if(motion==='jump'&&!jump)jump=.84;
      jump=Math.max(0,jump-dt);
    }
    advanceStride(stride,p?.x??0,p?.z??0,p?.facing??0,dt);
    const gait=Math.min(1,stride.speed/.85);
    const t=.84-jump;
    const air=jump?Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.12)/.56))):0;
    const bend=t<.12?Math.sin(Math.PI*t/.12):t>.68?Math.sin(Math.PI*(t-.68)/.16):0;
    const sway=Math.sin(stride.phase)*gait;
    const mood=expression(face,time,7,dt,p?.lookAngle);
    const wave=p?.waving||p?.waveUntil>performance.now();
    greeting+=((wave&&!reduced?1:0)-greeting)*(1-Math.exp(-10*dt));
    const dip=.074*bend+.028*gait;
    rig.Hips.position.y=.902-dip+.34*air;
    rig.Spine.rotation.set(.09*stride.run+.16*bend,.094*sway,-stride.turn*.018);
    rig.Neck.rotation.set(.02*Math.sin(time*1.6)-.07*stride.run,mood.yaw-.08*sway,0);
    for(const [i,side] of ['L','R'].entries()){
      const f=stride.feet[i];
      if(visual?.ground&&p)fitSole(f,p.facing+f.rotation,visual.ground,p,visual.base,1);
      const eye=rig['Eye'+side];
      eye.scale.y=mood.open;
      eye.rotation.y=mood.eye;
      const z=-f.forward*(1-air);
      const h=.838-dip-f.lift-(f.height??0)-.13*air;
      const knee=2*Math.acos(Math.min(1,Math.hypot(h,z)/.838));
      const thigh=-Math.atan2(z,h)-knee*.5;
      rig['Thigh'+side].rotation.x=thigh;
      rig['Shin'+side].rotation.x=knee;
      rig['Foot'+side].rotation.set(-thigh-knee-(f.pitch??0),f.rotation,0);
      const hand=i?greeting:0;
      const swing=(i?-1:1)*sway*(.34+.22*stride.run);
      rig['UpperArm'+side].rotation.set(swing+.15-.57*air-.25*hand,0,(i?-1:1)*(.036+.22*air+1.06*hand));
      rig['Forearm'+side].rotation.set(-.21-.64*stride.run-.22*air,0,hand*(-1.92+.24*Math.sin(time*8)));
      rig['Hand'+side].rotation.z=.32*hand*Math.sin(time*8);
    }
    scene.position.y=.004;
    scene.userData.motion=jump?'jump':motion;
  };
}
