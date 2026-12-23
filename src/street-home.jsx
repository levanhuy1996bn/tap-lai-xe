import ParishShelf from './parish-shelf.jsx';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {localPoint,homeRise} from './game/walk-home.js';
import {themes} from './game/homes.js';

// Bake static details together. Doors have their own pivots and share one mesh.
function batch(build){
  const parts=[];
  function add(g,color,x,y,z,rotation=0){
    const shape=g.index?g.toNonIndexed():g;
    shape.rotateY(rotation).translate(x,y,z);
    const shade=new T.Color(color),n=shape.attributes.position.count;
    const colors=new Float32Array(n*3);
    for(let i=0;i<n;i++)shade.toArray(colors,i*3);
    shape.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.push(shape);
  }
  function box(x,y,z,w,h,d,color,r=0){
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),color,x,y,z);
  }
  function pot(x,y,z,s){
    add(new T.CylinderGeometry(.19*s,.13*s,.31*s,14),'#bc694b',x,y+.155*s,z);
    for(let i=0;i<11;i++){
      const leaf=new T.SphereGeometry(1,7,4).scale(.066*s,.29*s,.027*s)
        .rotateZ(.35+i*.09).translate(-.12*s,.46*s,0);
      add(leaf,['#245442','#578755','#809f4f'][i%3],x,y,z,i*2.4);
    }
  }
  build(box,add,pot);
  return mergeGeometries(parts);
}
const teak='#83482f',dark='#392b26',brass='#c49356',ivory='#fff2d8';
function facade(b,add,pot,wall,stair){
  b(0,1.67,-2.68,3.7,3.34,.14,wall);
  b(-1.78,1.67,0,.14,3.34,5.5,wall);
  b(1.78,1.67,-1.425,.14,3.34,2.65,wall);
  b(1.78,1.67,1.975,.14,3.34,1.55,wall);
  b(1.78,2.86,.55,.14,.96,1.3,wall);
  b(0,2.86,2.68,3.7,.96,.14,wall);
  if(!stair){
    b(0,3.32,0,3.93,.13,5.78,dark);
    b(0,3.22,0,3.67,.08,5.43,ivory);
  }else{
    const {x,z}=stair;
    // Split the intermediate slab around the 5×5 plan's stair cell.
    const floor=(l,r,n,s)=>{
      if(r-l>.001&&s-n>.001)b((l+r)/2,homeRise-.02,(n+s)/2,r-l,.2,s-n,'#c59668');
    };
    floor(-1.85,x-.34,-2.75,2.75);
    floor(x+.34,1.85,-2.75,2.75);
    floor(x-.34,x+.34,-2.75,z-.515);
    floor(x-.34,x+.34,z+.515,2.75);
    for(const side of [-1,1]){
      b(side*1.78,4.78,0,.14,2.9,5.5,wall);
      b(0,4.78,side*2.68,3.7,2.9,.14,wall);
      b(side*1.68,3.51,0,.07,.18,5.25,teak);
      b(0,3.51,side*2.58,3.4,.18,.07,teak);
    }
    b(0,6.17,0,3.7,.1,5.5,ivory);
    b(0,4.96,-2.58,2.32,1.51,.06,teak);
    b(0,4.96,-2.54,2.19,1.38,.04,'#a6d5dd');
    b(0,4.55,-2.51,2.15,.51,.025,'#598978');
    b(0,4.81,-2.49,2.17,.035,.04,ivory);
    b(0,4.18,-2.48,2.54,.085,.24,teak);
    for(const x of [-.73,0,.73])b(x,4.96,-2.49,.045,1.39,.045,ivory);
    for(const x of [-1.23,1.23])b(x,4.91,-2.49,.37,1.86,.1,'#417975');
    for(let i=0;i<3;i++){
      b(-1.67,4.8,(i-1)*1.22,.06,.96,.8,dark);
      const d=(i-1)*1.22;
      b(-1.63,4.8,d,.03,.83,.68,['#739a89','#c98057','#e0b960'][i]);
      add(new T.CircleGeometry(.115,20),'#ffde96',-1.61,4.95,d-.1,Math.PI/2);
      b(-1.60,4.65,d,.015,.15,.6,'#325c58');
      b(-1.59,4.51,d,.015,.16,.6,'#7ea8ae');
    }
  }
  for(const side of [-1,1]){
    const x=side*1.25;
    b(x,.47,2.68,1.2,.94,.14,wall);
    b(x,2.28,2.68,1.2,.2,.14,wall);
    for(const dx of [-.53,.53])b(x+dx,1.57,2.68,.14,1.3,.15,wall);
    for(const dx of [-.46,0,.46])b(x+dx,1.57,2.68,.047,1.29,.17,dark);
    for(const y of [.94,1.86,2.2])b(x,y,2.68,.96,.05,.17,dark);
    b(x,.9,2.8,1.07,.09,.32,teak);
    b(side*.66,1.24,2.78,.095,2.48,.14,teak);
    b(1.86,1.24,.55+side*.66,.14,2.48,.085,teak);
    b(side*1.78,1.59,2.78,.155,3.17,.18,dark);
    b(side*1.78,.28,2.78,.23,.52,.26,'#6c6861');
    pot(x,.06,3.09,1.31);
    for(let j=0;j<4;j++)b(x,.26+j*.136,2.763,1,.113,.03,'#c9976c');
  }
  b(0,2.48,2.8,1.53,.11,.18,dark);
  b(1.87,2.48,.55,.19,.11,1.54,dark);
  for(let i=-12;i<=12;i++)b(i*.151,2.71,3.03,.119,.085,.73,teak);
  b(0,2.78,3.04,3.98,.08,.79,'#43332a');
  for(let i=0;i<13;i++)b(1.866,1.58,-2.56+i*.17,.06,2.95,.055,teak);
  b(0,.07,3.13,1.42,.041,.69,'#876644');
  b(0,.093,3.13,1.32,.01,.6,'#b79961');
  for(let i=0;i<3;i++)b(0,.04,4+i*.56,1.34,.076,.49,'#b7afa1');
}
function furnish(b,add,pot,h){
  const [,wood,,accent]=h.theme;
  const room=h.room;
  for(let i=0;i<24;i++){
    const x=-1.6675+i*.145;
    const seam=(i%4)*.79-1.3;
    for(const [a,c] of [[-2.63,seam],[seam,2.63]]){
      b(x,.065,(a+c)/2,.143,.026,c-a-.007,new T.Color(wood).multiplyScalar(.71+.24*Math.sin(i*45+c)));
    }
  }
  if(h.grid){
    for(const [i,k] of Array.from(h.grid).entries()){
      const x=(i%5-2)*.68,z=(Math.floor(i/5)-2)*1.03;
      if(k==='W'){
        b(x,1.52,z,.64,2.9,.98,h.theme[2]);
        b(x,.16,z,.66,.16,1,teak);
      }else if(k==='F'){
        b(x,.26,z,.52,.36,.78,teak,.03);
        b(x,.49,z,.54,.15,.78,accent,.05);
        b(x,.67,z-.32,.53,.45,.14,accent,.04);
        if(room.plant!=null)pot(x,.56,z,.55);
      }else if(k==='P'){
        b(x,.47,z,.5,.78,.7,wood);
        b(x,.9,z,.55,.09,.78,ivory,.035);
        b(x,.95,z,.38,.02,.45,'#78afbb');
        b(x,1.03,z-.29,.05,.23,.05,brass);
      }else if(k==='E'){
        b(x,.82,z,.49,1.48,.52,'#435a62',.035);
        b(x,1.2,z+.27,.36,.24,.025,'#8acfb7');
        for(let j=0;j<4;j++)b(x,.5+j*.07,z+.27,.33,.03,.02,dark);
      }else if(k==='S'){
        for(let j=1;j<=15;j++){
          const y=.08+j*homeRise/16,d=z+.36-j*.045;
          b(x,y,d,.61,.055,.16,teak);
          for(const side of [-1,1])b(x+side*.294,y,d,.045,.23,.065,brass);
        }
      }else if(k==='G')b(x,.09,z,.56,.015,.86,'#677877');
    }
    return;
  }
  // Bed, quilt, bolster and a slatted headboard.
  b(-1.05,.235,-1.55,1.22,.31,1.94,teak,.035);
  b(-1.05,.462,-1.55,1.2,.2,1.91,ivory,.075);
  b(-1.05,.57,-1.23,1.225,.12,1.27,accent,.055);
  b(-1.05,.645,-.91,1.23,.04,.27,'#f2cb86',.015);
  for(let i=0;i<12;i++)b(-1.625+i*.103,.66,-2.52,.089,1.14,.083,teak);
  for(const x of [-1.34,-.77])b(x,.64,-2.16,.52,.155,.36,'#fffcf2',.075);
  b(-1.05,1.88,-2.585,1.09,.8,.045,dark);
  b(-1.05,1.88,-2.553,1.01,.72,.02,'#f6dbad');
  add(new T.CircleGeometry(.166,32),'#d36d45',-.92,1.97,-2.537);
  for(let i=0;i<3;i++)add(new T.SphereGeometry(1,16,8).scale(.265,.086+i*.033,.016),['#486659','#769479','#274c48'][i],-1.29+.246*i,1.69,-2.52+i*.015);
  // Kitchen and tiled splashback.
  b(.91,.504,-2.34,1.53,.855,.54,'#38584d');
  b(.91,.95,-2.34,1.59,.065,.605,'#f5e9d6',.016);
  for(let i=0;i<4;i++){
    const x=.34+i*.382;
    b(x,.52,-2.055,.362,.731,.036,accent);
    b(x,.79,-2.021,.14,.023,.041,brass);
    b(x,2.04,-2.419,.374,.7,.374,wood,.009);
    b(x,1.808,-2.214,.15,.021,.035,dark);
    for(let j=0;j<4;j++)b(x,1.08+j*.168,-2.596,.376,.161,.018,i%2?'#f2eade':'#f8f0df');
  }
  b(.573,.99,-2.36,.61,.022,.36,'#536569',.01);
  add(new T.TorusGeometry(.104,.013,8,20,Math.PI).rotateY(Math.PI/2),'#d4d1c8',.57,1.105,-2.425);
  b(.57,1.05,-2.53,.03,.14,.032,'#ced6da');
  b(1.275,.995,-2.32,.54,.024,.39,'#1e2528');
  for(const x of [1.15,1.4])add(new T.TorusGeometry(.102,.008,6,24).rotateX(Math.PI/2),'#9dacaa',x,1.011,-2.32);
  // Living area with a low bench, reading nook and sideboard.
  b(-1.34,.281,1.04,.61,.315,1.49,teak,.025);
  const upholstery=room.sofa!=null?accent:'#ba7643';
  b(-1.59,.63,1.04,.168,.77,1.49,upholstery,.053);
  for(const z of [.68,1.4])b(-1.32,.46,z,.568,.168,.71,upholstery,.061);
  for(const z of [.37,1.71])b(-1.34,.565,z,.65,.32,.146,teak,.037);
  for(const z of [.6,1.49])add(new RoundedBoxGeometry(.162,.39,.39,2,.078).rotateZ(.24),ivory,-1.43,.736,z);
  b(1.4,.45,2.29,.48,.72,.58,wood,.022);
  pot(1.4,.81,2.29,.9);
  if(room.plant!=null)pot(-1.4,.08,-.145,1.36);
  if(room.rug!=null){
    b(0,.086,1.065,1.88,.01,1.63,'#a74f38');
    b(0,.094,1.065,1.78,.008,1.53,'#f1d194');
    b(0,.1,1.065,1.68,.006,1.43,accent);
    for(let i=-3;i<=3;i++)b(i*.22,.105,1.065,.028,.004,1.42,'#e4cd98');
  }
  if(room.desk!=null){
    b(1.439,.812,-1.084,.5,.064,1.08,wood);
    for(const z of [-1.55,-.61])b(1.44,.44,z,.45,.71,.05,dark);
    b(1.57,1.11,-1.09,.045,.383,.69,'#132b35');
    b(1.57,.91,-1.09,.09,.16,.12,dark);
    b(1.327,.858,-1.09,.158,.022,.461,'#3d4142');
  }
  b(-1.677,1.63,1.02,.048,.92,1.46,dark);
  b(-1.643,1.63,1.02,.028,.83,1.38,'#e1ceb1');
  for(let i=0;i<7;i++)b(-1.616,1.54,1.02+(i-3)*.173,.026,.326+.3*Math.cos(i*4),.138,i%2?accent:teak);
  if(room.lamp!=null){
    b(1.36,1.325,2.445,.023,1.06,.023,brass);
    add(new T.CylinderGeometry(.119,.2,.25,16),'#ffd28b',1.36,1.84,2.445);
  }
}
function slab(b){
  b(0,1.2,0,1.32,2.38,.075,dark);
  for(let i=0;i<11;i++)b((i-5)*.116,1.18,0,.106,2.26,.091,i%2?'#a66437':'#91522e');
  b(.5,1.18,0,.042,.427,.168,brass);
}
export default function StreetHome({place,session,children}){
  const [home,setHome]=useState(place.residence);
  const hatch=useRef(),front=useRef(),side=useRef(),light=useRef(),inside=useRef();
  const theme=home?.theme??themes.oak;
  const shell=useMemo(()=>batch((b,a,p)=>facade(b,a,p,theme[2],home?.stair)),[theme,home?.stair]);
  const room=useMemo(()=>home?batch((b,a,p)=>furnish(b,a,p,home)):null,[home]);
  const door=useMemo(()=>batch(slab),[]);
  useEffect(()=>()=>shell.dispose(),[shell]);
  useEffect(()=>()=>room?.dispose(),[room]);
  useEffect(()=>()=>door.dispose(),[door]);
  useFrame(({camera},dt)=>{
    if(place.residence!==home)setHome(place.residence);
    const p=session.current.onFoot;
    const local=home&&p&&!p.bike?localPoint(home,p):null;
    if(hatch.current)hatch.current.visible=!p?.climbHome;
    const open=!p?.homeFloor&&local&&Math.hypot(local.x,local.z-2.68)<1.74;
    const yard=!p?.homeFloor&&local&&Math.hypot(local.x-1.78,local.z-.55)<1.55;
    front.current.position.x=T.MathUtils.damp(front.current.position.x,open?-1.34:0,12,dt);
    side.current.position.z=T.MathUtils.damp(side.current.position.z,yard?-.79:.55,12,dt);
    const near=!!home&&Math.hypot(camera.position.x-home.x,camera.position.z-home.z)<18;
    inside.current.visible=near;
    light.current.visible=near;
    if(home?.stair){
      const climb=p?.climbHome?.key===home.key?p.climbHome:null;
      const level=climb?(climb.down?1-climb.t:climb.t):Number(p?.homeFloor===home.key);
      light.current.position.y=2.74+2.86*level;
      light.current.position.x=home.stair.x>0?-.91:.91;
      light.current.intensity=6-3*Math.sin(level*Math.PI);
    }else{
      light.current.position.set(0,2.74,.04);
      light.current.intensity=9;
    }
  });
  return <group position-x={-2}>
    <mesh geometry={shell} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.8}/></mesh>
    {home?.stair&&<group ref={hatch} position={[home.stair.x,homeRise+.045,home.stair.z]}>
      <mesh><boxGeometry args={[.68,.07,1.03]}/><meshStandardMaterial color="#e7b04a"/></mesh>
      <mesh position-y={.037}><boxGeometry args={[.57,.015,.91]}/><meshStandardMaterial color="#704431"/></mesh>
    </group>}
    <group ref={inside}>
      <ParishShelf gifts={home?.gifts} position={[-1.49,1.76,1.02]} rotation-y={Math.PI/2}/>
      {room&&<mesh geometry={room} receiveShadow><meshStandardMaterial vertexColors roughness={.77}/></mesh>}
      <mesh position={[0,home?.stair?6.07:3.13,0]}><cylinderGeometry args={[.32,.32,.07,28]}/><meshBasicMaterial color="#ffdda0"/></mesh>
    </group>
    <pointLight ref={light} position={[0,2.74,.04]} intensity={9} distance={5.1} color="#ffe1b1"/>
    <mesh ref={front} position={[0,.045,2.846]} geometry={door} castShadow><meshStandardMaterial vertexColors/></mesh>
    <mesh ref={side} rotation-y={Math.PI/2} position={[1.958,.045,.55]} geometry={door} castShadow><meshStandardMaterial vertexColors/></mesh>
    {children}
  </group>;
}
