import React,{useEffect,useRef,useState} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {AnimationMixer,Box3,EquirectangularReflectionMapping,LoopOnce} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {benchSite} from '../game/sen-bench.js';
import {lanAsset,lanPose} from './lan.js';
import {senTrialModels} from '../game/model-catalog.js';
const {walker,park}=senTrialModels;

import {release} from './release.js';

export function Environment({url=park.url}){
  const scene=useThree(s=>s.scene);
  useEffect(()=>{
    let disposed=false,previous,intensity,hdr;
    new HDRLoader().load(url,map=>{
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
  },[scene,url]);
  return null;
}

export function Character({lan,visual,session,reduced,children,url=lan?lanAsset.url:walker.url,teal=false}){
  const [root,setRoot]=useState(null);
  const jump=useRef(false);
  const rig=useRef();
  useEffect(()=>{
    let disposed=false;
    const loader=new GLTFLoader();
    if(lan)loader.setMeshoptDecoder(lanAsset.decoder);
    loader.load(url,({scene,animations})=>{
      if(disposed)return release(scene);
      scene.name='Sen95';
      if(lan){
        scene.rotation.y=Math.PI;
        scene.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});
        if(teal)scene.traverse(node=>{
          if(!node.isMesh||!/^Tunic|^Sleeve/.test(node.name))return;
          const color=node.geometry.attributes.color;
          for(let i=0;i<color.count;i++){
            const red=color.getX(i);
            if(red>color.getY(i)*5&&red>color.getZ(i)*3)color.setXYZ(i,.02*red,.58*red,.68*red);
          }
          color.needsUpdate=true;
        });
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
  },[lan,url,teal]);
  useFrame(({camera},dt)=>{
    const p=session.current.onFoot;
    if(!p||!rig.current||!root)return;
    if(lan){
      const motion=reduced?'idle':jump.current?'jump':p.moving?(p.running?'run':'walk'):'idle';
      jump.current=false;
      rig.current.pose(camera,Math.min(dt,.1),motion,reduced,p,visual?.current);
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

export default function SenTrial({mode,visual,session,blocked,reduced,children}){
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
    {show&&mode!=='light'?<Character visual={visual} lan={mode==='lan'} session={session} reduced={reduced}>{children}</Character>:children}
  </>;
}
