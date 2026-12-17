import React from 'react';
import {pairs,pairedOffers,money} from './game/career.js';

export function PairedJobs({profile,disabled,accept}){
  return pairs.map(key=>{
    const legs=pairedOffers(profile,key),a=legs[0];
    if(!a)return null;
    return <details key={key} style={{padding:'12px',background:'#eef3e9',borderRadius:12,marginBottom:8,color:'#203b31'}}>
      <summary style={{cursor:'pointer',fontWeight:700}}>Ghép đơn · {legs.map(j=>j.title).join(' + ')}</summary>
      <p>Nhận {legs.length} đơn tại {a.from} · {legs.reduce((n,j)=>n+j.metres,0)} m</p>
      {legs.map((j,i)=><p key={j.kind}>{i+1}. {j.to} · {j.item} · {money(j.reward)}</p>)}
      <button className="button exam-primary" disabled={disabled} onClick={()=>accept(key)}>Nhận tuyến · {money(legs.reduce((n,j)=>n+j.reward,0))}</button>
    </details>;
  });
}
