import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Box,Sign} from './yard.jsx';
import {aircraft} from './airport.jsx';
import {board,busProgress,groundBoard,missed,tags,terminalStep,ticketCode} from './game/terminal.js';
import './terminal.css';

const navy='#103952',white='#fffaf0',gold='#ffb64a',glass='#598fa3';
const row=n=>Array.from({length:n},(_,i)=>i);
const title={board:'SẢNH CHÍNH',counter:'01   /   THỦ TỤC',security:'KIỂM TRA VÉ',lounge:'PHÒNG CHỜ',gate:'CỬA ',belt:'HÀNH LÝ ',complete:'GA ĐẾN'};
function Bag({index}){
  return <>
    <Box position={[0,.4,0]} size={[.58,.76,.4]} color={[gold,'#d25845',glass][index]}/>
    <Box position={[0,.84,0]} size={[.28,.1,.08]} color={navy}/>
    <Box position={[0,.52,.21]} size={[.14,.23,.025]} color={white}/>
  </>;
}
export function Hall({t,b,labels}){
  const conveyor=useRef(),belt=t.stage==='belt';
  const label=title[t.stage]+(belt?b.belt:t.stage==='gate'?b.gate:'');
  useFrame(({camera,clock})=>{
    camera.position.set(0,3.3,camera.aspect<1?13:9);
    camera.lookAt(0,1.35,0);
    conveyor.current?.children.forEach((g,i)=>{
      const a=clock.elapsedTime*.65+i*2.094;
      g.position.set(3*Math.cos(a),.52,.9*Math.sin(a));
    });
  });
  return <>
    <Box position={[0,-.1,0]} size={[50,.2,36]} color="#a7c2c4"/>
    <Box position={[0,7,0]} size={[50,.3,36]} color={white}/>
    {row(19).map(i=><group key={i} position={[(i-9)*2.6,0,-5]}>
      <Box position={[0,3.5,0]} size={[.16,7,.18]} color={white}/>
      <Box position={[0,6.78,4]} size={[.18,.2,15]} color={white}/>
      <Box position={[1.3,2.1,0]} size={[2.43,.16,.14]} color={glass}/>
    </group>)}
    <Sign text={label} position={[0,4.4,-1]} post={false} width={6.3} height={1.1} color={navy} ink={gold} fontSize={94}/>
    {belt?<><Box position={[0,.24,0]} size={[7.5,.48,2.6]} color={navy}/>
      <Box position={[0,.5,0]} size={[4.7,.28,.87]} color={white}/>
      <group ref={conveyor}>{[...(labels??tags(t)),'other'].map((tag,i)=><group key={tag} visible={!t.claimed.includes(tag)}><Bag index={i}/></group>)}</group></>:
      t.stage==='lounge'?row(7).map(i=><group key={i} position={[(i-3)*1.22,0,0]}>
        <Box position={[0,.56,0]} size={[1.05,.16,.85]} color={navy}/>
        <Box position={[0,1,-.39]} size={[1.05,.9,.15]} color={glass}/>
        <Box position={[0,.26,0]} size={[.22,.52,.4]} color={navy}/>
      </group>):['gate','security','complete'].includes(t.stage)?
        [-1,1].map(d=><group key={d} position={[d*1.45,0,0]}>
          <Box position={[0,1.6,0]} size={[.21,3.2,.42]} color={navy}/>
          <Box position={[0,1,1]} size={[.66,2,.66]} color={glass}/>
          <Box position={[0,1.85,1.35]} size={[.46,.16,.04]} color={gold}/>
        </group>):[-1,0,1].map(i=><group key={i} position={[i*3.7,0,0]}>
          <Box position={[0,.63,0]} size={[3,1.26,1]} color={navy}/>
          <Box position={[0,1.3,0]} size={[3.2,.1,1.1]} color={white}/>
          <Box position={[.63,1.65,0]} size={[.95,.65,.14]} color={glass}/>
          <group position={[-.7,1.36,0]}><Bag index={i+1}/></group>
        </group>)}
  </>;
}
export function Apron({t}){
  const bus=useRef(),jet=useMemo(aircraft,[]);
  useFrame(({camera})=>{
    const x=bus.current.position.x=23*(t.stage==='inbound'?1-busProgress(t,Date.now()):busProgress(t,Date.now()));
    camera.position.set(x+6,5,camera.aspect<1?25:15);
    camera.lookAt(x,1,0);
  });
  return <>
    <Box position={[0,-.1,0]} size={[220,.2,130]} color="#8c9ea3"/>
    <Box position={[10,.02,2]} size={[60,.03,.16]} color={gold}/>
    <mesh geometry={jet} position={[24,0,-14]}><meshStandardMaterial vertexColors/></mesh>
    <group ref={bus} rotation-y={t.stage==='inbound'?Math.PI:0}>
      <Box position={[0,1.57,0]} size={[9,2.36,2.45]} color={white}/>
      <Box position={[0,1,0]} size={[9.02,.46,2.48]} color={gold}/>
      <Box position={[4.5,2,0]} size={[.04,1.2,2.3]} color={navy}/>
      {[-1,1].map(d=><group key={d} position={[0,0,d*1.23]}>
        {row(7).map(i=><Box key={i} position={[(i-3)*1.26,2,0]} size={[1.12,1,.04]} color={navy}/>)}
        {[-3,3].map(x=><mesh key={x} position={[x,.47,0]} rotation-x={Math.PI/2}><cylinderGeometry args={[.47,.47,.21,20]}/><meshStandardMaterial color="#23323e"/></mesh>)}
      </group>)}
    </group>
  </>;
}
const seconds=ms=>Math.max(0,Math.ceil(ms/1000));
export default function Terminal({coast=false,close}){
  const [t,set]=useState({stage:'board'}),[now,tick]=useState(Date.now),[error,tell]=useState('');
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),200);return ()=>clearInterval(timer)},[]);
  const b=board(coast,now),s=t.stage;
  const bus=['inbound','outbound'].includes(s),wait=seconds(t.slot-now-40000);
  function send(key){
    try{set(terminalStep(t,key,coast,Date.now()));tell('')}
    catch(e){tell(e.message)}
  }
  const button=(key,label,disabled=false)=><button key={key} disabled={disabled} onClick={()=>send(key)}>{label}</button>;
  const code=t.number&&ticketCode(t);
  return <main className="hm-city hm-port terminal-tour">
    <Canvas camera={{fov:54,far:200}} dpr={[1,1.4]}>
      <color attach="background" args={['#b7e1ef']}/>
      <hemisphereLight args={['#fff9e4','#d4eaff',2]}/><directionalLight position={[4,10,6]} intensity={1.5}/>
      {bus||s==='aircraft'?<Apron t={t}/>:<Hall t={t} b={b}/>}
    </Canvas>
    <header><strong>{b.origin} · Nhà ga</strong><button onClick={close}>Ra khỏi ga</button></header>
    <section>
      {s==='board'?<>
        <b>Bảng chuyến · {b.origin}</b>
        <p>ĐẾN　{b.inbound} · Từ {b.other} · {b.status} · Băng {b.belt}</p>
        <p>ĐI　{b.outbound} · Đến {b.other} · Cửa {b.gate} · Khởi hành sau {seconds(b.departure-now)} giây</p>
        <nav>{button('depart','Ga đi · Lấy vé thử')}{button('arrive','Ga đến · Nhận hành lý')}</nav>
        <p>Thử quy trình tại ga, không trừ tiền hoặc chuyển thành phố.</p>
        <details><summary>4 ca mặt đất · Bắc Thành</summary>
          {groundBoard(now).map(job=><p key={job.kind}>{job.name} · {job.route} · {job.service} · {job.status}</p>)}
        </details>
      </>:<>
        <b>{code} · {t.bags} kiện · {['inbound','belt','complete'].includes(s)?'Băng '+b.belt:'Cửa '+b.gate+' → '+b.stand}</b>
        {missed(t,now)?<p>Đã đóng cửa. Lấy vé lượt sau tại bảng chuyến.</p>:<>
          {s==='counter'&&<><p>Quầy 01 · Chọn số kiện ký gửi. Đóng cửa sau {seconds(t.slot-now)} giây.</p>
            <nav>{[0,1,2].map(n=>button('bags:'+n,n?n+' kiện':'Không ký gửi'))}</nav></>}
          {s==='security'&&<><p>Soát vé · Chọn đúng mã trên thẻ lên máy bay.</p>
            {[code,b.inbound+code.slice(5)].sort().map(k=>button(k,k))}</>}
          {s==='lounge'&&<><p>Phòng chờ · {wait?'Mở cửa sau '+wait+' giây':'Đang mời lên xe · Còn '+seconds(t.slot-now)+' giây'}</p>
            {['A1','H1'].map(k=>button(k,'Cửa '+k,!!wait))}</>}
          {s==='gate'&&button('bus','Lên xe buýt sân đỗ')}
          {bus&&<><progress value={busProgress(t,now)} max={1}/>{button('exit',s==='inbound'?'Vào ga đến':'Xuống tại máy bay',busProgress(t,now)<1)}</>}
          {s==='aircraft'&&<><p>Đã đến vị trí đỗ {b.stand}. Kết thúc mô phỏng ga đi.</p>{button('arrive','Thử ga đến với cùng số kiện')}</>}
          {s==='belt'&&<><p>Đối chiếu mã vé · Đã nhận {t.claimed.length}/{t.bags}</p>
            {[...tags(t),b.outbound+code.slice(5)+'-1'].sort().map(k=>button(k,k,t.claimed.includes(k)))}</>}
          {s==='complete'&&<p>Đã nhận đủ {t.bags} kiện · Lối ra sảnh đón</p>}
        </>}
        {button('reset','Về bảng chuyến')}
      </>}
      {error&&<p role="alert">{error}</p>}
    </section>
  </main>;
}
