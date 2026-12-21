import {ChristmasEnabled,LightBudget} from './season.js';
import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {AdditiveBlending,BufferGeometry,Color,BufferAttribute} from 'three';
import {vertexShader,fragmentShader} from './christmas.jsx';
import {datHour} from './dat-clock.js';
import {DAT_BUILDING_WIDTH,DAT_BUILDING_DEPTH} from './dat.js';
import {lampLights,roofLights,parkLights} from './game/city-christmas.js';
import {eveningLight} from './game/christmas.js';

// Refill one bounded buffer when crossing the city, not on every animation frame.
export function cityBuffer(route,grid,low,economy){
  const limit=economy?3000:low?5000:15000;
  const geometry=new BufferGeometry(),color=new Color();
  const xyz=new BufferAttribute(new Float32Array(limit*3),3);
  const tint=new BufferAttribute(new Float32Array(limit*3),3);
  const diameter=new BufferAttribute(new Float32Array(limit),1);
  geometry.setAttribute('position',xyz);
  geometry.setAttribute('tint',tint);
  geometry.setAttribute('diameter',diameter);
  let lastX=Infinity,lastZ=Infinity,count=0;
  const homes=new Map(),palette=new Map();
  const key=(x,z)=>Math.floor(x/96)+':'+Math.floor(z/96);
  for(const o of route.objects)if(o.kind==='building'){
    const cell=key(o.x,o.z);
    if(!homes.has(cell))homes.set(cell,[]);
    homes.get(cell).push(o);
  }
  function put(x,y,z,hex,size){
    if(count>=limit)return;
    if(!palette.has(hex))palette.set(hex,color.set(hex).clone());
    const shade=palette.get(hex);
    xyz.setXYZ(count,x,y,z);
    tint.setXYZ(count,shade.r,shade.g,shade.b);
    diameter.setX(count++,size);
  }
  function refresh(p){
    if(Math.hypot(p.x-lastX,p.z-lastZ)<10)return;
    lastX=p.x;lastZ=p.z;count=0;
    const radius=economy?85:low?106:172;
    for(const lamp of grid(p,radius).slice(0,economy?17:low?26:60)){
      const base=lamp.base??lamp;
      lampLights(lamp,route.heightAt(base.x,base.z),put);
    }
    const dist=o=>(p.x-o.x)**2+(p.z-o.z)**2;
    for(const park of route.parks??[])if(dist(park)<90**2&&count<limit*.55)parkLights(park,put);
    const nearby=[],reach=Math.ceil(radius/96);
    for(let i=-reach;i<=reach;i++)for(let j=-reach;j<=reach;j++){
      const cell=homes.get(key(p.x+i*96,p.z+j*96));
      if(cell)for(const home of cell)if(dist(home)<radius*radius)nearby.push(home);
    }
    nearby.sort((a,b)=>dist(a)-dist(b));
    roofLights(nearby.slice(0,Math.ceil((limit-count)/104)),route,DAT_BUILDING_WIDTH,DAT_BUILDING_DEPTH,put);
    geometry.setDrawRange(0,count);
    if(count)for(const attr of [xyz,tint,diameter]){
      attr.clearUpdateRanges();
      attr.addUpdateRange(0,count*attr.itemSize);
      attr.needsUpdate=true;
    }
  }
  return {geometry,refresh};
}

export default function CityLights(props){
  const enabled=React.useContext(ChristmasEnabled);
  const budget=React.useContext(LightBudget);
  return enabled?<Lights {...props} low={budget!=='normal'} economy={budget==='economy'}/>:null;
}
function Lights({route,session,grid,low,reducedMotion,economy}){
  const lights=useRef();
  const {geometry,refresh}=useMemo(()=>cityBuffer(route,grid,low,economy),[route,grid,low,economy]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  const uniforms=useMemo(()=>({time:{value:0},scale:{value:0},power:{value:0}}),[]);
  useFrame(({gl},dt)=>{
    const car=session.current,level=eveningLight(datHour(car));
    lights.current.visible=level>.001;
    if(!lights.current.visible)return;
    refresh(car.onFoot??car);
    const u=lights.current.material.uniforms;
    u.scale.value=gl.domElement.height*(economy?.34:low?.43:.5);
    u.power.value=level*1.14;
    if(!reducedMotion&&!car.photo)u.time.value+=Math.min(dt,.1);
  });
  return <points ref={lights} geometry={geometry} name="city-lights" frustumCulled={false}>
    <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending}
      uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}/>
  </points>;
}
