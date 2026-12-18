import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {trackBuffer} from './game/tyre-tracks.js';

export function TyreTracks({session,vehicle,route}){
  const mesh=useRef();
  const tracks=useMemo(()=>trackBuffer(),[route,vehicle]);
  const uniforms=useMemo(()=>({clock:{value:0},ink:{value:new T.Color('#493020')}}),[]);
  useFrame(()=>{
    const car=session.current,g=mesh.current.geometry;
    if(tracks.sample(car,route,vehicle.tireOffset)){
      g.attributes.position.needsUpdate=g.attributes.birth.needsUpdate=true;
    }
    uniforms.clock.value=car.datClock;
    g.setDrawRange(0,tracks.count);
    mesh.current.visible=!!tracks.count;
  });
  return <mesh ref={mesh} frustumCulled={false} renderOrder={1}>
    <bufferGeometry>
      <bufferAttribute attach="index" args={[tracks.indices,1]}/>
      <bufferAttribute attach="attributes-position" args={[tracks.positions,3]} usage={T.DynamicDrawUsage}/>
      <bufferAttribute attach="attributes-birth" args={[tracks.birth,1]} usage={T.DynamicDrawUsage}/>
    </bufferGeometry>
    <shaderMaterial transparent forceSinglePass side={T.DoubleSide} depthWrite={false} uniforms={uniforms}
      vertexShader={`
        attribute float birth;
        uniform float clock;
        varying float fade,edge;
        void main(){
          vec4 view=modelViewMatrix*vec4(position,1.);
          fade=(1.-smoothstep(12.,24.,clock-birth))*(1.-smoothstep(32.,65.,-view.z));
          edge=float(gl_VertexID%2);
          gl_Position=projectionMatrix*view;
        }`}
      fragmentShader={`
        uniform vec3 ink;
        varying float fade,edge;
        void main(){
          float w=abs(edge-.5);
          float a=(1.-smoothstep(.32,.5,w))*(.29-.10*cos(w*36.));
          gl_FragColor=vec4(ink,a*fade);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}/>
  </mesh>;
}
