import React,{useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {lanAsset,lanPose} from './sen95/lan.js';
import {release} from './sen95/release.js';
import url from './sen95/lan.glb?url';

export function Guide({route,state}){
 const root=useRef(),animate=useRef();
 useEffect(()=>{
   const group=root.current;
   let disposed=false,model;
   new GLTFLoader().setMeshoptDecoder(lanAsset.decoder).load(url,({scene})=>{
     if(disposed)return release(scene);
     try{
       scene.rotation.y=Math.PI;
       scene.traverse(node=>{if(node.isMesh)node.castShadow=node.receiveShadow=true});
       animate.current=lanPose(scene);
       group.add(scene);
       model=scene;
     }catch(error){release(scene);console.warn(error)}
   },undefined,error=>console.warn('Không nạp được hướng dẫn viên',error));
   return ()=>{
     disposed=true;
     animate.current=null;
     if(model){group.remove(model);release(model)}
   };
 },[]);
 useFrame(({camera},dt)=>{
   if(!animate.current)return;
   const s=Math.min(route.length+1,state.s+2.7);
   const x=route.turn(s)-.85,z=-s;
   const waiting=state.speed<.1;
   const yaw=route.heading(s)+(waiting?Math.PI:0);
   const group=root.current;
   group.position.set(x,route.height(s),z);
   const delta=yaw-group.rotation.y;
   group.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-6*dt));
   group.updateMatrixWorld();
   animate.current(camera,Math.min(.1,dt),'walk',false,{x,z,facing:group.rotation.y,waving:waiting});
 });
 return <group ref={root} rotation-y={Math.PI}/>;
}
