import React,{useEffect,useState} from 'react';
import {Duty} from './pilot.jsx';
import {money} from './game/career.js';
import {seats} from './game/air-passenger.js';
import {travelers,pallets,roles,crewPay,opsCode,bagList,palletCode,opsRole} from './game/air-ops.js';
import './air-ops.css';

function Manifest({m}){
  const tags=bagList(m);
  return <div className="ops-manifest">
    <strong>{opsCode(m)} · Hải Minh H2 → Bắc Thành B2</strong>
    <table><thead><tr><th>Khách</th><th>Ghế</th><th>Thẻ kiện</th><th>Trạng thái</th></tr></thead>
      <tbody>{travelers.map((p,i)=>{
        const seat=m.seats[i];
        return <tr key={i}><td>{p.name}</td><td>{seat??'—'}</td>
          <td>{seat?tags.filter(tag=>tag.includes('-'+seat+'-')).map(tag=>
            <span key={tag}>{tag.slice(-4)}{m.step>11+tags.indexOf(tag)?' ✓ ': ' '}</span>):p.bags+' kiện'}</td>
          <td>{!seat?'Đợi quầy':m.step>6+i?'Đã phục vụ':m.step>3+i?'Trên tàu bay':'Có vé'}</td></tr>;
      })}</tbody>
    </table>
    <div className="ops-load">{pallets.map((p,i)=><div key={i} data-ready={m.step>14+i}>
      P{i+1} · {p.weight} kg · {m.step>14+i?'Khoang '+p.bay+' ✓':'Chờ xếp'}
    </div>)}</div>
  </div>;
}
function Work({m,send,busy}){
  const [seat,select]=useState(''),[bags,pack]=useState(0),[hint,tell]=useState('');
  const [now,tick]=useState(Date.now);
  const i=m.step,role=opsRole(i),tags=bagList(m);
  const left=[2,9,16].includes(i)?Math.max(0,Math.ceil((m.started+5000-now)/1000)):0;
  useEffect(()=>{
    if(!left)return;
    const timer=setInterval(()=>tick(Date.now()),250);
    return ()=>clearInterval(timer);
  },[!!left]);
  function option(label,key,correct=true,disabled=false){
    return <button key={key} disabled={busy||!!left||disabled} onClick={()=>{
      if(!correct){tell('Chưa khớp phiếu chuyến. Kiểm tra lại trước khi xác nhận.');return}
      send(key);
    }}>{label}</button>;
  }
  const used=m.seats;
  return <>
    <p>Đã nhận {money(m.paid)} · {m.first>0?'NPC đã bàn giao các bước trước':'Ca liên hoàn'}</p>
    <Manifest m={m}/>
    <article>
      <b>{roles[role]} · {money(crewPay[role])}</b>
      {i<3?<><p>{travelers[i].name} · {travelers[i].bags} kiện ký gửi · Chọn ghế trống</p>
        <div className="ops-seats">{seats.map(k=><button key={k} aria-pressed={seat===k} disabled={used.includes(k)} onClick={()=>select(k)}>{k}</button>)}</div>
        {[0,1,2].map(n=><button key={n} aria-pressed={bags===n} onClick={()=>pack(n)}>{n} kiện</button>)}
        {option('Cấp vé','seat:'+seat+':'+bags,bags===travelers[i].bags,!seat)}</>:
        i<6?<><p>Đón {travelers[i-3].name} tại cửa H1 · Đối chiếu ghế trên vé</p>
          {used.map(k=>option('Ghế '+k,'board:'+k,k===used[i-3]))}</>:
        i<9?<><p>{used[i-6]} · {travelers[i-6].name} yêu cầu {travelers[i-6].request.toLowerCase()}</p>
          {travelers.map((p,n)=>option(p.request,'serve:'+used[i-6]+':'+n,n===i-6))}</>:
        i===9?<><p>Đủ ba khách · Kiểm tra dây an toàn và lối đi</p>{option('Báo cabin sẵn sàng','secure')}</>:
        i===10?<><p>Chọn sân đỗ tiếp nhận hành lý tại Hải Minh</p>{['H1','H2','B2'].map(k=>option(k,'stand:'+k,k==='H2'))}</>:
        i<14?<><p>Quét thẻ {tags[i-11]} lên xe hành lý</p>
          {[...tags].sort().map(k=>option(k,'load:'+k,k===tags[i-11],tags.indexOf(k)<i-11))}</>:
        i<16?<><p>{palletCode(m,i-14)} · {pallets[i-14].weight} kg · Phiếu tải A 420 kg, B 360 kg</p>
          {['A','B'].map(k=>option('Khoang '+k,palletCode(m,i-14)+':'+k,k===pallets[i-14].bay))}</>:
        i===16?<><p>Đã xếp ba kiện và hai pallet · Thu xe phục vụ</p>{option('Giải phóng sân đỗ','clear')}</>:
        <><p>Đối chiếu tổng khối lượng hai pallet để nhận tàu bay. Chuyển sân về H2 nhận {money(240000)}.</p>
          {[720,780,840].map(n=>option(n+' kg','weight:'+n,n===780))}</>}
      {left>0&&<p>Đang xử lý bàn giao · {left} giây</p>}
      {hint&&<p role="alert">{hint}</p>}
    </article>
  </>;
}
export default function AirOps({profile,car,act,busy,error,close}){
  const {airOps:m,airOpsReceipt:r,pilot:t}=profile.driver_life;
  const [confirm,ask]=useState(false),[note,tell]=useState('');
  async function send(key,b){
    if(busy)return;
    if(b)car.pilotPlane=b;
    try{
      const next=await act(t?'pilot':'air_ops',key);
      tell(next?'':'Chưa lưu được bước này. Hãy thử lại.');
      ask(false);
    }finally{delete car.pilotPlane}
  }
  return <main className={'hm-city hm-port school'+(t?'':' ops-desk')}>
    {t?<Duty key={t.step+'-'+t.started+'-'+t.retries} {...{t,send,busy}} manifest={opsCode(m)}/>:<section>
      {m?<Work key={m.step} {...{m,send,busy}}/>:<>
        {r&&<div className="ops-last">{opsCode(r)} · Đã đỗ {r.diverted?'H2':'B2'} · Tổng công {money(r.paid)}</div>}
        <b>TX246C · Hải Minh → Bắc Thành</b>
        <p>Chọn nghề bắt đầu. NPC hoàn tất phần trước. Bạn có thể tiếp tục nghề kế tiếp hoặc rời ca và giữ tiền đã nhận.</p>
        {roles.map((label,i)=><button className="ops-start" disabled={busy} key={i} onClick={()=>send('start:'+i)}>
          {label}<span>{money(crewPay[i])}</span></button>)}
      </>}
    </section>}
    <header><strong>{t?'Phi công hàng hóa':'Việc làm hàng không'}</strong>
      {!m?<button onClick={close} disabled={busy}>Về sân bay</button>:confirm?<>
        <button onClick={()=>send('abort')} disabled={busy}>{t?'Hủy bay, về phiếu tải':'Kết thúc ca'}</button>
        <button onClick={()=>ask(false)}>Quay lại</button></>:<button onClick={()=>ask(true)}>{t?'Hủy bay':'Rời ca'}</button>}
    </header>
    {(error||note)&&<div className="ops-error" role="alert">{error||note}</div>}
  </main>;
}
