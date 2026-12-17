import React,{useState} from 'react';
import {money} from './game/career.js';
import {deliveryPlans} from './game/delivery-plan.js';
import './paired-jobs.css';

export function PairedJobs({profile,disabled,accept}){
  const [order,sort]=useState('profit');
  const [selected,select]=useState(null);
  const plans=deliveryPlans(profile,order);
  const plan=plans.find(p=>p.key===selected)??plans[0];
  if(!plan)return null;
  return <details className="paired-routes">
    <summary>Ghép đơn · {plans.length} tuyến · Nhận tại {plan.legs[0].from}</summary>
    {plans.length>1&&<div className="pair-sort">
      {[['profit','Lãi cao'],['short','Đường ngắn'],['rate','Lãi/km']].map(([id,label])=>
        <button type="button" key={id} aria-pressed={order===id} onClick={()=>{sort(id);select(null)}}>{label}</button>)}
    </div>}
    <div className="pair-options">
      {plans.map(p=><button type="button" key={p.key} aria-pressed={plan===p} onClick={()=>select(p.key)}>
        <strong>{p.legs.map(j=>j.title).join(' + ')}</strong>
        <span>{p.metres} m · Lãi dự kiến {money(p.profit)} · {money(p.perKm)}/km</span>
      </button>)}
    </div>
    <ol>{plan.legs.map(j=><li key={j.kind}><b>{j.to}</b> · {j.item} · {money(j.quoted)}</li>)}</ol>
    <small>Cước {money(plan.gross)} · Năng lượng ước tính {money(plan.energy)} theo giá trạm đầu ngày hôm nay. Chưa tính đường tới quầy, thưởng và hư hỏng.</small>
    <button className="button exam-primary" disabled={disabled} onClick={()=>accept(plan.key)}>Nhận tuyến {plan.legs.length} đơn · {money(plan.gross)}</button>
  </details>;
}
