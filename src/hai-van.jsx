import {Color,Matrix4} from "three";
import React,{useLayoutEffect,useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {datPoint} from './dat-geometry.js';
import {west,east,tunnelZ,refugeX} from './game/hai-van.js';

function Coast({route}){
  const water=useRef();
  const waves=useMemo(()=>({clock:{value:0}}),[]);
  useFrame((_,dt)=>{waves.clock.value+=dt});
  const road=route.haiVan.pass;
  return <>
    <mesh ref={water} rotation-x={-Math.PI/2} position={[480,-1,-1390]}>
      <planeGeometry args={[1120,680]}/>
      <shaderMaterial uniforms={waves} vertexShader={`
        varying vec2 p;
        void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `} fragmentShader={`
        varying vec2 p;
        uniform float clock;
        void main(){
          float h=sin(p.y*1.7+clock+sin(p.x*.31+p.y*.49))+sin(p.y*3.5-clock*.75+sin(p.x*.11));
          float foam=smoothstep(1.55,2.,h);
          vec3 sea=mix(vec3(.012,.19,.29),vec3(.025,.53,.54),smoothstep(-240.,260.,p.y));
          gl_FragColor=vec4(sea+.16*foam+.03*h,1.);
          #include <colorspace_fragment>
        }`}/>
    </mesh>
    {Array.from({length:12},(_,i)=><mesh key={i} position={[90+i*70,-13,-1260-(i%4)*48]} scale={[25+i%3*14,25+i%5*9,22]}>
      <dodecahedronGeometry args={[1,1]}/><meshStandardMaterial flatShading color={i%2?'#416c63':'#397466'}/>
    </mesh>)}
    {[[422,-1258,32],[514,-1260,22],[562,-1251,35],[472,-1290,29]].map(([x,z,h])=>
      <group key={x} position={[x,-6,z]}>
        <mesh scale={[h*.85,h,h*.72]}><dodecahedronGeometry args={[1,1]}/><meshStandardMaterial flatShading color="#596e6a"/></mesh>
        <mesh scale={[h*.75,h*.4,h*.61]} position-y={h*.62}><dodecahedronGeometry args={[1,1]}/><meshStandardMaterial flatShading color="#3f8463"/></mesh>
      </group>)}
    <group position={[482,-.72,-1233]} rotation-y={.57}>
      <Box position={[0,.4,0]} size={[7,.95,2.4]} color="#b64b33"/>
      <Box position={[.85,1.22,0]} size={[3,1.4,2.12]} color="#fff6d6"/>
      <Box position={[0,3,0]} size={[.09,6,.09]} color="#56443e"/>
    </group>
    <Box position={[480,48,-1170]} size={[48,.1,11]} color="#b9ac8d"/>
    {route.haiVan.walls.filter(w=>w.deck).map((w,i)=><group key={i} position={[w.x,48,w.z]}>
      <Box position={[0,.26,0]} size={[w.w,.52,w.d]} color="#b8b8ab"/>
      <Box position={[0,1,0]} size={[w.w,.09,w.d]} color="#264346"/>
      {Array.from({length:i?6:25},(_,j)=><Box key={j} position={[i?0:j*2-24,.73,i?j*2-5:0]} size={[.1,.46,.1]} color="#345554"/>)}
    </group>)}
    <Sign text="ĐÈO HẢI VÂN" position={[471,49.65,-1173]} width={5} height={1.2} ink="#ffe199" color="#195554"/>
    {[462,497].map(x=><group key={x} position={[x,48,-1172]}>
      <Box position={[0,.43,0]} size={[2.7,.16,.62]} color="#b27544"/>
      {[-1,1].map(d=><Box key={d} position={[d,.22,0]} size={[.18,.44,.48]} color="#244148"/>)}
    </group>)}
    {[1,-1].flatMap(side=>[85,255,435,616,760].map((at,i)=>{
      const q=datPoint(road,side===1?at:road.length-at,side*5.35);
      return <Sign key={side+':'+i} text={i===4?'ĐÀI NGẮM BIỂN':i===0?'ĐÈO HẢI VÂN':i%2?'❯ ❯ ❯':'❮ ❮ ❮'}
        rotation={-q.angle-side*Math.PI/2} position={[q.x,route.heightAt(q.x,q.z)+1.82,q.z]}
        width={i===0||i===4?3.65:1.85} height={.92} fontSize={i===0||i===4?61:95} color={i===0||i===4?'#18544c':'#ffcf49'} ink={i===0||i===4?'white':'#142c32'}/>;
    }))}
  </>;
}

function Fan({x}){
  const rotor=useRef();
  useFrame((_,dt)=>{rotor.current.rotation.x+=dt*5});
  return <group position={[x,5.62,0]}>
    <mesh rotation-y={Math.PI/2}><torusGeometry args={[.71,.115,8,20]}/><meshStandardMaterial color="#9aadb5"/></mesh>
    <group ref={rotor}>{[0,1,2,3].map(i=><group rotation-x={i*Math.PI/2} key={i}>
      <Box position={[0,.31,0]} size={[.14,.6,.17]} color="#516673"/>
    </group>)}</group>
  </group>;
}
// Keep short batches so the camera can still cull distant lights around portals.
function LightBank({start}){
  const lamps=useRef();
  useLayoutEffect(()=>{
    const mesh=lamps.current,matrix=new Matrix4(),color=new Color();
    for(let i=0;i<24;i++){
      const pair=start+Math.floor(i/2);
      mesh.setMatrixAt(i,matrix.makeTranslation(126+pair*12,4.64,i%2?4.45:-4.45));
      mesh.setColorAt(i,color.set(pair%4?'#fff2bd':'#e3faff'));
    }
    mesh.instanceMatrix.needsUpdate=true;
    mesh.instanceColor.needsUpdate=true;
    mesh.computeBoundingSphere();
  },[start]);
  return <instancedMesh ref={lamps} args={[null,null,24]}>
    <boxGeometry args={[6,.12,.39]}/><meshBasicMaterial/>
  </instancedMesh>;
}

function Tunnel({route,session}){
  const roof=useRef(),lamp=useRef();
  useFrame(({camera})=>{
    const car=session.current,p=car.onFoot??car;
    roof.current.visible=camera.position.y<6.4||Math.abs(p.z-tunnelZ)>14;
    lamp.current.position.x=p.x;
    lamp.current.intensity=(car.roads?.shade??0)*22;
  });
  return <group position-z={tunnelZ}>
    <Box position={[480,0,0]} size={[720,.028,10.8]} color="#44505a"/>
    <pointLight ref={lamp} color="#ffe9bb" distance={19} position={[480,5,0]}/>
    {route.haiVan.walls.filter(w=>!w.deck).map(({w,d,x,z},i)=><group key={i} position={[x,0,z-tunnelZ]}>
      <Box position={[0,2.4,0]} size={[w,4.8,d]} color="#abb9b9"/>
      <Box position={[0,.42,0]} size={[w+.01,.84,d+.03]} color="#344954"/>
      <Box position={[0,1.04,0]} size={[w+.02,.18,d+.04]} color="#efa92f"/>
    </group>)}
    {refugeX.flatMap(x=>[-1,1].map(side=><group key={x+':'+side} position={[x,0,side*7]}>
      <Box position={[0,0,0]} size={[30,.04,5.2]} color="#526975"/>
      <Box position={[0,4.58,0]} size={[30,.2,5]} color="#5d6b72"/>
      <Sign text="P   KHẨN CẤP" position={[0,2.43,side*2]} rotation={side>0?Math.PI:0} post={false} width={4} height={1.2} color="#145996" ink="white"/>
    </group>))}
    <group ref={roof}>
      <Box position={[480,8.1,0]} size={[719,2.4,18]} color="#465c4e"/>
      {Array.from({length:20},(_,i)=><mesh key={i} position={[149+i*35,23+Math.sin(i)*6,0]} scale={[29,16+Math.sin(i)*6,22]}>
        <dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color={i%2?'#487057':'#395f51'} flatShading/>
      </mesh>)}
      {[-1,1].map(side=><Box key={side} position={[480,5.72,side*3.54]} rotation={[side*.57,0,0]} size={[720,.42,4.55]} color="#566370"/>)}
      <Box position={[480,6.81,0]} size={[720,.32,4.1]} color="#374956"/>
      {[0,12,24,36,48].map(start=><LightBank key={start} start={start}/>)}
      {Array.from({length:10},(_,i)=><Fan key={i} x={150+i*72}/>)}
    </group>
    {[west,east].map(x=><group key={x} position-x={x} rotation-y={x===west?-Math.PI/2:Math.PI/2}>
      {[-1,1].map(side=><group key={side}>
        <Box position={[side*9,4,0]} size={[7.5,8,2.2]} color="#788889"/>
        <Box position={[side*5.85,3.3,1.22]} size={[1,6.6,.4]} color="#e1ded1"/>
        {/* Local X is across the portal. Keep the embankment behind the wall. */}
        <mesh position={[side*18,0,-14]} scale={[11.8,21,22]}>
          <dodecahedronGeometry args={[1,1]}/><meshStandardMaterial color="#46654d" flatShading/>
        </mesh>
      </group>)}
      <Box position={[0,8,0]} size={[26,2.8,3]} color="#adb6b3"/>
      <Sign text="HẦM HẢI VÂN" width={8} height={1.55} position={[0,7.94,1.6]} post={false} color="#104c50" ink="#ffdb82"/>
    </group>)}
  </group>;
}

export default function HaiVan({route,session}){
  const [visible,setVisible]=useState(false);
  useFrame(()=>{
    const car=session.current,p=car.onFoot??car;
    const near=p.z< -515&&p.x> -245&&p.x<1210;
    if(near!==visible)setVisible(near);
  });
  return visible?<><Coast route={route}/><Tunnel route={route} session={session}/>
    {[0,960].map(x=><Sign key={x} position={[x+(x?7:-7),2.2,-811]} width={6.5} height={1.26} color="#104f5e" ink="white"
      text={x===0?'↑ ĐÈO     HẦM →':'← HẦM     ĐÈO ↑'}/>)}
  </>:null;
}
