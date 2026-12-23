import {supplies} from './game/supplies.js';
import React,{useState} from 'react';
import {Counter} from './service-board.jsx';
import {tradeJobs} from './game/service-shift.js';
import {money} from './game/career.js';
import {booths,bays,parkedBay,northTaxi} from './game/north-center.js';

export function MallDesk({action,mission,car,navigate,home,taxi,transact}){
  const {site,zone,open}=action;
  const p=mission?.phone?.profile;
  const work=p?.driver_life?.work??{};
  const bay=parkedBay(car);
  const [tab,select]=useState(zone==='taxi'||zone==='parking'?zone:zone??'hall');
  const [paid,notify]=useState(0);
  const busy=mission?.busy;
  async function send(key){
    const next=await mission.phone.act('work_shift',key);
    if(next)notify(key==='finish'?next.balance-p.balance:0);
    return next;
  }
  const shift=work.shift;
  return <section className="mall-desk">
    <strong>Tầng trệt · {open?'Đang mở':'Đã đóng cửa'} · 9–22h</strong>
    {site.north&&<div className="mall-tabs">
      {[...booths,['parking','Bãi xe'],['taxi','Taxi']].map(([id,name])=>
        <button key={id} aria-pressed={tab===id} onClick={()=>select(id)}>{name}</button>)}
    </div>}
    {site.north&&tab==='parking'&&<>
      <p>{bay>=0?'Xe của bạn ở ô '+(bay+1):'Bốn ô đỗ miễn phí hai bên lối đi bộ. Dừng xe trong vạch và xuống xe.'}</p>
      <button onClick={()=>navigate(bays[bay>=0?bay:0])}>{bay>=0?'GPS tới xe':'GPS tới bãi xe'}</button>
    </>}
    {site.north&&tab==='taxi'&&<>
      <button onClick={()=>navigate(northTaxi)}>GPS tới điểm đón taxi</button>
      {p&&mission.free&&<button disabled={busy||!!car.taxiPickup||!!car.onFoot?.bike} onClick={taxi}>Đặt taxi về khu nhà trọ</button>}
    </>}
    {open&&mission?.free&&p&&<>
      {site.north&&tab==='hall'&&<small>Siêu thị bên trái · Thu ngân ở giữa · Quán nước bên phải</small>}
      {tab==='checkout'||!site.north?<div className="mall-jobs">
        {shift?shift.venue===2?<Counter shift={shift} send={send} busy={busy}/>:<small>Hoàn tất ca hiện tại trong Việc làm trước.</small>:
          p.driver_life?.ticket?<small>Hãy sử dụng hoặc hủy vé trước khi nhận ca.</small>:
          <><b>Thu ngân · Siêu thị Hoa Nắng</b>
          {tradeJobs(work,false).filter(j=>j.venue===2).map(j=>
            <button key={j.id} disabled={busy||j.locked} onClick={()=>send(j.id)}>
              {j.shift} · {money(j.pay)}<small>{j.locked?'Yêu cầu '+j.skill:'Chấm công · '+j.amount+' đơn'}</small>
            </button>)}</>}
      </div>:null}
      {paid>0&&<p role="status">Đã nhận lương · +{money(paid)}</p>}
      {site.north&&['market','drinks'].includes(tab)&&<MallShop {...{tab,p,busy,transact}}/>}
    </>}
    {home&&mission?.free&&<button className="mall-home" onClick={()=>navigate(home)}>GPS về nhà</button>}
  </section>;
}


function MallShop({tab,p,busy,transact}){
  return <>{(tab==='market'?['bread','water','pho']:['coffee','milkTea','water']).map(id=>{
    const s=supplies[id],full=p.supplies?.[id]>=9;
    return <button key={id} disabled={busy||full||p.balance<s.price} onClick={()=>transact('supply',id)}>
      {full?'Túi đầy':p.balance<s.price?'Thiếu tiền':'Mua'} · {s.label} · {money(s.price)}
      <small>{s.effect} · Trong túi {p.supplies?.[id]??0}/9</small>
    </button>;
  })}</>;
}
