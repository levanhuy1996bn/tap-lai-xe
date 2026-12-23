import React from 'react';
import {useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {benNgoc} from './game/hai-minh.js';
import {money} from './game/career.js';

const counters=['Đặc sản','Quà biển','Hành lý','Nhà hàng'];
const colors=['#b44c32','#126873','#23466d','#116158'];
const positions=[-4,0,4];
export function BenNgocFront(){
  return <group position={[16,0,-2]}>
    <Box position={[0,4.6,-3]} size={[12.5,9.2,6]} color="#f7dfba"/>
    {[3.1,6.1].map(y=><group key={y} position={[0,y,0]}>
      <Box position={[0,1.4,.03]} size={[12,2.6,.12]} color="#286e80"/>
      {positions.map(x=><Box key={x} position={[x,1.4,.15]} size={[.14,2.6,.25]} color="#efbd78"/>)}
      <Box position={[0,0,.42]} size={[13,.19,1.3]} color="#fff1cf"/>
    </group>)}
    <Sign text="BẾN NGỌC MALL" position={[0,3.63,1.1]} width={8} height={1} color="#07424b" ink="#ffdc91" post={false}/>
    {positions.map((x,i)=><group key={x} position={[x,0,0]}>
      <Box position={[0,1.4,.07]} size={[3.84,2.8,.14]} color="#153c45"/>
      <Sign text={counters[i].toUpperCase()} position={[0,2.52,.55]} width={3.8} height={.66} color={colors[i]} ink="#fff3d4" post={false}/>
      {i===2?Array.from({length:8},(_,j)=><group key={j} position={[(j%4-1.5)*.84,j<4?.59:1.62,.3]}>
        <Box size={[.8,1,.42]} color={j%2?'#548699':'#326079'}/>
        <Box position={[.23,0,.23]} size={[.14,.08,.04]} color="#ffd882"/>
      </group>):<>
        <Box position={[0,.5,.56]} size={[3.52,1,.8]} color={colors[i]}/>
        <Box position={[0,1,.56]} size={[3.67,.09,.85]} color="#ffda99"/>
        {Array.from({length:7},(_,j)=><Box key={j} position={[(j-3)*.46,1.24,.58]}
          size={[.37,.39,i?.1:.34]} color={['#f5a952','#f8e2bd','#70d9cb'][j%3]}/>)}
      </>}
    </group>)}
    <Sign text="← BẾN XE    •    CẢNG →" position={[0,4.66,.35]} width={5.5} height={.68} color="#143f57" ink="#fff" post={false}/>
  </group>;
}

export function MallView({tab,visit}){
  const dining=tab===3;
  useFrame(({camera})=>{
    if(dining){
      camera.position.set(16,5.6,-5);
      // Keep the meal above the bottom controls on portrait screens.
      camera.lookAt(16,camera.aspect<1?2.85:3.65,4);
    }else{
      const x=16+positions[tab];
      camera.position.set(x,1.95,2.8);
      camera.lookAt(x,camera.aspect<1?.58:.98,-2);
    }
  });
  if(!dining)return null;
  return <group position={[16,3.4,-2]}>
    <Box position={[0,-.1,-1]} size={[12,.2,10]} color="#c28a56"/>
    <Box position={[0,1.1,3.9]} size={[12,.08,.1]} color="#fff0d4"/>
    {positions.map(x=><group key={x} position={[x,0,0]}>
      <Box position={[0,.55,3.9]} size={[.09,1.1,.09]} color="#17495b"/>
      <Box position={[0,.46,0]} size={[.24,.92,.24]} color="#795033"/>
      <Box position={[0,.96,0]} size={[2.3,.12,1.25]} color="#fff0cc"/>
      {[-1,1].map(side=><Box key={side} position={[side*1.4,.58,0]} size={[.52,1.16,.74]} color="#18716e"/>)}
    </group>)}
    {visit.soup&&<group position={[0,1.02,0]}>
      <mesh position-y={.14}><cylinderGeometry args={[.41,.23,.28,24]}/><meshStandardMaterial color="#fcffff"/></mesh>
      <mesh position-y={.29}><cylinderGeometry args={[.36,.36,.02,24]}/><meshStandardMaterial color="#e39039"/></mesh>
      {[-.15,0,.15].map(x=><Box key={x} position={[x,.32,x]} size={[.12,.05,.09]} color="#419c4e"/>)}
    </group>}
    {visit.lime&&<mesh position={[.69,1.25,0]}><cylinderGeometry args={[.15,.12,.46,16]}/><meshStandardMaterial color="#c6de60"/></mesh>}
  </group>;
}

export function MallPanel({profile,act,busy,tab,select,leave,closed}){
  const {visit,benNgoc:gifts}=profile.driver_life;
  if(closed)return <>
    <p>Đã đóng cửa · Mở lại lúc 9h.</p>
    {visit.locker&&<button disabled={busy} onClick={()=>act('trip_coast','claim')}>Nhận lại hành lý</button>}
    <button onClick={()=>leave()}>Ra phố</button>
  </>;
  return <>
    <b>Bến Ngọc Mall · {tab===3?'Bàn nhìn ra vịnh':counters[tab]}</b>
    <nav>{counters.map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>select(i)}>{name}</button>)}</nav>
    {tab===2?<><p>Tủ 08 · Miễn phí · {visit.locker?'Đang giữ hành lý. Tự trả khi về đô thị.':'Còn trống'}</p>
      <button disabled={busy} onClick={()=>act('trip_coast',visit.locker?'claim':'store')}>{visit.locker?'Nhận lại hành lý':'Gửi hành lý'}</button></>:<>
      <p>{tab===1?'Bộ sưu tập · '+(gifts?.shell??0)+' móc khóa · '+(gifts?.card??0)+' bưu thiếp':'Mỗi món một lần trong chuyến đi'}</p>
      {benNgoc.slice(tab===3?4:tab*2,tab===3?6:tab*2+2).map(item=>
        visit[item.id]?<p key={item.id} role="status">{tab===3?'Đã phục vụ':'Đã mua'} · {item.name}</p>:
        <button key={item.id} disabled={busy||profile.balance<item.price} onClick={()=>act('trip_coast',item.id)}>
          {tab===3?'Gọi':'Mua'} {item.name} · {money(item.price)}</button>)}
    </>}
    <nav><button onClick={()=>leave()}>Ra phố</button><button onClick={()=>leave('terminal')}>Bến xe · 16 m</button>
      <button onClick={()=>leave('port')}>Khu cảng · 21 m</button></nav>
  </>;
}
