import {ChristmasEnabled} from './season.js';
import {ballAt} from './game/city-actions.js';
import React,{useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {crowdLimit} from './game/neighbors.js';

const shirts=['#da6548','#2a9394','#fec453','#3b67ad','#a161ad','#da566e','#f8ecd1'];
const pants=['#263248','#51423b','#334e58','#695d51'];
const skins=['#d89361','#a66343','#edb57d','#d9a271'];
const hair=['#302620','#191d24','#48322a'];
const white='#fff4da',black='#232837';
const up=new T.Vector3(0,1,0);
const max=crowdLimit.ultra;

// Transform local joints using one root matrix per person. Two batches for the whole neighborhood.
function painter(seasonal){
  const root=new T.Object3D(),part=new T.Object3D(),color=new T.Color();
  const vector=new T.Vector3(),matrix=new T.Matrix4();
  let boxes,round,bi,ri;
  function put(balls,tint,w,h,d){
    part.scale.set(w,h,d);
    part.updateMatrix();
    matrix.multiplyMatrices(root.matrix,part.matrix);
    const mesh=balls?round:boxes,id=balls?ri++:bi++;
    mesh.setMatrixAt(id,matrix);
    mesh.setColorAt(id,color.set(tint));
  }
  function shape(balls,tint,x,y,z,w,h,d,tilt=0){
    part.position.set(x,y,z);
    part.rotation.set(tilt,0,0);
    put(balls,tint,w,h,d);
  }
  function limb(tint,x,y,z,u,v,w,size){
    part.position.set((x+u)/2,(y+v)/2,(z+w)/2);
    vector.set(u-x,v-y,w-z);
    const length=vector.length();
    part.quaternion.setFromUnitVectors(up,vector.normalize());
    put(true,tint,size,length+.07,size);
  }
  function actor(n,t){
    const role=n.job.role,s=n.style;
    const hit=n.reaction,lean=hit?.lean??0;
    const sitting=role==='rest'||role==='coffee'||role==='diner',run=role==='jog';
    const seller=role==='seller'||role==='vendor';
    const shirt=role==='host'?'#20404b':shirts[s%shirts.length],trouser=pants[s%4],skin=skins[(s>>2)%4];
    const phase=t+s%17,step=n.distance*(run?4:5.3),pace=n.moving?Math.sin(step):0;
    const bounce=(phase*1.65)%1;
    const ball=.13+.83*4*bounce*(1-bounce);
    const hip=(sitting ? .66:.85)+(run ? .054:.024)*Math.abs(pace);
    const shoulder=hip+.46+.008*Math.sin(phase*2);
    root.position.set(n.pose.x,n.ground,n.pose.z);
    const facing=n.gaze?.until>t?n.gaze.angle:n.pose.angle;
    root.rotation.set(lean,-Math.PI/2-facing,0,'YXZ');
    const child=role==='child';
    root.scale.setScalar(child?.72:.96+.02*(s%5));
    root.updateMatrix();
    if(child){
      const u=(phase*1.22)%1;
      shape(true,s%2?'#51bde2':'#ff7740',.32,.16+4*u*(1-u)*1.04,-.44,.32,.32,.32);
    }
    if(role==='dogWalker'){
      const coat='#b97436',wag=.14*Math.sin(phase*8);
      limb(black,.26,shoulder-.49,-.09,.5,.45,-.72,.026);
      shape(true,coat,.5,.31,-.57,.28,.32,.56);
      shape(true,'#d04735',.5,.42,-.73,.26,.09,.23);
      shape(true,coat,.5,.51,-.79,.3,.29,.3);
      shape(true,white,.5,.47,-.92,.18,.13,.16);
      shape(true,black,.5,.5,-1,.07,.06,.05);
      limb(coat,.5,.35,-.34,.5+wag,.54,-.18,.07);
      for(const side of [-1,1]){
        shape(true,'#653619',.5+.13*side,.52,-.76,.09,.24,.15);
        shape(true,black,.5+.067*side,.55,-.91,.04,.045,.04);
        for(const leg of [-1,1]){
          const x=.5+side*.085,z=-.57+.15*leg;
          limb(coat,x,.26,z,x,.058,z+side*leg*pace*.12,.085);
        }
      }
    }
    shape(false,trouser,0,hip,0,.32,.19,.23);
    shape(false,shirt,0,hip+.28,-.01,.37,.49,.25);
    shape(true,skin,0,shoulder+.09,0,.14,.18,.14);
    shape(true,skin,0,shoulder+.24,-.022,.238,.283,.246);
    shape(true,hair[s%3],0,shoulder+.324,.006,.247,.183,.228);
    shape(true,skin,0,shoulder+.215,-.145,.034,.043,.032);
    shape(false,'#823d37',0,shoulder+.173,-.131,.053,.009,.014);
    const festive=seasonal&&!run&&!seller&&role!=='host'&&s%4!==3;
    if(festive){
      const wool=s%2?'#b9233c':'#13604f';
      shape(true,wool,0,shoulder+.4,0,.269,.2,.265);
      shape(true,white,0,shoulder+.35,0,.287,.066,.286);
      shape(true,white,.04,shoulder+.505,0,.089,.091,.089);
      shape(true,wool,0,shoulder+.069,-.018,.309,.105,.285);
      shape(false,wool,-.086,shoulder-.058,-.15,.078,.239,.045);
      shape(false,'#ffdc89',-.086,shoulder-.14,-.153,.08,.028,.048);
    }
    if(role==='host'){
      shape(false,white,0,shoulder-.12,-.14,.11,.28,.025);
      shape(false,'#e74339',0,shoulder-.04,-.16,.14,.06,.02);
    }else if(role==='commuter'){
      shape(false,'#654b38',0,hip+.26,.169,.32,.42,.16);
      for(const side of [-1,1])shape(false,trouser,side*.127,hip+.36,-.14,.044,.32,.025);
    }else if(s%3===1&&!child&&!seller){
      shape(true,hair[s%3],0,shoulder+.275,.155,.143,.19,.15);
    }
    if(seller){
      shape(true,white,0,shoulder+.37,0,.29,.14,.31);
      shape(false,white,0,hip+.18,-.147,.26,.41,.03);
    }else if(!festive&&(run||s%5===0)){
      shape(true,shirt,0,shoulder+.338,0,.271,.169,.27);
      shape(false,shirt,0,shoulder+.309,-.143,.233,.024,.16);
    }
    for(const side of [-1,1]){
      shape(true,black,side*.046,shoulder+.245,-.137,.03,.022,.022);
      const x=side*.097;
      const stride=side*pace*(run ? .36:.24);
      const lift=n.moving?Math.max(0,-side*Math.cos(step))*(run ? .25:.14):0;
      const kneeZ=sitting?-.383:stride*.45-.067-lift*.25;
      const kneeY=sitting ? .55:hip*.52+lift*.4;
      const z=sitting?-.41:stride;
      limb(trouser,x,hip,0,x,kneeY,kneeZ,.158);
      limb(trouser,x,kneeY,kneeZ,x,.106+lift,z,.132);
      shape(false,black,x,.07+lift,z-.045,.139,.104,.245);
      shape(false,white,x,.029+lift,z-.045,.141,.031,.25);
      let handZ=-stride-.09,handY=shoulder-.49,handX=side*.26;
      if(sitting){handZ=-.35;handY=hip+.095;handX=x*1.35}
      if(run){handY+=.24;handZ-=.2}
      if(role==='dogWalker'&&side===1)handZ=-.09;
      if(child&&side===1){
        handZ=-.44;handX=.32;handY=1.19+.22*Math.sin(phase*1.22*Math.PI*2-Math.PI/2);
      }
      if((seller||role==='diner'||role==='chat'||role==='shopper')&&side===1){
        const gesture=.5+.5*Math.sin(phase*2);
        handY=shoulder-.48+.31*gesture;
        handZ=-.13-.26*gesture;
      }
      if(role==='buyer'&&side===1){
        const reach=Math.max(0,Math.sin(phase*2.5));
        handZ=-.18-.37*reach;
        handY=shoulder-.26+.22*reach;
        shape(false,'#eec66c',handX,handY+.035,handZ,.16,.025,.09);
      }
      if(role==='host'&&side===1){
        const welcome=Math.max(0,Math.sin(phase*1.45));
        handX+=.32*welcome;
        handY+=.65*welcome;
        handZ-=.18*welcome;
      }
      if(role==='shopper'&&side===-1){
        shape(false,'#ce8746',handX,handY-.22,handZ,.19,.28,.28);
        shape(false,white,handX,handY-.06,handZ,.035,.12,.14);
      }
      if(role==='reader'){
        handX=side*.118;handZ=-.315;handY=shoulder-.18+.025*Math.sin(phase);
        shape(false,'#19747b',side*.071,handY+.054,handZ,.14,.18,.028);
        shape(false,white,side*.071,handY+.06,handZ+.018,.129,.158,.012);
      }
      if((role==='waiting'||role==='driver')&&side===1&&phase%14<6){
        handX=.14;handY=shoulder-.055;handZ=-.32;
        shape(false,black,handX,handY+.05,handZ,.085,.16,.025);
      }
      if(role==='coffee'&&side>0){
        const sip=Math.max(0,Math.sin(phase*1.1));
        handY=hip+.29+.312*sip;handZ=-.448+.25*sip;
        shape(false,white,handX,handY+.061,handZ,.104,.143,.104);
      }
      if(role==='exercise'){
        const a=1.38+1.23*Math.sin(phase*1.9);
        handX=side*(.21+.54*Math.sin(a));handY=shoulder-.54*Math.cos(a);
      }
      if(role==='basketball'&&side>0&&!(n.passUntil>t)){
        handX=.33;handY=.86+.223*Math.sin(2*Math.PI*(bounce-.25));handZ=-.336;
        shape(true,'#e56620',handX,ball,handZ,.245,.245,.245);
        shape(true,black,handX,ball,handZ,.249,.021,.249);
      }
      const elbowX=(side*.21+handX)/2,elbowY=(shoulder+handY)/2-(role==='exercise'?0:.065);
      const elbowZ=handZ*.38+(run ? .135:.035);
      limb(shirt,side*.19,shoulder,0,elbowX,elbowY,elbowZ,.129);
      limb(skin,elbowX,elbowY,elbowZ,handX,handY,handZ,.092);
      shape(true,skin,handX,handY,handZ,.094,.117,.097);
    }
  }
  return (a,b,people,time,limit)=>{
    boxes=a;round=b;bi=ri=0;
    for(let i=0;i<people.length&&i<limit;i++)actor(people[i],time);
    boxes.count=bi;round.count=ri;
    for(const mesh of [boxes,round])if(mesh.count){
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
    }
  };
}

export default function Neighbors({session,low,indoor=false}){
  const boxes=useRef(),round=useRef(),ball=useRef(),shuttle=useRef();
  const seasonal=React.useContext(ChristmasEnabled);
  const draw=useMemo(()=>painter(seasonal),[seasonal]);
  const capacity=low?crowdLimit.low:max;
  const rounded=useMemo(()=>new RoundedBoxGeometry(1,1,1,1,.16),[]);
  React.useEffect(()=>()=>rounded.dispose(),[rounded]);
  useFrame((_,dt)=>{
    const car=session.current;
    if(indoor)car.datClock+=Math.min(dt,.1);
    const point=car.shot&&ballAt(car.shot,car.datClock);
    const serving=car.shot?.kind==='badminton';
    ball.current.visible=!!point&&!serving;
    shuttle.current.visible=!!point&&serving;
    if(point){
      const object=serving?shuttle.current:ball.current;
      object.position.set(point.x,car.shot.ground+point.y,point.z);
      if(serving)object.rotation.z=Math.max(0,1-(car.datClock-car.shot.start))*Math.PI;
      else object.material.color.set(car.shot.kind==='football'?'#fffbe3':'#e56620');
    }
    if(boxes.current&&round.current)draw(boxes.current,round.current,car.neighbors??[],car.datClock,capacity);
  });
  return <>
    <group ref={shuttle} visible={false}>
      <mesh><cylinderGeometry args={[.092,.032,.135,10]}/><meshStandardMaterial color="#fffde9"/></mesh>
      <mesh position-y={-.07}><sphereGeometry args={[.04,8,6]}/><meshStandardMaterial color="#e9ac27"/></mesh>
    </group>
    <mesh ref={ball} visible={false}><sphereGeometry args={[.123,12,8]}/><meshStandardMaterial color="#e56620"/></mesh>
    <instancedMesh ref={boxes} args={[null,null,capacity*16]} frustumCulled={false}>
      <primitive object={rounded} attach="geometry"/>
      <meshStandardMaterial/>
    </instancedMesh>
    <instancedMesh ref={round} args={[null,null,capacity*38]} frustumCulled={false}>
      <sphereGeometry args={[.5,low?6:8,low?5:6]}/><meshStandardMaterial/>
    </instancedMesh>
  </>;
}
