import React from 'react';
import {pairs,pairedOffers,money} from './game/career.js';

export function PairedJobs({profile,disabled,accept}){
  return pairs.map(key=>{
    const [a,b]=pairedOffers(profile,key);
    if(!a)return null;
    return <details key={key} style={{padding:'12px',background:'#eef3e9',borderRadius:12,marginBottom:8,color:'#203b31'}}>
      <summary style={{cursor:'pointer',fontWeight:700}}>Ghép đơn · {a.title} + {b.title}</summary>
      <p>Nhận cả hai tại {a.from} · {a.metres+b.metres} m</p>
      {[a,b].map((j,i)=><p key={j.kind}>{i+1}. {j.to} · {j.item} · {money(j.reward)}</p>)}
      <button className="button exam-primary" disabled={disabled} onClick={()=>accept(key)}>Nhận tuyến · {money(a.reward+b.reward)}</button>
    </details>;
  });
}
