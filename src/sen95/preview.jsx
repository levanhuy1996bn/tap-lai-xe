import React,{useEffect,useRef,useState} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {AnimationMixer,Box3,EquirectangularReflectionMapping,LoopOnce} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {benchSite} from '../game/sen-bench.js';
import {lanAsset,lanPose} from './lan.js';
import {senTrialModels} from '../game/model-catalog.js';
const {walker,park}=senTrialModels;

function release(root){
  const materials=new Set();
  root.traverse(node=>{
    if(!node.isMesh)return;
    node.skeleton?.dispose();
    node.geometry.dispose();
    for(const mat of [node.material].flat()){
      if(materials.has(mat))continue;
      materials.add(mat);
      for(const value of Object.values(mat))if(value?.isTexture)value.dispose();
      mat.dispose();
    }
  });
}

function Environment(){
  const scene=useThree(s=>s.scene);
  useEffect(()=>{
    let disposed=false,previous,intensity,hdr;
    new HDRLoader().load(park.url,map=>{
      if(disposed)return map.dispose();
      previous=scene.environment;
      intensity=scene.environmentIntensity;
      hdr=map;
      hdr.name='Sen95 Park';
      hdr.mapping=EquirectangularReflectionMapping;
      scene.environment=hdr;
      scene.environmentIntensity=park.intensity;
    },undefined,console.warn);
    return ()=>{
      disposed=true;
      if(hdr && scene.environment===hdr){
        scene.environment=previous;
        scene.environmentIntensity=intensity;
      }
      hdr?.dispose();
    };
  },[scene]);
  return null;
}

function Character({lan,session,reduced,children}){
  const [root,setRoot]=useState(null);
  const jump=useRef(false);
  const rig=useRef();
  useEffect(()=>{
    let disposed=false;
    const loader=new GLTFLoader();
    if(lan)loader.setMeshoptDecoder(lanAsset.decoder);
    loader.load(lan?lanAsset.url:walker.url,({scene,animations})=>{
      if(disposed)return release(scene);
      scene.name='Sen95';
      if(lan){
        scene.rotation.y=Math.PI;
        scene.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});
        try{rig.current={scene,pose:lanPose(scene)}}
        catch(error){release(scene);console.warn(error);return}
        setRoot(scene);
        return;
      }
      const bounds=new Box3().setFromObject(scene,true);
      const scale=walker.height/(bounds.max.y-bounds.min.y);
      scene.scale.setScalar(scale);
      scene.position.y=.018-bounds.min.y*scale;
      scene.rotation.y=Math.PI;
      scene.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});
      const mixer=new AnimationMixer(scene);
      const actions=Object.fromEntries(animations.map(c=>[c.name,mixer.clipAction(c)]));
      actions.jump.setLoop(LoopOnce,1);
      actions.jump.clampWhenFinished=true;
      rig.current={mixer,actions};
      setRoot(scene);
    },undefined,console.warn);
    function key(e){
      if(e.code==='Digit0'&&!e.repeat&&!e.target.closest?.('input,textarea,[contenteditable]'))jump.current=true;
    }
    window.addEventListener('keydown',key);
    return ()=>{
      disposed=true;
      window.removeEventListener('keydown',key);
      const mixer=rig.current?.mixer;
      if(!mixer){
        if(rig.current)release(rig.current.scene);
        rig.current=null;
        return;
      }
      mixer.stopAllAction();
      mixer.uncacheRoot(mixer.getRoot());
      release(mixer.getRoot());
      rig.current=null;
    };
  },[lan]);
  useFrame(({camera},dt)=>{
    const p=session.current.onFoot;
    if(!p||!rig.current||!root)return;
    if(lan){
      const motion=reduced?'idle':jump.current?'jump':p.moving?(p.running?'run':'walk'):'idle';
      jump.current=false;
      rig.current.pose(camera,Math.min(dt,.1),motion,reduced);
      return;
    }
    const {actions,mixer}=rig.current;
    const airborne=actions.jump.isRunning()||jump.current;
    jump.current=false;
    const name=reduced?'idle':airborne?'jump':p.moving?(p.running?'run':'walk'):'idle';
    if(root.userData.motion!==name){
      if(reduced)mixer.stopAllAction();
      else actions[root.userData.motion]?.fadeOut(.13);
      actions[name].reset().play();
      if(root.userData.motion&&!reduced)actions[name].fadeIn(.13);
      root.userData.motion=name;
    }
    mixer.update(reduced?0:Math.min(dt,.1));
  });
  return root?<primitive object={root}/>:children;
}

export default function SenTrial({mode,session,blocked,reduced,children}){
  const [near,setNear]=useState(false);
  const [show,setShow]=useState(false);
  useFrame(()=>{
    const car=session.current,p=car.onFoot;
    const inside=!!p&&Math.hypot(p.x-benchSite.x,p.z-benchSite.z)<(near?32:28);
    if(inside!==near)setNear(inside);
    const allowed=inside&&!p.bike&&!blocked&&!p.activity&&!p.resting&&!p.ride&&!p.water&&!p.bank&&!p.carrying&&!p.slide&&!car.skiff&&(!car.doorStep||performance.now()-car.doorStep.at>520);
    if(show!==allowed)setShow(allowed);
  });
  return <>
    {near&&mode!=='model'&&<Environment/>}
    {show&&mode!=='light'?<Character lan={mode==='lan'} session={session} reduced={reduced}>{children}</Character>:children}
  </>;
}
