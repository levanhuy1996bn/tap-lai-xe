import React,{useState} from 'react';
import {models} from './game/convoy.js';

export const contracts={haul:'Vận tải',rescue:'Cứu hộ',site:'Thi công'};
const taskNames={'pro-tow':'Tời xe','pro-flatbed':'Đưa xe lên sàn','pro-digger':'Xúc đất','pro-roller':'Lu nền'};
const pairs={rescue:['pro-tow','pro-flatbed'],site:['pro-digger','pro-roller'],haul:[]};
const vehicle=id=>models.find(v=>v.id===id)?.label??id;

export function Company({team,self,send,canStart,stopped,connected}){
  const [name,setName]=useState('');
  const captain=team.members.find(m=>m.id===team.host);
  if(!captain||!self)return null;
  const host=self.id===team.host;
  const {trip}=team;
  if(trip){
    if(!trip.contract)return null;
    const current=trip.tasks[trip.step];
    const mine=trip.ids.includes(self.id)&&self.vehicle===current;
    return <section className="rally-board company">
      <strong>{trip.company} · {contracts[trip.contract]}</strong>
      {trip.tasks.map((id,i)=>{
        const operator=team.members.find(m=>m.id===trip.operators[i]);
        return <span key={id} data-current={i===trip.step}>
          {operator?'✓ '+operator.name:(i+1)+'. '+vehicle(id)} · {taskNames[id]}
        </span>;
      })}
      {mine&&<>
        <span>Dừng tại đích, bật thiết bị bằng U rồi xác nhận.</span>
        <button disabled={!connected||!stopped} onClick={()=>send('workStep',{trip:trip.id,step:trip.step})}>{taskNames[current]}</button>
      </>}
      {!current&&trip.stage==='driving'&&<span>Chờ đủ đội tại đích.</span>}
      <span>{trip.share?trip.share.toLocaleString('vi-VN')+' ₫ mỗi tài xế':'Chuyến thử · Không thưởng'}</span>
    </section>;
  }
  if(!captain.company)return host?<section className="rally-board company">
    <strong>Công ty vận tải</strong>
    <span>Hoạt động trong phòng đến khi trưởng đoàn rời đi.</span>
    <form onSubmit={e=>{e.preventDefault();send('openCompany',{name:name.trim()})}}>
      <input aria-label="Tên công ty" placeholder="Tên công ty" maxLength={32} value={name} onChange={e=>setName(e.target.value)}/>
      <button disabled={!connected||name.trim().length<2}>Thành lập</button>
    </form>
  </section>:null;
  const ready=team.members.filter(m=>m.ready&&!m.riding);
  const hired=ready.every(m=>m===captain||m.employer===team.host);
  const respond=op=>send(op,{captain:team.host});
  return <section className="rally-board company">
    <strong>{captain.company} · {1+team.members.filter(m=>m.employer===team.host).length} tài xế</strong>
    <span>Thưởng hợp đồng chia đều khi cả đội đăng nhập. Có khách thì chạy thử không thưởng.</span>
    {self.offered===team.host&&<>
      <span>{captain.name} mời bạn làm tài xế trong phòng.</span>
      <div className="crew-actions">
        <button onClick={()=>respond('acceptHire')}>Nhận việc</button>
        <button onClick={()=>respond('declineHire')}>Từ chối</button>
      </div>
    </>}
    {self.employer===team.host&&<button onClick={()=>send('quitCompany')}>Nghỉ việc</button>}
    {team.members.filter(m=>!m.riding&&!m.avoided).map(m=>{
      const hired=m.employer===team.host,pending=m.offered===team.host;
      return <div className="company-driver" key={m.id}>
        <span>{m.name} · {vehicle(m.vehicle)}{m===captain?' · Trưởng đoàn':hired?' · Đã thuê':pending?' · Đã mời':''}</span>
        {host&&m!==captain&&<button disabled={!connected||m.away} onClick={()=>send(hired||pending?'releaseDriver':'offerHire',{id:m.id})}>
          {hired?'Cho nghỉ':pending?'Thu hồi':'Mời thuê'}</button>}
      </div>;
    })}
    {host&&!hired&&<span>Mời thuê các tài xế đang sẵn sàng trước khi nhận hợp đồng.</span>}
    {host&&Object.entries(contracts).map(([kind,title])=>{
      const missing=pairs[kind].filter(id=>!ready.some(m=>m.vehicle===id));
      return <button key={kind} disabled={!canStart||!hired||!!missing.length} onClick={()=>send('freight',{contract:kind})}>
        {title}{missing.length?' · Cần '+missing.map(vehicle).join(' + '):''}
      </button>;
    })}
  </section>;
}
