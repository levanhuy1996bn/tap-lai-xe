import React,{useEffect,useMemo,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Group,InstancedMesh,Matrix4,Quaternion,Vector3,Color} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import url from './valley.glb?url';
import {markCrowns,seasonPart} from './map-season.js';
import {release} from './sen95/release.js';

let pending,shared,users=0;
export function useScenery(enabled=true){
 const [scene,set]=useState(null);
 useEffect(()=>{
   if(!enabled)return;
   let live=true;
   users++;
   pending??=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url).then(({scene})=>{
     if(!users){release(scene);pending=null;return null}
     shared=scene;
     return scene;
   }).catch(()=>{pending=null;console.warn('Dùng cảnh dự phòng vì chưa nạp được GLB');return null});
   pending.then(asset=>{if(live)set(asset)});
   return ()=>{
     live=false;
     if(!--users&&shared){
       release(shared);
       pending=null;
       shared=null;
     }
   };
 },[enabled]);
 return enabled&&scene===shared?scene:null;
}
const up=new Vector3(0,1,0);
export function Scenery({models,sites,state,reducedMotion=false}){
 const group=useMemo(()=>{
   const root=new Group();
   const matrix=new Matrix4(),spin=new Quaternion();
   for(const part of models.children){
     const batch=sites.filter(p=>part.name.startsWith(p.kind)).sort((a,b)=>b.z-a.z);
     if(!batch.length)continue;
     const mesh=new InstancedMesh(part.geometry,part.material,batch.length);
     mesh.name=part.name;mesh.castShadow=!part.name.startsWith('Karst');
     mesh.receiveShadow=true;
     mesh.userData.positions=batch;
     if(/Gate$|Door$/.test(part.name)){
       mesh.userData.leaf=part.name.endsWith('Gate')?'gate':'door';
       mesh.userData.slide=new Float32Array(batch.length);
       mesh.frustumCulled=false;
     }
     for(const [i,p] of batch.entries()){
       matrix.compose(new Vector3(p.x,p.y,p.z),spin.setFromAxisAngle(up,p.angle),new Vector3(...p.scale));
       mesh.setMatrixAt(i,matrix);
       const seed=Math.abs(Math.sin(p.z*24.73+p.x));
       const tint=part.name==='TreeLeaves'?(p.evergreen?0xdfffe8:0xfff4b9):part.name.endsWith('Walls')?[0xfff4dc,0xf5fbff,0xffebdf,0xecfff2][Math.floor(seed*4)%4]:0xffffff;
       mesh.setColorAt(i,new Color(p.lot&&part.name.endsWith('Walls')?p.lot.facade??tint:tint).multiplyScalar(.84+.18*seed));
     }
     if(part.name==='TreeLeaves'){
       if(!state)markCrowns(mesh,batch.map(({x,y,z,scale,evergreen},i)=>seasonPart(i,1,x,y+4*scale[1],z,undefined,evergreen)));
       mesh.material=part.material.clone();
       const wind={value:0};
       mesh.userData.wind=wind;
       mesh.material.onBeforeCompile=shader=>{
         shader.uniforms.leafTime=wind;
         shader.vertexShader='uniform float leafTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           float phase=dot(instanceMatrix[3].xz,vec2(.14,.27));
           float sway=sin(leafTime*1.32+phase)+.35*sin(leafTime*3.4+phase+position.x);
           transformed.x+=sway*.078*smoothstep(2.,6.,position.y);
           transformed.z+=sin(leafTime*4.1+position.x*1.7+phase)*.039*(1.-uv.y);
         `);
       };
     }
     mesh.computeBoundingSphere();
     root.add(mesh);
   }
   return root;
 },[models,sites]);
 const slideMatrix=useMemo(()=>new Matrix4(),[]);
 useFrame(({scene,clock},dt)=>{
   for(const mesh of group.children){
     if(mesh.userData.wind&&!reducedMotion)mesh.userData.wind.value=clock.elapsedTime;
     const {leaf,slide,positions}=mesh.userData;
     if(leaf)positions.forEach(({lot},i)=>{
       const target=lot[leaf]?1:0;
       if(target===slide[i])return;
       slide[i]=reducedMotion?target:slide[i]+Math.sign(target-slide[i])*Math.min(Math.abs(target-slide[i]),dt*4);
       mesh.getMatrixAt(i,slideMatrix);
       const shift=slide[i]*lot.scale[0]*(leaf==='gate'?2.15:1.95);
       slideMatrix.elements[12]=lot.x+shift*lot.c;
       slideMatrix.elements[14]=lot.z+shift*lot.s;
       mesh.setMatrixAt(i,slideMatrix);mesh.instanceMatrix.needsUpdate=true;
     });
     if(!state)continue;
     const sites=mesh.userData.positions;
     const far=scene.fog?.far??182;
     const margin=mesh.name.startsWith('Karst')?48:12;
     // Matrices are in travel order, with distant objects at the end.
     let n=sites.length;
     while(n&&-sites[n-1].z>state.s+far+margin)n--;
     mesh.count=n;
   }
 });
 useEffect(()=>()=>group.children.forEach(m=>{if(m.userData.wind)m.material.dispose();m.dispose()}),[group]);
 return <primitive object={group} dispose={null}/>;
}
