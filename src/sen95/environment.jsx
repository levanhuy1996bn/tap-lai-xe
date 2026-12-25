import {useEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {EquirectangularReflectionMapping} from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {senTrialModels} from '../game/model-catalog.js';
const {park}=senTrialModels;

export function Environment({url=park.url}){
  const scene=useThree(s=>s.scene);
  useEffect(()=>{
    let disposed=false,previous,intensity,hdr;
    // Reflections are a finishing touch. Let the road and models load first.
    const timer=setTimeout(()=>new HDRLoader().load(url,map=>{
      if(disposed)return map.dispose();
      previous=scene.environment;
      intensity=scene.environmentIntensity;
      hdr=map;
      hdr.name='Sen95 Park';
      hdr.mapping=EquirectangularReflectionMapping;
      scene.environment=hdr;
      scene.environmentIntensity=park.intensity;
    },undefined,console.warn),900);
    return ()=>{
      disposed=true;
      clearTimeout(timer);
      if(hdr && scene.environment===hdr){
        scene.environment=previous;
        scene.environmentIntensity=intensity;
      }
      hdr?.dispose();
    };
  },[scene,url]);
  return null;
}
