import React,{useState,useRef} from 'react';
import {canDrive,money,offer} from './game/career.js';
import {stationQuote} from './game/road-care.js';
import {recordWear} from './game/garage.js';
import {schedule} from './game/city-lots.js';
import {supplies} from './game/supplies.js';
import {serviceDesk} from './game/service-desks.js';
import {sportChallenge,sports,shoot,startActivity} from './game/city-actions.js';
import './city-menu.css';

const counters={
  night:['Sạp bánh mì đêm đang nhận đơn giao tận nơi.', 'bread',['bread','food','tea']],
  mall:['Quầy dịch vụ Vịnh Sao · Nhận đơn tại sảnh.', 'coffee',['parcel','express','tea']],
  hospital:['Quầy nước khu chờ · Mở cửa cả ngày.', 'water',['taxi','parcel']],
  school:['Căng tin Ban Mai · Tìm chuyến đưa đón học sinh.', 'bread',['school','paper']],
  market:['Bánh mì vừa ra lò. Bạn lấy một ổ nhé?', 'bread',['food','farm','bread']],
  mart:['Bạn cần mua nước hay nhận chuyến giao hàng?', 'water',['parcel','material','paper']],
  cafe:['Cà phê sữa nhé? Bên trái có ghế dành cho bạn.', 'coffee',[]],
  walk:['Đi dạo một vòng rồi ghé uống nước nhé!', 'water',[]]
};

function ThrowMeter({car,site,kind,close}){
  const results=car.sportRounds?.[kind]??[];
  const label=sports[kind].label;
  const challenge=sportChallenge(car);
  const meter=useRef();
  function attempt(){
    const x=meter.current.getBoundingClientRect();
    const rail=meter.current.parentElement.getBoundingClientRect();
    shoot(car,site,(x.left+x.width/2-rail.left)/rail.width,kind);
    close();
  }
  return <>
    <strong>{sports[kind].name} · {results.length===5?'Kết quả':'Lượt '+(results.length+1)+'/5'} · {results.filter(Boolean).length} điểm</strong>
    <div className="sport-score">{Array.from({length:5},(_,i)=><span key={i} data-hit={results[i]}>{i>=results.length?i+1:results[i]?'✓':'×'}</span>)}</div>
    <div className="sport-trio">
      <strong>{challenge.complete?'Đã chinh phục 3 môn!':'Thử thách 3 môn · Đạt 3/5 mỗi môn'}</strong>
      <div>{challenge.events.map(e=><span key={e.kind} data-won={e.won}>
        {e.won?'✓ ':''}{e.name} · {e.best??'–'}/5
      </span>)}</div>
      <small>Kỷ lục vòng đủ 5 lượt trong chuyến này. Mở bản đồ để tìm sân.</small>
    </div>
    <p>{results.length===5?'Bắt đầu vòng mới. ':''}Chọn “{label}” khi vạch trắng vào vùng xanh.</p>
    <div className="throw-rail"><i ref={meter}/></div>
    <button onClick={attempt}>{label}</button>
  </>;
}

export default function CityMenu({action,car,mission,close,refuel}){
  const {site,kind,seat}=action;
  const [result,show]=useState('');
  const phone=mission?.phone,p=phone?.profile;
  const [line,key,jobs]=counters[kind]??[];
  const item=supplies[key];
  const desk=mission?.free&&serviceDesk(kind,p);
  const quote=p&&kind==='energy'?stationQuote(recordWear(p,car),site.pump):null;
  const price=quote?.cost??0;
  const available=mission?.free&&p&&jobs?jobs.filter(k=>canDrive(p,k)):[];
  async function transact(op,id){
    const next=await phone.act(op,id);
    if(!next)return;
    if(op==='supply')show('Đã cất '+item.label.toLowerCase()+' vào túi.');
    else{
      if(op==='consume'){
        car.boostUntil=car.datClock+90;
        if(car.onFoot?.bike)car.onFoot.bike.stamina=100;
      }
      close();
    }
  }
  return <section className="city-menu">
    <small>{p?'Ví · '+money(p.balance):'Khám phá'}</small>
    <h2>{site.label}</h2>
    {sports[kind]&&<ThrowMeter kind={kind} car={car} site={site} close={close}/>}
    {kind==='energy'&&<>
      {mission?.error&&<p role="alert">{mission.error} Mở lại trạm để cập nhật giá.</p>}
      {quote&&<p>{quote.label} · Giá hôm nay</p>}
      <p>{Math.floor(car.energy)}% còn lại · Xe đang dừng tại trạm</p>
      <button disabled={mission?.busy||p&&price>p.balance} onClick={()=>p?transact('fuel',quote.key):refuel()}>
        {action.label} · {p?money(price):'Miễn phí'}</button>
    </>}
    {item&&(action.open?<><p>{line}</p>
      {seat&&<button onClick={()=>{startActivity(car,{kind:'rest',seat});close()}}>Ngồi nghỉ</button>}
      {!p?<p>Vào Nghề nghiệp → Lái tự do để mua đồ và nhận việc.</p>:<>
        <button disabled={mission.busy||p.balance<item.price||p.supplies?.[key]>=9} onClick={()=>transact('supply',key)}>
          {p.supplies?.[key]>=9?'Túi đầy':p.balance<item.price?'Thiếu tiền':'Mua'} · {item.label} · {money(item.price)}
        </button>
        {!car.onFoot?.bike?.vehicle.motor&&Object.entries(supplies).map(([id,s])=>p.supplies?.[id]>0&&
          <button key={id} disabled={mission.busy||car.boostUntil>car.datClock} onClick={()=>transact('consume',id)}>
            Dùng {s.label} × {p.supplies[id]}<small>{car.onFoot?.bike&&!car.onFoot.bike.vehicle.motor?'Hồi sức đạp xe':'Chạy bộ nhanh hơn 90 giây'}</small>
          </button>)}
        {desk&&<div className="service-desk">
          <strong>Nhận ca · {desk.title}</strong>
          <small>{desk.requirements}</small>
          {desk.contract?<button disabled={mission.busy} onClick={()=>transact('accept',desk.kind)}>
            Nhận ca · {money(desk.contract.reward)}
            <small>{desk.contract.steps[0]} tại {desk.contract.from} → {desk.contract.to} · {desk.contract.metres} m</small>
          </button>:<small>Đổi xe hoặc tích lũy đủ XP để nhận ca.</small>}
        </div>}
        {available?.length>0&&<strong>Nhận việc · Theo GPS tới điểm lấy hàng</strong>}
        {available?.map(k=>{
          const j=offer(p,k);
          return <button key={k} disabled={mission.busy} onClick={()=>transact('accept',k)}>
            {j.title} · {money(j.reward)}<small>{j.from} → {j.to} · {j.metres} m</small>
          </button>;
        })}
        {jobs.length>0&&mission.free&&!desk&&!available.length&&<p>Chưa có đơn phù hợp với xe và cấp hiện tại.</p>}
      </>}
    </>:<p>Đã đóng cửa · {kind==='walk'?'15–23h khi trời khô':schedule(kind)}</p>)}
    {(result||mission?.error)&&<p role="status">{mission?.error||result}</p>}
    <button className="leave" onClick={close}>Quay lại</button>
  </section>;
}
