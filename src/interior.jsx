import {personal} from './game/cloud.js';
import React,{useEffect,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {WalkerModel} from './dat-people.jsx';
import {outfits} from './game/on-foot.js';
import {choices,lookIndex,readLook,loadOutfits} from './game/appearance.js';
import './interior.css';

function Block({at,size,tint}){
  return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={tint}/></mesh>;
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
function Room({children,night=false,close=false}){
  return <div className="inside-scene"><Canvas dpr={[1,1.3]} camera={{position:close?[0,1.1,3.2]:[4.7,5.9,8.8],fov:close?37:39}}
    onCreated={({camera})=>camera.lookAt(0,close ? .88 : .65,0)}>
    <color attach="background" args={[night?'#24304a':'#e6dbc6']}/>
    <hemisphereLight intensity={night ? .86 : 2.15} groundColor="#b49076"/>
    <directionalLight position={[3,7,5]} intensity={night ? .54 : 2.1}/>
    <Block at={[0,-.12,0]} size={[7.6,.24,5.9]} tint="#ce995f"/>
    {Array.from({length:10},(_,i)=><Block key={i} at={[0,.002,i*.57-2.65]} size={[7.6,.005,.012]} tint="#ab774c"/>)}
    <Block at={[0,1.45,-2.95]} size={[7.6,2.9,.12]} tint="#f3d6a0"/>
    <Block at={[-3.8,1.45,0]} size={[.12,2.9,5.9]} tint="#92ac9c"/>
    <Block at={[-1.8,1.74,-2.86]} size={[2.25,1.45,.08]} tint={night?'#283c64':'#89c6db'}/>
    {[-2.9,-1.8,-.7].map(x=><Block key={x} at={[x,1.74,-2.79]} size={[.08,1.52,.09]} tint="#72432c"/>)}
    {children}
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
function Resident({room,look,shirt,wave,controls}){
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
  useFrame((_,dt)=>{
    const root=node.current,keys=controls.current;
    const x=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    const z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
    const step=Math.min(.05,dt)*1.8/Math.max(1,Math.hypot(x,z));
    const free=(a,b)=>Math.abs(a)<3.44&&Math.abs(b)<2.68&&
      Object.entries(room).every(([id,slot])=>id==='rug'||slot==null||
        Math.abs(a-(slot%4-1.5)*1.8)>(id==='plant'||id==='lamp'?.5:.97)||
        Math.abs(b-(Math.floor(slot/4)-1)*1.85)>(id==='bed'?1.04:.63));
    const p=root.position;
    const prevX=p.x,prevZ=p.z;
    if(x&&free(p.x+step*x,p.z))p.x+=step*x;
    if(z&&free(p.x,p.z+step*z))p.z+=step*z;
    const d=Math.hypot(p.x-prevX,p.z-prevZ);
    if(d)root.rotation.y=Math.atan2(-x,-z);
    pose.current.moving=d>0;
    pose.current.stride+=d*4;
    pose.current.waving=wave;
  });
  return <group ref={node} position={[room.bed===9?.5:room.bed===10?-.5:0,0,2.62]} rotation-y={Math.PI}>
    <WalkerModel color={outfits[shirt]?.[1]??outfits[0][1]} index={shirt} look={look} state={()=>pose.current}/>
  </group>;
}

export function HomeView({room,night,sleep,busy}){
  const [light,toggle]=useState(true);
  const [wave,rest]=useState(false);
  const [look,setLook]=useState(readLook);
  const controls=useRef(new Set());
  const [closet,openCloset]=useState(false);
  const [notice,inform]=useState('');
  const [book]=useState(readBook);
  const [shirt,dress]=useState(()=>{try{return Number(localStorage.getItem(personal('vdo:outfit')))||0}catch{return 0}});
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
    <Room night={night&&(!light||room.lamp==null)}>{Object.entries(room).map(([id,slot])=><Item key={id} id={id} slot={slot} lit={light}/>)}
      <Shelf book={book}/>
      <Resident controls={controls} room={room} shirt={shirt} look={look} wave={wave}/>
    </Room>
    <div className="home-move" aria-label="Đi lại trong nhà bằng WASD">
      {Object.entries({A:'←',W:'↑',S:'↓',D:'→'}).map(([code,arrow])=>
        <button key={code} onPointerDown={e=>{
          e.currentTarget.setPointerCapture(e.pointerId);
          controls.current.add('Key'+code);
        }} onLostPointerCapture={()=>controls.current.delete('Key'+code)}>{arrow} {code}</button>)}
    </div>
    {Object.keys(book).length>0&&<p>Kệ kỷ vật · {Object.keys(book).map(k=>souvenirs[k]).join(' · ')}</p>}
    <div className="visit-actions">
      <button onClick={()=>openCloset(true)}>Thay đồ</button>
      <button onClick={()=>rest(!wave)}>{wave?'Đứng yên':'Vẫy tay'}</button>
      {room.lamp!=null&&<button onClick={()=>toggle(!light)}>{light?'Tắt đèn':'Bật đèn'}</button>}
      {room.bed!=null&&<button disabled={busy} onClick={sleep}>Ngủ tới 6h</button>}
    </div>
  </section>
}
const souvenirs={city:'Phin cà phê',plains:'Tranh mái đình',coast:'Vỏ ốc',industry:'Mô hình bánh răng',highlands:'Trà xanh',desert:'Lọ cát đỏ',steppe:'Hoa ép',shop:'Túi vải',market:'Nón lá'};
function readBook(){
  try{
    const raw=JSON.parse(localStorage.getItem(personal('vdo:souvenirs')));
    return Object.fromEntries(Object.keys(souvenirs).filter(k=>raw?.[k]===true).map(k=>[k,true]));
  }catch{return {}}
}
function Shelf({book}){
  return <group position={[1.68,1.58,-2.62]}>
    {[0,.6].map(y=><Block key={y} at={[0,y,0]} size={[3.28,.08,.48]} tint="#805538"/>)}
    {Object.keys(book).map((id,i)=><group key={id} position={[(i%5-2)*.62,.2+Math.floor(i/5)*.6,0]}>
      <mesh><cylinderGeometry args={[id==='market'?0:.14,.19,.32,8]}/><meshToonMaterial color={['#e3a83b','#e3e5e6','#629880','#b66552'][i%4]}/></mesh>
    </group>)}
  </group>
}
export function Visit({site,look,outfit,close,apply}){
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
    const next={...book,[site.kind]:true};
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
        {Object.entries(choices).map(([k,list])=><label key={k}>{{skin:'Màu da',cut:'Kiểu tóc',face:'Dáng mặt',top:'Kiểu áo',hair:'Màu tóc',pants:'Quần',accessory:'Phụ kiện'}[k]}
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
        {[-2,-1.45,1.45,2].map(x=><mesh key={x} position={[x,1.34,-.7]}>
          <cylinderGeometry args={[.16,.13,.36,8]}/><meshStandardMaterial color={x<0?'#ffb756':'#fff1bd'}/></mesh>)}
      </Room>
      <div className="visit-actions"><button className="visit-save" disabled={book[site.kind]} onClick={take}>
        {book[site.kind]?'Đã nhận':'Nhận miễn phí'} · {souvenirs[site.kind]}</button>
        <strong>Kỷ vật trên máy · {Object.keys(souvenirs).filter(k=>book[k]).length}/9</strong></div>
      <p role="status">{error||Object.keys(souvenirs).filter(k=>book[k]).map(k=>souvenirs[k]).join(' · ')}</p>
    </>}
  </section>;
}

// Reuse the same room and lighting as home visits. Mount only while the counter is open.
export function CounterRoom({kind,night}){
  const food=kind==='cafe',service=kind==='energy'||kind==='garage';
  const color=food?'#a44a32':service?'#255078':kind==='mall'?'#864372':'#237260';
  return <Room night={night}>
    <Plant x={-3} z={-2}/>
    <Block at={[.5,.52,-1.3]} size={[4.9,1.04,.82]} tint={color}/>
    <Block at={[.5,1.07,-1.3]} size={[5.05,.09,.94]} tint="#fff2ce"/>
    <Block at={[1.7,1.36,-1.35]} size={[.73,.49,.11]} tint="#203436"/>
    {[0,1,2].map(row=><group key={row} position={[1.6,1.3+row*.55,-2.62]}>
      <Block at={[0,0,0]} size={[3.4,.08,.5]} tint={color}/>
      {Array.from({length:7},(_,i)=><Block key={i} at={[(i-3)*.45,.21,0]}
        size={[.31,.34,.23]} tint={['#fda948','#d75342','#f9e6bb','#498f90'][(i+row)%4]}/>)}
    </group>)}
    {service?[0,1,2].map(i=><mesh key={i} position={[-2.6,.15+i*.3,1]} rotation-x={Math.PI/2}>
      <torusGeometry args={[.46,.145,8,20]}/><meshStandardMaterial color="#232631"/></mesh>):
      food?<><Item id="table" slot={9}/><Item id="table" slot={11}/></>:
      <><Plant x={3} z={1.8}/><Item id="rug" slot={9}/></>}
  </Room>;
}
