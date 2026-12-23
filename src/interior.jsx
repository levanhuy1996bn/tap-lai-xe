import ParishShelf from './parish-shelf.jsx';
// Keep souvenirs earned in older saves visible on the shelf.
const prizes={
 strike:['Cúp bowling','#f8c45d'],eight:['Bi số 8','#27323b'],
 honey:['Gấu mật ong','#f2af57'],berry:['Gấu dâu','#ff8da0'],mint:['Gấu bạc hà','#60d7b1']
};
import {lighting} from './game/decor.js';
import {themes} from "./game/homes.js";
import {roomsFor,roomNames,fixedRooms,furniturePoint,stepHeight,newResident,atLift,stepResident,callLift,upstairsRoom} from './game/indoor-walk.js';
import {personal} from './game/cloud.js';
import React,{useEffect,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {WalkerModel} from './dat-people.jsx';
import {outfits} from './game/on-foot.js';
import {outfitsByRole} from './game/outfits.js';
import {portraits} from './game/avatar-expression.js';
import {choices,lookIndex,readLook,loadOutfits} from './game/appearance.js';
import './interior.css';

function Block({at,size,tint,tilt=0}){
  return <mesh position={at} rotation-x={tilt}><boxGeometry args={size}/><meshStandardMaterial color={tint}/></mesh>;
}
function Plant({x=0,z=0}){
  return <group position={[x,0,z]}>
    <Block at={[0,.22,0]} size={[.48,.44,.48]} tint="#bf6945"/>
    {[-1,0,1].map(i=><mesh key={i} position={[i*.19,.74+(1-Math.abs(i))*.28,0]} rotation-z={-i*.46}>
      <dodecahedronGeometry args={[.29]}/><meshToonMaterial color={i?'#398366':'#88ae51'}/>
    </mesh>)}
  </group>;
}
function Item({id,slot,lit}){
  const x=(slot%4-1.5)*1.8,z=(Math.floor(slot/4)-1)*1.85;
  const bed=id==='bed',sofa=id==='sofa';
  return <group position={[x,0,z]}>
    {id==='plant'?<Plant/>:id==='lamp'?<>
      <Block at={[0,.79,0]} size={[.07,1.58,.07]} tint="#544134"/>
      <mesh position-y={1.52}><cylinderGeometry args={[.24,.42,.45,10]}/>
        <meshStandardMaterial color="#ffde96" emissive={lit?'#ffa635':'#382414'}/></mesh>
      {lit&&<pointLight position={[0,1.34,.32]} intensity={5} distance={4} color="#ffcb73"/>}
    </>:id==='rug'?<Block at={[0,.018,0]} size={[1.7,.03,1.48]} tint="#af5954"/>:
    bed||sofa?<>
      <Block at={[0,.23,0]} size={[1.56,.46,bed?1.73:.85]} tint={bed?'#b27b4c':'#36746f'}/>
      <Block at={[0,.65,bed?-.78:-.4]} size={[1.55,.55,.14]} tint={bed?'#815431':'#275652'}/>
      <Block at={[0,.55,bed ? .22 : 0]} size={[1.5,.18,bed?1.23:.72]} tint={bed?'#8dbac8':'#76ab95'}/>
      {bed&&<Block at={[0,.58,-.57]} size={[1.1,.2,.34]} tint="#fff9dc"/>}
    </>:<>
      <Block at={[0,.87,0]} size={[1.52,.12,.8]} tint="#815335"/>
      {[-.62,.62].map(x=><Block key={x} at={[x,.41,0]} size={[.1,.82,.73]} tint="#71442e"/>)}
      <Block at={[0,1.18,-.24]} size={[.82,.53,.08]} tint="#223849"/>
    </>}
  </group>;
}
function Portrait({zoom}){
  useFrame(({camera},dt)=>{
    const blend=1-Math.exp(-dt*12);
    camera.position.z+=((zoom?1.07:3.2)-camera.position.z)*blend;
    camera.position.y+=((zoom?1.52:1.1)-camera.position.y)*blend;
    camera.lookAt(0,.88+(3.2-camera.position.z)*.27,0);
  });
  return null;
}
function Room({children,night=false,close=false,floor=0,resident,theme='oak',area,mode='warm'}){
  const [,hue,power]=lighting[mode];
  const [,wood,wall,accent]=themes[theme]??themes.oak;
  const open=['balcony','garden','pool'].includes(area);
  return <div className="inside-scene"><Canvas dpr={[1,1.3]} camera={{position:close?[0,1.1,3.2]:[4.7,5.9,8.8],fov:close?37:39}}
    onCreated={({camera})=>camera.lookAt(0,close ? .88 : .65,0)}>
    <color attach="background" args={[night?'#24304a':'#e6dbc6']}/>
    <hemisphereLight intensity={night ? .86 : 2.15} groundColor="#b49076"/>
    <directionalLight position={[3,7,5]} intensity={night ? .54 : 2.1}/>
    <group position-y={floor*3}>
    {resident&&<pointLight position={[0,2.65,.3]} color={hue} intensity={power} distance={7}/>}
    {resident&&!open&&<>
      <Block at={[0,-.1,3.3]} size={[7.6,.19,.84]} tint="#b57949"/>
      <Block at={[-.1,1.62,-2.84]} size={[.82,1.24,.09]} tint="#36675d"/>
      <Block at={[-.1,1.62,-2.78]} size={[.65,1.05,.05]} tint="#edab5e"/>
      <Block at={[-3.65,1.85,.2]} size={[.12,.95,2.1]} tint="#68452e"/>
      {[-.5,-.15,.2,.55,.9].map(z=><Block key={z} at={[-3.51,1.85,z]} size={[.22,.69,.26]} tint={z>0?'#dc9358':'#79ae89'}/>)}

    </>}
    <Block at={[0,-.12,0]} size={[7.6,.24,5.9]} tint={open&&area!=="balcony"?"#88ac63":wood}/>
    {!open&&Array.from({length:10},(_,i)=><Block key={i} at={[0,.002,i*.57-2.65]} size={[7.6,.005,.012]} tint="#ab774c"/>)}
    {!open&&<>
    <Block at={[0,1.45,-2.95]} size={[7.6,2.9,.12]} tint={wall}/>
    <Block at={[-3.8,1.45,0]} size={[.12,2.9,5.9]} tint={accent}/>
    <Block at={[-1.8,1.74,-2.86]} size={[2.25,1.45,.08]} tint={night?'#283c64':'#89c6db'}/>
    {[-2.9,-1.8,-.7].map(x=><Block key={x} at={[x,1.74,-2.79]} size={[.08,1.52,.09]} tint="#72432c"/>)}
    </>}
    {children}
    </group>
    {resident}
  </Canvas></div>
}
function Avatar({look,shirt,spin=0,action='idle',at=[0,0,0]}){
  const pose=useRef({});
  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    Object.assign(pose.current,{moving:action==='walk'||action==='run',running:action==='run',stride:t*(action==='run'?13:8),waving:action==='wave'});
  });
  return <group rotation-y={Math.PI+spin} position={at}>
    <WalkerModel color={outfits[shirt]?.[1]??outfits[0][1]} index={shirt} state={()=>pose.current} look={look}/>
  </group>
}
function StairWing({person,floor}){
  const platform=useRef();
  useFrame(()=>{platform.current.position.y=person.current.lift?person.current.y:floor*3});
  return <>
    <group position-y={floor*3}>
      <Block at={[4.52,-.1,floor? -2.6:2.98]} size={[1.48,.2,floor?.7:1.46]} tint="#945330"/>
      <Block at={[6,-.1,-.3]} size={[1.56,.2,5.3]} tint="#be895e"/>
      <Block at={[6.72,1,0]} size={[.08,2,6.8]} tint="#78a99a"/>
      {floor>0&&<Block at={[4.52,-.1,3.27]} size={[1.48,.2,.88]} tint="#945330"/>}
    </group>
    {Array.from({length:15},(_,i)=><group key={i} position={[4.5,.2*i,2.1-.3*i]}>
      <Block at={[0,.1,0]} size={[1.46,.2,.3]} tint={i%2?'#bf7842':'#db995c'}/>
      {i%2===0&&<Block at={[.69,.61,0]} size={[.055,.92,.06]} tint="#21483f"/>}
    </group>)}
    <Block tilt={Math.atan2(3,4.5)} at={[5.19,2.5,0]} size={[.09,.1,5.41]} tint="#28443d" />
    <group ref={platform}>
      <Block at={[6,-.08,3.04]} size={[1.53,.16,1.38]} tint="#254e59"/>
      <Block at={[6,1.13,2.36]} size={[1.53,2.26,.08]} tint="#447280"/>
      <Block at={[6,1.83,2.42]} size={[.7,.12,.04]} tint="#ffdb72"/>
    </group>
  </>;
}
function RoomDetails({area,opening,water}){
  const door=useRef(),pool=useRef();
  useFrame(({clock},dt)=>{
    door.current.rotation.y+=((opening?-1.48:0)-door.current.rotation.y)*(1-Math.exp(-12*dt));
    if(pool.current)pool.current.position.y=.13+.014*Math.sin(clock.elapsedTime*2);
  });
  return <>
    <group position={[-3.65,0,2.42]} rotation-y={Math.PI/2}>
      <group ref={door}>
        <Block at={[.58,1.12,0]} size={[1.16,2.24,.09]} tint="#865539"/>
        <Block at={[.58,1.45,.06]} size={[.94,1.17,.05]} tint="#a2c9c7"/>
        <Block at={[1,.97,.13]} size={[.09,.16,.13]} tint="#ffd46a"/>
      </group>
    </group>
    {area==='kitchen'&&<>
      <Block at={[.67,.5,-2.39]} size={[4.72,1,1]} tint="#38756e"/>
      <Block at={[.67,1.02,-2.39]} size={[4.8,.09,1.05]} tint="#f6eed8"/>
      {[-1,0,1,2].map(x=><group key={x} position={[x,0,-1.85]}>
        <Block at={[0,.5,0]} size={[.94,.87,.06]} tint="#579187"/>
        <Block at={[0,.77,.05]} size={[.43,.05,.07]} tint="#e9bb68"/>
      </group>)}
      <Block at={[.35,1.08,-2.36]} size={[1.15,.05,.8]} tint="#29343a"/>
      <mesh position={[.35,1.29,-2.36]}><cylinderGeometry args={[.3,.26,.4,16]}/><meshStandardMaterial color="#c35d34"/></mesh>
      {water&&<pointLight position={[.35,1.2,-2.04]} intensity={2} distance={2} color="#ff9834"/>}
    </>}
    {['pool','garden','balcony'].includes(area)&&<>
      <Block at={[-3.75,1.26,0]} size={[.14,2.52,5.9]} tint="#e9d4ae"/>
      <Block at={[0,-.07,3.77]} size={[7.6,.14,1.69]} tint="#b77a49"/>
      {[-3,3].map(x=><Plant key={x} x={x} z={3.46}/>)}
      {area!=='balcony'&&<>
        <Block at={[0,.31,-2.97]} size={[7.6,.62,.48]} tint="#46734e"/>
        <Block at={[0,-.1,-3.44]} size={[7.6,.2,1.15]} tint="#6b994b"/>
        <Block at={[3.73,.24,-.2]} size={[.23,.48,5.46]} tint="#457a4b"/>
        {[-2.3,-1.6,-.9,-.2,.5,1.2,1.9,2.6].map((z,i)=><group key={z} position={[3.7,.56,z]}>
          <mesh><dodecahedronGeometry args={[.22]}/><meshStandardMaterial color={i%2?'#ed8057':'#efb542'}/></mesh>
        </group>)}
      </>}
    </>}
    {area==='pool'&&<>
      {[-1.9,-1.25].map(x=><group key={x} position={[x,.3,2]}>
        <mesh rotation-y={Math.PI/2}><torusGeometry args={[.26,.035,6,16,Math.PI]}/><meshStandardMaterial color="#eae9dc"/></mesh>
        {[-1,1].map(s=><Block key={s} at={[0,-.1,s*.26]} size={[.065,.34,.065]} tint="#eae9dc"/>)}
      </group>)}
      {[0,1,2,3,4,5].map(i=><Block key={i} at={[1.84,.03,2.38-i*.9]} size={[.57,.05,.77]} tint="#e8d6b9"/>)}
      <Block at={[-1.1,.045,-.22]} size={[4.8,.09,4.6]} tint="#fff2d1"/>
      <group ref={pool}>
        <Block at={[-1.1,0,-.22]} size={[4.48,.08,4.26]} tint="#279db8"/>
        {[-1.6,-.9,.5,1.2].map((z,i)=><Block key={z} at={[-2+i%2*1.5,.047,z]} size={[1.25,.01,.06]} tint="#9de5e7"/>)}
      </group>
    </>}
    {area==='balcony'&&<>
      <Block at={[0,1,-2.87]} size={[7.5,.1,.1]} tint="#314353"/>
      {Array.from({length:16},(_,i)=><Block key={i} at={[-3.6+i*.48,.5,-2.87]} size={[.04,1,.05]} tint="#314353"/>)}
      {[-3,-1,1,3].map((x,i)=><Block key={x} at={[x,-1,-7]} size={[1.88,3+i%3,1.7]} tint={i%2?'#a7b7c6':'#dbb79e'}/>)}
    </>}
    {['garden','pool'].includes(area)&&[-3,-1.5,0,1.5,3].map(x=><group key={x} position={[x,0,-3.15]}>
      <Block at={[0,.65,0]} size={[.16,1.3,.16]} tint="#71412d"/>
      <mesh position-y={1.6}><dodecahedronGeometry args={[.8]}/><meshStandardMaterial color="#49865a"/></mesh>
    </group>)}
  </>;
}
function Resident({room,look,shirt,wave,controls,person,multi,onChange,seated}){
  const node=useRef(),pose=useRef({stride:0});
  useEffect(()=>{
    const reset=()=>controls.current.clear();
    const press=e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||!['KeyW','KeyS','KeyA','KeyD'].includes(e.code))return;
      controls.current.add(e.code);
    };
    const release=e=>controls.current.delete(e.code);
    window.addEventListener('keydown',press);
    window.addEventListener('keyup',release);
    window.addEventListener('blur',reset);
    return ()=>{
      reset();
      window.removeEventListener('keydown',press);
      window.removeEventListener('keyup',release);
      window.removeEventListener('blur',reset);
    };
  },[]);
  useFrame((state,dt)=>{
    const root=node.current,keys=controls.current;
    const x=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    const z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
    const p=person.current;
    const prevX=p.x,prevZ=p.z;
    if(!seated)stepResident(p,x,z,dt,room,multi);
    pose.current.activity=seated&&!seated.bed?{seat:true}:null;
    root.position.set(seated?.x??p.x,p.stairs?stepHeight(p.z):p.y,seated?.z??p.z);
    root.rotation.order='YXZ';
    root.rotation.x=seated?.bed?Math.PI/2:0;
    if(seated)root.rotation.y=Math.PI;
    if(seated?.bed){
      root.position.y+=.79;root.position.z+=.82;
      root.scale.y=.91;
    }else root.scale.y=1;
    onChange(p);
    const zoom=Math.max(1,1.25/state.camera.aspect);
    const blend=1-Math.exp(-dt*7);
    const focus=Math.max(-1.8,Math.min(4.8,(seated?.x??p.x)*.85));
    state.camera.position.lerp({x:focus+2.35*zoom,y:p.y+6.4*zoom,z:8.1*zoom},blend);
    state.camera.lookAt(focus,p.y+.6,.6);
    const d=Math.hypot(p.x-prevX,p.z-prevZ);
    if(d)root.rotation.y=Math.atan2(-x,-z);
    pose.current.moving=d>0;
    pose.current.stride+=d*4;
    pose.current.waving=wave&&!seated;
  });
  return <group ref={node} position={[0,0,3.33]} rotation-y={Math.PI}>
    <WalkerModel color={outfits[shirt]?.[1]??outfits[0][1]} index={shirt} look={look} state={()=>pose.current}/>
  </group>;
}

export function HomeView({gifts,room,night,sleep,busy,home,design,theme,garage,guest=false,lights={},setLights}){
  const [area,choose]=useState('living');
  const [opening,open]=useState('');
  const [seated,sit]=useState(null);
  const [water,boil]=useState(false);
  const multi=area==='living'&&home!=='room'&&design!=='modern'&&design!=='apartment';
  const furnished=fixedRooms[area]??room;
  const person=useRef(newResident());
  const [status,change]=useState('0');
  const floor=Number(status[0]);
  const display=floor?upstairsRoom:furnished;
  const onChange=p=>{
    const next=String(p.floor)+(p.lift?'lift':p.stairs?'stairs':atLift(p)?'ready':'');
    if(next!==status)change(next);
  };
  const [temporary,setTemporary]=useState({});
  const zone=floor?'upstairs':area;
  const settings=setLights?lights:temporary;
  const mode=settings[zone]??'warm';
  const light=mode!=='off';
  const [wave,rest]=useState(false);
  const [look,setLook]=useState(readLook);
  const controls=useRef(new Set());
  const [closet,openCloset]=useState(false);
  const [notice,inform]=useState('');
  const [book]=useState(readBook);
  const [shirt,dress]=useState(()=>{try{return Number(localStorage.getItem(personal('vdo:outfit')))||0}catch{return 0}});
  useEffect(()=>{
    if(!opening)return;
    const timer=setTimeout(()=>{
      controls.current.clear();
      sit(null);
      person.current=newResident();
      change('0');
      open('');
      if(opening==='garage')garage();
      else choose(opening);
    },420);
    return ()=>clearTimeout(timer);
  },[opening]);
  const locked=!!opening||status.endsWith('lift')||status.endsWith('stairs');
  if(closet)return <Visit site="wardrobe" look={look} outfit={shirt} close={()=>openCloset(false)}
    apply={(style,index)=>{
      setLook(style);dress(index);
      try{
        localStorage.setItem(personal('vdo:look'),JSON.stringify(style));
        localStorage.setItem(personal('vdo:outfit'),String(index));
        inform('Đã lưu trang phục trên máy.');
      }catch{inform('Chỉ đổi được trang phục trong phòng này.')}
    }}/>;
  return <section className="visit-view">
    {notice&&<p role="status">{notice}</p>}
    <div className="room-links" aria-label="Chuyển phòng">
      {roomsFor(home,design).map(id=><button key={id} disabled={locked} aria-pressed={area===id}
        onClick={()=>{if(id!==area)open(id)}}>{roomNames[id]}</button>)}
      {!guest&&garage&&<button disabled={locked} onClick={()=>open('garage')}>Sang gara</button>}
    </div>
    {multi&&<div className="level-info">
      <strong>{status.endsWith('lift')?'Thang máy đang chạy':status.endsWith('stairs')?'Cầu thang':floor?'Tầng 2 · Phòng đọc':'Tầng 1 · Phòng khách'}</strong>
      <small>{floor?'Cầu thang phía sau bên phải · Đi S để xuống':'Đi sang phải tới bậc gỗ rồi đi W để lên tầng'}</small>
      <button disabled={locked||!!seated||!status.endsWith('ready')} onClick={()=>callLift(person.current)}>Thang máy góc phải · {floor?'Xuống':'Lên'}</button>
    </div>}
    <div className="room-links" aria-label="Ánh sáng từng phòng">
      {Object.entries(lighting).map(([id,[name]])=><button key={id} disabled={locked}
        aria-pressed={mode===id} onClick={()=>(setLights??setTemporary)({...settings,[zone]:id})}>{name}</button>)}
    </div>
    <Room theme={theme} mode={mode} area={area} night={night} floor={floor} resident={<>
      {multi&&<StairWing person={person} floor={floor}/>}
      <Resident seated={seated} controls={controls} room={furnished} shirt={shirt} look={look} wave={wave} person={person} multi={multi} onChange={onChange}/>
    </>}>{Object.entries(display).map(([id,slot])=><Item key={id} id={id} slot={slot} lit={light}/>)}
      {area==='living'&&!guest&&<><Shelf book={book}/><ParishShelf gifts={gifts} position={[-3.27,1.85,.2]} rotation-y={Math.PI/2}/></>}
      <RoomDetails area={area} opening={opening} water={water}/>
    </Room>
    <div className="home-move" aria-label="Đi lại trong nhà bằng WASD">
      {Object.entries({A:'←',W:'↑',S:'↓',D:'→'}).map(([code,arrow])=>
        <button key={code} disabled={!!seated||!!opening} onPointerDown={e=>{
          e.currentTarget.setPointerCapture(e.pointerId);
          controls.current.add('Key'+code);
        }} onLostPointerCapture={()=>controls.current.delete('Key'+code)}>{arrow} {code}</button>)}
    </div>
    {!guest&&area==="living"&&Object.keys(book).length>0&&<p>Kệ kỷ vật · {Object.keys(book).map(k=>souvenirs[k]).join(' · ')}</p>}
    <div className="visit-actions">
      {!guest&&<button disabled={locked} onClick={()=>openCloset(true)}>Thay đồ</button>}
      {display.sofa!=null&&!seated?.bed&&<button disabled={locked} onClick={()=>sit(seated?null:furniturePoint(display.sofa))}>{seated?'Đứng dậy':'Ngồi sofa'}</button>}
      {area==='kitchen'&&<button onClick={()=>boil(!water)}>{water?'Tắt bếp':'Bật bếp'}</button>}
      <button onClick={()=>rest(!wave)}>{wave?'Đứng yên':'Vẫy tay'}</button>
      {!guest&&!floor&&display.bed!=null&&(!seated||seated.bed)&&<button disabled={locked||busy} onClick={()=>{
        controls.current.clear();
        sit(seated?null:{...furniturePoint(display.bed),bed:true});
      }}>{seated?'Đứng dậy':'Nằm lên giường'}</button>}
      {!guest&&!floor&&display.bed!=null&&<button disabled={busy||locked} onClick={sleep}>Ngủ tới 6h</button>}
    </div>
  </section>
}
const souvenirs={...Object.fromEntries(Object.entries(prizes).map(([id,[name]])=>[id,name])),city:'Phin cà phê',plains:'Tranh mái đình',coast:'Vỏ ốc',industry:'Mô hình bánh răng',highlands:'Trà xanh',desert:'Lọ cát đỏ',steppe:'Hoa ép',shop:'Túi vải',market:'Nón lá'};
export function readBook(){
  try{
    const raw=JSON.parse(localStorage.getItem(personal('vdo:souvenirs')));
    return Object.fromEntries(Object.keys(souvenirs).filter(k=>raw?.[k]===true).map(k=>[k,true]));
  }catch{return {}}
}
function Shelf({book}){
  return <group position={[1.68,1.58,-2.62]}>
    {(Object.keys(book).length>10?[-.6,0,.6]:[0,.6]).map(y=><Block key={y} at={[0,y,0]} size={[3.28,.08,.48]} tint="#805538"/>)}
    {Object.keys(book).map((id,i)=><group key={id} position={[(i%5-2)*.62,.2+Math.floor(i/5)*.6-(Object.keys(book).length>10?.6:0),0]}>
      {prizes[id]?<>
        <mesh>{id==='strike'?<cylinderGeometry args={[.18,.07,.28,12]}/>:<sphereGeometry args={[.17,12,10]}/>}<meshToonMaterial color={prizes[id][1]}/></mesh>
        {id==='strike'?<Block at={[0,-.13,0]} size={[.32,.09,.26]} tint="#51331d"/>:id==='eight'?
          <Block at={[0,0,.16]} size={[.1,.1,.02]} tint="#fff"/>:
          [-1,1].map(x=><group key={x}><mesh position={[x*.12,.12,0]}><sphereGeometry args={[.075,8,6]}/><meshToonMaterial color={prizes[id][1]}/></mesh>
            <Block at={[x*.06,.015,.157]} size={[.035,.04,.02]} tint="#392a21"/></group>)}
      </>:<mesh><cylinderGeometry args={[id==='market'?0:.14,.19,.32,8]}/><meshToonMaterial color={['#e3a83b','#e3e5e6','#629880','#b66552'][i%4]}/></mesh>}
    </group>)}
  </group>
}
export function Visit({site,look,outfit,close,apply,collectOrder}){
  const wardrobe=site==='wardrobe';
  const [slots,updateSlots]=useState(loadOutfits);
  const [slot,selectSlot]=useState(0);
  function storeOutfit(){
    const next=slots.slice();
    next[slot]={...style,shirt};
    try{
      localStorage.setItem(personal('vdo:outfit-slots'),JSON.stringify(next));
      updateSlots(next);
      notice('Đã lưu bộ '+(slot+1)+' trên máy.');
    }catch{notice('Không thể lưu bộ đồ trên máy này.')}
  }
  const [style,set]=useState(look),[shirt,dress]=useState(outfit);
  const [zoom,magnify]=useState(false);
  const [action,pose]=useState('idle'),[turn,rotate]=useState(0);
  const [book,collect]=useState(readBook);
  const [error,notice]=useState('');
  function take(){
    const next={...readBook(),...book,[site.kind]:true};
    try{localStorage.setItem(personal('vdo:souvenirs'),JSON.stringify(next));collect(next);pose('wave')}
    catch{notice('Không lưu được kỷ vật trên máy này.')}
  }
  return <section className="visit-view">
    <header><h2>{wardrobe?'Tủ đồ':site.label}</h2><button onClick={close}>Quay lại</button></header>
    {wardrobe?<div className="wardrobe">
      <div className="wardrobe-preview">
        <Room close><Portrait zoom={zoom}/><Avatar look={style} shirt={shirt} spin={turn} action={action}/></Room>
        <div className="visit-actions">
          <button onClick={()=>rotate(turn+Math.PI/2)}>Xoay</button>
          <button onClick={()=>magnify(!zoom)}>{zoom?'Toàn thân':'Cận mặt'}</button>
        </div>
      </div>
      <div className="visit-controls">
        <div className="outfit-actions">
          {portraits.map((preset,i)=><button key={i} onClick={()=>{
            set({...preset});dress(i);notice('Đang thử diện mạo '+(i+1));
          }}>Mẫu {i+1}</button>)}
        </div>
        <div className="outfit-actions">
          {outfitsByRole.map(({label,shirt:color,...clothes})=><button key={label} onClick={()=>{
            dress(color);set({...style,...clothes});notice('Đang mặc thử · '+label);
          }}>{label}</button>)}
        </div>
        <label>Bộ đồ<select value={slot} onChange={e=>{selectSlot(+e.target.value);notice('')}}>
          {slots.map((v,i)=><option key={i} value={i}>{i+1} · {v?outfits[v.shirt][0]:'Ô trống'}</option>)}
        </select></label>
        <div className="outfit-actions">
          <button disabled={!slots[slot]} onClick={()=>{
            const {shirt,...rest}=slots[slot];set(rest);dress(shirt);notice('Đang thử bộ '+(slot+1));
          }}>Mặc thử</button>
          <button onClick={storeOutfit}>{slots[slot]?'Ghi đè bộ':'Lưu bộ'} {slot+1}</button>
        </div>
        {error&&<small role="status">{error}</small>}
        <label>Áo<select value={shirt} onChange={e=>dress(+e.target.value)}>{outfits.map(([label],i)=><option key={i} value={i}>{label}</option>)}</select></label>
        {Object.entries(choices).map(([k,list])=><label key={k}>{{build:'Vóc dáng',skin:'Màu da',cut:'Kiểu tóc',face:'Dáng mặt',top:'Kiểu áo',hair:'Màu tóc',pants:'Quần',accessory:'Phụ kiện'}[k]}
          <select value={lookIndex(style,k)} onChange={e=>set({...style,cut:lookIndex(style,'cut'),[k]:+e.target.value})}>{list.map((v,i)=><option value={i} key={v}>{v}</option>)}</select>
        </label>)}
        <div className="visit-actions">
          {Object.entries({walk:'Đi thử',run:'Chạy thử',wave:'Vẫy tay',idle:'Đứng yên'}).map(([id,label])=>
            <button key={id} aria-pressed={action===id} onClick={()=>pose(id)}>{label}</button>)}
        </div>
        <button className="visit-save" onClick={()=>{apply(style,shirt);close()}}>Mặc và lưu trên máy</button>
      </div>
    </div>:<>
      <Room><Plant x={-3} z={1.9}/>
        <Shelf book={{...book,[site.kind]:true}}/>
        <Item id="lamp" slot={0} lit/>
        <Item id="rug" slot={9} lit/>
        <Item id="desk" slot={7} lit/>
        <Block at={[-3.7,1.7,-.68]} size={[.1,1.45,2.55]} tint={site.color}/>
        {[-1.56,-.68,.2].map(z=><Block key={z} at={[-3.62,1.7,z]} size={[.06,.81,.55]} tint="#f6dc9c"/>)}
        <Block at={[0,.53,-.8]} size={[5.7,1.06,.9]} tint={site.color}/>
        <Block at={[0,1.1,-.8]} size={[5.85,.1,1.06]} tint="#663e25"/>
        <Avatar look={style} shirt={shirt} at={[.6,0,1.25]} action={action} spin={-1.1}/>
        <Avatar look={{skin:1,hair:0,pants:1,accessory:0}} shirt={2} action="wave" at={[-.5,0,-1.8]}/>
        {site.kind==='counter'&&site.legs.map((leg,i)=><group key={i} position={[(i-(site.legs.length-1)/2)*.72,1.15,-.76]}>
          <Block at={[0,.18,0]} size={[.55,.36,.44]} tint={['#d99048','#67a287','#daae6e'][i]}/>
          <Block at={[0,.365,0]} size={[.12,.012,.45]} tint="#f6e9cc"/>
          <Block at={[0,.18,.224]} size={[.28,.13,.01]} tint="#fffbea"/>
        </group>)}
        {[-2,-1.45,1.45,2].map(x=><mesh key={x} position={[x,1.34,-.7]}>
          <cylinderGeometry args={[.16,.13,.36,8]}/><meshStandardMaterial color={x<0?'#ffb756':'#fff1bd'}/></mesh>)}
      </Room>
      {site.kind==='counter'?<div className="pickup-counter">
        <ol>{site.legs.map((leg,i)=><li key={i}><strong>{leg.item}</strong> → {leg.to}</li>)}</ol>
        <button className="visit-save" disabled={!collectOrder} onClick={collectOrder||undefined}>
          Nhận {site.legs.length} đơn và trở lại xe
        </button>
      </div>:<>
      <div className="visit-actions"><button className="visit-save" disabled={book[site.kind]} onClick={take}>
        {book[site.kind]?'Đã nhận':'Nhận miễn phí'} · {souvenirs[site.kind]}</button>
        <strong>Kỷ vật trên máy · {Object.keys(souvenirs).filter(k=>book[k]).length}/{Object.keys(souvenirs).length}</strong></div>
      <p role="status">{error||Object.keys(souvenirs).filter(k=>book[k]).map(k=>souvenirs[k]).join(' · ')}</p>
      </>}
    </>}
  </section>;
}
