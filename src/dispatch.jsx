import React from 'react';
import {Siren,HeartPulse,Flame} from 'lucide-react';
import {dispatch} from './game/dispatch.js';
import {specialistFor} from './game/special-career.js';
import {canDrive,offer,money,market} from './game/career.js';
import './dispatch.css';

export function Dispatch({profile,disabled,accept}){
  const spec=specialistFor(profile.vehicle);
  const vehicle=spec&&market(profile).fleet.find(v=>v.id===profile.vehicle);
  return <details className="emergency-desk">
    <summary><Siren size={21}/>Tổng đài khẩn cấp <span>2 cuộc gọi</span></summary>
    <div>{Object.entries(dispatch).map(([kind,d])=>{
      const j=offer(profile,kind),Icon=kind==='fire'?Flame:HeartPulse;
      const ready=canDrive(profile,kind);
      return <article key={kind}>
        <strong><Icon size={19}/>{d.unit}</strong>
        <b>{d.call} · {kind==='fire'?j.to:j.from}</b>
        <small>{j.from} → {j.to} · {j.metres} m</small>
        <small>Mục tiêu {j.seconds} giây sau khi nhận {kind==='fire'?'thiết bị':'bệnh nhân'} · {money(j.quoted)}</small>
        <small>{spec?.jobs.includes(kind)?vehicle.label:d.vehicle+' · Tổng đài cấp xe theo ca'} · {j.level} XP</small>
        {kind==='fire'&&vehicle?.special==='ladder'&&<small>Dập lửa, nâng thang rồi đưa người xuống.</small>}
        <button className="button exam-primary" disabled={disabled||!ready} onClick={()=>accept(kind)}>{ready?d.accept:'Chưa đủ điều kiện'}</button>
      </article>;
    })}</div>
  </details>;
}

export function ResponseReview({review}){
  return <section className="response-review">
    <strong>Tổng đài · {review.grade}</strong>
    <span>{review.elapsed} / {review.seconds} giây · {review.timely?'Đúng giờ':'Quá giờ'}</span>
    <span>{review.safe?'Không phát sinh hư hỏng':'Xe bị hư hỏng thêm trong ca'}</span>
  </section>;
}
