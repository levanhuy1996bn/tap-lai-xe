import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {datHour,streetLightLevel,DAT_WEATHER} from './dat-clock.js';

export function StreetLights({grid,route,session,quality,weather}){
  const glows=useRef(),poles=useRef(),arms=useRef(),bulbs=useRef(),pools=useRef();
  const max=quality==='low'?28:64;
  const scratch=useMemo(()=>new THREE.Object3D(),[]);
  const last=useRef({});
  const uniforms=useMemo(()=>({level:{value:0}}),[]);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    const level=streetLightLevel(datHour(car),DAT_WEATHER[weather].mist);
    uniforms.level.value=level*(weather==='rain'?.14:.18);
    bulbs.current.material.color.setScalar(.4+level*3);
    if(last.current.grid===grid&&last.current.max===max&&Math.hypot(p.x-last.current.x,p.z-last.current.z)<4)return;
    last.current={x:p.x,z:p.z,grid,max};
    let count=0;
    const color=new THREE.Color();
    function put(ref,x,y,z,w,h,d,yaw=0,pitch=0){
      scratch.position.set(x,y,z);
      scratch.rotation.set(pitch,yaw,0,'YXZ');
      scratch.scale.set(w,h,d);
      scratch.updateMatrix();
      ref.current.setMatrixAt(count,scratch.matrix);
    }
    pools.current.setColorAt(0,color);
    glows.current.setColorAt(0,color);
    for(const lamp of grid(p,max===28?118:180)){
      if(!lamp.base)continue;
      const {x,z,base,angle}=lamp;
      const y=route.heightAt(base.x,base.z);
      put(poles,base.x,y+2.9,base.z,.135,5.8,.135);
      put(arms,(base.x+x)/2,y+5.8,(base.z+z)/2,.115,.11,1.95,-angle);
      put(bulbs,x,y+5.68,z,.48,.16,.85,-angle);
      color.set(lamp.warm?'#ffcd82':'#fff4db');
      bulbs.current.setColorAt(count,color);
      put(glows,x,y+5.68,z,1,1,1);
      glows.current.setColorAt(count,color);
      const dx=Math.cos(angle),dz=Math.sin(angle);
      const slope=(route.heightAt(x+dx,z+dz)-route.heightAt(x-dx,z-dz))/2;
      put(pools,x,route.heightAt(x,z)+.12,z,26,16,1,-angle,-Math.PI/2);
      scratch.rotateY(-Math.atan(slope));
      scratch.updateMatrix();
      pools.current.setMatrixAt(count,scratch.matrix);
      pools.current.setColorAt(count,color);
      if(++count===max)break;
    }
    for(const ref of [poles,arms,bulbs,pools,glows]){
      ref.current.count=count;
      ref.current.instanceMatrix.needsUpdate=true;
      if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;
    }
  });
  const props={args:[null,null,max],frustumCulled:false};
  return <>
    <instancedMesh {...props} ref={poles}><boxGeometry/><meshStandardMaterial color="#566067"/></instancedMesh>
    <instancedMesh {...props} ref={arms}><boxGeometry/><meshStandardMaterial color="#383e45"/></instancedMesh>
    <instancedMesh {...props} ref={bulbs}><boxGeometry/><meshBasicMaterial toneMapped={false}/></instancedMesh>
    <instancedMesh {...props} ref={glows}><planeGeometry/>
      <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={uniforms}
        vertexShader={`varying vec2 pos; varying vec3 tint;
        void main(){
          pos=uv*2.-1.;tint=instanceColor;
          vec4 centre=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
          centre.xy+=pos*1.75;centre.z+=.35;gl_Position=projectionMatrix*centre;
        }`}
        fragmentShader={`varying vec2 pos;varying vec3 tint;uniform float level;
        void main(){gl_FragColor=vec4(tint,level*3.*pow(max(0.,1.-length(pos)),3.));}`}/>
    </instancedMesh>
    <instancedMesh {...props} ref={pools}><planeGeometry/>
      <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={uniforms}
        vertexShader={`varying vec2 pos; varying vec3 tint;
        void main(){pos=uv*2.-1.;tint=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`}
        fragmentShader={`varying vec2 pos;varying vec3 tint;uniform float level;
        void main(){gl_FragColor=vec4(tint,level*(1.-smoothstep(.01,1.,dot(pos,pos))));}`}/>
    </instancedMesh>
  </>;
}
