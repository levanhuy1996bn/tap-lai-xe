import {palmTime,palmWind} from './tree-wind.js';
import {LivingWater} from './living-water.jsx';
import {airAt,swell as seaLift} from './game/landscape.js';
import React,{useMemo,useRef} from 'react';
import {staticModel} from './static-model.js';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {SavedWalker} from './dat-people.jsx';
import {bayProgress,cabin} from './game/bay-trip.js';

const cream='#fff4da',blue='#164860',teal='#087676',wood='#be8049',gold='#ffb942';
const sides=[-1,1];
function seascape(){
  const {box,bush,disk,finish}=staticModel();
  for(let i=0;i<10;i++){
    const x=i%2?70+i%3*9:-43-i%3*9,z=-65-i*31;
    for(let j=-1;j<=1;j++){
      const h=7+(i*7+j*2)%13;
      bush('#597777',x+j*7,0,z+j*5,12,h);
      bush(i%2?'#5a945b':'#35775d',x+j*7,h*.47,z+j*5,11,h*.65);
    }
  }
  for(const d of [-1,1]){
    const x=d===1?44:-19,z=d===1?-115:-273;
    bush('#657780',x,-1,z,7,3.6);
    disk(cream,x,7,z,1.6,10);
    for(let i=0;i<3;i++)disk('#d44335',x,4+i*3,z,1.64,1.25);
    disk(blue,x,12,z,2.12,.52);
    disk(gold,x,13,z,1.33,1.6);
    disk('#b33827',x,14,z,1.96,.62);
    for(let i=0;i<8;i++){
      const bx=d===1?30:-6,bz=-46-i*45;
      disk(d===1?'#de4730':teal,bx,.19,bz,.74,1);
      disk(cream,bx,1,bz,.2,1.3);
      disk(gold,bx,1.8,bz,.38,.33);
    }
  }
  return finish();
}
function Palm({x,z}){
  return <group position={[x,.6,z]}>
    <mesh position-y={2}><cylinderGeometry args={[.13,.26,4,8]}/><meshStandardMaterial color="#864f32"/></mesh>
    {Array.from({length:7},(_,i)=><group key={i} rotation-y={i*.898}>
      <mesh position={[1.12,4,0]} rotation-z={i%2?.25:-.2} scale={[1.65,.13,.46]}>
        <sphereGeometry args={[1,8,5]}/><meshStandardMaterial onBeforeCompile={palmWind} color={i%2?'#257259':'#77af4a'}/>
      </mesh>
    </group>)}
  </group>;
}
function Shore({island}){
  return <>
    <Box position={[-53,-.74,0]} size={[78,2.8,136]} color={island?'#edcc8d':'#bad0c8'}/>
    <Box position={[-13,.49,1.8]} size={[6,.34,8]} color={wood}/>
    {sides.map(d=><group key={d}>
      <Box position={[-10.3,.55,d*2.1]} size={[.28,2.7,.28]} color={teal}/>
      <Box position={[-10.3,1.94,d*2.1]} size={[.36,.16,.36]} color={gold}/>
    </group>)}
    <Sign text={island?'NGỌC TRAI  •  VỊNH NGỌC':'HM01  •  HẢI MINH'} width={6} height={1} position={[-14,3,0]} rotation={Math.PI/2} color={blue} ink={cream}/>
    {island?<>{[-22,-12,-5,6,15,26].map((z,i)=><Palm x={-17-i%2*4} z={z} key={z}/>)}
      {[-15,0,15].map(z=><group key={z} position={[-30,.65,z]}>
        <Box position={[0,1.65,0]} size={[6,3.3,8]} color={cream}/>
        <Box position={[3.05,1.55,0]} size={[.12,2.9,5]} color={blue}/>
        <Box position={[3.8,.18,0]} size={[2,.36,8]} color={wood}/>
        <mesh position-y={4.25} rotation-y={Math.PI/4}><coneGeometry args={[7,2.5,4]}/><meshStandardMaterial color="#b95333"/></mesh>
      </group>)}
      {sides.map(d=><group key={d} position={[-19,.66,d*2.8]}>
        <Box position={[0,.32,0]} size={[2.4,.52,.86]} color={wood}/>
        <Box position={[0,.63,0]} size={[2.4,.14,.86]} color={cream}/>
        <Box position={[-.95,1.38,0]} size={[.08,2.75,.08]} color={wood}/>
        <mesh position={[-.95,2.8,0]}><coneGeometry args={[1.85,.73,10]}/><meshStandardMaterial color={d>0?teal:gold}/></mesh>
      </group>)}
    </>:<>
      <Box position={[-25,4,0]} size={[14,8,36]} color={blue}/>
      {Array.from({length:12},(_,i)=><Box key={i} position={[-17.8,4,i*3-16.5]} size={[.5,8,.24]} color={cream}/>)}
      <Box position={[-23,8,0]} size={[17,.5,38]} color={teal}/>
    </>}
  </>;
}
function Liner({suite}){
  return <>
    <Box position={[0,-.4,0]} size={[6,2,21]} color={teal}/>
    <Box position={[0,.62,0]} size={[6,.1,21]} color={cream}/>
    <Box position={[0,.7,0]} size={[5.7,.07,20.8]} color={wood}/>
    <Box position={[0,2.25,2]} size={[5,.2,.15]} color={cream}/>
    <Box position={[0,2.05,-5]} size={[5,2.8,.2]} color={blue}/>
    <Box position={[0,3.5,-1.5]} size={[5.4,.27,7.8]} color={cream}/>
    {sides.map(d=><group key={d}>
      <Box position={[d*2.5,1.1,-1.5]} size={[.15,.85,7.1]} color={cream}/>
      {[-5,-2,1.9].map(z=><Box key={z} position={[d*2.5,2.4,z]} size={[.13,2.2,.14]} color={blue}/>)}
      <Box position={[d*2.9,1.64,-7.5]} size={[.07,.09,5.5]} color={cream}/>
      {[-10,-8,-6].map(z=><Box key={z} position={[d*2.9,1.15,z]} size={[.07,1,.07]} color={cream}/>)}
    </group>)}
    <Box position={[0,1.64,-10.25]} size={[5.8,.1,.09]} color={cream}/>
    {suite&&sides.map(d=><group key={d}>
      <Box position={[d*2.27,2.53,-4.65]} size={[.36,1.88,.6]} color={teal}/>
      <Box position={[d*1.45,1.45,-3.5]} size={[.68,.21,1.22]} color={cream}/>
      <Box position={[d*2.41,1.57,-1.6]} size={[.24,.1,6.6]} color={wood}/>
    </group>)}
    {suite?<><Box position={[0,1.02,-3.6]} size={[3.9,.58,2]} color={cream}/>
      <Box position={[0,1.37,-3.6]} size={[2.1,.15,2]} color={teal}/>
      <Box position={[0,1.1,.88]} size={[1.4,.78,.9]} color={wood}/>
      <Box position={[0,2.2,2]} size={[5,2.6,.16]} color={cream}/></>:
      sides.map(d=>[-3.1,-.7,1.3].map(z=><group key={d+':'+z} position={[d*1.58,.74,z]}>
        <Box position={[0,.25,0]} size={[1,.5,.8]} color={teal}/>
        <Box position={[0,.73,.4]} size={[1,1.28,.17]} color={blue}/>
        <Box position={[0,1.28,.29]} size={[.96,.21,.08]} color={gold}/>
      </group>))}
  </>;
}

export default function BayScene({ticket:t,view,shirt,look,walk,progress}){
  const observer=useRef({x:0,z:-7}).current;
  const sea=useRef(),water=useMemo(seascape,[]);
  const start=useRef(),end=useRef(),boat=useRef(),person=useRef(),spray=useRef();
  const state=useRef({distance:0,moving:false}).current;
  const island=t.stage==='island',cross=t.stage==='crossing',landing=t.stage==='landing';
  const suite=t.seat&&cabin(t.seat);
  useFrame(({camera,clock},dt)=>{
    palmTime.value=window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:clock.elapsedTime*1.46;
    const time=clock.elapsedTime,f=progress?progress():t.started?bayProgress(t,Date.now()):0;
    const u=cross?f*f*(3-2*f):landing||island?1:0;
    const offset=410*u;
    const swell=Math.sin(Math.PI*u);
    sea.current.position.z=t.back?offset-410:offset;
    sea.current.scale.z=t.back?-1:1;
    start.current.position.z=offset;
    end.current.position.z=offset-410;
    boat.current.position.set(16*swell,swell*seaLift(16*swell,0,time,airAt(time),false),0);
    const heading=-.12*Math.sin(2*Math.PI*u);
    boat.current.rotation.set(0,heading,.024*swell*Math.sin(time),'YXZ');
    spray.current.visible=swell>.01;

    const port=landing?1-f:t.stage==='gangway'?f:0;
    state.moving=port>0&&port<1;
    if(state.moving)state.distance+=dt*2.3;
    person.current.visible=!cross&&!island;
    person.current.position.set(-12+port*10,.74,3.6);
    person.current.rotation.y=landing?-Math.PI/2:Math.PI/2;
    const yaw=look.current;
    if(island){
      const rest=view==='rest',beach=view==='beach';
      camera.position.set(rest?-26.45:beach?-16:-11,rest?2.13:3,beach?10:0);
      camera.lookAt(rest?-15:beach?4:-24,rest?-.36:1.65,beach?17:rest?4:-1);
    }else if(cross){
      const deck=view==='deck',side=t.seat.endsWith('1')?-1:1;
      const a=(deck?0:side*(suite?.66:1.15))+yaw-heading;
      const target=walk?.current??{x:0,z:-7};
      for(const axis of ['x','z'])observer[axis]+=(target[axis]-observer[axis])*(1-Math.exp(-8*dt));
      const z=deck?observer.z:suite?.25:t.seat[0]==='A'?-3.12:-.7;
      camera.position.set(deck?observer.x:suite?-.45*side:side*1.57,deck?2.55:suite?2.28:2.03,z);
      boat.current.localToWorld(camera.position);
      const {x:px,y:py,z:pz}=camera.position;
      camera.lookAt(px+15*Math.sin(a),py-(deck?2.6:suite?3.4:1.4),pz-15*Math.cos(a));
    }else{
      camera.position.set(-6.7,5.6,camera.aspect<1?15:12);
      camera.lookAt(-6.7,.7,3);
    }
  });
  return <>
    <color attach="background" args={['#b0e3f4']}/><fog attach="fog" args={['#c7e8ec',65,240]}/>
    <hemisphereLight args={['#fff6e2','#83b9cc',1.9]}/><directionalLight position={[10,15,7]} intensity={2}/>
    <LivingWater at={[0,-.345,0]} size={[700,850]} mode={1}/>
    <group ref={start}><Shore island={!!t.back}/></group>
    <group ref={end}><Shore island={!t.back}/></group>
    <group ref={boat}><Liner suite={suite}/>
      <group ref={spray}>{sides.map(d=><group key={d} rotation-y={d*.14}>
        <Box position={[d*2.8,-.28,6]} size={[.45,.05,29]} color="#beffff"/>
      </group>)}</group>
    </group>
    {!cross&&!island&&<group>
      <Box position={[-6.5,.62,3.6]} size={[7,.22,2.2]} color={wood}/>
      {sides.map(d=><group key={d}>
        <Box position={[-6.5,1.62,3.6+d]} size={[7,.09,.08]} color={cream}/>
        {[-9.8,-7,-4,-3.1].map(x=><Box key={x} position={[x,1.15,3.6+d]} size={[.08,1,.08]} color={gold}/>)}
      </group>)}
    </group>}
    {!cross&&!island&&Array.from({length:t.bags??0},(_,i)=><group key={i} position={[-11.5,.68,.6+i*.7]}>
      <Box position={[0,.36,0]} size={[.45,.72,.55]} color={i?gold:teal}/>
      <Box position={[0,.79,0]} size={[.12,.14,.27]} color={blue}/>
    </group>)}
    {island&&view==='rest'&&<group position={[-26,.99,0]}>
      <Box position={[.55,0,0]} size={[2.3,.35,1.28]} color={wood}/>
      <Box position={[.55,.24,0]} size={[2.35,.17,1.26]} color={cream}/>
      <Box position={[1.5,.35,0]} size={[.46,.08,1.27]} color={teal}/>
      <Box position={[.7,.33,1.3]} size={[.83,.75,.83]} color={wood}/>
      <mesh position={[.7,.92,1.3]}><cylinderGeometry args={[.14,.09,.42,12]}/><meshStandardMaterial color={gold}/></mesh>
      <Box position={[.7,1.19,1.3]} size={[.035,.28,.035]} color={cream}/>
    </group>}
    <group ref={person}><SavedWalker state={()=>state} color={shirt}/></group>
    <mesh ref={sea} geometry={water}><meshStandardMaterial vertexColors/></mesh>
  </>;
}
