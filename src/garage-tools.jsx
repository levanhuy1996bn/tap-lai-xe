import React,{useState,useEffect} from 'react';
import {market,money} from './game/career.js';
import {ownershipCosts} from './game/garage-tools.js';
import {serviceName,localServices} from './game/maintenance.js';
import {maintenanceRpc} from './account.jsx';
import './garage-tools.css';

function History({vehicle,careKey,online,revision,condition}){
  const [rows,setRows]=useState(null);
  useEffect(()=>{
    if(!online){setRows(localServices(careKey));return}
    let live=true;
    setRows(null);
    maintenanceRpc(vehicle).then(data=>{if(live)setRows(data)},()=>{if(live)setRows(false)});
    return ()=>{live=false};
  },[vehicle,careKey,online,revision,condition]);
  if(rows===null)return <p>Đang tải…</p>;
  if(!rows)return <p role="alert">Chưa tải được lịch sử. Đóng và mở lại để thử lại.</p>;
  return <>
    <small>{online?'Trên tài khoản':'Trên máy này'} · Tối đa 20 lần gần nhất</small>
    {!rows.length&&<p>Chưa ghi nhận dịch vụ nào cho xe này.</p>}
    {rows.map((r,i)=><div className="service-entry" key={r.revision??i}>
      <span>{serviceName(r)}<small>{new Date(r.stamp).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'})}</small></span>
      <b>{r.cost?money(r.cost):'Miễn phí'}</b>
    </div>)}
  </>;
}

export default function GarageTools({profile,careKey,online,condition,busy,onTrial}){
  const {fleet}=market(profile);
  const [ids,setIds]=useState(()=>[profile.vehicle,fleet.find(v=>v.id!==profile.vehicle).id]);
  const [open,setOpen]=useState(false);
  const now=Date.now();
  const costs=ids.map(id=>ownershipCosts(profile,id,now));
  return <div className="garage-tools">
    <details>
      <summary>So sánh chi phí và lái thử</summary>
      <div className="car-pair">
        {ids.map((id,i)=><select key={i} aria-label={'Xe '+(i+1)} value={id}
          onChange={e=>setIds(ids.map((v,j)=>i===j?e.target.value:v))}>
          {fleet.map(v=><option key={v.id} disabled={v.id===ids[1-i]} value={v.id}>{v.label}</option>)}
        </select>)}
        {Object.entries({price:'Giá mua',energy:'Năng lượng / 10 km',repair:'Sửa 10% hư hỏng',range:'Tầm hoạt động',jobs:'Nghề phù hợp'}).map(([key,label])=>
          <React.Fragment key={key}>
            <small>{label}</small>
            {costs.map((c,i)=><b key={i}>{c[key]==null?'—':key==='jobs'?c.jobs:key==='range'?c.range+' km':money(c[key])}</b>)}
          </React.Fragment>)}
        {ids.map(id=><button key={id} className="button" disabled={busy||!!profile.active} onClick={()=>onTrial(id)}>Lái thử</button>)}
      </div>
      <small>Ước tính trên đường bằng theo giá cùng trạm hôm nay. Lái thử xe nguyên bản, không mất tiền hay lưu hao mòn.</small>
    </details>
    <details onToggle={e=>setOpen(e.currentTarget.open)}>
      <summary>Lịch sử bảo dưỡng · {fleet.find(v=>v.id===profile.vehicle).label}</summary>
      {open&&<History vehicle={profile.vehicle} {...{online,careKey,condition}} revision={profile.revision}/>}
    </details>
  </div>;
}
