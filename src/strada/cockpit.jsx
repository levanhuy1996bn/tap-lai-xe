import React,{useMemo,useEffect} from 'react';
import {CanvasTexture,SRGBColorSpace} from 'three';
import {useFrame} from '@react-three/fiber';
import {RoundedPart as Part} from '../rounded-part.jsx';
import {Box} from '../yard.jsx';
import {PanelScreen} from '../fleet-cockpit.jsx';
import {CabinGearSelector} from '../cabin-gear-selector.jsx';
import {engineRpm} from '../game/engine-sound.js';

const trims=[
  {accent:'#4cdafa',leather:'#233342',metal:'#8098ab',width:.48},
  {accent:'#ff6338',leather:'#381e22',metal:'#605858',width:.43},
  {accent:'#ffd074',leather:'#75442b',metal:'#baa383',width:.52}
];

export function CabinMirrors({vehicle,feeds}){
  const [,y,z]=vehicle.cabinView.eye;
  return [0,1,2].map(i=>{
    const side=i-1,w=side?.193:.297,h=side?.107:.087;
    return <group key={i} name={'mirror-'+i}
      position={side?[side*(vehicle.body.halfWidth+.028),vehicle.mirror.height,z-1.38]:[.145,y+.097,z-1.09]}
      rotation={[-.09,-side*.48-.08,0]}>
      <Part size={[w+.032,h+.029,.052]} position={[0,0,-.03]} radius={.021} color="#141a20"/>
      <Box size={side?[.14,.027,.045]:[.023,.21,.027]} position={side?[-side*.12,-.048,-.055]:[0,.135,-.02]} color="#24282c"/>
      <mesh><planeGeometry args={[w,h]}/><meshBasicMaterial map={feeds.targetAt(i).texture} toneMapped={false}/></mesh>
    </group>;
  });
}

function Cluster({vehicle,session,inputs,rpm,signal,hazards,belt,trim}){
  const panel=useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=800;canvas.height=300;
    const map=new CanvasTexture(canvas);
    map.colorSpace=SRGBColorSpace;
    return {map,c:canvas.getContext('2d')};
  },[]);
  useEffect(()=>()=>panel.map.dispose(),[panel]);
  const screen=React.useRef(null);
  useFrame(()=>{
    for(let node=screen.current;node;node=node.parent)if(!node.visible)return;
    const car=session.current;
    const rev=Math.round(engineRpm(car,inputs.current,rpm)/50)*50;
    const speed=Math.round(Math.abs(car.speed)*3.6);
    const gear=car.gear==='D'&&car.driveGear?'D'+car.driveGear:car.gear;
    const fuel=Math.ceil(car.energy??100);
    const since=hazards??signal?.since;
    const blink=since!=null&&(performance.now()-since)%760<380;
    const left=blink&&(hazards!=null||signal?.direction==='left');
    const right=blink&&(hazards!=null||signal?.direction==='right');
    const key=[rev,speed,gear,fuel,left,right,car.handbrake,belt,car.engineOn].join('/');
    if(panel.key===key)return;
    panel.key=key;
    const {c,map}=panel,{accent}=trim;
    c.fillStyle='#070e16';c.fillRect(0,0,800,300);
    function text(s,x,y,size,color='#eff7ff'){
      c.fillStyle=color;c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillText(s,x,y);
    }
    const ratio=Math.min(1,rev/vehicle.redline);
    if(vehicle.sports===0){
      for(let i=0;i<38;i++){
        c.fillStyle=i>=ratio*38?'#273646':i>=33?'#fa4528':accent;
        c.fillRect(46+18.8*i,50-i*.65,15,13+i*.65);
      }
    }else{
      for(const side of [-1,1]){
        const x=400+side*250;
        const fill=side===1?(vehicle.sports===2?Math.min(1,speed/300):fuel/100):ratio;
        for(let i=0;i<36;i++){
          const a=Math.PI*(.77+1.46*i/35);
          c.strokeStyle=i>=fill*36?'#344253':side<0&&i>31?'#ff492c':accent;
          c.lineWidth=6;c.beginPath();
          for(const r of [91, i%5?103:111])c.lineTo(x+r*Math.cos(a),151+r*Math.sin(a));
          c.stroke();
        }
      }
    }
    text(speed,400,184,128);text('km/h',400,221,29,accent);
    text(rev,150,158,49);text('RPM',150,193,25,accent);
    text(gear,650,176,76,accent);
    text('F  '+fuel+'%',134,275,30,fuel<15?'#ff7641':accent);
    text(!car.engineOn?vehicle.label.toUpperCase():car.handbrake?'PHANH TAY':belt===false?'DÂY AN TOÀN':vehicle.label.toUpperCase(),400,275,26,car.handbrake?'#ff8669':accent);
    text(vehicle.redline+' RPM',658,275,25,'#afbdcc');
    if(left)text('◀',265,124,37,'#53ff91');
    if(right)text('▶',535,124,37,'#53ff91');
    map.needsUpdate=true;
  });
  return <group rotation-x={-.16}>
    <Part size={[trim.width+.04,.218,.082]} radius={.034} position={[0,0,-.046]} color="#10151a"/>
    <mesh ref={screen}><planeGeometry args={[trim.width,trim.width*.375]}/><meshBasicMaterial map={panel.map} toneMapped={false}/></mesh>
  </group>;
}

export function SportsCockpit(props){
  const {vehicle,wheel,session,Pillar}=props;
  const id=vehicle.sports,trim=trims[id],{leather,accent}=trim;
  const metal=vehicle.cabinTrim??trim.metal;
  const [x,,eyeZ]=vehicle.eye,z=eyeZ-.94,w=vehicle.body.halfWidth;
  const tall=id===1;
  return <group name={vehicle.id+'-cabin'} position-z={z}>
    <Box position={[0,.202,.73]} size={[w*1.91,.12,2.26]} color="#161c23"/>
    <Box position={[0,.487,-.064]} size={[w*1.88,.51,.29]} color="#252c35"/>
    <Part position={[0,1.596,1.078]} size={[w*1.72,.13,1.41]} radius={.06} color="#181f27"/>
    <Part position={[.48,.381,1.03]} size={[.52,.228,.74]} radius={.092} color={leather}/>
    <Part position={[.48,.49,1.03]} size={[.37,.046,.65]} radius={.02} color="#242930"/>
    <Part position={[x,.78,.286]} size={[.124,.107,.447]} radius={.04} color="#11141c"/>
    {[-.455,-.269].map((px,i)=><group key={px} position={[px,.39,.177]} rotation-x={-.46}>
      <Part size={[i?.069:.108,.137,.026]} radius={.011} color={metal}/>
      {[-1,0,1].map(row=><Box key={row} position={[0,row*.034,.014]} size={[.058,.011,.004]} color="#151719"/>)}
    </group>)}
    <Part position={[0,.732,-.17]} size={[w*1.88,.34,.56]} radius={.085} color="#171e25"/>
    <Part position={[0,.755,.105]} size={[w*1.83,.185,.095]} radius={.043} color={leather}/>
    <Box position={[0,.812,.157]} size={[w*1.79,.009,.009]} color={metal} metalness={.65}/>
    <Part position={[0,.684,-.85]} size={[w*1.77,.105,1.01]} radius={.05} color={vehicle.paint} rotation={[-.08,0,0]}/>
    <group position={[x,.993,.158]}><Cluster {...props} trim={trim}/></group>
    <group rotation-y={tall?-.34:-.18} position={[.147,tall?.795:.899,.211]}>
      <PanelScreen {...props} position={[0,0,0]} size={tall?[.246,.318]:id===2?[.284,.156]:[.358,.177]} accent={accent} mode="nav"/>
    </group>
    {[-1,1].map(side=><group key={side}>
      <Pillar from={[side*w*.88,.82,-.37]} to={[side*w*.74,1.48,.83]}/>
      <Part position={[side*w*.9,.541,.78]} size={[.124,.658,1.85]} radius={.049} color={leather}/>
      <Part position={[side*w*.817,.68,.746]} size={[.132,.091,.604]} radius={.036} color="#1e2228"/>
      <Part position={[side*w*.804,.745,.675]} size={[.047,.038,.239]} radius={.018} color={metal}/>
      <Part position={[side*w*.85,.78,.79]} size={[.052,.035,1.46]} radius={.015} color={metal}/>
    </group>)}
    {[-.732,.424,.677].map(v=><group key={v} position={[v,.831,.176]}>
      <mesh><torusGeometry args={[.057,.008,8,id===1?6:32]}/><meshStandardMaterial color={metal} metalness={.6}/></mesh>
      <mesh><circleGeometry args={[.055,32]}/><meshBasicMaterial color="#080e13"/></mesh>
      {[-1,0,1].map(i=><Box key={i} position={[0,.021*i,.005]} size={[.086,.005,.009]} color={metal}/>)}
    </group>)}
    <Part position={[.102,.49,.651]} size={[.31,.205,.98]} radius={.052} color={leather}/>
    <Part position={[.102,.592,.651]} size={[.26,.028,.8]} radius={.012} color="#171c22"/>
    {[-1,1].map(side=><Box key={side} size={[.008,.012,.73]} position={[.102+side*.131,.604,.651]} color={metal}/>)}
    {[0,1,2].map(i=><Part key={i} position={[.193,.615,.49+i*.064]} size={[.047,.016,.046]} radius={.007} color={metal}/>)}
    <CabinGearSelector kind="automatic" position={[.095,.6,.58]} session={session}/>
    <group position={[x,.792,.506]} rotation-x={-.32}>
      {[-1,1].map(side=><Part key={side} position={[side*.136,.032,-.05]} size={[.031,.139,.017]} radius={.008} color={metal}/>)}
      <group ref={wheel}>
        {[-1,1].map(side=><group key={side} position={[side*.119,0,.019]}>
          {[-1,0,1].map(i=><Box key={i} position={[.017*i,0,.004]} size={[.009,.012,.006]} color={i?metal:accent}/>)}
        </group>)}
        <mesh scale-y={tall?.81:1}><torusGeometry args={[.181,.021,12,64]}/><meshStandardMaterial color="#15191f"/></mesh>
        <mesh rotation-z={Math.PI/2} scale-y={tall?.81:1}><torusGeometry args={[tall?.147:.181,.022,10,6,.14]}/><meshBasicMaterial color={accent}/></mesh>
        {(id===2?[.19,Math.PI-.19,4.42,5.01]:[0,Math.PI,4.71]).map(a=><group key={a} rotation-z={a}>
          <Part size={[.158,.043,.03]} position={[.099,0,0]} radius={.013} color={metal}/>
          <Box size={[.065,.027,.013]} position={[.118,0,.018]} color="#151923"/>
        </group>)}
        <Part size={[.143,.098,.059]} position={[0,0,.023]} radius={.029} color={leather}/>
        <mesh position-z={.054}><circleGeometry args={[.021,id===1?3:6]}/><meshBasicMaterial color={accent}/></mesh>
      </group>
    </group>
  </group>;
}
