import React,{useMemo} from 'react';
import {CatmullRomCurve3,TubeGeometry,Vector3} from 'three';
import {staticModel} from './static-model.js';
import {Sign} from './yard.jsx';
import {Attendant} from './roadside-life.jsx';

const blue='#064689',orange='#fa641d',white='#f1f3ee',rubber='#172837';
function buildStation(){
  const {box,add,finish}=staticModel();
  box('#a7abaa',0,-.065,3.9,22,.19,11.2);
  for(const z of [-.8,2.35,5.25,8.6])for(const x of [-5.5,5.5])
    box(white,x,.038,z,8,.012,.085);
  // Fascia, ceiling and recessed lighting over two drive-through lanes.
  box(white,0,5.94,3.8,17,.32,10.8);
  box(blue,0,6.41,3.8,17.08,.78,10.88);
  box(orange,0,6.08,3.8,17.14,.14,10.94);
  for(const x of [-6,-2,2,6])for(const z of [1,6.6])
    box('#fff6d3',x,5.76,z,1.65,.06,.44);
  for(const x of [-4,4]){
    box('#e9dcbf',x,.13,3.8,4,.23,1.34);
    box(orange,x,.22,3.8,4.03,.07,1.37);
    box(blue,x+1.28,3,3.8,.49,5.78,.49);
    box(white,x+1.28,3.96,3.8,.52,3.57,.52);
    box(orange,x+1.28,2.24,3.8,.54,.18,.54);
    box(blue,x,1,3.8,1.05,1.55,.58);
    box(white,x,1.79,3.8,1.19,1.05,.69);
    box(orange,x,2.35,3.8,1.28,.12,.77);
    for(const side of [-1,1]){
      box(rubber,x,1.88,3.8+side*.359,.95,.54,.035);
      for(const y of [1.8,1.98])box('#97e4ae',x+.08,y,3.8+side*.38,.61,.076,.012);
      box(x<0?'#149465':'#ed7627',x,1.41,3.8+side*.355,1.04,.18,.03);
      const path=[[.55,2.18],[.85,2],[.91,.5],[.6,.43],[.52,1.28]]
        .map(([dx,y])=>new Vector3(x+side*dx,y,3.8+side*.21));
      add(new TubeGeometry(new CatmullRomCurve3(path),18,.038,6,false),rubber,0,0,0,1,1,1);
      box(side===1?'#23af68':orange,x+side*.54,1.29,3.8+side*.2,.13,.39,.14,0,-side*.25);
      box('#e72c24',x+side*1.74,.61,3.8,.22,.7,.23);
      box(rubber,x+side*1.74,.98,3.8,.17,.13,.16);
    }
  }
  box(blue,-9.6,2.45,9.3,1.5,4.9,.39);
  box(orange,-9.6,4.65,9.3,1.57,.24,.45);
  for(const z of [0,7.6]){
    box('#f1c55b',0,.04,z,2.3,.015,.095);
    for(const side of [-1,1])box('#f1c55b',.82,.041,z+side*.18,.78,.016,.08,0,0);
  }
  return finish();
}
// The geometry is identical at every station. Keep just one copy for all sectors.
let station;
export default function FuelStation({place,session,route}){
  const geometry=useMemo(()=>station??=buildStation(),[]);
  const {x,z,angle,direction}=place;
  return <group position={[x,route.heightAt(x,z),z]} rotation-y={-angle+(direction<0?Math.PI:0)}>
    <mesh geometry={geometry} receiveShadow><meshLambertMaterial vertexColors/></mesh>
    {place.layBy&&<group position={[0,0,8.65]}>
      <mesh position={[0,1.6,0]}><boxGeometry args={[9,3.2,2.4]}/><meshStandardMaterial color="#efe1bd"/></mesh>
      <mesh position={[0,3.3,-.5]}><boxGeometry args={[9.6,.25,3.6]}/><meshStandardMaterial color="#24735b"/></mesh>
      {[-3,0,3].map((x,i)=><group key={x} position={[x,0,-1.22]}>
        <mesh position={[0,1.16,0]}><boxGeometry args={[1.7,2.32,.08]}/><meshStandardMaterial color="#314c58"/></mesh>
        <Sign post={false} text={['WC','ĂN UỐNG','NGHỈ CHÂN'][i]} position={[0,2.79,-.07]} rotation={Math.PI} width={2.65} height={.58} color="#155b4e" ink={white}/>
      </group>)}
    </group>}
    <Sign text={place.layBy?'TRẠM NGHỈ · XĂNG & SẠC':'XĂNG DẦU VIỆT'} position={[0,6.48,-1.66]} rotation={Math.PI} width={5.3} height={.61} color={blue} ink={white} post={false} fontSize={125}/>
    {[-1,1].map(side=><Sign key={side} text="XĂNG  18.000 đ/L" position={[side*8.57,6.48,3.8]} rotation={side*Math.PI/2} width={5.5} height={.61} color={blue} ink={white} post={false} fontSize={112}/>)}
    <Sign text="18.000" position={[-9.6,3.66,9.09]} rotation={Math.PI} width={1.44} height={.58} color={rubber} ink="#ffc742" post={false} fontSize={96}/>
    <group position={[4,0,3.8]}><Attendant session={session} place={place}/></group>
  </group>;
}
