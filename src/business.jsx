import React,{useEffect,useState} from 'react';
import {ArrowLeft,Clock,Flower2,Coffee,Utensils,Store,Wrench,Fuel,Truck} from 'lucide-react';
import {market,money} from './game/career.js';
import {companies,drivers,staff,capital,canAssign,hired,forecast,classNames,shiftMs} from './game/business.js';
import './business.css';

const icons={flowers:Flower2,tea:Coffee,cafe:Utensils,shop:Store,garage:Wrench,fuel:Fuel,delivery:Truck};
const entries=Object.entries(companies).sort(([,a],[,b])=>a.xp-b.xp);
const displayTime=ms=>new Date(ms).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function breakdown(row){
  return <dl className="biz-figures">
    <div><dt>Doanh thu</dt><dd>{money(row.gross)}</dd></div>
    <div><dt>Chi phí vận hành</dt><dd>−{money(row.expenses)}</dd></div>
    {row.wage>0&&<><div><dt>Lương nhân viên</dt><dd>−{money(row.wage)}</dd></div>
      {row.travel>0&&<div><dt>Chi phí xe</dt><dd>−{money(row.travel)}</dd></div>}</>}
    <div><dt>Lãi ròng</dt><dd>+{money(row.net)}</dd></div>
  </dl>;
}
function Operation({p,kind,busy,act,now}){
  const company=companies[kind],shop=p.business?.[kind],shift=shop?.shift;
  const [driver,chooseDriver]=useState('');
  const [vehicle,chooseVehicle]=useState('');
  const options=market(p).fleet.filter(v=>canAssign(p,v.id));
  const vehicleName=id=>market(p).fleet.find(v=>v.id===id)?.label??id;
  const required=kind==='delivery';
  const employee=Object.hasOwn(staff,driver);
  const team=(!employee&&!!driver)||required;
  const ready=employee?!hired(p,driver):!team||driver&&vehicle&&!hired(p,driver)&&canAssign(p,vehicle);
  const quote=shift??(ready?forecast(p,kind,driver||null,vehicle||null):null);
  const cost=capital(p,kind);
  const due=shift?.due<=now;
  const [note,notify]=useState('');
  async function execute(action,key){
    notify('');
    const result=await act(action,key);
    if(!result)return;
    if(action==='settle'){
      notify('Đã cộng '+money(result.balance-p.balance)+' vào ví.'+(staff[shift.driver]?' Nhân viên đã sẵn sàng.':shift.driver?' Xe và tài xế đã sẵn sàng cho ca mới.':''));
      chooseDriver('');chooseVehicle('');
    }
  }
  return <section className="biz-main">
    <header><div><small>{company.service}</small><h2>{company.name}</h2></div>
      <span><Clock size={16}/>Ca 4 giờ thực</span></header>
    {note&&<p role="status">{note}</p>}
    {!shop?<><p>{required?'Cần thuê tài xế và phân một xe dự phòng cho mỗi ca.':'Tự vận hành, thuê nhân viên tại chỗ hoặc giao thêm hàng bằng xe dự phòng.'}</p>
      <div className="biz-row"><span>Vốn mở cơ sở</span><b>{money(cost)}</b></div>
      <div className="biz-row"><span>Yêu cầu</span><b>{company.xp} XP</b></div>
      <h3>{required?'Ví dụ với Minh An và xe điện':'Dự kiến mỗi ca tự vận hành'}</h3>
      {breakdown(required?forecast(p,kind,'an','dat-ebike'):forecast(p,kind))}
      <button className="biz-action" disabled={busy||p.balance<cost||p.xp<company.xp}
        onClick={()=>{if(window.confirm('Mở '+company.name+' với '+money(cost)+'? Vốn đầu tư sẽ trừ ngay vào ví.'))execute('invest',kind)}}>
        {p.xp<company.xp?'Cần thêm '+(company.xp-p.xp)+' XP':p.balance<cost?'Còn thiếu '+money(cost-p.balance):'Mở cơ sở · '+money(cost)}</button>
    </>:<>
      {shift?<><h3>{due?'Đã hết ca':'Đang hoạt động'}</h3>
        <progress max={shiftMs} value={Math.min(shiftMs,Math.max(0,shiftMs+now-shift.due))}/>
        <p>{staff[shift.driver]?.name??(shift.driver?drivers[shift.driver].name+' · '+vehicleName(shift.vehicle):'Tự vận hành')}<br/>Kết ca lúc {displayTime(shift.due)} (giờ Việt Nam)</p>
      </>:<>
        <h3>Phân công ca mới</h3>
        <div className="biz-team">
          <label>Nhân sự<select aria-label="Nhân sự" disabled={busy} value={driver} onChange={e=>{chooseDriver(e.target.value);chooseVehicle('')}}>
            <option value="">{required?'Chọn tài xế':'Tự vận hành'}</option>
            {!required&&<optgroup label="Nhân viên tại chỗ">{Object.entries(staff).map(([id,s])=>
              <option key={id} value={id} disabled={hired(p,id)}>{s.name} · {hired(p,id)?'Đang làm việc':s.role}</option>)}</optgroup>}
            {Object.entries(drivers).map(([id,d])=><option key={id} value={id} disabled={hired(p,id)}>
              {d.name} · {hired(p,id)?'Đang chạy ca':classNames[d.specialty]}</option>)}
          </select></label>
          {team&&<label>Xe dự phòng<select aria-label="Xe dự phòng" value={vehicle} disabled={busy||!driver} onChange={e=>chooseVehicle(e.target.value)}>
            <option value="">Chọn xe</option>
            {options.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
          </select></label>}
        </div>
        {employee&&<p>{staff[driver].specialty.includes(kind)?'Đúng chuyên môn · Doanh thu cao hơn.':'Làm trái chuyên môn.'} Không cần xe dự phòng. Nhân viên nhận lương khi đối soát.</p>}
        {team&&<p>{!options.length?'Cần xe dự phòng còn năng lượng và chưa hỏng. Xe ban đầu, xe đang lái và xe đang chạy ca không thể phân công.':'Chọn đúng loại xe sở trường để tăng doanh thu. Xe và tài xế được giữ đến khi đối soát.'}</p>}
      </>}
      {quote&&<><h3>{due?'Đối soát ca':'Dự kiến mỗi ca'}</h3>{breakdown(quote)}</>}
      {shift?<button className="biz-action" disabled={busy||!due} onClick={()=>execute('settle',kind+':'+shift.id)}>
        {due?'Nhận lãi · '+money(shift.net):'Còn '+Math.min(240,Math.ceil((shift.due-now)/60000))+' phút'}</button>:
        <button className="biz-action" disabled={busy||!ready} onClick={()=>execute('dispatch',team?[kind,driver,vehicle].join(':'):employee?kind+':'+driver:kind)}>
          {employee?'Thuê nhân viên và bắt đầu ca':team?'Thuê tài xế và bắt đầu ca':'Bắt đầu ca'}</button>}
      <p>Chi phí được trừ từ doanh thu khi nhận lãi. Ca không tự lặp lại.</p>
      <details><summary>Sổ thu chi · {shop.count} ca đã nhận</summary>
        <div className="biz-row">Tổng doanh thu <b>{money(shop.gross)}</b></div>
        <div className="biz-row">Tổng chi phí ca <b>{money(shop.expenses)}</b></div>
        <div className="biz-row">Vốn ban đầu <b>{money(shop.cost)}</b></div>
        <div className="biz-row">Sau khi trừ vốn <b>{money(shop.gross-shop.expenses-shop.cost)}</b></div>
        {shop.last&&<><h3>Ca gần nhất · {displayTime(shop.last.due)}</h3>{breakdown(shop.last)}</>}
      </details>
    </>}
  </section>;
}
export default function Business({p,busy,act,error,close,retry}){
  const [now,tick]=useState(Date.now);
  useEffect(()=>{const id=setInterval(()=>tick(Date.now()),1000);return ()=>clearInterval(id)},[]);
  const [kind,select]=useState(()=>entries.find(([k])=>p.business?.[k]?.shift?.due<=Date.now())?.[0]??Object.keys(p.business??{})[0]??'cafe');
  useEffect(()=>{
    const nav=document.querySelector('.biz nav');
    const selected=nav?.querySelector('[aria-pressed="true"]');
    if(selected&&nav.scrollWidth>nav.clientWidth){
      nav.scrollLeft=selected.offsetLeft-nav.offsetLeft-(nav.clientWidth-selected.offsetWidth)/2;
    }
  },[kind]);
  const owned=Object.values(p.business??{});
  const total=owned.reduce((sum,b)=>sum+b.gross-b.expenses,0);
  return <main className="shell biz">
    <button className="biz-back" disabled={busy} onClick={close}><ArrowLeft size={17}/> Quay lại</button>
    <div className="biz-banner"><h1>Kinh doanh</h1>
      <div><small>Ví · {p.xp} XP</small><strong>{money(p.balance)}</strong></div>
      <div><small>Lãi đã nhận</small><strong>{money(total)}</strong></div>
    </div>
    {error&&<p role="alert">{error} {retry}</p>}
    <details className="staff-list"><summary>Nhân sự · {Object.keys({...staff,...drivers}).filter(id=>hired(p,id)).length}/6 đang làm việc</summary>
      {Object.entries({...staff,...drivers}).map(([id,person])=>{
        const active=entries.find(([k])=>p.business?.[k]?.shift?.driver===id);
        return <div key={id}><span>{person.name}<small>{person.role??'Tài xế'} · {person.role?person.specialty.map(k=>companies[k].name).join(', '):classNames[person.specialty]}</small></span>
          {active?<button onClick={()=>select(active[0])}>{active[1].name} ↗</button>:<strong>Rảnh</strong>}</div>;
      })}
    </details>
    <div className="biz-grid"><nav aria-label="Cơ sở kinh doanh">{entries.map(([id,c])=>{
      const Icon=icons[id],shop=p.business?.[id],shift=shop?.shift;
      return <button key={id} aria-pressed={kind===id} disabled={busy} onClick={()=>select(id)}><Icon/>
        <span>{c.name}<small>{shift?shift.due<=now?'Chờ nhận lãi':'Đang chạy ca':shop?'Sẵn sàng':money(capital(p,id))}</small></span></button>;
    })}</nav>
    <Operation key={kind} p={p} kind={kind} busy={busy} act={act} now={now}/>
    </div>
  </main>;
}
