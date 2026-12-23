import {companyFor,pathway} from './game/enterprise.js';
import {companies,capital,canFound} from './game/business.js';
import {buyers,goods,stockAt} from './game/community-jobs.js';
import AssignmentCamera from './assignment-camera.jsx';
import React,{useState,useEffect} from 'react';
import {jobs,canDrive,offer,money} from './game/career.js';
import {tradeName} from './game/trades.js';
import {tradeJobs,tradePoints,rush,serviceJobs,orderFor,ranks,venues,shifts,skillRank,wage} from './game/service-shift.js';

const fields={industry:'Ngành',place:'Địa điểm',shift:'Ca',skill:'Tay nghề',vehicle:'Phương tiện'};
const time=t=>new Date(t).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
const prompts=['Đơn mới','Chọn nguyên liệu chính','Thêm nguyên liệu','Pha chế','Giao đúng bàn','Khách đưa 50.000 ₫ · Trả lại bao nhiêu?'];
function Clock({due,delivery=false}){
  const [now,set]=useState(Date.now);
  useEffect(()=>{
    const id=setInterval(()=>{
      const t=Date.now();
      set(t);
      if(t>=due)clearInterval(id);
    },1000);
    return ()=>clearInterval(id);
  },[]);
  const left=Math.ceil((due-now)/1000);
  return delivery?<span>{left>0?'Đang giao · '+left+' s':'Đã giao'}</span>:
    <p className="rush-clock">Cao điểm · {left>0?left+' giây còn lại':'Quá giờ, trừ 1 sao khi giao'}</p>;
}

function Orders({items}){
  if(!items?.length)return null;
  return <details className="shift-orders"><summary>Đơn giao gần đây ({items.length})</summary>
    {items.map((item,i)=><p key={item.placed+'-'+i}>{item.qty} × {item.qty===1?'Cơm gà':'Mì bò'} → {item.to}<br/>
      <small>{time(item.placed)} · <Clock due={item.due} delivery/></small></p>)}
  </details>;
}

function SupplyPanel({work,product,buyer,choose,route}){
  return <section className="supply-panel">
    <b>Đồng Nam · Bến cá Hải Minh</b>
    <table aria-label="Tồn kho theo lô">
      <thead><tr><th>Lô hàng</th><th>Nguồn</th><th>Bếp</th><th>Siêu thị</th></tr></thead>
      <tbody>{goods.map((name,i)=><tr key={name}><th>{name}</th>
        {[0,3,6].map(offset=><td key={offset}>{stockAt(work,i+offset)}</td>)}</tr>)}</tbody>
    </table>
    <small>Mỗi phiếu làm vườn, chăn nuôi hoặc đánh cá tạo một lô khi kết ca. Chọn tuyến trước khi nhận ca Bán nông sản.</small>
    <div className="shift-filters">
      <label>Hàng bán<select aria-label="Hàng bán" value={product} onChange={e=>choose(+e.target.value)}>
        {goods.map((name,i)=><option key={i} value={i}>{name}</option>)}</select></label>
      <label>Nơi nhận<select aria-label="Nơi nhận" value={buyer} onChange={e=>route(+e.target.value)}>
        {buyers.map((name,i)=><option key={i} value={i}>{name}</option>)}</select></label>
    </div>
    <small>Ca đầu bếp hoặc thu ngân dùng một lô tại nơi nhận và được thêm 5.000 ₫.</small>
  </section>;
}

export function Counter({shift:s,send,busy,camera}){
  const [leave,ask]=useState(false);
  const [mistake,mark]=useState(false);
  const o=orderFor(s);
  const trade=s.venue>=2;
  const unit=s.venue>=8?'phiếu':trade?'đơn':'bàn';
  const pick=async i=>{
    const result=await send(['pick',s.done,s.step,i].join(':'));
    if(result)mark(i!==o.answer);
  };
  return <section className="shift-card">
    {trade&&<b>{tradeName(s.venue)}</b>}
    <small>{venues[s.venue]} · {shifts[s.mode]} · Vào ca {time(s.started)}</small>
    {s.lot!=null&&<small>Hàng địa phương · {goods[s.lot%3]} · +5.000 ₫ khi kết ca</small>}
    {s.venue>=16&&s.venue<=18&&<small>Kết ca nhập {s.mode+1} lô {goods[s.venue-16]}</small>}
    {s.venue===19&&<small>Kết ca giao {s.mode+1} lô {goods[s.product]} → {buyers[s.buyer]}</small>}
    <progress value={s.done*6+s.step} max={(s.mode+1)*6} aria-label="Tiến độ ca"/>
    {s.step===6?<><h3>Hoàn thành {s.done+1} {unit}</h3>
      <button className="mobile-primary" disabled={busy} onClick={()=>send('finish')}>Kết ca · Nhận {money(wage(s.venue,s.mode,s.owned,s.lot))}</button></>:<>
      <small>{s.venue>=8?'Phiếu':'Đơn'} {s.done+1}/{s.mode+1}{!trade&&<> · Bàn {o.table} · {money(o.price)}</>}</small>
      <h3>{o.name}</h3>
      <p>{o.detail??[o.base+' + '+o.extra,o.method].join(' · ')}</p>
      {o.stock!=null&&<small>Quầy · {o.counter} phần　Kho · {o.stock-o.counter} phần</small>}
      {rush(s)&&<Clock due={s.deadline}/>}
      {s.venue>=5&&s.venue<=7&&s.mode>0&&!s.done&&<small>Từ đơn thứ hai có 60 giây mỗi đơn. Trễ giờ trừ 1 sao.</small>}
      <b>{o.prompt??prompts[s.step]}</b>
      {mistake&&<p role="alert">Chưa đúng, kiểm tra lại đơn và thử tiếp.</p>}
      {s.venue===11&&s.step>=2?<AssignmentCamera key={s.started+'-'+s.done} camera={camera}
        shift={s} order={o} busy={busy} pick={pick}/>:<div className="shift-options">{o.options.map((label,i)=>
        <button key={label} disabled={busy} onClick={()=>pick(i)}>{label}</button>)}</div>}
      {s.mode===0&&(trade||s.step>0)&&<small>Hướng dẫn · Chọn {o.options[o.answer]}</small>}
    </>}
    <small>{s.errors} lần sửa · Dự kiến {Math.max(1,5-s.errors)}/5 ★</small>
    {leave?<><p>Nghỉ ngay sẽ mất lương và tiến độ ca này.</p>
      <button className="mobile-back" disabled={busy} onClick={()=>send('leave')}>Xác nhận nghỉ</button>
      <button className="mobile-back" onClick={()=>ask(false)}>Tiếp tục làm</button></>:
      <button disabled={busy} className="mobile-back" onClick={()=>ask(true)}>Xin nghỉ</button>}
  </section>;
}

export function ServiceBoard({openBusiness,profile:p,act,busy,central,model,accept,camera}){
  const [f,filter]=useState({});
  const work=p.driver_life?.work??{},r=work.review;
  const [selected,choose]=useState(null),[buyer,route]=useState(0);
  const product=selected??Math.max(0,goods.findIndex((_,i)=>stockAt(work,i)>0));
  const recent=r?.venue??0;
  const target=companyFor(recent);
  const points=tradePoints(work,recent);
  const send=key=>act('work_shift',key);
  if(work.shift)return <><Counter camera={camera} shift={work.shift} send={send} busy={busy}/>
    {work.shift.venue===7&&<Orders items={work.deliveries}/>}</>;
  const rows=[...serviceJobs(work.points??0),...tradeJobs(work,!!p.business?.cafe,product,buyer)];
  if(central&&p.vehicle)for(const id of Object.keys(jobs)){
    if(id==='bus'||!canDrive(p,id))continue;
    const j=offer(p,id);
    rows.push({id,industry:j.passenger?'Chở khách':j.handoff?'Giao hàng':'Vận tải và dịch vụ',place:j.from,
      shift:'Theo chuyến',vehicle:model.label,skill:'Đủ điều kiện lái',pay:j.quoted,
      title:(id==='intercity'?'Tuyến cố định · ':'')+j.title,route:j});
  }
  const list=rows.filter(row=>row.pay>=(f.pay||0)&&Object.keys(fields).every(k=>!f[k]||row[k]===f[k]));
  const blocked=p.driver_life?.ticket||p.driver_life?.arrival===3;
  return <>
    <section className="shift-card">
      <small>TAY NGHỀ · {tradeName(recent)} · Tổng {work.count??0} ca</small>
      <h3>{ranks[skillRank(points)]} · {points} điểm</h3>
      {points<6&&<small>Mốc tiếp theo · {points<2?2:6} điểm. Ca từ 4 ★ cộng 2 điểm, còn lại cộng 1.</small>}
      {work.leave&&(work.leave>=(r?.ended??0))&&<p>Đã nghỉ ca lúc {time(work.leave)}.</p>}
      {r&&<p role="status">{r.promoted?'Thăng bậc! ':''}{venues[r.venue]} · {time(r.started)} – {time(r.ended)} · {r.stars}/5 ★ · +{money(r.pay)}</p>}
      <small>Học việc miễn phí, có lương. Mỗi nghề có điểm riêng. Chọn ca để chấm công.</small>
    </section>
    {r&&<button className="mobile-primary" disabled={busy} onClick={()=>openBusiness(target)}>
      {p.business?.[target]?'Quản lý':points>=6?'Đầu tư':'Lộ trình'} · {companies[target].name}
    </button>}
    <details className="shift-orders career-paths"><summary>Từ nghề đến chủ cơ sở</summary>
      <p>Đạt 6 điểm ở một nghề liên quan hoặc đủ XP lái xe, sau đó chuẩn bị vốn mở cơ sở.</p>
      {Object.entries(companies).map(([id,c])=>{
        const path=pathway(p,id);
        return <button key={id} className="mobile-row" disabled={busy} onClick={()=>openBusiness(id)}>
          <span><b>{c.name} · {p.business?.[id]?'Đã mở':money(capital(p,id))}</b>
          <small>{path.roles.map(t=>t.name).join(', ')}</small>
          <small>{canFound(p,id)?'Đủ điều kiện nghề':path.roles[0].points+'/6 điểm · hoặc '+c.xp+' XP'}</small></span>
        </button>;
      })}
    </details>
    <Orders items={work.deliveries}/>
    <div className="shift-filters">
      {Object.entries(fields).map(([k,label])=><label key={k}>{label}
        <select aria-label={label} value={f[k]||''} onChange={e=>filter({...f,[k]:e.target.value})}>
          <option value="">Tất cả</option>{[...new Set(rows.map(row=>row[k]))].map(v=><option key={v}>{v}</option>)}
        </select></label>)}
      <label>Lương tối thiểu<input type="number" min="0" step="5000" placeholder="0 ₫" value={f.pay??''} onChange={e=>filter({...f,pay:e.target.value})}/></label>
    </div>
    <button className="mobile-back" onClick={()=>filter({})}>{list.length} việc · Xóa bộ lọc</button>
    {(work.stock||list.some(j=>j.venue===19))&&<SupplyPanel work={work} product={product} buyer={buyer} choose={choose} route={route}/>}
    {blocked&&<p>Hoàn tất chuyến đi hoặc hủy vé trước khi chấm công.</p>}
    {list.map(j=><button className="mobile-row" key={j.id} disabled={busy||j.locked||j.shortage||!!blocked}
      onClick={()=>j.route?accept(j.id,j.route):send(j.id)}>
      <span><b>{j.route?j.title:(j.points!=null?j.title:j.place)+' · '+j.shift} · {money(j.pay)}</b>
      <small>{j.route?j.place+' → '+j.route.to+' · '+j.route.metres+' m':(j.points!=null?j.place+' · '+j.points+' điểm':j.title)+' · '+j.vehicle}</small>
      {!j.route&&<small>{j.shortage?'Cần '+j.amount+' lô '+goods[product]:j.locked?'Yêu cầu '+j.skill:'Chấm công · '+(j.amount??Number(j.id.slice(-1))+1)+(Number(j.id.split(':')[1])>=8?' phiếu':j.points!=null?' đơn':' bàn')}</small>}
      {j.venue===19&&<small>{goods[product]} → {buyers[buyer]}</small>}
      {j.lot!=null&&<small>Đã gồm 5.000 ₫ dùng hàng địa phương · {goods[j.lot%3]}</small>}
      {j.title==='Chủ quán'&&p.business?.cafe&&<small>Đã gồm 5.000 ₫ chủ cơ sở</small>}</span>
    </button>)}
    {!central&&<p>Về khu trung tâm để nhận thêm việc lái xe.</p>}
  </>;
}
