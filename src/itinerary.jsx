import React,{useEffect,useState} from 'react';
import {reconnect,currentLeg,planKey,readPlan,suggest} from './game/itinerary.js';
import {money} from './game/career.js';
import {stops} from './game/city-trips.js';
import {Album} from './travel-album.jsx';
import './itinerary.css';

const stamp=n=>new Date(n).toLocaleTimeString('vi-VN',{hour12:false});
const local=n=>new Date(n-new Date(n).getTimezoneOffset()*60000).toISOString().slice(0,16);
const title=p=>[p.rail?'Metro + tàu':p.air?'Máy bay':'Xe khách','Hải Minh',p.island&&'Vịnh Ngọc',p.room&&'Hải Đăng',p.mall&&'Mall'].filter(Boolean).join(' · ');
const when=(n,start)=>local(n).slice(0,10)===local(start).slice(0,10)?stamp(n):new Date(n).toLocaleString('vi-VN');
function Route({p,index}){
  return <ol>{p.legs.map((l,i)=><li key={l.id} aria-current={index===i?'step':undefined}>
    <b>{l.name}</b> · {l.fare?money(l.fare):'Đã gồm / miễn phí'}
    <small>{when(l.begin,p.start)} – {when(l.end,p.start)} · {i?'Nối chuyến':'Chuẩn bị'} {Math.ceil(l.wait)} giây</small>
  </li>)}</ol>;
}
export default function Itinerary({profile,owner,origin,site,walk,apply}){
  const life=profile.driver_life??{},coast=life.arrival===3;
  const [plan,set]=useState(()=>readPlan(owner)),[album,show]=useState(false);
  const [now,tick]=useState(Date.now),[message,say]=useState('');
  const [budget,spend]=useState(Math.min(24000,profile.balance)),[until,limit]=useState(()=>local(Date.now()+1800000));
  const [buffer,pad]=useState(30),[hotel,stay]=useState(false),[destination,choose]=useState('any'),[mode,ride]=useState('any');
  function save(next){
    try{
      if(next)localStorage.setItem(planKey(owner),JSON.stringify(next));
      else localStorage.removeItem(planKey(owner));
      set(next);say('');
    }catch{say('Trình duyệt chưa cho phép lưu lịch trình.')}
  }
  useEffect(()=>{
    if(plan&&coast&&!plan.arrived&&life.visit?.back===plan.origin)save({...plan,arrived:true});
  },[plan,coast,life.visit?.back]);
  const [open,toggle]=useState(false);
  useEffect(()=>{
    if(!open)return;
    tick(Date.now());
    const timer=setInterval(()=>tick(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[open]);
  const index=plan?currentLeg(plan,life):0,leg=plan?.legs[index];
  const plans=open&&!plan&&!coast&&budget!==''?suggest({origin,mode,destination,hotel,buffer:+buffer,start:now,
    deadline:Date.parse(until),budget:Math.min(+budget,profile.balance)}):[];
  const late=leg&&now>leg.begin;
  const eta=leg?plan.end+Math.max(0,now-leg.begin):0;
  return <details className="itinerary" onToggle={e=>{if(e.target===e.currentTarget)toggle(e.currentTarget.open)}}>
    <summary>Du lịch liên tuyến{plan?' · '+(leg?.name??'Đã về bến'):''}</summary>
    {open&&<>
      {plan?<>
        <b>{title(plan)} · {money(plan.cost)}</b>
        <p>Hạn về {local(plan.deadline).replace('T',' ')} · {leg?'Dự kiến '+when(eta,plan.start):'Đã về '+stops[plan.origin].name}</p>
        {leg&&!late&&<p>Còn {Math.ceil((leg.begin-now)/1000)} giây đến giờ dự kiến · {leg.name}</p>}
        {late&&<p role="status">{eta>plan.deadline?'Có thể trễ giờ về. Ưu tiên quay lại bến.':'Đã qua giờ dự kiến của chặng này.'}</p>}
        {plan.rail&&leg&&/^(rail|metro)/.test(leg.id)&&<p>{coast?'Bến xe → Ga Hải Minh':'Điện thoại → Đường sắt'} · {leg.id.startsWith('metro')?'Quét thẻ M1':'Mở quầy vé tàu'}{late?' · Chọn chuyến kế tiếp nếu lỡ nối chuyến.':''}</p>}
        {plan.rail&&late&&/^(rail|metro)/.test(leg.id)&&!life.rail&&<button onClick={()=>save(reconnect(plan,index,Date.now()))}>Tính lại các chặng từ giờ này</button>}
        {leg&&coast&&walk&&<button onClick={()=>walk(leg.id.endsWith('Back')?'terminal':leg.id)}>Đi tới {leg.id.endsWith('Back')?'bến xe':leg.name}</button>}
        {leg&&['beach','gift'].includes(leg.id)&&site===leg.id&&<button onClick={()=>save({...plan,checked:[...plan.checked,leg.id]})}>Đã tham quan {leg.name}</button>}
        {leg&&apply&&['coach','coachBack','air','airBack'].includes(leg.id)&&!life.ticket&&
          <button onClick={()=>apply(plan)}>Chọn chặng này tại quầy</button>}
        <Route p={plan} index={index}/>
        <button onClick={()=>save(null)}>Bỏ lịch · Giữ nguyên vé</button>
      </>:coast?<p>Lập hành trình mới từ Chuyến đi tại Bắc Thành.</p>:<>
        <p>Khởi hành từ {stops[origin]?.name} · Giờ địa phương trên máy</p>
        <label>Ngân sách (đ)<input type="number" min="0" value={budget} onChange={e=>spend(e.target.value)}/></label>
        <label>Về trước<input type="datetime-local" value={until} onChange={e=>limit(e.target.value)}/></label>
        <label>Nối chuyến (giây)<input type="number" min="10" max="600" value={buffer} onChange={e=>pad(e.target.value)}/></label>
        <label>Tuyến<select aria-label="Tuyến" value={destination} onChange={e=>choose(e.target.value)}><option value="any">Gợi ý</option><option value="city">Hải Minh</option><option value="bay">Hải Minh + Vịnh Ngọc</option></select></label>
        <label>Phương tiện<select aria-label="Phương tiện" value={mode} onChange={e=>ride(e.target.value)}><option value="any">Tất cả</option><option value="coach">Xe khách</option>{origin===0&&<option value="rail">Metro + tàu</option>}<option value="air">Máy bay</option></select></label>
        <label>Cần phòng Hải Đăng<input type="checkbox" checked={hotel} onChange={e=>stay(e.target.checked)}/></label>
        <p>Giới hạn theo số dư ví. Ưu tiên nhiều điểm rồi giá thấp. Thời gian dự kiến gồm 30 giây thủ tục mỗi lượt bay. Giờ mở cửa, trễ chuyến và mua sắm có thể thay đổi kế hoạch.</p>
        {!plans.length&&<p role="status">Không có lịch phù hợp. Kiểm tra giờ về, ví, ngân sách và thời gian nối chuyến (10–600 giây).</p>}
        {plans.map((p,i)=><details key={title(p)}>
          <summary>{i===0?'Gợi ý · ':''}{title(p)} · {money(p.cost)} · Về {when(p.end,p.start)}</summary>
          <Route p={p}/>
          <button disabled={!!life.ticket||!!profile.active} onClick={()=>save({...p,checked:[],returns:life.bayReturns??0})}>Lưu hành trình</button>
        </details>)}
      </>}
      <p>Lịch lưu trên trình duyệt. Mua vé và thuê phòng riêng tại từng điểm.</p>
      <button onClick={()=>show(true)}>Album theo thành phố</button>
      {album&&<Album owner={owner} close={()=>show(false)}/>}
      {message&&<p role="alert">{message}</p>}
    </>}
  </details>;
}
