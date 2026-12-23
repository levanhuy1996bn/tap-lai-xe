import {senBenchModel} from './game/model-catalog.js';
import React,{useEffect,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {benchSite,checkBench,disposeBench,maxBenchBytes} from './game/sen-bench.js';

function BenchModel(){
  const [model,setModel]=useState(null);
  useEffect(()=>{
    const controller=new AbortController();
    let scene;
    async function load(){
      const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
      const response=await fetch(import.meta.env.BASE_URL+senBenchModel.path,{signal:controller.signal});
      if(!response.ok)return;
      const bytes=await response.arrayBuffer();
      if(bytes.byteLength>maxBenchBytes)return;
      const asset=await new GLTFLoader().parseAsync(bytes,'');
      scene=asset.scene;
      if(controller.signal.aborted)disposeBench(scene);
      else setModel(checkBench(scene));
    }
    load().catch(error=>{
      if(!controller.signal.aborted)console.warn('Dùng ghế đơn giản tại Hồ Sen',error);
    });
    return ()=>{controller.abort();if(scene)disposeBench(scene)};
  },[]);
  return model?<primitive object={model}/>:<>
    <mesh position-y={.42}><boxGeometry args={[1.8,.06,.48]}/><meshStandardMaterial color="#a56339"/></mesh>
    <mesh position={[0,.67,-.23]}><boxGeometry args={[1.8,.35,.04]}/><meshStandardMaterial color="#a56339"/></mesh>
    {[-.68,.68].map(x=><mesh key={x} position-x={x} position-y={.195}>
      <boxGeometry args={[.06,.39,.4]}/><meshStandardMaterial color="#384e59"/>
    </mesh>)}
  </>;
}

export function SenBench(){
  const group=useRef();
  const [near,setNear]=useState(false);
  const {x,z}=benchSite;
  useFrame(({camera})=>{
    const distance=(camera.position.x-x)**2+(camera.position.z-z)**2;
    group.current.visible=distance<100**2;
    if(!near&&group.current.visible)setNear(true);
  });
  return <group ref={group} position={[x,.14,z]}>{near&&<BenchModel/>}</group>;
}
