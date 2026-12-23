import {CoastRail} from './railway.jsx';
import RailBoard from './rail-board.jsx';
import {palmTime,palmWind} from './tree-wind.js';
import {MallOps,useMallClock} from './mall-ops.jsx';
import {wornColor} from './game/mall-retail.js';
import {BenNgocFront,MallView,MallPanel} from './ben-ngoc.jsx';
import {CoachStation} from './coach.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {SavedWalker,WalkerModel} from './dat-people.jsx';
import {coastSites,walkCoast,atCoastSite} from './game/hai-minh.js';
import Itinerary from './itinerary.jsx';
import {CityPhoto,Snapshot} from './city-photo.jsx';
import {CityTrips} from './city-trips.jsx';
import {money} from './game/career.js';
import './hai-minh.css';

const CarrierFlight=React.lazy(()=>import('./carrier-flight.jsx'));
const CarrierDuty=React.lazy(()=>import('./carrier-duty.jsx'));
const CarrierTour=React.lazy(()=>import('./carrier-tour.jsx'));
const DeckLab=React.lazy(()=>import('./deck-lab.jsx'));
const CoastAirport=React.lazy(()=>import('./coast-airport.jsx'));
const SeaFreight=React.lazy(()=>import('./sea-freight.jsx'));
const BayTrip=React.lazy(()=>import('./bay-trip.jsx'));
const Harbor=React.lazy(()=>import('./harbor.jsx'));
const Retail=React.lazy(()=>import('./mall-retail.jsx'));
const MallFloors=React.lazy(()=>import('./mall-floors.jsx'));
const row=n=>Array.from({length:n},(_,i)=>i);
function Frontage({site,index}){
  const levels=[1,5,3][index];
  const accent=['#136660','#cd5c41','#26528b'][index];
  return <group position={[site.x,0,-5]}>
    <Box position={[0,levels*1.5,0]} size={[13,levels*3,6]} color="#fff0cf"/>
    {row(levels).map(i=><group key={i} position={[0,i*3,0]}>
      {row(6).map(j=><Box key={j} position={[j*2-5,1.45,3.03]} size={[1.7,2.3,.1]} color={i&&j%3===0?'#ffd581':'#337283'}/>)}
      <Box position={[0,2.85,3.35]} size={[13.5,.3,1.6]} color={accent}/>
    </group>)}
    <Box position={[0,1.18,3.14]} size={[2.4,2.36,.14]} color="#153344"/>
    <Sign position={[0,3.28,4.2]} width={9} height={1.15} post={false} text={site.name.toUpperCase()} color={accent} ink="#fffbe6"/>
    <WalkerModelAt x={-3} z={3.6} index={index}/>
  </group>;
}
function WalkerModelAt({x,z,index}){
  return <group position={[x,0,z]}><WalkerModel color={['#e98a50','#48ab98','#edc75c'][index]} index={index} state={()=>null}/></group>;
}
function Palm({x}){

  return <group position={[x,0,11.9]}>
    <mesh position-y={2}><cylinderGeometry args={[.105,.22,4,8]}/><meshStandardMaterial color="#955735"/></mesh>
    {row(7).map(i=><group key={i} rotation-y={i*.898}>
      <mesh position={[1,4,0]} rotation-z={-.18} scale={[1.35,.11,.38]}>
        <sphereGeometry args={[1,8,5]}/><meshStandardMaterial onBeforeCompile={palmWind} color={i%2?'#419261':'#19735b'}/>
      </mesh>
    </group>)}
  </group>;
}
function Room(){
  useFrame(({camera})=>{
    camera.position.set(-16,10.7,-6);
    camera.lookAt(-16,9.8,1);
  });
  return <group position={[-16,9,-6]}>
    <Box position={[0,-.08,3]} size={[9,.16,9]} color="#c49265"/>
    <Box position={[0,3.8,2]} size={[9,.2,7]} color="#fff8df"/>
    <Box position={[0,.97,7.4]} size={[9,.08,.08]} color="#163f50"/>
    {row(16).map(i=><Box key={i} position={[i*.55-4.15,.47,7.4]} size={[.035,.96,.035]} color="#245062"/>)}
    {[-1,1].map(side=><group key={side}>
      <Box position={[side*4,1.85,2]} size={[.16,3.7,7]} color="#f6e5cc"/>
      {row(6).map(i=><Box key={i} position={[side*(3.8-i*.2),1.83,5.1+i%2*.1]} size={[.22,3.66,.14]} color={i%2?'#338e91':'#287479'}/>)}
    </group>)}
    <Box position={[-2,.29,2.9]} size={[3.4,.58,2.45]} color="#734435"/>
    <Box position={[-2,.67,2.9]} size={[3.42,.29,2.48]} color="#fff8ec"/>
    <Box position={[-.9,.85,2.9]} size={[.74,.1,2.49]} color="#1e8f99"/>
    {[-.6,.6].map(v=><Box key={v} position={[-3.1,.93,2.9+v]} size={[.86,.23,1.05]} color="#ffffff"/>)}
    <Box position={[2.8,.8,3.4]} size={[2.2,.14,1.1]} color="#865536"/>
    {[2,3.6].map(x=><Box key={x} position={[x,.4,3.4]} size={[.13,.8,.78]} color="#7c5232"/>)}
    <Box position={[2.7,1,3.4]} size={[.36,.28,.32]} color="#f8c34f"/>
  </group>;
}
function Bay(){
  const boat=useRef();
  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    boat.current.position.set(Math.sin(t*.08)*18,-.24+.08*Math.sin(t*2),32);
    boat.current.rotation.z=Math.sin(t*1.5)*.025;
  });
  return <>
    <group ref={boat}>
      <Box position={[0,.36,0]} size={[6,.8,1.8]} color="#f5f1dc"/>
      <Box position={[0,.18,0]} size={[6.1,.25,1.9]} color="#b84929"/>
      <Box position={[0,1.15,0]} size={[3,.85,1.6]} color="#235b77"/>
      <Box position={[0,1.68,0]} size={[3.7,.18,1.9]} color="#faf5d9"/>
      <Box position={[0,2.65,0]} size={[.08,2,.08]} color="#523c2e"/>
      <Box position={[.49,3.32,0]} size={[.95,.55,.04]} color="#c63624"/>
    </group>
    {[-28,23,33].map((x,i)=><mesh key={i} position={[x,-1,56+i*4]} scale={[12,6+i*2,8]}>
      <sphereGeometry args={[1,9,7]}/><meshStandardMaterial color="#408d73" flatShading/>
    </mesh>)}
  </>;
}
function StationDetails(){
  return <>
    {[-5,5].map(x=><group key={x} position={[x,0,-.6]}>
      <Box position={[0,.5,0]} size={[1.6,.12,.44]} color="#b56837"/>
      <Box position={[0,.82,-.2]} size={[1.6,.42,.09]} color="#d68b41"/>
      {[-.58,.58].map(i=><Box key={i} position={[i,.22,0]} size={[.1,.44,.42]} color="#203843"/>)}
    </group>)}
    <Sign position={[-2.5,1.8,-1.77]} text="GA HẢI MINH" color="#125577" ink="#fff" width={2.7} height={.65} post={false}/>
    <Sign position={[2.6,1.8,-1.77]} text="ĐÔ THỊ   •   24 s" color="#173955" ink="#ffda70" width={2.48} height={.65} post={false}/>
    <Box position={[2,0.46,-1.38]} size={[1.4,.92,.6]} color="#1e625d"/>
    <Box position={[2,.95,-1.38]} size={[1.52,.09,.73]} color="#eab969"/>
    <Sign position={[2,.54,-1.04]} text="VÉ XE" width={1.12} height={.35} color="#154b4b" ink="#fff" post={false}/>
  </>;
}
function District({room,tab}){
  useFrame(({clock})=>{palmTime.value=window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:clock.elapsedTime*1.46});
  return <>
    <color attach="background" args={['#aedff1']}/>
    <fog attach="fog" args={['#bee5eb',28,100]}/>
    <hemisphereLight args={['#fff8de','#b2d5df',1.8]}/>
    <directionalLight position={[12,16,7]} intensity={2}/>
    <Box position={[0,-.6,-26]} size={[160,1,78]} color="#95be85"/>
    <Box position={[0,-.17,4]} size={[84,.32,17]} color="#f2d4a6"/>
    <Box position={[0,-.05,4.5]} size={[85,.1,5]} color="#526472"/>
    {row(28).map(i=><Box key={i} position={[i*3-40,.01,4.5]} size={[1.35,.02,.1]} color="#fff2ae"/>)}
    {[-16,0,16].map(x=><group key={x}>{row(8).map(i=><Box key={i} position={[x,.03,2.4+i*.6]} size={[2,.02,.32]} color="#fff9ea"/>)}</group>)}
    <Bay/>
    {!room&&<group position={[26,0,-5]}><CoachStation coast/></group>}
    {!room&&<StationDetails/>}
    {!room&&coastSites.slice(0,2).map((s,i)=><Frontage key={s.id} site={s} index={i}/>)}
    {!room&&tab!==3&&<BenNgocFront/>}
    {row(10).map(i=><Palm key={i} x={i*8-36}/>)}
    <Box position={[0,-.38,17]} size={[160,.55,10]} color="#ffe0a2"/>
    <Box position={[0,-.65,150]} size={[500,.6,260]} color="#138da5"/>
    {row(4).map(i=><Box key={i} position={[0,-.34,20+i*2]} size={[130,.02,.28]} color="#8ae4d5"/>)}
    {[-28,-10,10,28].map(x=><group key={x} position={[x,0,16]}>
      <Box position={[0,1,0]} size={[.08,2,.08]} color="#9b7050"/>
      <mesh position-y={2}><coneGeometry args={[1.6,.7,10]}/><meshStandardMaterial color={x>0?'#ed684d':'#ffc44d'}/></mesh>
    </group>)}
    {[-1,1].map(side=><group key={side} position={[side*37,0,-3]}>
      <Box position={[0,-.05,-15]} size={[23,.08,30]} color="#d2bb90"/>
      {side<0&&row(10).map(i=><Box key={i} position={[i*2-9,.54,0]} size={[1.9,1.2,.12]} color={i%2?'#e69949':'#fcf2d9'}/>)}
      <Sign position={[0,1.9,.2]} width={8} height={1.15} text={side<0?'← SÂN BAY HẢI MINH':'CẢNG HẢI MINH  →'} color="#16495a" ink="#fff"/>
    </group>)}
    <Box position={[37,-.15,23]} size={[4,.3,22]} color="#976743"/>
    {row(12).map(i=><Box key={i} position={[i*8-44,3+i%4,-21]} size={[7,6+(i%4)*2,8]} color={['#eaab78','#98c8c4','#f5d9ab'][i%3]}/>)}
  </>;
}
function Guide({person,input,paused,report,shirt}){
  const avatar=useRef(),last=useRef(),angle=useRef(0);
  useFrame(({camera},dt)=>{
    const {keys,target}=input;
    const held=(a,b)=>Number(keys.has(a)||keys.has(b));
    let dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
    let dz=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
    if(dx||dz)input.target=null;
    else if(target){
      dx=target.x-person.x;dz=target.z-person.z;
      const d=Math.hypot(dx,dz);
      if(d<=Math.max(.25,6*Math.min(dt,.1))){input.target=null;dx=dz=0}
      else {dx/=d;dz/=d}
    }
    const x=person.x,z=person.z;
    if(!paused)walkCoast(person,dx,dz,dt);
    const step=Math.hypot(person.x-x,person.z-z);
    person.moving=step>0;
    person.distance=(person.distance??0)+step;
    avatar.current.position.set(person.x,.04,person.z);
    avatar.current.rotation.y=person.yaw;
    const view=person.z>8&&!input.target;
    angle.current+=((view?Math.PI:0)-angle.current)*(1-Math.exp(-dt*5));
    const sx=Math.sin(angle.current),sz=Math.cos(angle.current);
    camera.position.set(person.x+sx*8,5.4,person.z+sz*8);
    camera.lookAt(person.x-sx,1.4,person.z-sz);
    const site=atCoastSite(person);
    if(site!==last.current){last.current=site;report(site)}
  });
  return <group ref={avatar}><SavedWalker color={shirt} state={()=>person}/></group>;
}

export default function HaiMinh(props){
  const [airfield,visitAirport]=useState(!!(props.profile.driver_life?.pilot||props.profile.driver_life?.airOps));
  if(airfield)return <React.Suspense fallback={<main className="hm-city">Đang mở sân bay…</main>}>
    <CoastAirport {...props} close={()=>visitAirport(false)}/>
  </React.Suspense>;
  return <CoastalDistrict {...props} openAirport={()=>visitAirport(true)}/>;
}
function CoastalDistrict(props){
  const [desk,openDesk]=useState(!!props.profile.driver_life?.seaFreight);
  const [bay,book]=useState(false);
  const [port,enter]=useState(!!(props.profile.driver_life?.captain||props.profile.driver_life?.bayTrip));
  const [lab,openLab]=useState(false);
  const [tour,visit]=useState(false);
  const [office,openOffice]=useState(false);
  const [training,train]=useState(false);
  const duty=props.profile.driver_life?.carrierDuty;
  if(training&&!duty&&props.profile.driver_life?.carrierSlot===1)return <React.Suspense fallback={<main className="hm-city">Đang mở bài bay…</main>}>
    <CarrierFlight close={()=>train(false)}/>
  </React.Suspense>;
  if(office||duty)return <React.Suspense fallback={<main className="hm-city">Đang mở lịch Hải Âu 71…</main>}>
    <CarrierDuty {...props} train={()=>train(true)} shirt={wornColor(props.profile)} close={()=>{openOffice(false);enter(true)}}/>
  </React.Suspense>;
  if(tour&&!props.profile.driver_life?.carrierSlot)return <React.Suspense fallback={<main className="hm-city">Đang đón tàu trung chuyển…</main>}>
    <CarrierTour owner={props.albumOwner} shirt={wornColor(props.profile)} close={()=>visit(false)}/>
  </React.Suspense>;
  if(lab)return <React.Suspense fallback={<main className="hm-city">Đang tải tàu Hải Âu…</main>}>
    <DeckLab shirt={wornColor(props.profile)} close={()=>openLab(false)}/>
  </React.Suspense>;
  if(desk||props.profile.driver_life?.seaFreight)return <React.Suspense fallback={<main className="hm-city">Đang mở bãi hàng…</main>}>
    <SeaFreight {...props} close={()=>{openDesk(false);enter(true)}}/>
  </React.Suspense>;
  if(bay||props.profile.driver_life?.bayTrip)return <React.Suspense fallback={<main className="hm-city">Đang mở tuyến Vịnh Ngọc…</main>}>
    <BayTrip {...props} shirt={wornColor(props.profile)} close={()=>book(false)}/>
  </React.Suspense>;
  return port||props.profile.driver_life?.captain?<React.Suspense fallback={<main className="hm-city">Đang mở cảng Hải Minh…</main>}>
    <Harbor {...props} carrierDesk={()=>openOffice(true)} carrierTour={()=>visit(true)} deckLab={()=>openLab(true)} freightDesk={()=>openDesk(true)} book={()=>book(true)} shirt={wornColor(props.profile)} close={()=>enter(false)}/>
  </React.Suspense>:<Promenade {...props} openPort={()=>enter(true)}/>;
}
function Promenade({albumOwner,car,profile,act,busy,error,openPort,openAirport}){
  const photoRequest=useRef(null);
  const person=car.onFoot;
  const input=useRef({keys:new Set(),target:null}).current;
  const [site,report]=useState(()=>atCoastSite(person));
  const [working,operate]=useState(false);
  const clock=useMallClock(car,true);
  const [shopping,browse]=useState(false);
  const [floors,explore]=useState(false);
  const [tab,select]=useState(null);
  const leave=id=>{
    input.target=coastSites.find(s=>s.id===id)??null;
    select(null);
  };
  const [room,enter]=useState(false);
  const [tickets,open]=useState(false);
  const [rail,setRail]=useState(false);
  const {visit,ticket}=profile.driver_life;
  useEffect(()=>{
    const down=e=>{if(floors||shopping||working)return;if(e.code==='Escape'){enter(false);open(false);setRail(false);select(null)}if(!e.repeat)input.keys.add(e.code)};
    const up=e=>input.keys.delete(e.code);
    const blur=()=>input.keys.clear();
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
    return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur)};
  },[input,floors,shopping,working]);
  return <main className="hm-city">
    <Canvas dpr={[1,1.4]} camera={{fov:55,far:200}}>
      <Snapshot request={photoRequest}/>
      <District room={room} tab={tab}/>
      {!room&&<CoastRail car={car}/>}
      {tab!==null?<MallView tab={tab} visit={visit}/>:room?<Room/>:<Guide person={person} input={input} shirt={wornColor(profile)} paused={rail||tickets||busy||floors||shopping||working} report={report}/>}
    </Canvas>
    <header><strong>Hải Minh</strong><span>{money(profile.balance)}</span></header>
    <section>
      {error&&<p role="alert">{error}</p>}
      {rail?<><RailBoard owner={albumOwner} car={car} coast profile={profile} act={act} busy={busy} online={!!albumOwner}/><button onClick={()=>setRail(false)}>Đóng sơ đồ</button></>:tab!==null?<MallPanel closed={!clock.open} {...{profile,act,busy,tab,select,leave}}/>:room?<><b>Hải Đăng · Phòng 302</b><button onClick={()=>enter(false)}>Ra phố</button></>:tickets?<><CityTrips owner={albumOwner} profile={profile} car={car} busy={busy} act={act} close={()=>open(false)} counter directions={()=>open(false)}/>
        <button onClick={()=>open(false)}>Đóng quầy</button></>:<>
        <b>{site?.name??'Đại lộ ven biển'}</b>
        <Itinerary owner={albumOwner} profile={profile} site={site?.id} walk={id=>{input.target=coastSites.find(s=>s.id===id)}}/>
        <CityPhoto request={photoRequest} owner={albumOwner} city="Hải Minh" place={site?.name??'Đại lộ ven biển'}/>
        {site?.id==='terminal'&&<button onClick={()=>{input.target=null;setRail(true)}}>Ga Hải Minh · Đường sắt</button>}
        {site?.id==='terminal'&&<button onClick={()=>{input.target=null;open(true)}}>{ticket?'Xem vé về':'Quầy vé về đô thị'}</button>}
        {site?.id==='gift'&&<MallOps clock={clock} p={profile} {...{act,car,busy}} onToggle={v=>{input.target=null;input.keys.clear();operate(v)}}/>}
        {site?.id==='gift'&&!clock.open&&<p>Đã đóng cửa · 9–22h. Vẫn nhận lại được hành lý.</p>}
        {site?.id==='gift'&&clock.open&&<button onClick={()=>{input.target=null;input.keys.clear();browse(true)}}>Mua sắm và giải trí</button>}
        {site?.id==='gift'&&<button onClick={()=>{input.target=null;input.keys.clear();explore(true)}}>Sơ đồ tầng · Gửi xe và giao hàng</button>}
        {site?.id==='gift'&&(clock.open||visit.locker)&&<button onClick={()=>{input.target=null;select(clock.open?0:2)}}>Vào Bến Ngọc Mall</button>}
        {visit.locker&&<p>Tủ 08 · Bến Ngọc đang giữ hành lý, tự trả khi về đô thị.</p>}
        {site?.price&&(site.id!=='gift'||clock.open)&&(visit[site.id]?<p>{site.id==='room'?'Đã nhận phòng 302 · Hướng biển':'Đã mua quà · Hộp bánh dừa'}</p>:
          <button disabled={busy||profile.balance<site.price} onClick={()=>act('trip_coast',site.id)}>
            {site.id==='room'?'Thuê phòng':'Mua bánh dừa'} · {money(site.price)}</button>)}
        {site?.id==='room'&&visit.room&&<button onClick={()=>{input.target=null;enter(true)}}>Vào phòng 302</button>}
        {site?.id==='port'&&<button disabled={busy} onClick={openPort}>Vào cảng Hải Minh</button>}
        {site?.id==='airport'&&<button disabled={busy} onClick={openAirport}>Vào sân bay Hải Minh</button>}
        <p>WASD / phím mũi tên hoặc chọn nơi muốn đi bộ tới</p>
        <nav>{coastSites.map(s=><button key={s.id} aria-pressed={site===s} onClick={()=>{input.target=s}}>{s.name}</button>)}</nav>
      </>}
    </section>
    {shopping&&<React.Suspense fallback={null}><Retail closed={!clock.open} p={profile} act={act} name="Bến Ngọc Mall" busy={busy} look={person.look} close={()=>browse(false)}/></React.Suspense>}
    {floors&&<React.Suspense fallback={null}>
      <MallFloors first={profile.driver_life?.mallOps?.shift?.step} closed={!clock.open} shop={clock.open?()=>browse(true):null} name="Bến Ngọc Mall" leave={()=>explore(false)} services={()=>{explore(false);if(clock.open)select(0)}}/>
    </React.Suspense>}
  </main>;
}

// An excursion shares the district, without issuing a second intercity ticket.
export function CoastExcursion({back,missing,busy,found}){
 const person=useRef({x:0,z:0,yaw:Math.PI}).current;
 const input=useRef({keys:new Set(),target:null}).current;
 const [site,report]=useState(coastSites[0]),[room,enter]=useState(false);
 useEffect(()=>{
  const down=e=>input.keys.add(e.code),up=e=>input.keys.delete(e.code),blur=()=>input.keys.clear();
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
  return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur)};
 },[input]);
 return <main className="vnWorld">
  <Canvas dpr={[1,1.4]} camera={{fov:55,far:200}}>
   <District room={room} tab={null}/>
   {!!missing&&!room&&<WalkerModelAt x={1} z={10} index={0}/>}
   {room?<Room/>:<Guide person={person} input={input} shirt="#206a79" report={report}/>}
  </Canvas>
  <section className="vnPanel">
   <h2>Hải Minh · {site?.name||'Đi bộ'}</h2>
   {room?<button onClick={()=>enter(false)}>Ra phố</button>:<>
    <p>{missing?'Tìm khách áo cam ở Phố biển':'Đi bộ bằng WASD hoặc chọn điểm đến'}</p>
    {!!missing&&site?.id==='beach'&&<button disabled={busy} onClick={found}>Đón khách lạc</button>}
    {coastSites.map(s=><button key={s.id} onClick={()=>{input.target=s}}>{s.name}</button>)}
    {site?.id==='room'&&<button onClick={()=>enter(true)}>Phòng 302 · Đã đặt</button>}
   </>}
   <button className="primary" onClick={back}>Quay lại hành trình</button>
  </section>
 </main>
}
