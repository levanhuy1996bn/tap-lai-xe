import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {Color,Object3D,Vector3} from 'three';
import {clearDrop,monthAt,updateCrowns,dropObstacles} from './map-season.js';
import {crown,airAt,noise} from './game/landscape.js';

const gold=new Color("#cd7529"),obj=new Object3D(),world=new Vector3();
export function MapLeaves({route,session,reduced}){
  const ref=useRef(),next=useRef(0),near=useRef([]);
  useFrame(({scene,camera,clock})=>{
    const now=clock.elapsedTime,car=session.current;
    if(now>=next.current){
      next.current=now+1;
      const month=monthAt(car),list=[];
      const collect=(node,p)=>{
        world.set(p.x,p.y,p.z).applyMatrix4(node.matrixWorld);
        const d=world.distanceToSquared(camera.position);
        if(d<35*35)list.push({p,d,origin:world.clone()});
      };
      scene.traverseVisible(node=>{
        if(!node.isMesh)return;
        updateCrowns(node,month,reduced?null:collect);
        if(node.userData.yardLeaf){
          const {color,scale,seed}=node.userData.yardLeaf;
          const state=crown(month,seed);
          node.material.color.set(color).lerp(gold,state.tint);
          node.scale.fromArray(scale).multiplyScalar(.4+.6*state.density);
        }
      });
      list.sort((a,b)=>a.d-b.d);
      const obstacles=list.length&&route?dropObstacles(route,camera.position):[];
      near.current=list.slice(0,48).filter(({origin})=>clearDrop(origin,obstacles)).slice(0,32);
    }
    const mesh=ref.current;
    mesh.count=0;
    if(reduced)return;
    const t=Number.isFinite(car.datStartedAt)?car.datClock:now;
    for(const {origin,p} of near.current){
      const w=airAt(t,origin.x,origin.z,Math.max(car.roadWet??0,car.climate?.gust??0));
      for(let j=0;j<2;j++){
        const a=noise(p.seed+j)*6.28;
        if(noise(p.seed+j+4)>p.fall)continue;
        const u=(t*.28+a)%1;
        // Keep the path within the planted footprint and fade before ground level.
        const drift=Math.min(.65,w.speed*.16)*u;
        obj.position.copy(origin);
        obj.position.x+=.28*Math.cos(a+t*2)+w.dx*drift;
        obj.position.z+=.28*Math.sin(a+t)+w.dz*drift;
        obj.position.y-=u*2.7;
        obj.rotation.set(a+u*11,t*2+a,u*8);
        obj.scale.set(.067,.012,.113).multiplyScalar(Math.min(1,u*10,(1-u)*8));
        obj.updateMatrix();
        mesh.setMatrixAt(mesh.count++,obj.matrix);
      }
    }
    if(mesh.count)mesh.instanceMatrix.needsUpdate=true;
  });
  return <instancedMesh ref={ref} args={[null,null,64]} frustumCulled={false}>
    <octahedronGeometry/><meshLambertMaterial color="#cc7229"/>
  </instancedMesh>;
}
