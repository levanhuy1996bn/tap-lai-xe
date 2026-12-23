import React,{useEffect,useState} from 'react';
import {dispatch,railTime,stations,boundaries,siding} from './game/intercity-rail.js';
import {trainState} from './game/railway.js';
import './rail-board.css';
import {NetworkMenu} from './rail-network.jsx';

const View=React.lazy(()=>import('./rail-view.jsx'));
const x=s=>12+(s+100)*.4;
const Station=React.lazy(()=>import('./rail-station.jsx'));
export default function RailBoard(props){
  const {car,site,navigate}=props;
  const [hall,open]=useState(!!props.enterHall);
  const [view,setView]=useState(null);
  const [,tick]=useState(0);
  useEffect(()=>{
    const timer=setInterval(()=>tick(i=>i+1),180);
    return ()=>clearInterval(timer);
  },[]);
  if(hall)return <React.Suspense fallback="Đang mở ga…"><Station {...props} back={()=>open(false)}/></React.Suspense>;
  const {trains,sections,switches}=dispatch(railTime(car));
  const gate=trainState(car);
  return <div className="rail-board">
    <strong>Bắc Thành · Đồng An · Hải Minh</strong>
    {props.profile&&<button onClick={()=>{setView(null);open(true)}}>Sảnh ga và vé tàu</button>}
    {props.profile&&!props.coast&&<NetworkMenu {...props} transfer={()=>open(true)}/>}
    {props.profile&&!props.coast&&<button disabled={props.busy||!!props.profile.active||!!props.profile.driver_life?.parking||props.profile.driver_life?.rail?.depart>Date.now()} onClick={()=>props.act('rail_shift','BT')}>Nhận ca lái tàu</button>}
    {props.profile?.driver_life?.railResult&&<small>Ca gần nhất · {props.profile.driver_life.railResult.score}/100 · {props.profile.driver_life.railResult.pay.toLocaleString('vi-VN')} ₫</small>}
    <svg viewBox="0 0 328 107" role="img" aria-label="Tuyến liên tỉnh và đường tránh Đồng An">
      <rect x={x(86)} y="24" width="27" height="65" fill="#236787"/>
      <rect x={x(414)} y="24" width="26" height="65" fill="#564e42"/>
      {boundaries.map(s=><path key={s} d={'M'+x(s)+' 21v72'} stroke="#b5cfc1" strokeDasharray="3 3"/>)}
      <path d="M12 45H316 M128 45L144 71H216L232 45" fill="none" stroke="#b3ccc6" strokeWidth="3"/>
      {stations.map((p,i)=><g key={p.name}>
        <circle cx={x(p.s)} cy="45" r="5" fill="white"/>
        <text x={[6,164,322][i]} y="15" textAnchor={['start','middle','end'][i]}>{p.name}</text>
      </g>)}
      {switches.map(p=><path key={p.s} stroke="#ffdc74" strokeWidth="4" d={'M'+x(p.s)+' 45l'+(p.s<280?8:-8)+' '+(p.branch?13:0)}/>)}
      {trains.map(p=><g key={p.id} transform={'translate('+x(p.s)+' '+(45+p.branch*26*siding(p.s)/6)+')'}>
        <path d="M-7 -5H3L9 0L3 5H-7Z" fill={p.id==='BT01'?'#ffbb52':'#62e4ff'} transform={'scale('+p.dir+' 1)'}/>
        <text y={p.branch?18:-10} textAnchor={p.s<0?"start":p.s>560?"end":"middle"}>{p.id}</text>
      </g>)}
      <text x="97" y="101" textAnchor="middle">Cầu</text><text x="230" y="101" textAnchor="middle">Hầm</text>
    </svg>
    <div className="rail-blocks">{sections.map(b=><span key={b.name} data-busy={!!b.owner}>{b.name}<br/>{b.owner??'Trống'}</span>)}</div>
    <small>Ghi Tây / Đông · {switches.map(p=>(p.branch?'Tránh':'Chính')+(p.locked?' (khóa)':'')).join(' / ')}</small>
    <small>Barie · {gate.down>.98?'Đã hạ':gate.warning?'Cảnh báo':'Mở'} · Tàu qua giờ chẵn</small>
    <div className="rail-views">
      {trains.map((p,i)=><button key={p.id} aria-pressed={view===i} onClick={()=>setView(i)}>{p.id} · {p.zone}</button>)}
      <button aria-pressed={view===2} onClick={()=>setView(2)}>Xem ga giữa</button>
    </div>
    {view!==null&&<><div className="rail-view"><React.Suspense fallback="Đang mở camera…"><View car={car} view={view}/></React.Suspense></div>
      <button onClick={()=>setView(null)}>Tắt camera</button></>}
    {site&&<button onClick={()=>navigate(site.stop)}>GPS đến ga Bắc Thành</button>}
    <small>Nét đứt là ranh giới tải vùng.</small>
  </div>;
}
