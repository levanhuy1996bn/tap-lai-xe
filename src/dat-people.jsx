import {advanceStride,idleMotion,strideState} from './game/stride.js';
import {fitSole} from './game/sole-ground.js';
import {outfits} from './game/outfits.js';
import {readLook,readOutfit} from './game/appearance.js';
import {builds,expression,neckLimit,actorDetail} from './game/avatar-expression.js';
import {ChristmasEnabled} from './season.js';
import {limb,oval} from './game/model-parts.js';
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedPart } from './vehicle-model.jsx';

export const SKIN = ['#d1a27f', '#96664d', '#c08965', '#b7815e'];
const HAIR = ['#2e251f', '#23262b', '#4b352c'];
export const TROUSERS = ['#3c4a58', '#293338', '#615449', '#454959'];
const UP = new THREE.Vector3(0, 1, 0);

export function useLimbPose() {
  return useMemo(() => {
    const vector = new THREE.Vector3();
    return (limb, a, b) => {
      if (!limb) return;
      limb.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      vector.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      limb.scale.y = vector.length();
      limb.quaternion.setFromUnitVectors(UP, vector.normalize());
    };
  }, []);
}

export function DatLimb({ partRef, width, color }) {
  return <mesh ref={partRef} geometry={limb} scale={[width,1,width]} castShadow>
    <meshStandardMaterial color={color} roughness={.88} />
  </mesh>;
}

function Oval({ position, scale, color }) {
  return <mesh position={position} scale={scale} geometry={oval} castShadow>
    <meshStandardMaterial color={color} roughness={.85} />
  </mesh>;
}

// Widen the lower jaw on a single continuous surface, retaining the eye and mouth anchors.
const angularFace=new THREE.SphereGeometry(1,24,18);
const vertices=angularFace.attributes.position;
for(let i=0;i<vertices.count;i++){
  const y=vertices.getY(i);
  if(y<0)vertices.setX(i,vertices.getX(i)*(1+.47*y*y));
}
angularFace.computeVertexNormals();
const faceScales=[[1,1,1],[1.11,.94,1],[1.06,1,1],[.96,1.07,1]];

export function DatHead({ position, index, helmet, look, eyes, mouth }) {
  const skin = SKIN[look?.skin ?? index % SKIN.length];
  const hair = HAIR[look?.hair ?? index % HAIR.length];
  const cut=look?.cut??look?.hair;
  return <group position={position} scale={faceScales[look?.face??0]}>
    {look?.face===2?<mesh geometry={angularFace} position-y={-.012} scale={[.114,.143,.122]} castShadow>
      <meshStandardMaterial color={skin} roughness={.85}/>
    </mesh>:<Oval position={[0, -.012, 0]} scale={[.114, .143, .122]} color={skin} />}
    <Oval position={[0, -.012, -.119]} scale={[.026, .030, .031]} color={skin} />
    {[-1, 1].map(side => <React.Fragment key={side}>
      <group ref={node=>{if(eyes)eyes.current[side<0?0:1]=node}} position={[side*.045,.015,-.109]}>
        <Oval position={[0,0,0]} scale={[.016,.012,.012]} color="#28211f"/>
        {look&&look.accessory!==3&&<Oval position={[-.004,.005,-.009]} scale={[.004,.004,.004]} color="#fff4d8"/>}
      </group>
      <Oval position={[side * .113, -.016, .003]} scale={[.018, .037, .028]} color={skin} />
      {helmet && <RoundedPart position={[side * .099, -.037, -.025]} size={[.017, .12, .025]}
        radius={.006} rotation={[.34, 0, 0]} color="#292b30" />}
    </React.Fragment>)}
    <Oval position={[0, helmet ? .071 : .065, helmet ? .008 : .037]}
      scale={helmet ? [.136, .111, .149] : [.118, .097, .115]} color={helmet || hair} />
    <group ref={mouth} position={[0,-.061,-.111]}>
      <Oval position={[0,0,0]} scale={[.027,.005,.006]} color="#843f37"/>
    </group>
    {look&&<>
      {[-1,1].map(side=><RoundedPart key={side} position={[side*.045,.041,-.107]}
        size={[.039,.007,.009]} radius={.003} rotation={[0,-side*.32,side*.09]} color={hair}/>)}
      {!helmet&&look.accessory!==2&&<>
        <Oval position={[-.026,.083,-.056]} scale={[.093,.058,.068]} color={hair}/>
        <Oval position={[.063,.068,-.048]} scale={[.057,.047,.059]} color={hair}/>
        {cut===3&&<>
          <RoundedPart position={[0,.003,.095]} size={[.245,.278,.137]} radius={.062} color={hair}/>
          {[-1,1].map(side=><Oval key={side} position={[side*.108,.003,.019]} scale={[.03,.135,.089]} color={hair}/>)}
        </>}
        {cut===2&&<Oval position={[0,.042,.147]} scale={[.077,.088,.074]} color={hair}/>}
        {cut===1&&<Oval position={[0,.126,-.013]} scale={[.107,.063,.116]} color={hair}/>}
      </>}
    </>}
    {!helmet&&look?.accessory===2&&<>
      <Oval position={[0,.085,0]} scale={[.136,.096,.14]} color="#265b5b"/>
      <RoundedPart position={[0,.062,-.13]} size={[.23,.022,.165]} radius={.009} color="#214844"/>
    </>}
    {look?.accessory===3&&<>
      <RoundedPart position={[0,.018,-.127]} size={[.21,.014,.016]} radius={.005} color="#34282b"/>
      {[-1,1].map(s=><Oval key={s} position={[s*.055,.012,-.129]} scale={[.05,.037,.013]} color="#213947"/>)}
    </>}
    {helmet && <RoundedPart position={[0, .049, -.118]} size={[.205, .029, .112]} radius={.009} color="#3b4346" />}
  </group>;
}

export function animateFace(eyes,mouth,mood){
  eyes.current.forEach((eye,i)=>{
    if(!eye)return;
    eye.scale.y=mood.open;
    eye.position.x=(i?1:-1)*.045-.018*mood.eye;
  });
  mouth.current.scale.set(1+.25*mood.smile,1+.7*mood.smile,1);
  mouth.current.position.y=-.061+.005*mood.smile;
}

export function SavedWalker(props){
  const [look]=React.useState(readLook);
  const [shirt]=React.useState(readOutfit);
  return <WalkerModel {...props} index={shirt} color={props.color??outfits[shirt][1]} look={look}/>;
}

export function WalkerModel({ paddleGrip, festive=false,color, index, state, look, visual, usingPhone, exchange }) {
  const seasonal=React.useContext(ChristmasEnabled);
  festive=festive&&seasonal;
  const wool=index%2?'#156149':'#b51934';
  if(festive)color=index%3===0?'#14604a':index%3===1?'#a22338':'#28465e';
  const hips = useRef(null),winterHat=useRef(null);
  const thighs = useRef([]);
  const shins = useRef([]);
  const shoes = useRef([]);
  const arms = useRef([]);
  const elbows=useRef([]),eyes=useRef([]),head=useRef();
  const tapers=useRef([]);
  const salute=useRef(0);
  const gait=useRef(0),phone=useRef(),raise=useRef(0);
  const pose = useLimbPose();
  const skin = SKIN[look?.skin ?? index % SKIN.length];
  const trousers = TROUSERS[look?.pants ?? index % TROUSERS.length];
  const motion=useMemo(strideState,[]);
  const rest=useRef({});
  const face=useRef({}),mouth=useRef(),budget=useRef({elapsed:0,level:0});
  const world=useMemo(()=>new THREE.Vector3(),[]);
  const build=builds[look?.build]??builds[0];
  const stature = look ? build[1] : .92 + index % 4 * .038;
  useFrame(({clock,camera},dt) => {
    if (!hips.current) return;
    if(!visual){
      const b=budget.current;
      b.level=actorDetail(hips.current.getWorldPosition(world).distanceTo(camera.position),b.level);
      b.elapsed+=dt;
      if(b.level&&b.elapsed<(b.level===1?1/30:1/12))return;
      dt=b.elapsed;b.elapsed=0;
      for(const eye of eyes.current)if(eye)eye.visible=b.level<2;
      mouth.current.visible=b.level<2;
    }
    const current = state();
    const distance = current?.distance ?? 0;
    const rite=current?.activity?.rite;
    const walking = Boolean(current?.moving||rite?.walking)&&!current?.water;
    const lean = current?.ride?.id==='ski'&&current.ride.height!=null?.66:current?.reaction?.lean ?? 0;
    const prayer=current?.activity?.prayer;
    const k=rite?.kneel??prayer?.kneel??0,light=prayer?.reach??0;

    const riding=current?.ride?.height!=null;
    const sitting=current?.skiffSeat||['serve','eat'].includes(current?.order?.phase)||current?.slide?.seated|| (rite?rite.sit>.5:!!current?.activity?.seat||(riding&&current.ride.id!=='ski'&&current.ride.inside!==false));
    // Local hip bottom is .77 m. Align with the .58 m cushion before fitting hair under the roof.
    const taxiSeat=sitting&&current?.ride?.id==='taxi'&&current.ride.seat==='taxi';
    if(winterHat.current)winterHat.current.visible=!taxiSeat;
    const seatBend=taxiSeat ? .77-.58/stature : .21;
    const headroom=taxiSeat?Math.max(0,1.76-seatBend-1.59/stature):0;
    head.current.position.y=1.555-headroom;
    const stretch=current?.activity?.exercise;
    const throwing=performance.now()<current?.throwUntil;
    const reach=visual?.current.reach??0;
    const step=visual?.current.step??0;
    const board=current?.boarding;
    const crouch = current?.bank?.kind==='climb'?.16*Math.sin(Math.PI*current.bank.u):rite ? .21*rite.sit+.34*k : prayer?.kind==="kneel" ? .34*k : board ? board.bend*.24:sitting ? seatBend:Math.min(.24, lean * .2+(visual?.current.bend??0)+reach*.035);
    const ground=visual?.current.ground;
    const supported=ground&&current&&!current.water&&!current.bank&&!current.bike&&!current.ride&&
      !current.slide&&!sitting&&!board&&!rite&&!prayer&&!stretch&&!(current.kickUntil>performance.now());

    const npcPose=!visual&&current?.pose;
    const tracked=npcPose&&!sitting&&!lean&&Number.isFinite(npcPose.angle);
    if(!supported&&!tracked)motion.x=undefined;
    const stride=tracked?advanceStride(motion,npcPose.x,npcPose.z,-Math.PI/2-npcPose.angle,dt,1,1):supported?advanceStride(motion,current.x,current.z,current.facing,dt,build[0],build[2]):null;
    const angle = stride?stride.phase:rite?.walking?clock.elapsedTime*8:current?.stride ?? distance * 9.6;
    const time=clock.elapsedTime+index*.79;
    const carrying=!!current?.carrying;
    raise.current=THREE.MathUtils.damp(raise.current,usingPhone&&!carrying&&!current?.bike?1:0,14,dt);
    if(phone.current)phone.current.visible=raise.current>.12;
    const running=current?.running&&!carrying;
    const waving=!carrying&&(current?.waving||performance.now()<current?.waveUntil);
    salute.current=THREE.MathUtils.damp(salute.current,waving?1:0,13,dt);
    motion.pace=THREE.MathUtils.damp(motion.pace??0,Number(!!running),10,dt);
    const blend=stride?stride.run:motion.pace;
    gait.current=THREE.MathUtils.damp(gait.current,stride?Math.min(1,stride.speed/.85):walking?1:0,18,dt);
    const gaitWeight=gait.current;
    const twist=carrying||current?.bike?0:Math.sin(angle)*gaitWeight*(.066+.064*blend);
    const breathing=look&&!walking&&!lean&&!carrying;
    const idle=breathing&&!sitting&&!stretch&&!current?.bike;
    const free=idle&&!current?.reaction&&!waving&&!usingPhone&&!throwing&&!step&&!reach&&!prayer&&!rite&&!board&&!current?.bank&&!current?.water&&
      !visual?.current.reduced&&!current?.shaking&&!(current?.shakeUntil>performance.now());
    const restPose=idleMotion(rest.current,clock.elapsedTime,index+1,free,look?.accessory===1,false,dt);
    hips.current.position.x=restPose.shift;
    hips.current.rotation.z=-restPose.shift*.54+twist*.22-(stride?.turn??0)*.026*gaitWeight;
    hips.current.rotation.x=board?-.26*board.bend:-.095*blend*gaitWeight;
    hips.current.rotation.y=twist;
    const joy=idle&&current?.joyUntil>performance.now()?Math.abs(Math.sin(time*9))*.14:0;
    hips.current.position.y = joy+gaitWeight*Math.abs(Math.sin(angle))*(.025+.029*blend)-crouch+
      restPose.breath;
    const mood=expression(face.current,clock.elapsedTime,index+1,dt,current?.lookAngle);
    head.current.rotation.y=THREE.MathUtils.clamp(mood.yaw-twist*.8,-neckLimit,neckLimit);
    head.current.rotation.x=visual?.current.nod??(raise.current>.1?-.36*raise.current:waving ? .06*Math.sin(time*6):carrying?-.11:0);
    if(free){
      head.current.rotation.x-=.39*restPose.watch+.14*restPose.strap;
      head.current.rotation.y+=.22*restPose.watch-.13*restPose.strap;
    }
    if(prayer||rite){
      hips.current.rotation.z=0;
      hips.current.rotation.x=-.09*k-.055*light;
      head.current.rotation.x=-.32*k-.16*light-.32*(rite?.bow??0);
      head.current.rotation.y=.58*(rite?.turn??0);
    }
    const bank=current?.bank;
    const swim=bank?0:current?.water?.depth??0;
    const stroke=Math.max(current?.water?.stroke??0,.47*(current?.dive?.depth??0));
    if(swim){
      const tilt=swim*(.24+.78*stroke);
      hips.current.rotation.x=0;
      hips.current.rotation.z=swim*.09*Math.sin(time*4);
      head.current.rotation.x=tilt*.9+.36*(current.dive?.breath??0)-.5*(current.dive?.depth??0);
      head.current.rotation.y=.46*(current.dive?.breath??0);
    }
    animateFace(eyes,mouth,mood);
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const swing = step*side*.64+gaitWeight*Math.sin(angle)*side*(1+.38*blend);
      const lift = (board?Math.max(0,Math.sin((board.step*1.65-(side===board.sign?0:.65))*Math.PI))*.26:0)+(i===1?step*.13:0)+gaitWeight*Math.max(0,-Math.cos(angle)*side)*(running ? .27:.16);
      const x = side * .105;
      const kick=i===1&&current?.kickUntil>performance.now()?Math.sin(Math.PI*(current.kickUntil-performance.now())/480):0;
      const foot = [x, .085 + lift + kick*.32, sitting?-.405:swing * .24-kick*.59];
      const knee = sitting?[x,.58,-.39]:[x, .45 + lift * .4 - crouch/2, swing * .13 - .075 - crouch-kick*.2];
      const sole=stride?.feet[i];
      if(sole){
        if(tracked){sole.height=0;sole.pitch=0}
        else fitSole(sole,current.facing+sole.rotation,ground,current,visual.current.base,stature);
        foot[0]=sole.side;foot[1]=.085+sole.height+sole.lift;foot[2]=sole.forward+.04;
        knee[0]=(x+foot[0])*.5;
        knee[1]=.45+(sole.height+sole.lift)*.48-crouch*.5;
        knee[2]=foot[2]*.48-.075-.24*Math.sqrt(Math.max(0,sole.height+sole.lift));
      }
      if(swim){
        foot[2]=swim*.15*Math.sin(time*9)*side;
        knee[2]=-.08+foot[2]*.52;
      }
      if(bank){
        const stride=Math.max(0,Math.min(1,(bank.u-(i?.08:.39))/.59));
        const amount=bank.kind==='jump'?Math.sin(Math.PI*bank.u):Math.sin(Math.PI*stride);
        knee[2]-=.35*amount;
        foot[1]+=.4*amount;
        foot[2]+=(bank.kind==='jump'?.15:-.28)*amount;
      }
      if(rite?.sit){
        foot[2]=-.405*rite.sit;
        knee[1]=.45+.13*rite.sit;
        knee[2]=-.075-.315*rite.sit;
      }
      if(k){
        foot[2]=.35*k;
        knee[1]=.45-.36*k;
        knee[2]=-.075+.055*k;
      }
      pose(thighs.current[i], [x, .80 - crouch, 0], knee);
      pose(shins.current[i], knee, foot);
      if (shoes.current[i]) shoes.current[i].position.set(foot[0], foot[1] - .035, foot[2] - .04);
      if (arms.current[i]) {
        const shake=i===1&&!walking&&!carrying&&(current?.shaking||performance.now()<current?.shakeUntil);
        const wave=i===1?salute.current:0;
        const guiding = current?.bike?.side === -side;
        shoes.current[i].rotation.set(sole?sole.pitch-sole.lift*1.2:-lift*1.55,sole?.rotation??0,0,'YXZ');
        const raised=board&&side===board.sign?board.reach:i===1?raise.current:0;
        const bend=guiding?0:carrying ? .45-.26*reach:running?1.15:.14+.12*Math.abs(swing)+wave*.18;
        elbows.current[i].rotation.x=shake?.47:bend+(1.38-bend)*raised;
        arms.current[i].rotation.x=shake?1.12+.1*Math.sin(time*10):raised>.01?.86*raised:throwing?2.45:sitting ? .67:guiding?1.02:carrying ? .86+.49*reach:swing*.56-bend*.39;
        arms.current[i].rotation.z=shake?-.32:raised>.01?-.31*raised:guiding ? side*.3 : wave*(2.36+.36*Math.sin(time*7))+side*(current?.reaction?.brace??(idle?.055+.02*Math.sin(time*2.4):0));
        arms.current[i].rotation.y=side*.72*k;
        if(Number.isFinite(current?.stroke)){
          arms.current[i].rotation.x=.91+.47*Math.sin(current.stroke+i*.52);
          elbows.current[i].rotation.x=.64+.43*Math.cos(current.stroke);
          arms.current[i].rotation.z=i?.42:.28;
        }
        if(free){
          const amount=i?restPose.strap:restPose.watch;
          arms.current[i].rotation.x+=amount*(i?.47:.88);
          arms.current[i].rotation.y+=side*amount*.44;
          elbows.current[i].rotation.x+=amount*(i?2.24:1.14);
        }
        if(k){
          arms.current[i].rotation.x=.88*k;
          elbows.current[i].rotation.x=.14+1.34*k;
          arms.current[i].rotation.z=-side*.14*k;
          shoes.current[i].rotation.x=-.39*k;
        }
        if(swim){
          const cycle=time*4.2+Math.PI*i;
          arms.current[i].rotation.x=swim*(1.35+stroke*1.54*Math.sin(cycle));
          arms.current[i].rotation.z=side*swim*(.66+.46*Math.cos(cycle));
          elbows.current[i].rotation.x=.42+.32*Math.cos(cycle);
        }
        if(bank){
          const jump=bank.kind==='jump',u=bank.u;
          arms.current[i].rotation.x=jump?2.34*Math.sin(Math.PI*u):1.27*(1-u)**2;
          arms.current[i].rotation.z=side*(jump?.63:.19)*Math.sin(Math.PI*u);
          elbows.current[i].rotation.x=jump?.31:.87*Math.sin(Math.PI*u);
        }
        if(current?.feeding&&i===1){
          arms.current[i].rotation.x=1.6*Math.sin(Math.PI*current.feeding);
          elbows.current[i].rotation.x=.38;
        }
        if(['eat','snack'].includes(current?.order?.phase)&&i===1){
          arms.current[i].rotation.x=.82+.28*Math.sin(time*4);
          elbows.current[i].rotation.x=1.61+.42*Math.sin(time*4);
        }
        const admission=current?.admission;
        if(i===1&&admission?.motion){
          const t=admission.motion;
          const reach=Math.sin(Math.PI*(admission.stage==='scan'?t:(t*2)%1));
          arms.current[i].rotation.x=.52+reach*.91;
          arms.current[i].rotation.z=0;
          elbows.current[i].rotation.x=.49-.23*reach;
        }
        if(rite?.cross&&side>0){
          const {amount,across,high}=rite.cross;
          const arm=arms.current[i].rotation,elbow=elbows.current[i].rotation;
          arm.x+=(.41+1.34*high-arm.x)*amount;
          arm.y+=(.8-.59*across-arm.y)*amount;
          arm.z*=1-amount;
          elbow.x+=(1.78-.35*high-elbow.x)*amount;
        }
        if(rite?.receive){
          arms.current[i].rotation.x=1.1*rite.receive;
          arms.current[i].rotation.y=side*.57*rite.receive;
          elbows.current[i].rotation.x=.74*rite.receive+1.14*(rite.lift??0);
        }
        if(tapers.current[i])tapers.current[i].visible=side===prayer?.side&&light>.15;
        if(light&&side===prayer.side){
          arms.current[i].rotation.x=1.02*light;
          arms.current[i].rotation.z=0;
          elbows.current[i].rotation.x=.14+.55*light;
        }
        if(exchange?.hand===i&&exchange.reach>0){
          const amount=exchange.reach;
          const heightCorrection=(1-stature)*2.6;
          arms.current[i].rotation.x=.2+amount*(.85+(exchange.lift??0)+heightCorrection-(i===1?.11:0));
          arms.current[i].rotation.z=side*.065*(1-amount);
          elbows.current[i].rotation.x=.28+amount*.34;
          head.current.rotation.x=-.17*amount;
        }
      }
    }
  });
  return <group scale={look?build:stature}>
    <bone name="Hips" ref={hips}>
      <RoundedPart position={[0, .88, 0]} size={[.31, .22, .235]} radius={.053} color={trousers} />
      <RoundedPart position={[0, 1.17, -.012]} size={[.36, .45, .242]} radius={.08} color={color} />
      {look?.top===1&&<>
        <RoundedPart position={[0,1.17,-.133]} size={[.018,.406,.026]} radius={.006} color="#223c42"/>
        <RoundedPart position={[0,1.275,-.155]} size={[.022,.041,.014]} radius={.005} color="#d8c49e"/>
        {[-1,1].map(s=><RoundedPart key={s} position={[s*.058,1.351,-.123]} rotation={[0,0,-s*.53]} size={[.097,.064,.031]} radius={.012} color="#223c42"/>)}
        {[-1,1].map(s=><RoundedPart key={s} position={[s*.098,1.099,-.133]} rotation={[0,0,s*.35]} size={[.086,.024,.022]} radius={.008} color="#223c42"/>)}
      </>}
      {look?.top===2&&[-1,1].map(s=><React.Fragment key={s}>
        <RoundedPart position={[0,1.23,s*.124-.012]} size={[.35,.075,.024]} radius={.011} color="#f7eacb"/>
        <RoundedPart position={[0,1.15,s*.124-.012]} size={[.35,.022,.024]} radius={.01} color="#ed9f46"/>
      </React.Fragment>)}
      {look?.top===3&&<>
        {look.accessory!==1&&<Oval position={[0,1.31,.117]} scale={[.154,.136,.082]} color={color}/>}
        <RoundedPart position={[0,1.09,-.132]} size={[.216,.096,.036]} radius={.016} color={color}/>
        {[-1,1].map(s=><RoundedPart key={s} position={[s*.04,1.296,-.142]} size={[.012,.127,.014]} radius={.005} color="#fff5db"/>)}
      </>}
      {look&&!look.top&&<>
        <RoundedPart position={[0,1.356,-.124]} size={[.15,.032,.031]} radius={.01} color="#f6edd4"/>
        {[-1,1].map(side=><RoundedPart key={side} position={[side*.048,1.364,-.115]} rotation={[0,0,side*.48]}
          size={[.083,.07,.034]} radius={.012} color="#f3e7c9"/>)}
        <RoundedPart position={[-.095,1.236,-.14]} size={[.073,.066,.015]} radius={.007} color="#f6edd4"/>
        <RoundedPart position={[0,.985,0]} size={[.332,.055,.26]} radius={.021} color="#3e3535"/>
      </>}
      <Oval position={[0, 1.421, -.01]} scale={[.062, .099, .063]} color={skin} />
      {festive&&<>
        <Oval position={[0,1.399,-.019]} scale={[.152,.052,.139]} color={wool}/>
        <RoundedPart position={[-.089,1.269,-.154]} size={[.078,.24,.036]} radius={.015} color={wool}/>
        <RoundedPart position={[-.089,1.175,-.155]} size={[.08,.024,.038]} radius={.008} color="#ffe4a7"/>
      </>}
      <bone name="Neck" ref={head} position={[0,1.555,-.02]}>
        <DatHead position={[0,0,0]} index={index} look={look} eyes={eyes} mouth={mouth}/>
        {festive&&<group ref={winterHat}>
          <Oval position={[0,.109,.009]} scale={[.139,.043,.15]} color="#fff5e7"/>
          <mesh position={[.021,.205,.01]} rotation-z={-.26}>
            <coneGeometry args={[.133,.231,14]}/><meshStandardMaterial color={wool}/>
          </mesh>
          <Oval position={[.06,.303,.012]} scale={[.048,.048,.048]} color="#fff5e7"/>
        </group>}
      </bone>
      {(look?look.accessory===1:index % 3 === 1) && <RoundedPart position={[0, 1.17, .155]} size={[.27, .35, .125]} radius={.04} color="#566373" />}
      {look?.accessory===1&&<>
        <RoundedPart position={[0,1.115,.222]} size={[.216,.14,.054]} radius={.022} color="#3b4958"/>
        <RoundedPart position={[0,1.156,.25]} size={[.19,.012,.008]} radius={.003} color="#ecb65c"/>
        {[-1,1].map(side=><RoundedPart key={side} position={[side*.108,1.244,-.123]}
          size={[.037,.25,.04]} radius={.014} color="#394454"/>)}
      </>}
      {[-1, 1].map((side, i) => <bone name={'UpperArm'+(i?'R':'L')} key={side} position={[side * .181, 1.322, 0]} ref={value => { arms.current[i] = value; }}>
        <RoundedPart position={[side * .041, -.084, 0]} size={[.126, .215, .126]} radius={.053} color={color} />
        {look&&<RoundedPart position={[side*.041,-.165,0]} size={[.127,.027,.127]} radius={.012} color="#f4e5c6"/>}
        <bone name={'Forearm'+(i?'R':'L')} ref={node=>{elbows.current[i]=node}} position={[side*.051,-.176,-.016]}>
          <Oval position={[0,-.09,-.008]} scale={[.045,.126,.044]} color={look?.top===1||look?.top===3?color:skin}/>
          <Oval position={[0,-.208,-.014]} scale={[.042,.063,.037]} color={skin}/>
          {paddleGrip&&i===1&&<group ref={paddleGrip} position={[0,-.208,-.014]}/>}
          {exchange?.hand===i&&<group position={[0,-.23,-.024]} ref={exchange.socket}/>}
          {visual&&<group ref={node=>{tapers.current[i]=node}} visible={false} position={[0,-.208,-.014]}>
            <mesh position={[0,-.109,0]}><cylinderGeometry args={[.013,.019,.25,8]}/><meshStandardMaterial color="#e7ba6d"/></mesh>
            <mesh position={[0,-.244,0]}><sphereGeometry args={[.028,8,6]}/><meshBasicMaterial color="#ffbd49"/></mesh>
          </group>}
          {visual&&i===1&&<group ref={phone} visible={false} position={[0,-.23,-.064]} rotation-x={-1.96}>
            <RoundedPart size={[.082,.164,.015]} radius={.006} position={[0,0,0]} color="#18252e"/>
            <RoundedPart size={[.071,.141,.004]} radius={.002} position={[0,0,.009]} color="#84d9e3"/>
          </group>}
          {look&&i===0&&<RoundedPart position={[0,-.16,-.01]} size={[.087,.033,.085]} radius={.015} color="#243332"/>}
        </bone>
      </bone>)}
    </bone>
    {[-1, 1].map((side, i) => <React.Fragment key={side}>
      <DatLimb partRef={value => { thighs.current[i] = value; }} width={.076} color={trousers} />
      <DatLimb partRef={value => { shins.current[i] = value; }} width={.067} color={trousers} />
      <bone name={'Foot'+(i?'R':'L')} ref={value => { shoes.current[i] = value; }}>
        {look&&<RoundedPart position={[0,-.033,0]} size={[.129,.026,.238]} radius={.012} color="#efead8"/>}
        <RoundedPart position={[0, 0, 0]} size={[.125, .088, .232]} radius={.028} color="#2e3339" />
      </bone>
    </React.Fragment>)}
  </group>;
}
