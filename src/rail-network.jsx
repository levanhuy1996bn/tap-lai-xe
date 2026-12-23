import React,{useState,useEffect} from 'react';
import {manifest,metroStops,metroTimes,nearbyMetro} from './game/rail-network.js';
import {parkingKey} from './game/city-trips.js';
import {trainCode} from './game/rail-tickets.js';
import './rail-journey.css';

const clock=t=>new Date(t).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour12:false});
function MapLine({position}){
  return <svg viewBox="0 0 340 74" width="100%" aria-label="Tuyến M1">
    <path d="M50 30H290" stroke="#28b893" strokeWidth="6"/>
    {metroStops.map(({name},i)=><g key={name}><circle cx={50+120*i} cy="30" r="7" fill="#fff" stroke="#128167" strokeWidth="3"/>
      <text x={50+120*i} y="60" fontSize="11" textAnchor="middle" fill="currentColor">{name}</text></g>)}
    {position>=0&&<rect x={38+position*120} y="9" width="24" height="16" rx="4" fill="#ffb545"/>}
  </svg>;
}
export function NetworkMenu({profile,car,act,busy,navigate,transfer}){
  const [show,toggle]=useState(false),[dest,select]=useState(2);
  const l=profile.driver_life??{},from=nearbyMetro(car),to=from===dest?0:dest;
  const now=Date.now(),{depart,last}=metroTimes(now,from,to);
  const notice=l.railNotice;
  return <>
    {notice?.slot>now&&<b>{trainCode(notice.slot,0,2)} · {clock(notice.slot)} · Đổi sang sân 2 · Tàu vào trễ 10 giây, giữ giờ đi</b>}
    <button onClick={()=>toggle(!show)}>Metro Bắc Thành · M1</button>
    {show&&<>
      <MapLine position={from}/>
      <b>Thẻ M1 · Còn {l.passes||0} lượt</b>
      {!l.passes&&<button disabled={busy||profile.balance<3000} onClick={()=>act('rail_metro','buy')}>Mua 3 lượt · 3.000 ₫</button>}
      {from<0?metroStops.map(s=><button key={s.name} onClick={()=>navigate({...s,label:s.name})}>GPS · {s.name}</button>):<>
        {from===2&&<button onClick={transfer}>Cửa chuyển tuyến · Tàu liên tỉnh</button>}
        <label>Ga đến <select value={to} onChange={e=>select(+e.target.value)}>{metroStops.map((s,i)=>i!==from&&<option key={i} value={i}>{s.name}</option>)}</select></label>
        <small>Khởi hành {clock(depart)} · Chuyến cuối {clock(last)} · Giờ Việt Nam</small>
        {car.onFoot?.bike||car.taxiPickup||Math.abs(car.speed)>.05?<small>Dừng và dựng xe trước khi qua cổng.</small>:depart>now+33000?<small>Ngoài giờ chạy · Mở lại lúc 05:00</small>:
          <button disabled={busy||!l.passes} onClick={()=>act('rail_metro',['go',from,to,depart,parkingKey(car)].join('|'))}>Quét thẻ · {metroStops[to].name}</button>}
      </>}
    </>}
    {['chief','dispatch'].map((role,i)=><button key={role} disabled={busy||!!profile.active} onClick={()=>act('rail_staff',role)}>{i?'Ca điều độ ga':'Ca trưởng tàu'}</button>)}
  </>;
}
export default function Network({profile,act,busy,error}){
  const [now,tick]=useState(Date.now);
  useEffect(()=>{const t=setInterval(()=>tick(Date.now()),150);return ()=>clearInterval(t)},[]);
  const {metroRide:r,railStaff:s,railNotice:n}=profile.driver_life;
  const pos=r&&r.from+Math.sign(r.to-r.from)*Math.max(0,Math.min(now,r.arrival)-r.depart)/7000;
  const dispatch=s?.role==='dispatch',counts=s&&manifest(s.slot);
  const value=s&&(s.stage?counts.on:counts.off);
  const send=k=>act('rail_staff',k);
  return <main className="shell"><section className="rail-board" style={{maxWidth:520,margin:'auto',padding:20,background:'#123846',color:'white'}}>
    {r?<><h2>M1 · {metroStops[r.to].name}</h2><MapLine position={pos}/>
      {now<r.arrival?<p>{now<r.depart?'Khởi hành sau ':'Đến ga sau '}{Math.ceil(((now<r.depart?r.depart:r.arrival)-now)/1000)} giây</p>:
        <button disabled={busy} onClick={()=>act('rail_metro','exit')}>Ra cổng · {metroStops[r.to].name}</button>}</>:<>
      <h2>{dispatch?'Điều độ Bắc Thành':'Trưởng tàu'} · {trainCode(s.slot,0,2)}</h2>
      <b>{clock(s.slot)} · Sân {(dispatch&&s.stage||n?.slot===s.slot)?2:1} · {Math.max(0,Math.ceil((s.slot-now)/1000))} giây</b>
      {now>=s.slot?<p>Đã hết giờ làm thủ tục.</p>:s.stage===2?<button disabled={busy||now<s.start+5000} onClick={()=>send(dispatch?'publish':'close')}>{dispatch?'Phát thông báo đổi sân và trễ':'Xác nhận đóng cửa'} · +1.500 ₫</button>:
        dispatch?<button disabled={busy} onClick={()=>send(s.stage?'delay':'platform')}>{s.stage?'Ghi nhận tàu vào trễ 10 giây':'Sân 1 bận · Chuyển sang sân 2'}</button>:
        <><p>Danh sách · {counts.off} xuống, {counts.on} lên. Xác nhận số khách {s.stage?'lên':'xuống'}.</p>
          <div className="rj-buttons">{[value-1,value,value+1].sort((a,b)=>a%3-b%3).map(i=><button disabled={busy} key={i} onClick={()=>send((s.stage?'on':'off')+i)}>{i} khách</button>)}</div></>}
      <button disabled={busy} onClick={()=>send('quit')}>Rời ca</button></>}
    {error&&<p role="alert">{error}</p>}
  </section></main>;
}
