import {parkPoint} from './game/parks.js';
import {cityDoor} from './game/service-access.js';
import {sway as plantWind} from './tree-wind.js';
import NorthCenter from './north-center.jsx';
import {marketFair} from './game/neighborhood.js';
import React,{useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {datHour} from './dat-clock.js';
import * as T from 'three';
import {Sign} from './yard.jsx';
import {staticModel} from './static-model.js';
import {lobbyPosition,cityOpen,counters,citySites,stalls,carts,tables,poles} from './game/city-lots.js';

const ivory='#fff1cf',blue='#215364',wood='#94512e',red='#da4933',gold='#ffba3e',green='#307354';
const cache=new Map();
function model(type){
  if(cache.has(type))return cache.get(type);
  const {box,disk,bush,treeCrown,add,finish}=staticModel('tagged'),glow=staticModel();
  const accent=citySites[type][2];
  const night=type==='night',mall=type==='mall';
  const walk=type==='walk',market=type==='market'||night,cafe=type==='cafe';
  const school=type==='school',hospital=type==='hospital',flats=type==='flats';
  box(night?'#604562':mall?'#b4c3cb':walk?'#c57d5c':'#d6bf9f',0,-.12,0,20,.32,14);
  for(const x of [-2,2])box(ivory,x,.05,0,.16,.02,14);
  function planter(x,z){
    box('#a56340',x,.34,z,3,.6,1.6);
    box(ivory,x,.65,z,3.08,.12,1.66);
    for(let i=-2;i<=2;i++){
      bush(green,x+i*.53,.89,z,.66,.47);
      bush(i%2?gold:'#f4899a',x+i*.53,1.27,z+.1,.17);
    }
    disk(wood,x,1.85,z,.135,2.5);
    treeCrown('#348158',x,3.2,z,1.46,1.37);
    treeCrown('#74ad4e',x+.31,3.95,z,1.18,1.23);
  }
  function canopy(x,y,z,width,depth,tint){
    for(let i=-4;i<=4;i++)box(i%2?ivory:tint,x+i*width/9,y,z,width/9+.005,.17,depth,.105);
    for(let i=-4;i<=4;i++)box(i%2?ivory:tint,x+i*width/9,y-depth*.055-.16,z+depth/2,width/9,.32,.08);
  }
  function fruit(x,z,k){
    box(wood,x,1.04,z,1.03,.21,.78);
    for(let i=-1;i<=1;i++)for(const j of [-1,1])
      bush([gold,'#bbdf4a',red][k],x+i*.31,1.23,z+j*.17,.17);
  }
  if(walk){
    for(let z=-6;z<=6;z+=2)box('#edb580',0,.05,z,19,.024,.15);
    for(const [x,z] of poles)disk(blue,x,2.7,z,.115,5.4);
    for(const z of [-5,5]){
      for(let i=-7;i<=7;i++){
        const y=4.7+.011*i*i;
        box(blue,i,y,z,1.04,.043,.043,0,.022*i);
        glow.bush(i%2?'#f34932':'#ffb630',i,y-.35,z,.29,.39);
        box(gold,i,y-.86,z,.045,.27,.045);
      }
    }
    for(const x of [-2.5,2.5])box(blue,x,4.44,5.12,.04,1.08,.36);
    for(const side of [-1,1]){
      box('#242334',side*3.48,3.72,5,.68,1.37,.49);
      for(const y of [3.42,4])glow.bush('#fa76cd',side*3.48,y,5.24,.234,.234);
    }
    for(const [x,z] of carts){
      for(const side of [-1,1]){
        add(new T.TorusGeometry(.35,.064,6,18),blue,x+side*.8,.47,z+.62,1,1,1);
        box(wood,x+side*1.1,1.49,z-.42,.08,2.06,.08);
      }
      box('#2c9d88',x,.82,z,2.56,.62,1.15);
      box(ivory,x,1.14,z,2.64,.08,1.3);
      canopy(x,2.48,z,2.95,1.76,x>0?red:gold);
      for(let i=-3;i<=3;i++)bush(i%2?gold:'#edbe7a',x+i*.275,1.32,z,.15,.27);
    }
    planter(-6,-3);planter(6,3);
  }else if(market){
    for(const [i,[x,z]] of stalls.entries()){
      const tint=(night?['#c43161','#197b89','#693d99','#e46530']:[red,green,gold,blue])[i];
      box(wood,x,.53,z,4.48,.98,2.58);
      for(const side of [-1,1])box(wood,x+side*2,1.63,z-.7,.13,3.18,.13);
      canopy(x,3.09,z,5.1,3.34,tint);
      for(let j=-1;j<=1;j++)fruit(x+j*1.18,z+.57,(i+j+3)%3);
    }
    for(const x of [-4,4])box('#a24632',x,2.4,5.5,.41,4.8,.41);
    if(night){
      for(const x of [-8,8])for(const z of [-2.7,1.3])box(blue,x,4.95,z,.1,3.8,.1);
      for(const z of [-2.7,1.3])for(let i=-8;i<=8;i++){
        const y=5.94+i*i*.014;
        box(blue,i,y,z,1.05,.04,.04,0,i*.028);
        if(i%2===0){
          glow.bush(i%4?'#ff4861':'#ffba40',i,y-.34,z,.33,.38);
          box(gold,i,y-.85,z,.044,.3,.044);
        }
      }
      for(const z of [-2,2])for(let i=-5;i<=5;i++){
        const y=4.1+i*i*.027;
        box(blue,i,y,z,1.06,.048,.048,0,i*.054);

        glow.bush(['#ff5878','#ffbc47','#94fff0'][(i+6)%3],i,y-.34,z,.26,.33);
        box(gold,i,y-.78,z,.05,.24,.05);
      }
      for(const [x,z] of stalls){
        glow.box('#ffd794',x,2.64,z+1.15,4,.08,.11);
        for(let i=-2;i<=2;i++)glow.bush(i%2?'#ff4d57':'#ffc848',x+i*.88,2.31,z+1.35,.15,.21);
      }
      for(const s of [-1,1])glow.box('#ff6684',4*s,2.4,5.73,.11,4.6,.09);
    }
    box(night?accent:red,0,4.91,5.5,10,.24,1.42);
    box(gold,0,5.1,5.5,9.1,.16,1.1);
  }else{
    const width=cafe?12:17;
    const floors=mall?3:flats?8:hospital?4:school?2:type==='library'?1:0;
    const top=4.4+floors*3.15;
    const lobby=Object.hasOwn(counters,type);
    if(lobby){
      const stone=school?'#f5c96a':ivory;
      box(stone,0,(top+3)/2,-2,width,top-3,8);
      box(stone,0,1.5,-4.65,width,3,2.7);
      for(const side of [-1,1])box(stone,5.08*side,1.5,-.65,6.84,3,5.3);
      for(let i=0;i<7;i++)box(i%2?'#dbcbb3':'#e8decb',0,.04,2-i*.81,3.32,.06,.8);
      glow.box('#fff2d9',0,2.96,.25,.55,.07,3.6);
    }else box(school?'#f5c96a':cafe?'#ab623e':ivory,0,top/2,-2,width,top,8);
    box(accent,0,top,-2,width+.67,.45,8.6);
    box(accent,0,3.84,2.13,8.9,1.22,.26);
    for(const side of [-1,1]){
      box(accent,side*(width/2-.33),top/2,2,.64,top,.27);
      for(let row=0;row<floors;row++)for(const z of [-4,-1])
        box(blue,side*width/2,5.96+row*3.15,z,.07,1.62,1.77);
    }
    for(let row=0;row<floors;row++){
      const y=5.98+row*3.15;
      box('#eee3cc',0,y-1.49,-2,width+.24,.17,8.38);
      for(let col=-2;col<=2;col++){
        const x=col*3;
        for(const side of [-1,1]){
          const z=-2+side*4.04;
          box(blue,x,y,z,2.25,1.8,.1);
          if((row*3+col+side)%3===0)glow.box('#ffd697',x,y,z+side*.06,2.06,1.6,.05);
          box(ivory,x,y,z+side*.1,.08,1.85,.08);
        }
        if(flats){
          box('#be7953',x,y-1.18,2.48,2.78,.21,1.13);
          box('#497688',x,y-.79,2.99,2.75,.65,.11);
          if((row+col)%2){
            box(wood,x+.67,y-.48,3.02,.98,.18,.22);
            for(let j=-1;j<=1;j++){
              bush(green,x+.67+j*.31,y-.36,3.03,.21);
              bush(j?gold:'#fa87a8',x+.67+j*.31,y-.18,3.05,.105);
            }
          }else{
            box('#e4e8de',x-.7,y-1,-6.31,1.02,.62,.43);
            for(let j=0;j<5;j++)box(blue,x-.7,y-1.18+j*.086,-6.54,.76,.025,.022);
          }
        }
      }
    }
    for(let i=-2;i<=2;i++){
      if(lobby&&!i)continue;
      const spacing=cafe?2:3;
      box(blue,i*spacing,1.67,2.05,spacing-.13,3.16,.12);
      box('#619aa4',i*spacing,1.76,2.13,spacing-.36,2.58,.05);
    }
    if(!lobby)box(ivory,0,1.6,2.18,.1,3.2,.12);
    if(cafe){
      canopy(0,3.07,2.98,12,2.3,green);
      for(const [x,z] of tables){
        disk(wood,x,.87,z,.65,.12);disk(blue,x,.43,z,.085,.82);
        for(const dx of [-1,1])disk('#bc5c34',x+dx,.29,z,.32,.56);
        disk(ivory,x+.24,1.06,z,.12,.26);
        disk(wood,x-.22,2,z,.056,3.95);
        add(new T.ConeGeometry(1.75,.7,10),gold,x-.22,4.25,z,1,1,1);
      }
    }else{
      planter(-7,4.5);planter(7,4.5);
      box(accent,0,3.08,3,hospital?4.8:10,.22,2.64);
      if(Object.hasOwn(counters,type)){
        const trim=mall?'#ca9755':school?'#934938':hospital?'#158b87':'#385767';
        const span=hospital?2.36:4.9;
        // The recessed counter sits behind the two sliding glass leaves.
        box('#102e39',0,1.5,-3.25,3.32,2.95,.05);
        box('#986745',0,.61,-1.79,3.3,1.07,.72);
        box(ivory,0,1.18,-1.79,3.32,.08,.82);
        for(let i=-6;i<=6;i++)box('#d8aa75',i*.19,.61,-1.42,.035,.96,.04);
        for(const side of [-1,1]){
          box(trim,side*1.75,1.51,2.39,.14,3,.33);
          box(blue,side*span,1.53,4.06,.18,3,.18);
          box(trim,side*span,.35,4.06,.3,.66,.3);
          glow.box('#ffefbd',side*span,2.1,4.17,.08,1.16,.05);
          for(let i=0;i<4;i++){
            box('#364e56',side*(2.1+i*.86),1.35,2.21,.045,2.19,.08);
            box('#c4ded7',side*(2.1+i*.86),1.48,2.22,.85,.055,.08);
          }
          for(let row=0;row<3;row++)box(trim,side*1.8,.063,4.15+row*.87,.085,.025,.76);
        }
        for(let i=-8;i<=8;i++)box('#975f39',span*i/9,2.93,3.22,.09,.1,1.94);
        glow.box('#fff1bb',0,2.92,4.25,span*2,.065,.09);
        box('#31404a',0,.078,3.23,3.34,.05,1.13);
        for(let i=-4;i<=4;i++)box('#728189',0,.109,3.23+i*.109,3.26,.014,.025);
        if(hospital){
          for(const side of [-1,1]){
            box('#f8f7ec',side*5.9,2.14,2.27,1.4,1.4,.16);
            glow.box(red,side*5.9,2.14,2.37,.33,1,.05);
            glow.box(red,side*5.9,2.14,2.37,1,.33,.05);
          }
        }
        if(school||flats){
          for(let i=-4;i<=4;i++)box(i%2?ivory:trim,i*1.62,5.7,2.22,.12,3.3,.36);
          box(trim,0,4.43,2.38,14.4,.12,.65);
        }
      }
      if(type==='library'){
        // Open book above the entrance and two banks of coloured book spines.
        for(const side of [-1,1]){
          box(wood,side*.95,top+.68,1.5,2,.24,1,0,side*.28);
          box(ivory,side*.95,top+.88,1.5,1.94,.26,.91,0,side*.28);
          for(let i=0;i<9;i++){
            const h=1.5+(i*7%5)*.22;
            box([red,green,gold,blue][i%4],side*(4+i*.39),.32+h/2,2.18,.35,h,.34);
          }
        }
      }
      if(mall){
        for(const side of [-1,1]){
          box(blue,side*6.65,1.4,2.16,2.9,2.4,.15);
          for(let j=0;j<5;j++)glow.box(j%2?gold:'#84dee2',side*(5.7+j*.47),1.36,2.31,.23,1.65,.12);
        }
        for(let i=0;i<4;i++)box(i%2?ivory:'#c3a46f',0,.065,3.3+i*.95,4,.045,.46);
        for(const side of [-1,1]){
          for(let i=0;i<7;i++)box(i%2?accent:'#c79354',side*(5.2+i*.51),7.6,2.33,.21,10.8,.57);
          glow.box('#60e5ef',side*4.8,8.5,2.32,.12,8.82,.26);
        }
        for(let row=0;row<3;row++){
          box('#18516c',0,6+row*3.15,2.22,9.3,2.6,.13);
          for(let j=-4;j<=4;j++)box('#92d0d5',j,6+row*3.15,2.31,.06,2.6,.09);
          glow.box(row%2?'#ffb267':'#9bf6ff',0,4.7+row*3.15,2.31,9.5,.12,.14);
        }
        box(accent,0,top+.6,1.85,13,1.26,.5);
        glow.box('#ffd67d',0,3,4.33,10,.12,.14);
      }
      if(hospital){
        for(const side of [-1,1]){
          const stripe=side<0?'#108a78':'#c44131';
          box(stripe,side*3.3,.08,4.58,.15,.035,5);
          box(stripe,side*3.3,2.68,2.24,4,.68,.12);
        }
        for(const s of [-1,1]){
          glow.box('#4de5bd',s*7.55,top/2,2.23,.23,top,.22);
          for(let j=0;j<4;j++)box(ivory,s*3.3,.077,3.1+j*.85,2,.025,.46);
        }
        box('#146a74',0,top+.3,-2,7,.12,7);
        add(new T.TorusGeometry(2.8,.09,5,32),ivory,0,top+.41,-2,1,1,1,Math.PI/2);
        for(const s of [-1,1])box(ivory,s*.8,top+.42,-2,.31,.06,2.85);
        box(ivory,0,top+.42,-2,1.6,.06,.33);
        box('#e7f3eb',0,top+.95,0,3.2,2.6,.36);
        glow.box('#17ae81',0,top+1, .24,.54,2,.16);
        glow.box('#17ae81',0,top+1, .24,2,.54,.16);
      }
      if(school){
        for(let i=0;i<7;i++){
          box([red,gold,green,blue][i%4],-3.3,.077,2.6+i*.57,.62,.025,.52);
          if(i%3===1)box(gold,-4,.077,2.6+i*.57,.62,.025,.52);
        }
        add(new T.CylinderGeometry(1,1,.16,24),ivory,0,9.3,2.3,1,1,1,Math.PI/2);
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          box(blue,.85*Math.sin(a),9.3+.85*Math.cos(a),2.4,.044,.16,.04,0,-a);
        }
        for(const side of [-1,1])box('#b7452b',0,top+.77,-2+side*2.17,18,.28,4.7,side*.32);
        disk(blue,0,top+2.9,-2,.055,3.15);
        box(red,.93,top+3.84,-2,1.87,1.2,.06);
        const star=new T.Shape();
        for(let i=0;i<10;i++){
          const a=i*Math.PI/5,r=i%2?.145:.37;
          star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
        }
        add(new T.ShapeGeometry(star),gold,.93,top+3.84,-1.96,1,1,1);
      }
      if(type==='mart')canopy(0,2.9,2.8,17,1.97,green);
    }
  }
  if(flats||school){
    // Rear service lane, with a garden wall on the building side.
    box('#afa998',0,.048,-6.55,20,.022,.86);
    for(const side of [-1,1]){
      box('#c69a70',side*9.24,.047,-2,1.33,.02,9.7);
      box(wood,side*8.55,.54,-2,.1,.13,7.7);
      for(let i=-5;i<=5;i++)box(ivory,side*8.55,.39,-2+i*.76,.12,.77,.16);
    }
  }
  if(flats||cafe||type==='mart'){
    // Tile the side alley within the existing lot, keeping its walkable width.
    const x=cafe?8:9.25;
    box('#be9e83',x,.047,0,cafe?3.9:1.42,.012,13.8);
    for(let i=-6;i<=6;i++){
      box('#907969',x,.056,i,cafe?3.9:1.42,.009,.024);
      if(i%3===0)glow.box('#ffce71',cafe?6.22:8.72,3.1,i,.42,.48,.38);
    }
  }
  const design={base:finish(),lit:cafe||type==='mart'||mall||night||walk||flats||school||hospital?glow.finish():null};
  cache.set(type,design);
  return design;
}

function LobbyDoors({session,lot}){
  const left=useRef(),right=useRef(),staff=useRef();
  const door=React.useMemo(()=>cityDoor(lot),[lot]);
  useFrame((_,dt)=>{
    const car=session.current,p=car.onFoot;
    const working=cityOpen(lot.type,datHour(car));
    staff.current.visible=working;
    const open=p&&!p.bike&&(lobbyPosition(lot,p)||working&&Math.hypot(p.x-door.x,p.z-door.z)<3.6);
    const x=T.MathUtils.damp(right.current.position.x,open?2.28:.84,9,dt);
    right.current.position.x=x;
    left.current.position.x=-x;
  });
  return <><group ref={staff} position={[0,0,-2.54]}>
    <mesh position={[0,1.23,0]}><capsuleGeometry args={[.22,.36,4,8]}/><meshStandardMaterial color={lot.color}/></mesh>
    <mesh position={[0,1.72,0]}><sphereGeometry args={[.18,12,8]}/><meshStandardMaterial color="#e1a77e"/></mesh>
    <mesh position={[0,1.79,-.035]}><sphereGeometry args={[.19,12,8,0,6.283,0,1.48]}/><meshStandardMaterial color="#30251f"/></mesh>
  </group>{[-1,1].map(side=><group key={side} ref={side<0?left:right} position={[side*.84,1.48,2.51]}>
    <mesh><boxGeometry args={[1.66,2.8,.04]}/><meshStandardMaterial transparent opacity={.68} color="#407987" metalness={.28} roughness={.2}/></mesh>
    <mesh position={[-side*.79,0,.04]}><boxGeometry args={[.065,2.8,.08]}/><meshStandardMaterial color="#dae2de"/></mesh>
    <mesh position={[0,-.12,.04]}><boxGeometry args={[1.65,.12,.035]}/><meshStandardMaterial color="#e8d6ac"/></mesh>
    <mesh position={[-side*.64,0,.11]}><boxGeometry args={[.045,.71,.065]}/><meshStandardMaterial color="#ffca72"/></mesh>
  </group>)}</>;
}

function MarketBanner({session}){
  const banner=useRef();
  useFrame(()=>{banner.current.visible=marketFair(session.current)});
  return <group ref={banner} visible={false}>
    <Sign text="CHỢ CUỐI TUẦN • 6–12H" position={[0,5.26,5.76]} post={false}
      width={7.5} height={1} fontSize={105} color="#ffce55" ink="#7b301d"/>
  </group>;
}

function Clock({session}){
  const hour=useRef(),minute=useRef();
  useFrame(()=>{
    const h=session?.current?datHour(session.current):10.12;
    hour.current.rotation.z=-h*Math.PI/6;
    minute.current.rotation.z=-h*2*Math.PI;
  });
  return <group position={[0,9.3,2.43]}>
    <group ref={hour}><mesh position-y={.24}><boxGeometry args={[.105,.58,.04]}/><meshBasicMaterial color={blue}/></mesh></group>
    <group ref={minute}><mesh position={[0,.33,.04]}><boxGeometry args={[.065,.8,.04]}/><meshBasicMaterial color={red}/></mesh></group>
  </group>;
}

function ServiceCrossing({lot,route}){
  const geometry=React.useMemo(()=>{
    const {streetWidth,entrance,depth}=lot;
    const model=staticModel();
    const base=route.heightAt(lot.x,lot.z);
    const n=Math.ceil(streetWidth*2/.85);
    for(let i=0;i<n;i++){
      const z=depth+(i+.5)*streetWidth*2/n;
      const p=parkPoint(lot,entrance,z);
      model.box('#e6e2cc',entrance,route.heightAt(p.x,p.z)-base+.045,z,2.26,.012,.42);
    }
    return model.finish();
  },[lot,route]);
  React.useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry} receiveShadow><meshStandardMaterial vertexColors/></mesh>;
}

export default function CityLot({lot,route,evening,session}){
  if(lot.north)return <NorthCenter {...{lot,route,session}}/>;
  const {type,x,z,angle,label,color}=lot;
  const design=model(type);
  const sign=type==='walk'?[0,3.55,5.3]:['market','night'].includes(type)?[0,4.18,5.76]:[0,3.84,2.28];
  return <group position={[x,route.heightAt(x,z),z]} rotation-y={-angle}>
    {lot.streetWidth>0&&Object.hasOwn(counters,type)&&<ServiceCrossing lot={lot} route={route}/>}
    {lot.depth>8&&<mesh position={[lot.entrance,-.065,(lot.depth+6)/2]} receiveShadow>
      <boxGeometry args={[1.55,.18,lot.depth-8]}/><meshStandardMaterial color="#dfc7a6"/>
    </mesh>}
    {Object.hasOwn(counters,type)&&<LobbyDoors session={session} lot={lot}/>}
    <mesh geometry={design.base} receiveShadow><meshStandardMaterial vertexColors onBeforeCompile={plantWind}/></mesh>
    {design.lit&&<mesh geometry={design.lit}>{evening?<meshBasicMaterial vertexColors/>:<meshStandardMaterial vertexColors/>}</mesh>}
    {type==='flats'&&<Sign text="NGÕ 18" position={[7.4,3.55,2.4]} post={false} width={2.3} height={.68} fontSize={110} color="#165189" ink="#fff"/>}
    {type==='cafe'&&<Sign text="BÁNH MÌ • VÒM LÁ" position={[0,2.84,2.42]} post={false} width={5.5} height={.62} fontSize={104} color="#9a3621" ink="#ffe3a1"/>}
    {type==='walk'&&<Sign text="BAR • ÁNH TRĂNG   20–23H" position={[0,4.58,5.3]} post={false} width={6} height={.78} fontSize={104} color="#34204f" ink="#ff99da"/>}
    {type==='market'&&<MarketBanner session={session}/>}
    {type==='library'&&<Sign text="ĐẠI HỌC ÁNH DƯƠNG" position={[0,2.76,4.36]} post={false} width={6} height={.62} color="#194562" ink="#fff"/>}
    {type==='school'&&<Sign text="BM01 · ĐÓN XE" position={[4,2.1,6]} width={2.5} height={.6} color="#f1ba40" ink="#173854"/>}
    {type==='school'&&<Clock session={session}/>}
    {type==='mall'&&<Sign text="VỊNH SAO   /   PLAZA" position={[0,14.45,2.15]} post={false} width={11} height={1.25} fontSize={126} color="#214273" ink="#ffdf93"/>}
    {type==='mall'&&<Sign text="SẢNH DỊCH VỤ   •   09–22H" position={[0,3.24,4.39]} post={false} width={7.8} height={.53} color="#184263" ink="#ffdb8b"/>}
    {type==='hospital'&&[-1,1].map(side=><Sign key={side} text={side<0?'A · KHÁCH':'B · CẤP CỨU'} position={[side*3.3,2.68,2.34]} post={false} width={3.9} height={.66} color={side<0?'#108a78':'#c44131'} ink="#fff"/>)}
    {type==='hospital'&&<Sign text="TIẾP ĐÓN   •   24/24" position={[0,2.86,4.36]} post={false} width={5} height={.54} fontSize={116} color="#156557" ink="#fff"/>}
    {type==='mart'&&<Sign text="RAU SẠCH  •  MỖI NGÀY" position={[0,5.28,2.25]} post={false} width={7.4} height={1.24} fontSize={86} color="#f1b73f" ink="#183e37"/>}
    <Sign text={label.toUpperCase()} position={sign} post={false} width={type==='walk'?5.8:8.7} height={1.09}
      fontSize={101} color={color} ink="#fff6d9"/>
  </group>;
}
