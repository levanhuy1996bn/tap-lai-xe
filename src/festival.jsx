import React,{useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {AdditiveBlending,BufferGeometry,BufferAttribute,Points,ShaderMaterial,DynamicDrawUsage} from 'three';
import {datHour} from './dat-clock.js';
import {batch} from './primitive-batch.js';
import {festival,score,fuse,launches,venues,groupPose} from './game/festival.js';

const palette=[[1,.52,.095],[1,.048,.21],[.04,.84,1],[.48,.18,1],[.13,1,.45]];
const warm=[1,.58,.16],white=[1,.93,.68];
function particles(compact){
  const count=compact?22000:64000;
  const geometry=new BufferGeometry();
  const pos=new BufferAttribute(new Float32Array(count*3),3).setUsage(DynamicDrawUsage);
  const tint=new BufferAttribute(new Float32Array(count*4),4).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position',pos);
  geometry.setAttribute('tint',tint);
  // Compress only depth beyond the normal viewing range. Buildings still mask the sky.
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,
    vertexShader:`
      attribute vec4 tint;
      varying vec3 rgb;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float d=max(1.,-eye.z);
        eye.xyz*=min(1.,175./d);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(tint.w*800./d,1.5,85.);
        rgb=tint.rgb;
      }`,
    fragmentShader:`
      varying vec3 rgb;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float r=dot(p,p);
        gl_FragColor=vec4(rgb,(exp(-r*5.)+.95*exp(-r*32.))*(1.-smoothstep(.7,1.,r)));
      }`
  });
  const mesh=new Points(geometry,material);
  mesh.frustumCulled=false;
  mesh.renderOrder=4;
  let n=0;
  function dot(x,y,z,c,size,k=1){
    if(n>=count)return;
    pos.setXYZ(n,x,y,z);
    tint.setXYZW(n++,k*c[0],k*c[1],k*c[2],size);
  }
  return {mesh,dot,begin(){n=0},finish(){
    geometry.setDrawRange(0,n);
    if(!n)return;
    for(const attr of [pos,tint]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true;
    }
  },dispose(){geometry.dispose();material.dispose()}};
}

// Compute the spherical and ring ray directions once, outside the frame loop.
function raysFor(count){
  return [0,1,2].map(type=>Array.from({length:count},(_,i)=>{
    const a=type===1?i*2*Math.PI/count:i*2.39996;
    const h=type===1?Math.sin(a):2*(i+.5)/count-1;
    const r=type===1?Math.cos(a):Math.sqrt(1-h*h);
    const v=type===2?29+8*Math.sin(i*17):26;
    return {x:v*r*(type===1?.81:Math.cos(a)),y:v*h,z:v*r*(type===1?.59:Math.sin(a))};
  }));
}
const full=raysFor(100),near=raysFor(58),far=raysFor(32);
function display(dot,p,time,compact,reduced,camera){
  for(const [x,y,z] of launches){
    const d=Math.hypot(x-p.x,z-p.z);
    if(d>405)continue;
    if(compact&&(!p.ride||p.ride.inside)){
      // Retain a margin for the shell radius and camera motion between updates.
      const m=camera.matrixWorldInverse.elements;
      if(m[2]*x+m[6]*y+m[10]*z+m[14]>120)continue;
    }
    const distant=compact&&d>205;
    const patterns=distant?far:compact?near:full;
    const tail=distant?3:compact?6:10;
    const fade=Math.min(1,(405-d)/115)*(reduced?.47:1);
    for(const [at,offset,lift,color,type] of score){
      if(at>time)break;
      const age=time-at-fuse;
      if(age< -fuse||age>3||reduced&&at%1!==0)continue;
      const X=x+offset*.81,Y=y+lift,Z=z+offset*.59,c=palette[color];
      if(age<0){
        for(let i=0;i<21;i++){
          const f=1+(age-i*.014)/fuse;
          if(f>0)dot(X-offset*.28*(1-f),Y*f*(1.56-.56*f),Z,warm,1.3,fade*(1-i/21));
        }
        continue;
      }
      const strength=fade*(1-age/3)**1.35;
      dot(X,Y,Z,c,13,strength*.52);
      const rays=patterns[type];
      for(let j=0;j<tail;j++){
        const t=age-j*.036;
        if(t<0)break;
        const radius=1-Math.exp(-t*1.55),brightness=strength*(1-j/tail);
        const ox=X+t*t,oy=Y-(type===2?4:2.6)*t*t;
        for(let i=0;i<rays.length;i++){
          const ray=rays[i];
          dot(ox+ray.x*radius,oy+ray.y*radius,Z+ray.z*radius,
            j===0&&i%3===0?white:type===2&&t>1?warm:c,j?1.48:2.45,brightness);
        }
      }
      if(x< -700&&d<205)for(let j=0;j<55;j++){
        const u=.04+j*.012;
        dot(X+(p.x-X)*u+2*Math.sin(7*j+age*4),-.09,Z+(p.z-Z)*u+2*Math.cos(j*4),c,1.12,strength*.29);
      }
    }
  }
}

const shirts=['#ee6765','#54beba','#fabc51','#ac8be8','#398cbe'];
function visitors(api,dot,v,clock,t,reduced){
  const {ball,rod,box,origin}=api;
  for(let i=0;i<8;i++){
    const g=groupPose(v,i,clock,t);
    if(!g)continue;
    const play=g.game==='ball',selfie=g.game==='selfie';
    const pass=reduced?0:(t*.87)%2;
    const u=pass<1?pass:2-pass;
    if(play){
      origin(g.x,.14,g.z,g.yaw);
      ball('#ff713f',-.7+1.4*u,.98+u*(1-u)*4.2,-.37,.145);
      ball('#fff5c9',-.7+1.4*u,.98+u*(1-u)*4.2,-.37,.154,.055,.154);
    }
    for(let j=-1;j<=1;j++){
      const child=g.family&&j===0,h=child?.68:1;
      const a=g.phase+j,side=j*.88,front=j===0?(play?-.35:.4):0;
      const x=g.x+side*Math.cos(g.yaw)-front*Math.sin(g.yaw);
      const z=g.z-side*Math.sin(g.yaw)-front*Math.cos(g.yaw);
      const waving=g.cheer&&!reduced;
      const jump=child&&waving?.14*Math.max(0,Math.sin(a*2)):0;
      const y=.14+jump;
      const stride=g.travel?.31*Math.sin(a*3):0;
      const shirt=shirts[(3*i+j+1)%shirts.length],skin=i%2?'#f4bb94':'#dc956e';
      const yaw=g.yaw+(play?j*1.15:selfie?Math.PI+j*.33:0);
      origin(x,y,z,yaw);
      ball(shirt,0,h*1.07,0,.25*h,.39*h,.19*h);
      ball(skin,0,h*1.56,-.02,.17*h,.21*h,.17*h);
      ball('#39283a',0,h*1.68,.016,.18*h,.136*h,.17*h);
      for(const s of [-1,1]){
        ball('#262235',.062*s*h,1.6*h,-.177*h,.017);
        rod('#283654',s*.11*h,.83*h,0,s*.12*h,.1*h,stride*s,.086*h);
        box('#fff3d8',s*.12*h,.08*h,stride*s-.045,.17*h,.14*h,.27*h);
        const raised=!play&&!g.travel&&(child||s===1&&j===1||waving&&!g.family);
        const hand=play?(child?.76:1.04):raised?(1.55+(waving?.19*Math.sin(a*2+s):0))*h:.79*h;
        const reach=(play?.16:raised?.39:.28)*s*h;
        const forward=play||selfie?-.43:-.19-stride*s;
        rod(shirt,s*.19*h,1.29*h,0,reach,hand,forward,.073*h);
        ball(skin,reach,hand,forward,.078*h);
        if(!raised||s<0)continue;
        const phone=!g.family&&j===1;
        if(phone)box('#172944',reach,hand+.09,forward,.15,.26,.05);
        else rod('#ffde84',reach,hand,forward,reach,hand+.33,forward,.026);
        dot(x+reach*Math.cos(yaw)+forward*Math.sin(yaw),y+hand+(phone?.16:.33),
          z-reach*Math.sin(yaw)+forward*Math.cos(yaw),phone?white:palette[i%5],.21,.88);
      }
    }
  }
}
function lanterns(dot,v,t){
  for(const s of [-1,1])for(let j=0;j<=56;j++){
    const x=v.x+(v.plaza?s*4.6:3+j*.45),z=v.z+(v.plaza?-15+j*.57:s*8.7);
    const y=4.8-.9*Math.abs(Math.sin(j*Math.PI/14));
    const k=.73+.17*Math.sin(t+j*.21);
    dot(x,y,z,warm,.32,k);
    if(j%4===0)dot(x,y-.31,z,palette[j%5],.97,k);
  }
}
export default function Festival({session,compact,reducedMotion}){
  const sparks=useMemo(()=>particles(compact),[compact]);
  const crowd=useMemo(()=>batch(true,[64,220,128],true),[]);
  const last=useRef(-1),root=useRef();
  useEffect(()=>()=>sparks.dispose(),[sparks]);
  useEffect(()=>()=>crowd.dispose(),[crowd]);
  useFrame(({camera})=>{
    const car=session.current,p=car.onFoot??car,t=car.datClock;
    const f=festival(datHour(car));
    root.current.visible=p.x< -300&&p.z>140&&p.z<1050&&
      (f.active||(f.open||f.day)&&venues.some(v=>Math.hypot(p.x-v.x,p.z-v.z)<155));
    if(!root.current.visible){last.current=-1;return}
    if(Math.abs(t-last.current)<(compact?.04:.016))return;
    last.current=t;
    sparks.begin();

    crowd.update(api=>{
      for(const v of venues){
        const d=Math.hypot(p.x-v.x,p.z-v.z);
        if(f.open&&d<155)lanterns(sparks.dot,v,reducedMotion?0:t);
        if(d<88)visitors(api,sparks.dot,v,f.crowd,t,reducedMotion);
      }
    });
    if(f.active)display(sparks.dot,p,f.time,compact,reducedMotion,camera);
    sparks.finish();
  });
  return <group ref={root}>
    <primitive object={sparks.mesh}/>
    {crowd.meshes.map(m=><primitive key={m.uuid} object={m}/>)}
  </group>;
}
