import {readPlan} from './game/itinerary.js';
import {railDoor,railOrigin} from './game/rail-journey.js';
import {parkingKey} from './game/city-trips.js';
import React,{useState,useEffect} from 'react';
import {supabase} from './account.jsx';
import {money} from './game/career.js';
import {stations} from './game/intercity-rail.js';
import {arrival,capacity,cutoff,departure,liveTicket,parseRail,slotList,trainCode} from './game/rail-tickets.js';
import './rail-station.css';

const RailHall=React.lazy(()=>import('./rail-hall.jsx'));
const name=i=>stations[i].name;
const clock=ms=>new Date(ms).toLocaleTimeString('vi-VN',{hour12:false,timeZone:'Asia/Ho_Chi_Minh'});
const door=railDoor;
const platform=t=>t.platform??(t.from===1&&t.to<t.from?2:1);
const description=t=>name(t.from)+' → '+name(t.to);
const berth=t=>(t.coach===1?'Ghế ':'Giường ')+t.seat+(t.count?'–'+(t.seat+t.count-1):'');
function Hall({from,t,site,navigate,taxi,car,counter}){
  const [start,setStart]=useState(0),[step,move]=useState(0);
  const [three,show]=useState(false);
  const [parked,park]=useState(from===0?car.railParking:null);
  const valid=t?.paid&&t.from===from;
  const end=valid?({'1A':48,'1B':115,'2A':190,'2B':257})[door(t)]:150;
  const nodes=[[52+start*98,178],[150,135],[150,93],[150,61],[end,61]];
  const labels=[['Trạm buýt','Bãi xe','Đón taxi'][start],'Sảnh ga','Lối qua sân ga','Sân ga '+(valid?platform(t):'chờ'),'Cửa toa '+(valid?door(t):'')];
  const [x,y]=nodes[step];
  const dx=valid?({'1A':-8,'1B':-3,'2A':3,'2B':8})[door(t)]:0;
  const target=[[(start-1)*8,9.4],[0,3.7],[0,-1],[0,-5.5],[dx,-5.5]][step];
  const near=site?.parking&&Math.abs(car.x-site.parking.x)<2.8&&Math.abs(car.z-site.parking.z)<5&&Math.abs(car.speed)<.1;
  return <>
    <button onClick={()=>show(!three)}>{three?'Xem sơ đồ':'Tham quan 3D'}</button>
    {three?<div className="rs-room"><React.Suspense fallback="Đang mở sảnh…"><RailHall station={name(from)} target={target} door={dx} platform={valid?platform(t):1}/></React.Suspense></div>:<svg viewBox="0 0 300 200" aria-label="Sơ đồ đi bộ tại nhà ga">
      <rect width="300" height="200" rx="9" fill="#deebe3"/>
      {[0,1].map(i=><g key={i}>
        <rect x={i*143+10} y="6" width="137" height="34" rx="7" fill={i?'#844033':'#175d70'}/>
        <text x={i*143+79} y="27" fill="white">Toa {i+1} · {i?'Giường':'Ghế'}</text>
      </g>)}
      <path d="M0 51H300V75H0Z M12 110H288V153H12Z" fill="#fff8db"/>
      <path d="M0 163H300V200H0Z" fill="#bacdc8"/>
      <path d={'M'+nodes.slice(0,valid?5:4).map(n=>n.join(' ')).join(' L')} stroke="#197562" strokeDasharray="4 3" strokeWidth="3" fill="none"/>
      {[48,115,190,257].map((n,i)=><text key={i} x={n} y="50">{['1A','1B','2A','2B'][i]}</text>)}
      <text x="67" y="97">Lối qua</text><text x="69" y="135">Quầy vé</text><text x="219" y="135">Sảnh ga</text>
      {['Buýt','Gửi xe','Taxi'].map((s,i)=><text key={i} x={52+98*i} y="194">{s}</text>)}
      <circle cx={x} cy={y} r="6" fill="#c04e23" stroke="white" strokeWidth="2" style={{transition:'cx .35s,cy .35s'}}/>
    </svg>}
    <div className="rs-actions">{['Trạm buýt','Gửi xe','Đón taxi'].map((s,i)=><button key={s} aria-pressed={start===i} onClick={()=>{move(0);setStart(i)}}>{s}</button>)}</div>
    {start===1&&from===0&&<>{site?.parking&&<button onClick={()=>navigate({...site.parking,label:site.parking.name})}>GPS bãi gửi xe</button>}
    {near||parked?<button onClick={()=>{
      car.railParking=parked?null:{x:car.x,z:car.z,label:'Bãi xe ga Bắc Thành',parked:true};park(car.railParking);
    }}>{parked?'Bỏ dấu xe đã gửi':'Lưu vị trí xe tại ga'}</button>:<small>Dừng xe trong ô P tại ga Bắc Thành để lưu vị trí.</small>}
    {parked&&navigate&&<button onClick={()=>navigate(parked)}>Tìm xe đã gửi</button>}</>}
    {start===1&&from!==0&&<small>Bãi xe ở lối vào giữa, đối diện sảnh ga.</small>}
    {start===2&&taxi&&<button onClick={taxi}>Gọi taxi tại ga Bắc Thành</button>}
    {site&&<button onClick={()=>navigate(site.stop)}>GPS đến ga Bắc Thành</button>}
    <b>{labels[step]}{valid&&step!==4?' · '+trainCode(t.slot,t.from,t.to)+' · Cửa '+door(t):''}</b>
    {step<(valid?4:1)?<button onClick={()=>move(step+1)}>Đi đến {labels[step+1]}</button>:valid?<small>Đã tới cửa toa · {berth(t)}</small>:<button onClick={counter}>Đến quầy vé</button>}
  </>;
}
function Booking({initial,profile,act,busy,online,from,to,setTo,now,t,done}){
  const slots=slotList(now,from);
  const [slot,choose]=useState(initial||slots.find(s=>departure(s,from)>now+45000)),[coach,setCoach]=useState(t?.coach??1),[seat,pick]=useState(null);
  const [taken,load]=useState(null),[error,warn]=useState('');
  const [count,size]=useState(t?.count??1);
  const key=[from,to,coach,seat,slot].join(':')+(count>1?':'+count:'');
  const valid=slots.includes(slot);
  const selection=valid&&seat&&seat+count-1<=capacity(coach)?parseRail(key,now):null;
  const same=t&&t.slot===slot&&t.seat===seat&&t.coach===coach;
  useEffect(()=>{
    pick(null);load(null);warn('');
    if(!online||!valid)return;
    let active=true;
    async function refresh(){
      try{
        const {data,error}=await supabase.rpc('vdo_rail_taken',{p_slot:slot,p_from:from,p_to:to,p_coach:coach});
        if(active)load(error?false:data);
      }catch{if(active)load(false)}
    }
    refresh();const id=setInterval(refresh,5000);
    return ()=>{active=false;clearInterval(id)};
  },[slot,from,to,coach,online,valid]);
  const occupied=online&&Array.isArray(taken)?taken:[];
  const blocked=i=>i+count-1>capacity(coach)||occupied.some(n=>n>=i&&n<i+count);
  const ready=!online||Array.isArray(taken);
  const delta=(selection?.fare??0)-(t?.fare??0);
  return <>
    <label>Nhóm ghế liền nhau<select disabled={!!t} value={count} onChange={e=>{size(+e.target.value);pick(null)}}>{[1,2,3,4].map(i=><option key={i} value={i}>{i} người</option>)}</select></label>
    <label>Ga xuống<select disabled={!!t} value={to} onChange={e=>setTo(+e.target.value)}>
      {stations.map((s,i)=>i!==from&&<option key={i} value={i}>{s.name}</option>)}
    </select></label>
    <label>Giờ đi · Việt Nam<select value={valid?slot:''} onChange={e=>choose(+e.target.value)}>
      {!valid&&<option value="" disabled>Chọn giờ khác</option>}
      {slots.map(s=><option key={s} value={s}>{clock(departure(s,from))} · {trainCode(s,from,to)} → {clock(arrival({slot:s,to}))}</option>)}
    </select></label>
    <div className="rs-actions">{[1,2].map(i=><button key={i} aria-pressed={coach===i} onClick={()=>setCoach(i)}>Toa {i} · {i===1?'Ghế':'Giường'}</button>)}</div>
    <b>{ready?(capacity(coach)-occupied.length)+' chỗ trống':taken===false?'Không lấy được chỗ trống':'Đang kiểm tra…'} · {money(count*Math.abs(to-from)*(coach===1?3000:5000))}</b>
    <div className="rs-seats">{Array.from({length:capacity(coach)},(_,i)=><button key={i} disabled={!valid||!ready||blocked(i+1)} aria-pressed={!!seat&&i+1>=seat&&i+1<seat+count} onClick={()=>pick(i+1)}>{i+1}</button>)}</div>
    <small>Giữ tối đa 60 giây. Đổi cùng chặng theo chênh lệch giá hoặc hoàn 100% đến trước giờ đi 15 giây.</small>
    {error&&<span role="alert">{error}</span>}
    <button disabled={busy||!ready||!selection||same||blocked(seat)||delta>profile.balance} onClick={async()=>{
      if(await act(t?'rail_change':'rail_hold',key))done();
      else warn('Không giữ được chỗ. Kiểm tra lại số dư, giờ đi và ghế trống.');
    }}>{t?'Xác nhận đổi':'Giữ chỗ'}{selection?' · '+(delta<0?'Hoàn ':'')+money(Math.abs(delta)):''}</button>
  </>;
}
export default function RailStation({owner,profile,act,busy,online,site,navigate,taxi,car,coast,back}){
  const [now,tick]=useState(Date.now),[tab,open]=useState('hall');
  const saved=profile.driver_life?.rail,notice=profile.driver_life?.railNotice;
  const t=liveTicket(saved,now)&&saved.from===0&&saved.slot===notice?.slot?{...saved,platform:2}:liveTicket(saved,now);
  const [from,setFrom]=useState(t?.from??railOrigin(profile.driver_life??{})),[to,setTo]=useState(t?.to??(coast?0:2));
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),500);return ()=>clearInterval(timer)},[]);
  const [plan]=useState(()=>readPlan(owner));
  const planned=plan?.rail&&from!==1&&plan.legs.find(l=>l.id===(from?'railBack':'rail'))?.begin;
  const can=t&&now+cutoff<t.depart;
  const check=t?.paid&&now<t.depart&&(railOrigin(profile.driver_life)!==t.from?
    <small>Đến {name(t.from)} để soát vé.</small>:car.onFoot?.bike||car.taxiPickup||Math.abs(car.speed??0)>.05?
    <small>Hãy dừng xe, kết thúc taxi và dựng xe hai bánh trước khi lên tàu.</small>:
    <button disabled={busy} onClick={()=>act('rail_check',[t.id,door(t),parkingKey(car)].join('|'))}>Soát vé · Lên tàu</button>);
  return <div className="rs">
    {back&&<button onClick={back}>← Sơ đồ tuyến</button>}
    <strong>Ga {name(from)} · {money(profile.balance)}</strong>
    <div className="rs-actions">{['Sảnh ga','Bảng giờ','Quầy vé'].map((s,i)=><button key={s} aria-pressed={tab===['hall','times','book'][i]} onClick={()=>open(['hall','times','book'][i])}>{s}</button>)}</div>
    {!t&&<label>Ga lên<select value={from} onChange={e=>{const i=+e.target.value;setFrom(i);if(to===i)setTo(i===0?2:0)}}>
      {stations.map((s,i)=><option key={i} value={i}>{s.name}</option>)}
    </select></label>}
    {tab==='hall'?<><Hall key={from+'-'+t?.id} {...{from,t,site:from===0&&site,navigate,taxi:from===0&&taxi,car}} counter={()=>open('book')}/>{check}</>:tab==='times'?<>
      <small>Giờ Việt Nam · Lịch bán vé theo thời gian thực</small>
      {slotList(now,from).slice(0,3).map(slot=>stations.map((s,i)=>i!==from&&<button key={slot+':'+i} onClick={()=>{setTo(i);open('book:'+slot)}} disabled={!!t}>
        {clock(departure(slot,from))} · {trainCode(slot,from,i)} → {s.name} · Sân {platform({from,to:i,platform:!from&&notice?.slot===slot?2:null})}{!from&&notice?.slot===slot&&' · Vào trễ 10 giây'}</button>))}
    </>:t&&tab!=='change'?<>
      <strong>{description(t)} · {trainCode(t.slot,t.from,t.to)}</strong>
      <b>{clock(t.depart)} · Sân {platform(t)} · Cửa {door(t)}</b>
      <span>{berth(t)} · {money(t.fare)}</span>
      {t.paid?<><b>{now<t.depart?'Đã thanh toán':'Đã khởi hành'}</b>
        {now>=t.depart&&<button disabled={busy} onClick={()=>act('rail_missed',t.id)}>Lỡ chuyến · Bỏ vé không hoàn tiền và chọn giờ mới</button>}
        <button onClick={()=>open('hall')}>Dẫn tới cửa toa</button>{check}
        <button disabled={busy||!can} onClick={()=>open('change')}>Đổi vé</button></>:<>
        <b>Giữ chỗ còn {Math.ceil((t.until-now)/1000)} giây</b>
        <button disabled={busy||profile.balance<t.fare} onClick={()=>act('rail_pay',t.id)}>Thanh toán</button></>}
      <button disabled={busy||!can} onClick={()=>act('rail_cancel',t.id)}>{t.paid?'Hoàn vé · '+money(t.fare):'Hủy giữ chỗ'}</button>
      <small>Đổi cùng chặng hoặc hoàn 100% trước {clock(t.depart-cutoff)}.</small>
    </>:<>
      {saved&&!t&&<small>{saved.paid?'Chuyến trước đã kết thúc':'Đã hết hạn giữ chỗ'}</small>}
      {planned&&<small>{planned<=now+cutoff?'Lỡ nối chuyến · Chọn giờ mới bên dưới':'Giờ nối chuyến dự kiến '+clock(planned)}</small>}
      <Booking key={tab+':'+from+':'+t?.id} initial={Number(tab.split(':')[1])||(slotList(now,from).includes(planned)?planned:null)} {...{profile,act,busy,online,from,to,setTo,now,t}} done={()=>open('book')}/>
    </>}
  </div>;
}
