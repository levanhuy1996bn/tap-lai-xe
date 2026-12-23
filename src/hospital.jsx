import React,{useEffect,useState} from 'react';
import {rooms,roles,flow,health,bedTimes,shortId,items} from './game/hospital.js';
import './hospital.css';

const Room=React.lazy(()=>import('./hospital-room.jsx'));
function Transfer({visit,now}){
  const searching=visit.stage==='dispatch';
  const fraction=Math.min(1,Math.max(0,1-(visit.ready-now)/(searching?3000:5000)));
  const x=searching?260-220*fraction:40+220*fraction;
  return <svg viewBox="0 0 300 78" role="img" aria-label="Điều phối xe giữa hiện trường và Hòa An">
    <rect x="6" y="5" width="288" height="68" fill="#d7ece6" rx="9"/>
    <path d="M28 50H272" stroke="#658285" strokeWidth="17"/>
    <path d="M28 50H272" stroke="white" strokeDasharray="7 6"/>
    <g fill="#184b50" fontSize="12"><text x="15" y="24">Hiện trường</text><text x="195" y="24">Hòa An · B</text></g>
    <g transform={'translate('+x+' 47) scale('+(searching?-1:1)+' 1)'}>
      <path d="M-18 5V-13H6L17-3V5Z" fill="white" stroke="#28555e"/>
      <path d="M-12 -5H0M-6 -11V1" stroke="#d64937" strokeWidth="4"/>
      <circle cx="-10" cy="6" r="4"/><circle cx="10" cy="6" r="4"/>
    </g>
  </svg>;
}
const labels={exam:'Khám',transport:'Xe cấp cứu',bed:'Giường',pack:'Gói hồi phục'};
const cash=n=>n.toLocaleString('vi-VN')+' ₫';
const clock=n=>new Date(n).toLocaleTimeString('vi-VN',{hour12:false});
const roomOf={book:0,queue:1,exam:2,dispatch:3,ride:3,ward:3,bed:4,pharmacy:5,bill:0};
export default function Hospital({profile:p,act,busy,site,navigate,entry}){
  const [three,show]=useState(!!entry);
  const [now,tick]=useState(Date.now),[message,say]=useState(''),[room,look]=useState(null);
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),250);return ()=>clearInterval(timer)},[]);
  const h=p.driver_life?.hospital??{},v=h.visit,w=h.shift,a=v||w;
  const {fatigue,cause,rest}=health(p,now);
  const seconds=t=>Math.max(0,Math.ceil((t-now)/1000));
  const step=w&&flow(w.role,w.urgent)[w.step];
  const current=step?.[2]??roomOf[v?.stage]??(entry==='emergency'?3:0);
  async function send(key){
    say('');
    if(key==='wrong'){say('Chưa khớp hồ sơ. Kiểm tra lại trước khi bàn giao.');return}
    const result=await act('hospital',key);
    if(!result)say('Chưa ghi nhận. Kiểm tra kết nối, ví và trạng thái lượt.');else look(null);
  }
  const btn=(key,text,disabled=false)=><button key={key+text} disabled={busy||disabled} onClick={()=>send(key)}>{text}</button>;
  const wait=(key,text,t)=>btn(key,text+(now<t?' · '+seconds(t)+' giây':''),now<t);
  const beds=()=> <>{now<a.start+18000&&<b>Hết giường · Đang chờ trả giường</b>}
    {bedTimes(a).map((t,i)=>wait('bed'+(i+1),'Giường '+(i+1)+(t>now?' · Có khách':' · Trống'),t))}</>;
  const lines=v?.urgent?items:{exam:items.exam,pack:items.pack};
  const invoice=rows=>Object.entries(rows).map(([k,n])=><div key={k}>{labels[k]} · {cash(n)}</div>);
  return <div className="ha74">
    <header><b>✚ Hòa An · 24/24</b><span>{cash(p.balance)}</span></header>
    <small>Mô phỏng trong game · {cause} · Mệt {fatigue}%</small>
    <progress max="100" value={fatigue}/>
    {wait('rest',rest?'Đang hồi phục':'Nghỉ 8 giây',h.rest||0)}
    {p.active&&<small>Đóng điện thoại để tiếp tục nhiệm vụ. Đồng hồ giao hàng vẫn chạy.</small>}
    {site&&navigate&&<button onClick={()=>navigate({...site.stop,label:site.label})}>GPS · Bệnh viện Hòa An</button>}
    <div className="ha74-map">{rooms.map((name,i)=><button key={i} aria-label={'Xem khu '+name} aria-pressed={(room??current)===i} onClick={()=>look(i)}>{i===current?'● ':''}{name}</button>)}</div>
    <small>{['Lối khách A · Lấy số và thanh toán','Ghế chờ · Theo dõi số gọi','Khám theo lịch','Làn xe B · Bàn giao cáng','Hai giường theo dõi','Kho và quầy trả gói'][room??current]}</small>
    <button onClick={()=>show(!three)}>{three?'Đóng phòng 3D':'Xem phòng 3D'}</button>
    {three&&<div style={{height:166,minWidth:0}}><React.Suspense fallback="Đang mở phòng…"><Room room={room??current}/></React.Suspense></div>}
    {['dispatch','ride'].includes(v?.stage)&&<Transfer visit={v} now={now}/>}
    {message&&<b role="alert">{message}</b>}
    {a&&<strong>{w?roles[w.role]:v.follow?'Tái khám':'Lượt khám'} · {shortId(a.id)} · {rooms[current]}</strong>}
    {p.active?.kind==='ambulance'&&<b>Xe {shortId(p.active.id)} · {p.active.status==='accepted'?'Theo GPS tới hiện trường':'Đưa khách đến điểm bàn giao'}</b>}
    {!a&&<>
      {btn('book','Đặt lịch sau 10 giây')}{btn('later','Đặt lịch sau 1 phút')}
      {btn('queue','Lấy số tại quầy')}
      {!!h.history?.length&&btn('follow','Hẹn tái khám')}
    </>}
    {!w&&(!v||['book','queue'].includes(v.stage))&&btn('call',v?'Rời hàng và gọi xe cấp cứu':'Gọi xe cấp cứu')}
    {v&&<small>{v.urgent?'Xe và lưu bệnh · 3.000 ₫':'Khám và nhận gói · 1.600 ₫'}</small>}
    {v?.stage==='book'&&<>
      <b>Lịch hẹn {clock(v.at)}</b>{wait('queue','Xác nhận và lấy số',v.at)}
      {btn('move','Đổi giờ +30 giây')}{btn('leave','Hủy lịch')}
    </>}
    {v?.stage==='queue'&&<>
      <b>Số A{v.number} · {now>=v.until?'Đã trả lượt':now<v.ready?Math.ceil(seconds(v.ready)/3)+' khách trước bạn':'Đến lượt · còn '+seconds(v.until)+' giây'}</b>
      {now>=v.until?btn('queue','Lấy số mới'):wait('exam','Vào khám',v.ready)}{btn('leave','Rời hàng')}
    </>}
    {v?.stage==='dispatch'&&wait('locate','Xe đang tìm bạn · Xác nhận vị trí',v.ready)}
    {v?.stage==='ride'&&wait('admit','Vận chuyển · Bàn giao cấp cứu',v.ready)}
    {v?.stage==='ward'&&beds()}
    {['bed','exam'].includes(v?.stage)&&wait('release',v.bed?'Trả giường '+v.bed:'Hoàn tất khám',v.ready)}
    {v?.stage==='pharmacy'&&btn('pack','Nhận gói hồi phục')}
    {v?.stage==='bill'&&<>{invoice(lines)}{p.balance<Object.values(lines).reduce((a,b)=>a+b)&&<b>Chưa đủ tiền. Hóa đơn được giữ lại, có thể đóng điện thoại để kiếm thêm.</b>}{btn('pay','Thanh toán và ra viện · '+cash(Object.values(lines).reduce((a,b)=>a+b)))}</>}
    {!a&&<>
      {h.incoming&&<b>Bàn giao từ xe · {shortId(h.incoming)}</b>}
      <b>Ca y tế · 2.500 ₫</b>
      {h.transfer&&btn('continue','Nhận bàn giao '+shortId(h.transfer.id)+' · '+roles[h.transfer.role],!!p.active||!!p.driver_life?.work?.shift||!!p.driver_life?.mallOps?.shift)}
      {Object.entries(roles).map(([k,name])=>btn(k,'Ca '+name,!!p.active||!!p.driver_life?.work?.shift||!!p.driver_life?.mallOps?.shift))}
      {h.last&&<small>Bàn giao {shortId(h.last.id)} · {cash(h.last.pay)}</small>}
    </>}
    {w&&(w.paused?<>{btn('resume','Nối lại ca',!!p.active||!!p.driver_life?.work?.shift||!!p.driver_life?.mallOps?.shift)}{btn('handover','Bàn giao sớm · Không lương')}</>:<>
      <small>{w.urgent?'Khách cấp cứu · Cần theo dõi tại giường':'Khách theo lịch · Nghỉ tại phòng khám'}</small>
      {w.role==='pharm'&&<b>{!w.step?'Hết hàng · Kho còn 2 gói':'Tồn quầy '+w.stock+' · Kho '+(w.step===4?1:0)}</b>}
      {step&&<b>{step[1]}</b>}
      {step?.[0]==='bed'?beds():step?.[0]==='match'?<>
        {btn('wrong','Khách khác')}{btn('match-'+shortId(w.id),'Khách '+shortId(w.id))}
      </>:step?.[3]?<>
        {btn(step[0]+(w.urgent?'1':'0'),step[3])}{btn('wrong',step[4])}
      </>:step?wait(step[0],step[0]==='finish'?step[1]:'Xác nhận · '+step[1],w.ready||0):wait('handover','Bàn giao và nhận lương',w.start+8000)}
      {step&&<>{btn('pause','Tạm dừng ca')}{btn('handover','Bàn giao sớm · Không lương')}</>}
    </>)}
    <details><summary>Hóa đơn riêng tư · {h.history?.length||0}</summary>
      {h.history?.map(b=><article key={b.code}><b>{b.code}</b><small>{new Date(b.at).toLocaleString('vi-VN')}</small>{invoice(b.lines)}Tổng {cash(b.total)}</article>)}
    </details>
  </div>;
}
