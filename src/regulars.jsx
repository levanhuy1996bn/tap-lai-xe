import React,{useState} from 'react';
import {PhoneIncoming} from 'lucide-react';
import {offer,canDrive,money} from './game/career.js';
import {regulars,directRoute,regularBonus} from './game/regulars.js';
import './regulars.css';

function Booking({person,profile,accept,disabled}){
  const [reply,choose]=useState(null);
  const [deal,sign]=useState(false);
  const trip=offer({...profile,active:{...directRoute(profile,person.id),npc:person.id}},'taxi');
  const ready=canDrive(profile,'taxi')&&!profile.active;
  return <div className="regular-booking">
    <div className="regular-profile">
      <span style={{background:person.color}}>{person.name.split(' ').map(w=>w[0]).join('')}</span>
      <div><b>{person.name} · {person.role}</b><small>{person.address}</small></div>
    </div>
    <small>{person.rides} chuyến · Lần trước {person.stars}/5 ★ · Thân thiết {person.trust}/5</small>
    <p>{person.reply==='quiet'?'Lần trước đi yên tĩnh dễ chịu lắm. ':person.reply==='chat'?'Lần trước nói chuyện vui quá! ':'Mình lại gặp nhau rồi! '}Bạn đón mình ở {trip.from} rồi đưa tới {trip.to} nhé?</p>
    <strong>{trip.metres} m · {money(trip.quoted)}</strong>
    <div className="regular-options">
      <button disabled={disabled} aria-pressed={reply==='chat'} onClick={()=>choose('chat')}>Hôm nay thế nào?</button>
      <button disabled={disabled} aria-pressed={reply==='quiet'} onClick={()=>choose('quiet')}>Bạn nghỉ ngơi nhé</button>
    </div>
    {reply&&<p role="status">{reply==='chat'?person.story:'Cảm ơn bạn. Đến nơi gọi mình nhé!'}</p>}
    {person.trust>=3?<label>
      <input type="checkbox" checked={deal} disabled={disabled} onChange={e=>sign(e.target.checked)}/>
      <span>Chạy hợp đồng · {person.progress}/3
        <small>Đủ 3 chuyến hợp đồng từ 4 sao với {person.name} nhận thêm {money(regularBonus)}.</small>
      </span>
    </label>:<small>Đạt 3 điểm để mở hợp đồng riêng. Chuyến 4 sao +1 điểm, 5 sao +2 điểm.</small>}
    <button className="regular-accept" disabled={disabled||!ready||!reply}
      onClick={()=>accept('npc:'+person.id+':'+reply+(deal?':deal':''))}>
      {!ready?'Cần xe chở khách và 50 XP':!reply?'Chọn lời đáp để nhận chuyến':deal?'Nhận chuyến hợp đồng':'Nhận chuyến riêng'}
    </button>
  </div>;
}

export function RegularCalls({profile,accept,disabled}){
  const people=regulars(profile);
  const [selected,select]=useState(null);
  if(!people.length)return null;
  const person=people.find(p=>p.id===selected)??people[0];
  return <details className="regular-calls">
    <summary><PhoneIncoming size={18}/>{people[0].name} gọi đặt xe · {people.length} khách quen</summary>
    {people.length>1&&<select aria-label="Chọn khách quen" value={person.id} onChange={e=>select(Number(e.target.value))}>
      {people.map(p=><option key={p.id} value={p.id}>{p.name} · {p.trust}/5</option>)}
    </select>}
    <Booking key={person.id} person={person} profile={profile} disabled={disabled} accept={accept}/>
  </details>;
}
