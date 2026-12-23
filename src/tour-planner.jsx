import React,{useState} from 'react';
import {plans,regions,score} from './game/tour.js';
import {Album} from './travel-album.jsx';
import './tour.css';

export function TourPlanner({p,act,busy,owner}){
 const [n,nights]=useState(2),[b,bag]=useState(0),[g,guide]=useState(0);
 const [limit,budget]=useState(p.balance),[hour,by]=useState(22),[album,open]=useState(false);
 const life=p.driver_life,last=life?.lastTour;
 return <div className="vnPlan">
  <b>Bắc Thành → Hải Minh → Cần Thơ → Nhà</b>
  <p>Trạm nghỉ mỗi nửa chặng · Đêm đầu ở Bắc, các đêm sau ở Trung. Thuê xe trả tại Cần Thơ, về bằng tàu hỏa.</p>
  <label>Phòng · 900 / đêm <select value={n} onChange={e=>nights(+e.target.value)}>{[2,3,4,5].map(x=><option key={x}>{x}</option>)}</select></label>
  <label>Ngân sách <input type="number" min="0" value={limit} onChange={e=>budget(+e.target.value)}/></label>
  <label>Về ngày {n+1} chậm nhất <select value={hour} onChange={e=>by(+e.target.value)}>{[12,16,17,19,21,22].map(x=><option key={x} value={x}>{x} giờ</option>)}</select></label>
  <label>Gửi vali · 300 <input type="checkbox" checked={!!b} onChange={()=>bag(1-b)}/></label>
  <label>Dẫn đoàn · công tối đa 9.000 <input type="checkbox" checked={!!g} onChange={()=>guide(1-g)}/></label>
  {plans(n,b).sort((a,b)=>a.cost-b.cost).map(x=>{
   const reason=p.active?'Đang làm việc':!x.m&&!p.owned.includes(p.vehicle)?'Cần xe':x.cost>Math.min(limit,p.balance)?'Vượt ngân sách':x.hour>hour?'Về muộn':'';
   return <button key={x.m} disabled={busy||!!reason} onClick={()=>act('vntrip',['start',x.m,n,b,g].join(':'))}>
    {x.name} · {x.cost.toLocaleString('vi-VN')} đ<br/>{x.end/1000}s di chuyển · về {x.hour}h {reason}</button>
  })}
  <strong>Hộ chiếu · {Object.keys(life?.passport||{}).length}/3</strong>
  {regions.slice(0,3).map(([area,,,city,,food,gift],i)=>{
   const e=life?.passport?.[i];
   return <div key={city}>{e?'✓':'○'} {area} · {city} {e?.food&&food} {e?.gift&&gift}</div>
  })}
  {last&&<p>Chuyến trước · {score(last)}/100 · Công {last.pay} · {last.late?'Khách mong nối chuyến nhanh hơn':'Đúng lịch'}</p>}
  <button onClick={()=>open(true)}>Bản đồ ảnh</button>
  {album&&<Album map owner={owner} close={()=>open(false)}/>}
 </div>
}
