import React,{useMemo,useEffect} from 'react';
import * as T from 'three';
import {beach,routes} from './game/coast.js';
import {bank} from './game/landscapes.js';

export function islandDetails(r,{add,box,palm,bush,beam,height,rand,low,sites}){
 const id=routes[r.id][0],y=height(190,6);
 // Stone promontories frame a clear path from the jetty to the lookout.
 for(const side of [-1,1])for(let i=0;i<5;i++){
   const x=201+rand()*7,f=side*(12+rand()*9)+6;
   const h=(id==='cb'?21:id==='cd'?10:4)*(.55+rand()*.65);
   if(id==='cb')sites.push({kind:'Karst',x,y:y-2,z:-f,scale:[6,h,6],angle:i});
   else{
     bush('#897f6d',x,y-1,-f,5,h);
     bush('#375f32',x,y+h*.65,-f,5,h*.5);
   }
 }
 for(let i=0;i<(low?14:36);i++){
   const x=168+rand()*32,f=6+(i%2?1:-1)*(6+rand()*33);
   if(beach(r,x,f)>-3||Math.hypot(x-186,f-17)<6)continue;
   if(i%3===0||id==='pq')palm(x,y,-f,.77+rand()*.61);
   else sites.push({kind:'Tree',x,y,z:-f,scale:[.65,.83,.65],angle:i,evergreen:true});
   bush('#6d9035',x,y+.2,-f,1.3,.72);
 }
 for(let i=0;i<36;i++){
   const a=i*2.4,x=190+25*Math.cos(a),f=6+31*Math.sin(a);
   if(Math.abs(f-6)>5&&beach(r,x,f)>-4)bush('#887f71',x,y-.94,-f,.6+rand()*1.6,rand()*1.5);
 }
 for(let i=0;i<8;i++)for(const side of [-1,1]){
   const x=156+i*1.85,z=-6+1.62*side;
   box('#62422c',x,y-.93,z,.22,3.5,.22);
   box('#f3dfbb',x,y+.87,z,.25,.17,.25);
   if(i<7)beam([x,y+.63,z],[x+1.85,y+.63,z],.065,'#d2ad74');
 }
 // Harbour light and striped gallery.
 const tower=(radius,level,h,c)=>add(new T.CylinderGeometry(.88,1,1,20),c,186,y+level,-17,radius,h,radius);
 tower(3,.35,.7,'#786554');
 for(let i=0;i<6;i++)tower(2.12-i*.17,1.65+2*i,2,i%2?'#f3eddb':'#bd432d');
 tower(2.2,12.82,.36,'#33434a');
 tower(1.28,13.9,1.9,'#ffc452');
 tower(1.7,14.94,.23,'#393b36');
 add(new T.ConeGeometry(1,1,16),'#ac372a',186,y+15.68,-17,1.7,1.36,1.7);
 for(let i=0;i<12;i++)box('#27383e',186+1.95*Math.cos(i*Math.PI/6),y+13.43,-17+1.95*Math.sin(i*Math.PI/6),.09,1,.09);
 add(new T.TorusGeometry(1.95,.06,5,24),'#27383e',186,y+13.92,-17,1,1,1,Math.PI/2);
}

// Mesh shares the same signed shore distance as collision and the water shader.
export function Strand({r,route,island=false}){
 const geo=useMemo(()=>{
   const datum=route.heightAt(r.x,r.z);
   const g=new T.PlaneGeometry(island?70:25,island?112:616,island?90:24,island?130:240).rotateX(-Math.PI/2);
   const v=g.attributes.position,colors=[];
   for(let i=0;i<v.count;i++){
     const f=-v.getZ(i)+(island?6:0),x=v.getX(i)+(island?190:20+2.8*Math.sin(f*.047));
     const d=island?beach(r,x,f):-bank(r,x,f);
     const path=island&&Math.abs(f-6-Math.sin(x*.32)*.55)<1.6;
     const mix=T.MathUtils.smoothstep(-d,4,9);
     const shade=new T.Color('#f6dfaa').lerp(new T.Color(path?'#d8ba84':'#82a349'),mix)
       .lerp(new T.Color('#987347'),T.MathUtils.smoothstep(d,1,5));
     colors.push(...shade.multiplyScalar(.94+.06*Math.sin(x*5+f*8)).toArray());
     let y=datum+.012-Math.min(5,Math.max(0,d+2)*.43);
     if(!island){
       const q=r.point(x,f);
       y+=(route.heightAt(q.x,q.z)-datum)*T.MathUtils.smoothstep(-d,0,3);
       if(d< -3)y+=d+3;
     }
     v.setXYZ(i,x,y,-f);
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
   return g;
 },[r,route,island]);
 useEffect(()=>()=>geo.dispose(),[geo]);
 return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors roughness={.91}/></mesh>;
}
