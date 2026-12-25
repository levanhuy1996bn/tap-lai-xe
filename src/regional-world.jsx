import {Strand,islandDetails} from './shore.jsx';
import {beach} from './game/coast.js';
import {heritage} from './heritage.js';
import {riverX,riverPose} from './game/pass-profiles.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {staticModel} from './static-model.js';
import {useScenery,Scenery} from './atlas-models.jsx';
import {landscape,bank,routes,tide} from './game/landscapes.js';
import {Sign} from './yard.jsx';
import {townLots} from './game/towns.js';
import {localStrips} from './game/intercity.js';
import {datPavementIndex} from './dat-streets.js';
import {datRoadWidth} from './dat.js';

function elevation(r,route,x,f){
 const q=r.point(x,f);
 return route.heightAt(q.x,q.z);
}
function* designSteps(r,route,low){
 let seed=r.id.charCodeAt(0)*765+r.id.charCodeAt(1);
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const {box,add,bush,finish}=staticModel(),sites=[];
 const height=(x,f)=>elevation(r,route,x,f);
 // Keep fields, trees and rocks off the streets of the neighbouring town.
 const town=townLots(r.id).map(o=>r.local(o));
 const free=(x,f,size)=>!route.pavement(r.point(x,f),{margin:size})&&
   !town.some(o=>Math.abs(o.x-x)<7+Math.min(size,14)&&Math.abs(o.f-f)<7+Math.min(size,14));
 const karst=['karst','bay'].includes(r.style);
 const hills=['terrace','coffee','pine','ridge'].includes(r.style);
 const tea=r.style==='coffee',delta=r.style==='delta',royal=r.style==='imperial';
 const sides=[-1,1];
 const wood='#885031',cream='#ffe5aa',gold='#e6ab43',iron='#485b60';
 const beam=(a,b,w,color)=>{
   const v=new T.Vector3(...a),u=new T.Vector3(...b),d=u.clone().sub(v);
   const g=new T.BoxGeometry(w,d.length(),w);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
   add(g,color,...v.lerp(u,.5).toArray(),1,1,1);
 };
 function palm(x,y,z,k){
   const h=6*k;
   beam([x,y-.4,z],[x+k,y+h,z],.29*k,'#856444');
   for(let i=0;i<11;i++){
     const a=i*2.4,l=(2.6+rand())*k;
     const leaf=new T.PlaneGeometry(l,.73*k,10,4),p=leaf.attributes.position;
     for(let j=0;j<p.count;j++){
       const t=p.getX(j)/l+.5,v=p.getY(j)*Math.sin(t*Math.PI);
       p.setXYZ(j,t*l,k*(3*t-4*t*t+i%3*t*.65)-Math.abs(v)*.6,v);
     }
     leaf.rotateY(a);leaf.computeVertexNormals();
     add(leaf,i%3===0?'#829a34':'#42732f',x+k,y+h,z,1,1,1);
   }
 }
 for(const side of sides){
   yield;
   if(r.pass&&side>0)continue;
   // Layered ridges cast a distant silhouette behind the cultivated slopes.
   if(!r.sea||side<0)for(let j=0;j<10;j++){
     const x=side*(130+rand()*105),f=-170+j*52,h=(hills?74:karst?46:12)*(1+rand());
     if(!free(x,f,65))continue;
     const g=new T.SphereGeometry(1,24,16),p=g.attributes.position;
     for(let i=0;i<p.count;i++){
       const a=p.getX(i),b=p.getZ(i);
       p.setY(i,p.getY(i)*(.96+.075*Math.sin(a*19+b*7)+.05*Math.sin(b*32)+.015*Math.cos(a*63)));
     }
     g.computeVertexNormals();
     add(g,j%2?'#32533d':'#466444',x,-6,-f,85,h,85);
   }
   if(karst)for(let i=0;i<(low?5:10);i++){
     const f=-65+i*(low?76:38)+rand()*18,x=side*(51+rand()*84),w=16+rand()*25;
     if(r.id==='nb'&&x-w<47&&x>0&&f<155||!free(x,f,w*1.28)||routes[r.id]&&x>0&&Math.abs(f)<70)continue;
     sites.push({kind:'Karst',x,y:-6,z:-f,scale:[w,w*(1.35+rand()*1.8),w],angle:rand()*6});
   }
   yield;
   if(!r.sea||side<0)for(let f=-95;f<275;f+=low?17:9){
     const x=side*(10+rand()*8),y=height(x,f),k=.76+rand()*.66;
     if(!free(x,f,3)||bank(r,x,f)<3||r.bridge&&f>12&&f<93)continue;
     if(r.id==='ha'&&side<0&&f>4&&f<65||r.id==='nb'&&f>0&&f<145||r.style==='karst'&&side<0&&f>5&&f<52)continue;
     if(delta||r.sea)palm(x,y,-f,k);
     else if(r.style==='pine')for(let j=0;j<5;j++)add(new T.ConeGeometry(1,1,13),'#22563f',x,y+(2+j*1.7)*k,-f,(3-j*.4)*k,6*k,(3-j*.4)*k);
     else sites.push({kind:'Tree',x,y:y-.09,z:-f,angle:rand()*6,scale:[k,k,k],evergreen:true});
   }
   if(r.id==='nb'&&side<0||r.id==='ha')continue;
   if(hills||r.style==='fields'||r.style==='karst'){
     if(r.sea&&side>0||r.style==='karst'&&side>0)continue;
     const count=hills?16:8;
     for(let row=0;row<count;row++){
       yield;
       const g=new T.PlaneGeometry(1,1,3,100),p=g.attributes.position;
       for(let i=0;i<p.count;i++){
         const f=-100+360*Math.floor(i/4)/100,t=i%4;
         const k=row+(t===0?0:t===1?.88:t===2?.97:1);
         const x=side*(9+k*(hills?5:7)+2.6*Math.sin(f*.053+k*.14)+1.4*Math.sin(f*.12+k*.24));
         const h=height(x,f)+(hills?row*(tea?1.2:2.08):.08)+.09;
         const floor=height(x,f);
         let y=!free(x,f,1.4)?floor-.8:t===0?h-(hills?2.4:.25):h+(t===2?.16:0);
         // Step down towards roads and houses instead of ending in a cliff.
         if(hills&&y>floor+.6)for(const [margin,rise] of [[4,.6],[8,2],[13,4.5],[20,9]])
           if(y>floor+rise&&!free(x,f,margin)){y=floor+rise;break}
         p.setXYZ(i,x,y,-f);
       }
       g.computeVertexNormals();
       const rim=new T.PlaneGeometry(1,1,1,100),rv=rim.attributes.position;
       for(let i=0;i<rv.count;i++){
         const j=4*Math.floor(i/2);
         rv.setXYZ(i,p.getX(j)+side*.02,p.getY(j+1)-(i%2?.04:hills?1.65:.18),p.getZ(j));
       }
       rim.computeVertexNormals();
       add(rim,tea?'#834a2d':'#716434',0,0,0,1,1,1);
       add(g,tea?['#3d6823','#557f25','#628331'][row%3]:['#98ae37','#cebc45','#a2b536','#799936'][row%4],0,0,0,1,1,1);
     }
   }
 }
 // Ground cover uses a single indexed strip batch instead of a mesh per plant.
 const blades=[],indices=[];
 for(const side of sides){
   for(let i=0;i<(low?950:4900);i++){
     if(i%400===0)yield;
     const f=rand()*125-25,x=side*(r.road.width+.65+rand()**2*5);
     if(r.pass&&side>0&&Math.abs(f-r.pass.stop)<13)continue;
     if(!free(x,f,.3)||bank(r,x,f)<2||routes[r.id]&&side>0&&Math.abs(f-6)<2)continue;
     const y=height(x,f)-.11,w=.045+rand()*.08,h=.22+rand()*.47,l=blades.length/3;
     blades.push(x-w,y,-f,x+w,y,-f,x+.13,y+h,-f+.05);
     indices.push(l,l+1,l+2);
   }
   yield;
   for(let i=0;i<62;i++){
     const f=-15+rand()*152,x=side*(r.road.width+2+rand()*2);
     if(r.pass&&side>0&&Math.abs(f-r.pass.stop)<13)continue;
     if(!free(x,f,1)||bank(r,x,f)<2||routes[r.id]&&side>0&&Math.abs(f-6)<3)continue;
     const y=height(x,f);
     bush(i%3?'#516f22':'#88a53d',x,y+.16,-f,.4+rand()*.56,.35+rand()*.48);
     if(i%3===0)for(let j=0;j<5;j++)bush(i%2?'#f3cb36':'#fff1c6',x+rand()-.5,y+.81,-f+rand()-.5,.08);
   }
 }
 if(indices.length){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(blades,3));g.setIndex(indices);g.computeVertexNormals();
   add(g,'#8d9e38',0,0,0,1,1,1);
 }
 if(r.bridge){
   const metal=royal?'#6c9198':delta?'#f4ece1':gold;
   const w=r.road.width-.18;
   for(const side of sides){
     const x=w*side;
     for(let i=0;i<=44;i++){
       const f=10+i*2,y=height(x,f);
       box(iron,x,y+.48,-f,.11,1.05,.11);
       if(i<44)for(const h of [.42,.95])beam([x,y+h,-f],[x,height(x,f+2)+h,-f-2],.105,metal);
     }
     if(delta){
       box(cream,x,7,-54,.85,21,1.1);
       for(const dir of sides)for(let n=1;n<=6;n++){
         const f=54+dir*n*7;
         beam([x,18-n*.75,-54],[x,height(x,f)+1,-f],.085,'#fffbe4');
       }
     }else for(let j=0;j<(royal?6:3);j++){
       const arc=t=>{
         const f=10+(28*j+t)*(royal?.5:1);
         return [x,height(x,f)+1+Math.sin(t*Math.PI/28)*(royal?3.25:6),-f];
       };
       for(let n=0;n<14;n++){
         const a=arc(n*2),b=arc(n*2+2);
         beam(a,b,.34,metal);
         beam(a,[x,height(x,-a[2]),a[2]],.12,metal);
         beam(a,[x,b[1]-.62,b[2]],.12,metal);
       }
     }
   }
 }
 if(royal||r.id==='pn'){
   const {x,f}=r.solids[0],y=height(x,f);
   box('#ad8258',x,y+.85,-f,21,2.2,10);
   for(let storey=0;storey<3;storey++){
     const w=10-storey*2.2,h=y+2+storey*3.3;
     box('#a03e23',x,h+1.1,-f,w*1.5,2.5,5);
     for(let i=-3;i<=3;i++){
       box('#642c21',x+i*w*.24,h+1.1,-f+3,.21,2.7,.21);
       box(gold,x+i*w*.24,h+2.22,-f+3,.28,.2,.31);
     }
     const roof=new T.PlaneGeometry(1,1,24,8),v=roof.attributes.position;
     for(let i=0;i<v.count;i++){
       const a=v.getX(i)*2,b=v.getY(i)*2;
       v.setXYZ(i,a*w,1.65*(1-Math.abs(b))+.95*a**6*b**2,b*4.5);
     }
     roof.computeVertexNormals();add(roof,royal?'#d58b25':'#414944',x,h+2.25,-f,1,1,1);
     for(const side of sides)box(gold,x,h+3.9,-f+side*.09,w*2,.17,.14);
   }
 }
 if(r.id==='pn'){
   const x=30,f=63,y=height(x,f);
   add(new T.TorusGeometry(7,3,12,26,Math.PI),'#525950',x,y-1,-f,1,1,1);
   add(new T.SphereGeometry(1,20,10),'#15262a',x,y-1,-f-1,5,6,1);
   for(let j=0;j<30;j++)bush('#395c2e',x+rand()*16-8,y+6+rand()*3,-f+rand()*3,1.4);
 }
 if(hills){
   // A gravel walk follows the inside edge of the first field.
   const trail=new T.PlaneGeometry(1,1,1,72),v=trail.attributes.position;
   for(let i=0;i<v.count;i++){
     const f=Math.floor(i/2)-4,x=-7.2-.55*Math.sin(f*.17)+(i%2?1:-1);
     v.setXYZ(i,x,height(x,f)+.14,-f);
   }
   trail.computeVertexNormals();
   add(trail,'#ba9969',0,0,0,1,1,1);
   for(let j=0;j<8;j++){
     const f=5+j*8,x=-8.6-.55*Math.sin(f*.17),y=height(x,f);
     box(cream,x,y+.46,-f,.26,1,.26);
     box('#b73c29',x,y+1,-f,.27,.21,.27);
   }
 }
 if(r.id==='nb'){
   for(let i=0;i<10;i++){
     const f=5+18*i,x=riverX(f)+32+5*Math.sin(i);
     if(free(x,f,18))sites.push({kind:'Karst',x,y:height(x,f)-6,z:-f,scale:[14,28+12*Math.sin(i*1.92),14],angle:i});
   }
   for(let i=0;i<54;i++){
     const f=82+i*1.18,x=riverX(f)-12.4;
     if(!free(x,f,1))continue;
     const y=height(x,f);
     bush(i%3?'#9da336':'#d5b949',x,y+.14,-f,1.38,.55);
     if(i%7===0)sites.push({kind:'Tree',x:x-2,y:height(x-2,f),z:-f,scale:[.64,.65,.64],angle:i,evergreen:true});
   }
 }
 if(r.style==='bay')sites.push({kind:'Karst',x:39,y:-4,z:-65,scale:[13,33,14],angle:1.3});
 if(routes[r.id]){
   for(let i=0;i<30;i++){
     const x=8+i*.42;
     box(i%2?wood:'#ab7950',x,height(x,6),-6,.407,.15,3.2);
   }
   islandDetails(r,{add,box,palm,bush,beam,height,rand,low,sites});
   for(let i=0;i<31;i++)box(wood,156+i*.52,height(156+i*.52,6),-6,.5,.21,3.6);
 }
 yield;
 heritage(r,{box,bush,beam,add,height,low,free});
 yield;
 return {geometry:finish(),sites};
}

// Scenery depends on the region and the road network, not on the streamed
// window it happens to be seen from. Sample a fixed copy of the surrounding
// roads, build once ahead of arrival and keep the result until the region is left.
const grounds=new WeakMap();
function groundOf(route,r){
 const core=route.corridor??route;
 if(!grounds.has(core))grounds.set(core,new Map());
 const cache=grounds.get(core);
 if(!cache.has(r.id)){
   const ground={...core,corridor:core,sideRoads:[...new Set([...core.sideRoads,...localStrips(r,900)])]};
   ground.pavement=datPavementIndex(ground,datRoadWidth);
   cache.set(r.id,ground);
 }
 return cache.get(r.id);
}
let built=null;
const same=(b,r,route,low)=>b&&b.r===r&&b.low===low&&b.core===(route.corridor??route);
function design(r,route,low,until=Infinity){
 if(!same(built,r,route,low)){
   if(built&&!built.uses)built.result?.geometry.dispose();
   built={r,low,core:route.corridor??route,steps:designSteps(r,route,low),uses:0,result:null};
 }
 while(!built.result){
   const step=built.steps.next();
   if(step.done)built.result=step.value;
   else if(performance.now()>=until)return null;
 }
 return built;
}
function Water({r,route,session}){
 const ref=useRef();
 const geo=useMemo(()=>{
   const g=new T.PlaneGeometry(620,620,145,145).rotateX(-Math.PI/2);
   const v=g.attributes.position,depth=new Float32Array(v.count);
   const datum=route.heightAt(r.x,r.z);
   for(let i=0;i<v.count;i++){
     const x=v.getX(i),f=-v.getZ(i),d=bank(r,x,f);
     const coastal=r.sea||r.bridge;
     depth[i]=Math.min(-d,beach(r,x,f));
     v.setY(i,(coastal?datum:elevation(r,route,x,f))-(r.id==='mp'?18:1.35)-Math.max(0,d)*.95);
   }
   g.setAttribute('shoreDepth',new T.BufferAttribute(depth,1));
   g.computeVertexNormals();return g;
 },[r,route.heightAt]);
 useEffect(()=>()=>geo.dispose(),[geo]);
 const time=useMemo(()=>({value:0}),[]);
 useFrame(()=>{
   time.value=session.current.datClock;
   ref.current.position.y=tide(time.value);
 });
 const shader=useMemo(()=>s=>{
   s.uniforms.riverTime=time;
   s.vertexShader='uniform float riverTime; attribute float shoreDepth; varying vec3 shore;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     shore=vec3(position.x,shoreDepth,position.z);
     transformed.y+=.058*sin(position.x*.66+riverTime*1.6+sin(position.z*.31))+.035*sin(position.z*.8-riverTime);
   `);
   s.fragmentShader='uniform float riverTime; varying vec3 shore;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvW=shore.xz;
      float tW=riverTime;
      float swell=sin(uvW.y*1.9+sin(uvW.x*.9+tW)+tW*1.6+sin(uvW.x*.23-uvW.y*.41));
      float ripple=sin(uvW.x*3.7+tW+sin(uvW.y*7.0-tW)+swell*3.);
      float sheen=pow(max(0.,swell*.44+ripple*.56),9.);
      float freq=1.-smoothstep(.05,1.,fwidth(uvW.y));
      float surf=shore.y+.45*swell+.26*ripple+.54*sin(tW*1.35+uvW.y*.37);
      float foam=(1.-smoothstep(.16,1.1,abs(surf-1.3)))+.43*(1.-smoothstep(.1,.56,abs(surf-3.6+sin(tW))));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.63,.55),.69*(1.-smoothstep(1.,14.,shore.y)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.89,.98,.95),clamp(foam*(.68+.21*ripple),0.,1.));
      diffuseColor.rgb+=freq*(vec3(.26,.34,.32)*sheen+.013*ripple);
   `);
 },[time]);
 return <mesh ref={ref} geometry={geo}>
   <meshStandardMaterial color={r.sea?'#24899b':r.id==='nb'?'#23584e':'#287265'} metalness={.1} roughness={.24} onBeforeCompile={shader}/>
 </mesh>;
}
function Mist({r,route,session,low}){
 const group=useRef();
 const texture=useMemo(()=>{
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=128;
   const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'#eef8ff');g.addColorStop(.55,'#e5f3ff70');g.addColorStop(1,'#e5f3ff00');
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
   return new T.CanvasTexture(canvas);
 },[]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 useFrame(()=>{group.current.position.z=8*Math.sin(session.current.datClock*.09)});
 return <group ref={group}>{Array.from({length:low?5:13},(_,i)=>
   <sprite key={i} position={[40+i%3*11,elevation(r,route,0,0)+(r.id==='mp'?-6:6)+Math.sin(i)*3,55-i*17]} scale={[67,11+i%4*3,1]}>
     <spriteMaterial map={texture} transparent opacity={r.id==='oq'?.62:.26} depthWrite={false}/>
   </sprite>)}</group>;
}
function Sampan({r,route,session}){
 const boat=useRef(),lamp=useRef();
 useFrame(()=>{
   const car=session.current,trip=car.coastalTrip;
   const {x,f,heading,cave}=riverPose(trip?.river?trip.elapsed/48:0);
   boat.current.position.set(x,elevation(r,route,x,f)-1.18+tide(car.datClock),-f);
   boat.current.rotation.set(0,heading,.02*Math.sin(car.datClock*2));
   lamp.current.intensity=cave?42:0;
 });
 return <group ref={boat}>
   <mesh scale={[.86,.34,2.9]}><sphereGeometry args={[1,20,10]}/><meshStandardMaterial color="#663c21"/></mesh>
   {[-1,0,1].map(i=><mesh key={i} position={[0,.34,i*1.29]}><boxGeometry args={[1.45,.09,.32]}/><meshStandardMaterial color="#c49b65"/></mesh>)}
   <pointLight ref={lamp} position={[0,2,-1.2]} color="#ffcd83" distance={10} intensity={0}/>
 </group>;
}
function Launch({r,route,session}){
 const ref=useRef();
 useFrame(()=>{
   const car=session.current,trip=car.coastalTrip;
   for(let i=0;i<2;i++)ref.current.children[i].visible=i<(trip?.bags??0);
   const pos=trip?.phase==='island'?{x:156,f:6}:trip&&trip.phase!=='check'?r.local(car.onFoot):{x:21,f:6};
   ref.current.position.set(pos.x,elevation(r,route,pos.x,pos.f)+tide(car.datClock)*.34,-pos.f);
   ref.current.rotation.z=.012*Math.sin(car.datClock*1.7);
 });
 return <group ref={ref}>
   {[0,1].map(i=><mesh key={'bag'+i} position={[-2.4,.46,i?-.8:.8]}><boxGeometry args={[.42,.72,.55]}/><meshStandardMaterial color={i?'#a25328':'#324364'}/></mesh>)}
   <mesh position={[0,-.61,0]} scale={[4.9,1.06,1.8]}><sphereGeometry args={[1,24,12]}/><meshStandardMaterial color="#155473"/></mesh>
   {[[0,0,0,8.1,.2,3,'#f6eee0'],[0,2.38,0,6,.16,3,'#b73723'],...[-2.9,2.9].flatMap(x=>[-1.35,1.35].map(z=>[x,1.2,z,.11,2.4,.11,'#598694'])),[0,.42,1.4,7,.62,.1,'#f9cc63'],[0,.42,-1.4,7,.62,.1,'#f9cc63']].map(([x,y,z,w,h,d,color],i)=>
     <mesh key={i} position={[x,y,z]}><boxGeometry args={[w,h,d]}/><meshStandardMaterial color={color}/></mesh>)}
 </group>;
}

function Place({r,route:source,session,low}){
 const models=useScenery();
 const route=useMemo(()=>groundOf(source,r),[source.corridor??source,r]);
 const scene=useMemo(()=>design(r,route,low),[r,route,low]);
 const {sites,geometry}=scene.result;
 useEffect(()=>{
   scene.uses++;
   return ()=>{
     scene.uses--;
     if(built===scene&&!scene.uses)built=null;
     if(!scene.uses)geometry.dispose();
   };
 },[scene,geometry]);
 const dock=routes[r.id];
 return <group name={'region-'+r.id} position={[r.x,0,r.z]} rotation-y={r.yaw}>
   <mesh geometry={geometry} receiveShadow castShadow><meshStandardMaterial vertexColors side={T.DoubleSide} roughness={.87}/></mesh>
   {models&&<Scenery models={models} sites={sites} reducedMotion={low}/>}
   {r.pass&&<>
     <Sign text={r.pass.view} position={[9,elevation(r,route,7,r.pass.stop)+1.86,-r.pass.stop-7.86]} post={false} width={3.6} height={.8} fontSize={90} color="#164b44" ink="#fff2bf"/>
     <Mist {...{r,route,session,low}}/>
   </>}
   {r.id==='nb'&&<><Sampan {...{r,route,session}}/><Sign text="TRÀNG AN · TAM CỐC" position={[10,elevation(r,route,10,6)+1.9,-8]} width={4.2} height={.82} color="#15594d" ink="#fff"/></>}
   {(r.sea||r.bridge||r.style==='karst'||r.id==='mp'||r.id==='ha')&&<Water {...{r,route,session}}/>}
   {r.sea&&<Strand r={r} route={route}/>}
   {dock&&<><Strand r={r} route={route} island/>
     <Sign text={dock[1].toUpperCase()} color="#0a595f" ink="#fff" width={4} height={1} fontSize={112} position={[171,elevation(r,route,171,6)+1.7,-9]} rotation={-Math.PI/2}/>
     <pointLight color="#ffdc87" intensity={65} distance={19} position={[186,elevation(r,route,186,17)+14,-17]}/><Launch {...{r,route,session}}/><Sign text={'BẾN TÀU · '+dock[1].toUpperCase()} color="#0a595f" ink="#fff" width={4} height={.92} fontSize={98} position={[10,elevation(r,route,10,9)+1.85,-9]}/></>}
 </group>;
}
export default function RegionalWorld({route,session,low}){
 const [r,set]=useState(()=>landscape(session.current.onFoot??session.current));
 useFrame(()=>{
   const p=session.current.onFoot??session.current;
   const next=landscape(p);
   if(r!==next){set(next);return}
   if(r)return;
   const coming=landscape(p,620);
   if(coming){
     const ground=groundOf(route,coming);
     if(!(same(built,coming,ground,low)&&built.result))design(coming,ground,low,performance.now()+2.5);
   }
 });
 return r?<Place key={r.id} {...{r,route,session,low}}/>:null;
}
