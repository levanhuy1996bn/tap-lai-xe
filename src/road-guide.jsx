import React,{useEffect,useMemo} from 'react';
import {BufferGeometry,Float32BufferAttribute,DoubleSide} from 'three';
import {datPoint} from './dat-geometry.js';

export function RoadGuide({route,points,dim}){
 const stops=useMemo(()=>(route.junctions??[]).flatMap(j=>[j.stopAt,j.reverseStopAt]
   .filter(Number.isFinite).map(at=>datPoint(route.main,at))),[route]);
 const geometry=useMemo(()=>{
   const positions=[];
   let travel=0,next=7;
   for(let i=1;i<points.length&&travel<74;i++){
     const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.z-a.z);
     if(!length)continue;
     const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
     while(next<travel+length&&next<74){
       const x=a.x+dx*(next-travel),z=a.z+dz*(next-travel);
       next+=6;
       if(stops.some(q=>Math.hypot(q.x-x,q.z-z)<4))continue;
       const mark=[];
       const point=(u,v)=>{
         const px=x+u*dx-v*dz,pz=z+u*dz+v*dx;
         const y=route.heightAt(px,pz);
         if(!Number.isFinite(y))return false;
         mark.push(px,y+.064,pz);
         return true;
       };
       for(const side of [-1,1]){
         point(.85,0);point(-.23,.68*side);point(.09,0);
         point(.09,0);point(-.23,.68*side);point(-.92,.68*side);
       }
       if(mark.length===36)positions.push(...mark);
     }
     travel+=length;
   }
   const g=new BufferGeometry();
   g.setAttribute('position',new Float32BufferAttribute(positions,3));
   return g;
 },[route,points,stops]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry}><meshBasicMaterial side={DoubleSide} color={[3.2,1.43,.065]}
    transparent opacity={dim?.29:.83} depthWrite={false}/></mesh>;
}
