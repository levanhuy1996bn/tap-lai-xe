import {useStopChime} from './use-stop-chime.js';
import {supabase} from './account.jsx';
import Itinerary from './itinerary.jsx';
import {coachStage,coachSeat,intercity,intermediate,stopWindow,serviceName,nextCoach} from './game/coach.js';
import {CoachScene,Timetable} from './coach.jsx';
import React,{useEffect,useState} from 'react';
import {coastStop} from './game/hai-minh.js';
import {gap,nearStop,parkingKey,quote,stops} from './game/city-trips.js';
import {airFare} from './game/air-passenger.js';
import {money} from './game/career.js';
import './city-trips.css';

const TravelParty=React.lazy(()=>import('./travel-party.jsx'));
const departureLabel=ms=>new Date(ms).toLocaleString('vi-VN',{hour12:false});
function Departure({value,choose,ticket,change,busy}){
  const [base,reset]=useState(()=>nextCoach(Date.now()));
  const [now,tick]=useState(Date.now);
  useEffect(()=>{
    const interval=setInterval(()=>tick(Date.now()),1000);
    return ()=>clearInterval(interval);
  },[]);
  const options=[...new Set([10,20,30,60,120,300,600,1800,3600].map(seconds=>base+seconds*1000).concat(value?[value]:[]))].sort((a,b)=>a-b);
  return <div className="coach-table">
    <label>Giờ xe<select aria-label="Giờ xe" value={value} onChange={e=>choose(+e.target.value)}>
      <option value={0}>{ticket?'Chọn giờ mới':'Linh hoạt · Chuyến kế khi lên xe'}</option>
      {options.map(ms=><option key={ms} value={ms} disabled={ms<=now}>{departureLabel(ms)}</option>)}
    </select></label>
    <button type="button" onClick={()=>{reset(nextCoach(Date.now()));choose(0)}}>Làm mới giờ xe</button>
    {ticket&&<button disabled={busy||!value||value<=now||value===ticket.scheduled} onClick={change}>Đổi giờ miễn phí</button>}
    {ticket?.scheduled<=now?<small>Đã lỡ chuyến. Đổi giờ hoặc hủy vé để nhận lại tiền.</small>:
      <small>Giờ trên thiết bị. Chỉ giữ ghế theo giờ cố định. Có thể đổi hoặc hủy trước khi lên xe.</small>}
  </div>;
}
function TripDetails({ticket:t}){
  return <div className="trip-slip">
    <small>{serviceName(t)}　·　{coachSeat(t.seat)}　·　{t.bags} KIỆN</small>
    <strong>{stops[t.from].name} → {stops[t.to].name}</strong>
    {t.scheduled&&<span>Xuất bến · {departureLabel(t.scheduled)}</span>}
    <span>{t.seconds} giây · {money(t.fare)}</span>
  </div>;
}

export function Passenger({ticket,busy,error,act}){
  const [now,tick]=useState(Date.now);
  useEffect(()=>{
    const timer=setInterval(()=>tick(Date.now()),250);
    return ()=>clearInterval(timer);
  },[]);
  const left=Math.max(0,Math.ceil((ticket.until-now)/1000));
  const stage=coachStage(ticket,now);
  const rest=ticket.status==='resting';
  const mid=intermediate(ticket);
  const windowOpen=stopWindow(ticket,now);
  const via=mid==='rest'?'Bến Gió':stops[mid]?.name;
  const [sound,enable]=useState(true);
  const at=stage==='arrival'?stops[ticket.to].name:windowOpen?via:null;
  const before=mid!=null&&!ticket.resumed&&left>ticket.seconds/2;
  const next=before?via:stops[ticket.to].name;
  const message=rest?'Đã xuống trạm Bến Gió. Vé vẫn còn hiệu lực.':at?'Đã đến '+at:stage==='platform'?'Chờ xuất bến tại sân A':'Trạm kế tiếp, '+next;
  useStopChime(message,sound);
  return <main className="trip-cabin"><section>
    <small>VIỆT NAM LIFE　/　HÀNH KHÁCH</small>
    <h1>{stage==='platform'?'Sân A · Chờ xuất bến':stage==='rest'?'Trạm nghỉ Bến Gió':left?'Đang trên xe':'Đã đến '+stops[ticket.to].name}</h1>
    <CoachScene stopped={windowOpen} ticket={ticket} stage={stage}/>
    <div className="coach-announcement"><span role="status">{message}</span>
      <button onClick={()=>enable(!sound)}>{sound?'Tắt chuông báo trạm':'Bật chuông báo trạm'}</button>
    </div>
    <TripDetails ticket={ticket}/>
    {intercity(ticket)&&<p>{stage==='arrival'?'Nhận lại': 'Khoang dưới xe ·'} {ticket.bags} kiện · {ticket.id.slice(0,6)}</p>}
    <progress aria-label="Hành trình" max={ticket.seconds} value={Math.max(0,ticket.seconds-left)}/>
    {windowOpen&&!rest&&<button className="button" disabled={busy}
      onClick={()=>act('trip_mid',ticket.id)}>Xuống tại {via}</button>}
    {rest?<button className="button" disabled={busy} onClick={()=>act('trip_resume',ticket.id)}>Lên lại xe · Tiếp tục</button>:left?<p>{stage==='platform'?'Xuất bến sau '+(left-ticket.seconds):stage==='rest'?'Tiếp tục sau '+(left-9):'Còn '+left} giây</p>:<button className="button" disabled={busy}
      onClick={()=>act('trip_arrive',ticket.id)}>Xuống xe</button>}
    {error&&<p role="alert">{error}</p>}
  </section></main>;
}

export function CityTrips({owner,profile,car,act,busy,directions,close,counter}){
  const [group,showGroup]=useState(false);
  const airRef=React.useRef();
  const person=car.onFoot;
  const coast=profile.driver_life?.arrival===coastStop;
  const current=nearStop(person??car,coast);
  const {ticket,parking}=profile.driver_life??{};
  // Arrival can be restored before the avatar. Keep the paid return route independent of GPS.
  const [from,start]=useState(coast?coastStop:Math.max(0,current));
  const [to,end]=useState(coast?profile.driver_life.visit.back:current===1?0:1);
  const [service,line]=useState('local');
  const [seat,sit]=useState(1);
  const [schedule,choose]=useState(0);
  const [sleeper,berth]=useState(false);
  const [bags,pack]=useState(0);
  const [note,notify]=useState('');
  const route=quote(from,to,service);
  const slot=seat+(intercity(route)&&sleeper?4:0);
  const [x,z]=parking?.pose.split(':').map(Number)??[];
  const point=parking?.pose==='none'?null:{x,z};
  const book=async()=>{
    const fixed=intercity(route)&&schedule;
    if(fixed&&schedule<=Date.now())return notify('Giờ đã qua. Làm mới giờ xe trước khi đặt.');
    if(await act('trip_book',(route.service?route.service+':':'')+[from,to,slot,bags].join(':')+(fixed?'@'+schedule:''))){
      notify('Đã giữ chỗ và lưu vé.');choose(0);
    }
  };
  const board=async()=>{
    if(await act('trip_board',parkingKey(car)))close();
  };
  const options=stops.map((s,i)=><option key={i} value={i}>{s.name}</option>);
  return <section className="trip-form">
    <h3>{counter?'Quầy vé · '+stops[current]?.name:'Xe khách'}</h3>
    <span>Ví · {money(profile.balance)}</span>
    {owner&&supabase?<button className="mobile-primary" disabled={busy} onClick={()=>showGroup(true)}>Du lịch cùng bạn</button>:<small>Đăng nhập để du lịch cùng bạn online.</small>}
    {group&&<React.Suspense fallback={<p>Mở nhóm…</p>}><TravelParty client={supabase} owner={owner} close={()=>showGroup(false)}/></React.Suspense>}
    <Itinerary {...{owner,profile}} origin={from} apply={plan=>{
      if(!coast&&counter&&current!==plan.origin){notify('Đến quầy '+stops[plan.origin].name+' để dùng lịch.');return}
      start(coast?3:plan.origin);end(coast?profile.driver_life.visit.back:3);
      line('local');sit(1);berth(false);pack(0);
      const planned=(coast?plan.legs.at(-1):plan.legs[0]).begin;
      choose(!plan.air&&planned>Date.now()?planned:0);
      const airPanel=airRef.current;
      if(airPanel)airPanel.open=plan.air;
      notify(plan.air?'Mở mục Máy bay để gọi taxi.':'Đã chọn tuyến xe khách. Kiểm tra rồi giữ chỗ.');
    }}/>
    {!ticket&&!profile.active&&<details ref={airRef}>
      <summary>Máy bay · {coast?'Về Bắc Thành':'Đi Hải Minh'}</summary>
      <p>{coast?'Khứ hồi đã gồm vé về':money(airFare)+' khứ hồi'} · Gồm taxi sân bay và xe đón tại ga đến.</p>
      {coast&&profile.driver_life.visit.locker?<p>Nhận lại hành lý tại Bến Ngọc Mall trước khi bay.</p>:
        current<0?<button onClick={()=>directions(stops[from])}>GPS đến điểm gọi taxi · {stops[from].name}</button>:
        !person||person.bike?<p>Xuống xe hoặc dựng xe tại bến để gọi taxi.</p>:
        !coast&&profile.balance<airFare?<p>Không đủ tiền vé.</p>:
        <button className="mobile-primary" disabled={busy||!!car.taxiPickup} onClick={async()=>{
          if(await act('air_trip','taxi:'+parkingKey(car)))close();
        }}>Gọi taxi ra sân bay</button>}
    </details>}
    {note&&<p role="status">{note}</p>}
    {parking&&!coast&&<>
      <p>Điểm về · {stops[parking.origin].name}</p>
      {point&&<button className="mobile-back" onClick={()=>directions(point)}>GPS đến xe gửi · {Math.round(gap(person??car,point))} m</button>}
      {!ticket&&(!point||gap(person,point)<=4)&&<button className="mobile-primary" disabled={busy}
        onClick={async()=>{if(await act('trip_collect','return'))close()}}>{point?'Nhận lại xe':'Kết thúc hành trình'}</button>}
    </>}
    {ticket?<>
      <TripDetails ticket={ticket}/>
      {intercity(ticket)&&ticket.status==='booked'&&<Departure value={schedule} choose={choose} ticket={ticket} busy={busy} change={async()=>{
        if(await act('trip_change',ticket.id+'@'+schedule)){choose(0);notify('Đã đổi giờ, giữ nguyên ghế và số dư.')}
      }}/>}
      <small>Vé đã lưu · {ticket.id.slice(0,8)}</small>
      {current!==ticket.from?<button className="mobile-back" onClick={()=>directions(stops[ticket.from])}>GPS đến điểm đón</button>:
        !person||person.bike?<p>Dừng và xuống xe hoặc dựng xe tại quầy trước khi lên xe khách.</p>:
        <button className="mobile-primary" disabled={busy||!!profile.active} onClick={board}>Lên xe khách</button>}
      <button className="mobile-back" disabled={busy} onClick={async()=>{
        if(await act('trip_cancel',ticket.id)){choose(0);notify('Đã hoàn '+money(ticket.fare)+' vào ví.')}
      }}>Hủy vé · Hoàn {money(ticket.fare)}</button>
    </>:profile.active?<p>Hoàn thành công việc trước khi đặt vé.</p>:<>
      <label>Điểm đi<select disabled={counter||coast} value={from} onChange={e=>{
        const i=Number(e.target.value);if(i===to)end(from);start(i);
      }}>{coast?options:options.slice(0,3)}</select></label>
      <label>Điểm đến<select aria-label="Điểm đến" disabled={coast} value={to} onChange={e=>end(Number(e.target.value))}>{options.filter((_,i)=>i!==from)}</select></label>
      {!intercity(route)&&<label>Dịch vụ<select aria-label="Dịch vụ" value={service} onChange={e=>line(e.target.value)}>
        <option value="local">Xe khách nội đô</option><option value="bus">Xe buýt 01</option><option value="van">Xe trung chuyển</option>
      </select></label>}
      {intermediate(route)!=null&&<small>Trạm giữa · {intercity(route)?'Bến Gió':stops[intermediate(route)].name}
        {intercity(route)?' · Có thể xuống rồi lên lại':' · Xuống sớm sẽ kết thúc vé'}</small>}
      {intercity(route)&&<><Timetable/><Departure value={schedule} choose={choose}/>
        <label>Loại xe<select aria-label="Loại xe" value={sleeper?'bed':'seat'} onChange={e=>berth(e.target.value==='bed')}>
          <option value="seat">Ghế ngồi</option><option value="bed">Giường nằm</option>
        </select></label></>}
      <label>{slot>4?'Giường':'Ghế'}<select aria-label="Ghế" value={seat} onChange={e=>sit(+e.target.value)}>{[1,2,3,4].map(i=><option key={i} value={i}>{slot>4?coachSeat(i+4):i}</option>)}</select></label>
      <label>Hành lý<select value={bags} onChange={e=>pack(+e.target.value)}>{[0,1,2].map(i=><option key={i} value={i}>{i} kiện</option>)}</select></label>
      <TripDetails ticket={{...route,seat:slot,bags}}/>
      {to===3&&<small>Giá khứ hồi, gồm vé về đúng điểm đón. Mỗi chiều 24 giây.</small>}
      {coast&&<small>Chiều về đã thanh toán.</small>}
      <small>{coast?'Có thể hủy chỗ và đặt lại trước khi lên xe.':'Khởi hành khi lên xe. Hủy trước khi lên xe được hoàn toàn bộ tiền vé.'}</small>
      <button className="mobile-primary" disabled={busy||profile.balance<route.fare} onClick={book}>
        {profile.balance<route.fare?'Ví chưa đủ tiền':'Đặt vé · '+money(route.fare)}</button>
    </>}
  </section>;
}
