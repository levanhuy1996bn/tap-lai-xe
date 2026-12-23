import React,{useEffect,useState} from 'react';
import {courses,rooms,venue,partner,assignment,qualified,tuition,clashes,duration} from './game/academy.js';
import {companies} from './game/business.js';
import {tradeName} from './game/trades.js';
import {useProgress} from './account.jsx';
import {qualificationProgress,AUTOMATIC_QUALIFICATION,MANUAL_QUALIFICATION,BASE_QUALIFICATION} from './qualification.js';
import {money} from './game/career.js';
import './academy.css';
const Scene=React.lazy(()=>import('./academy-room.jsx'));
const time=t=>new Date(t).toLocaleTimeString('vi-VN',{hour12:false});
const phases={wait:'Thời khóa biểu',study:'Đang học',submit:'Nộp bài',placement:'Thực tập',intern:'Tại cơ sở',exam:'Thi cuối khóa',teach:'Đứng lớp',grade:'Kết ca'};
export default function Academy({profile:p,act,busy,route,navigate,entry,work,pickup}){
  const records=useProgress()?.records;
  const old=React.useMemo(()=>records?[AUTOMATIC_QUALIFICATION,MANUAL_QUALIFICATION,BASE_QUALIFICATION].filter(t=>qualificationProgress(records,t).completed):[],[records]);
  const life=p.driver_life??{},a=life.academy??{},c=a.course;
  const [selected,select]=useState(entry==='library'?1:entry==='garage'?3:entry==='cafe'?4:entry==='market'?5:0);
  const [credits,count]=useState(1),[later,schedule]=useState(0),[now,tick]=useState(Date.now);
  const [room,visit]=useState(pickup?4:null),[msg,note]=useState('');
  useEffect(()=>{const t=setInterval(()=>tick(Date.now()),400);return ()=>clearInterval(t)},[]);
  const teaching=['teach','grade'].includes(c?.phase);
  const i=teaching?c.i*3:c?.i??selected;
  const [name,,type,place]=courses[i],university=i===1||i===2;
  const fee=tuition(i,credits,p),conflict=clashes(p);
  const site=i===3?route?.places?.find(s=>s.kind==='garage'):route?.cityLots?.find(s=>s.type===(university?'library':i===4?'cafe':i===5?'market':'school'));
  const left=t=>Math.max(0,Math.ceil((t-now)/1000));
  const task=['teach','study','exam','intern'].includes(c?.phase)&&assignment(c);
  const business=companies[partner(i)].name;
  const activeRoom=room??(teaching?c.i*3:c?.phase==='study'&&i===0?[4,0,0,2,1][c.step]:i>=3?3:university?1:0);
  async function send(k){
    if(c?.phase==='exam'){select(c.i);count(c.credits)}
    const next=await act('academy',k);
    if(!next){note('Chưa ghi nhận. Kiểm tra lịch, ca làm, kết nối và số dư.');return}
    const result=next.driver_life.academy;
    note(result.course?.errors>c?.errors?'Chưa đúng. Đọc lại yêu cầu và thử lại.':
      result.course?.phase==='exam'&&c.phase==='intern'?'Đã nhận 1.500 ₫.':
      !result.course&&c?.phase==='exam'?'Đã cấp chứng chỉ '+name+' · Mở ca sáng.':'');
    visit(null);
  }
  const button=(k,label,disabled=false)=><button key={k} data-choice={k.startsWith('pick:')?k:undefined} disabled={busy||disabled} onClick={()=>send(k)}>{label}</button>;
  const advance=async j=>{
    if(await act('work_shift','start:'+venue(j)+':1')){note('Đã nhận ca. Mở Việc làm để bắt đầu.');work?.()}
    else note('Hoàn tất chuyến hoặc ca hiện tại trước.');
  };
  return <section className="edu75">
    <div className="edu-title"><b>HỌC TẬP</b> · {money(p.balance)}<br/>{a.student?'HV-'+a.student.slice(0,8).toUpperCase():'Hồ sơ học viên mới'}</div>
    {msg&&<b role="status">{msg}</b>}
    {conflict&&<small>Trùng ca làm hoặc chuyến đang chạy. Đổi giờ, bảo lưu hoặc hoàn tất ca trước khi vào lớp.</small>}
    {teaching&&<div className="edu-roster">{(c.i?['Lan','Bình','An']:['An','Vy','Minh']).map((student,j)=>
      <span key={student}>{student}<br/>{c.step<1?'Chờ lớp':c.step===1?'Chờ bài':c.step===2?(j===0?'Đã nộp':j===(c.i?1:2)?'Cần trợ giúp':'Đang làm'):c.step===3?'Đã nộp':j===0?(c.i?'6/10':'10/10'):'Đã nhận xét'}</span>)}</div>}
    <strong>{teaching?(c.i?'Giảng viên thực hành':'Giáo viên Ban Mai'):type+' · '+name}</strong>
    {!c&&<>
      <label>Chọn khóa<select value={selected} onChange={e=>{select(+e.target.value);count(1);note('');visit(null)}}>
        {courses.map(([title],j)=><option key={j} value={j}>{title}</option>)}
      </select></label>
      {university&&<label>Tín chỉ<select aria-label="Tín chỉ" value={credits} onChange={e=>count(+e.target.value)}><option value="1">1 tín chỉ</option><option value="2">2 tín chỉ</option></select></label>}
      <label>Giờ học<select value={later} onChange={e=>schedule(+e.target.value)}><option value="0">Ngay bây giờ</option><option value="1">Sau 1 phút</option></select></label>
      <small>{place} · {i===0?'Miễn phí':p.balance<25000?'Học bổng 50% khi ví dưới 25.000 ₫':'Học phí tiêu chuẩn'}</small>
      {a.certs?.[i]?<b>Đã tốt nghiệp</b>:button('join:'+i+':'+credits+':'+later,'Đăng ký · '+money(fee),fee>p.balance)}
    </>}
    {c&&<>
      <b>{phases[c.phase]} · {c.paused?'Bảo lưu':teaching?'Ca thực hành':place+' · '+money(c.fee)}</b>
      {c.paused?button('resume','Học tiếp'):<>
        {c.phase==='wait'&&<>
          <small>{time(c.at)} – {time(c.at+90000)} · {now>=c.at+90000?'Vắng học · Chọn lớp bù':left(c.at)?'Còn '+left(c.at)+' giây':'Đang mở lớp'}</small>
          {button('attend','Vào lớp',conflict||now<c.at||now>=c.at+90000)}
          {button('now','Đổi sang lớp hiện tại')}{button('later','Đổi lớp +1 phút')}
        </>}
        {c.phase==='study'&&<><b>{i>=3?(c.solo?'Tự làm':'Có hướng dẫn'):university?'Đồ án nhóm · '+c.credits+' tín chỉ':'Ngày học'} · {c.step+1}/{duration(c)}</b><progress value={c.step} max={duration(c)}/></>}
        {c.phase==='teach'&&<p>{['Chuẩn bị lớp','Giao bài','Theo dõi học viên','Chấm theo tiêu chí'][c.step]} · {c.step+1}/4</p>}
        {c.phase==='intern'&&<small>{business} · {c.site?'Chi nhánh B':'Cơ sở A'} · {left(c.closes)?'Đóng sau '+left(c.closes)+' giây':'Đã đóng cửa · Chọn nơi khác'}</small>}
        {c.phase==='exam'&&<b>Thực tập {c.score}/100 · Lần thi {(c.tries||0)+1}{c.retry>now?' · Thi lại sau '+left(c.retry)+' giây':''}</b>}
        {c.busUntil>now&&<div style={{height:142,minWidth:0}}><React.Suspense fallback="BM01 đang chạy…"><Scene room={4} until={c.busUntil}/></React.Suspense></div>}
        {c.busUntil>now&&<div className="edu-bus"><b>BM01 · Đến Ban Mai sau {left(c.busUntil)} giây</b><progress value={5000-(c.busUntil-now)} max={5000}/></div>}
        {task&&!(c.busUntil>now)&&!(c.phase==='intern'&&now>=c.closes)&&<>
          {c.phase==='intern'&&<b>Phiếu thực tập · {c.step+1}/4</b>}
          {c.phase==='exam'&&<b>Câu {c.step+1}/3 · Sai một câu phải thi lại</b>}
          {task.name&&<b>{task.name}</b>}
          {task.detail&&<small>{task.detail}</small>}<strong>{task.prompt}</strong>
          {task.hint&&<small>Hướng dẫn · {task.hint}</small>}
          {c.phase==='intern'&&c.step===3&&now<c.placed+5000&&<small>Đang thực tập · {left(c.placed+5000)} giây</small>}
          {task.options.map((opt,j)=>button('pick:'+j,opt,conflict||c.retry>now||c.phase==='intern'&&c.step===3&&now<c.placed+5000))}
        </>}
        {c.phase==='submit'&&button('submit',university?'Nộp đồ án':'Nộp bài thực hành',conflict)}
        {(c.phase==='placement'||c.phase==='intern'&&now>=c.closes)&&<>
          <small>Phản hồi · {c.errors?'Cần rà soát '+c.errors+' lựa chọn đã sửa.':'Hoàn thành đúng ngay lần đầu.'} Đối tác · {business} {p.business?.[partner(i)]?'· Cơ sở của bạn':''}</small>
          {[0,1].map(n=>button('place:'+n,(n?'Chi nhánh B · 180 giây':'Cơ sở A · 30 giây'),conflict||c.phase==='intern'&&c.site===n))}
        </>}
        {c.phase==='grade'&&button('grade','Chốt ca · 2.500 ₫'+(now<c.start+10000?' · '+left(c.start+10000)+' giây':''),conflict||now<c.start+10000)}
        {!teaching?button('pause','Bảo lưu'):c.phase==='teach'&&button('drop','Rời ca không lương')}
      </>}
    </>}
    {site&&navigate&&<button onClick={()=>navigate({...(site.stop??site),label:site.label??place})}>GPS · {site.label??place}</button>}
    <details open={!!entry||undefined}><summary>Khu học tập · {rooms[activeRoom]}</summary>
      <div className="edu-tabs">{rooms.map((r,j)=><button key={r} aria-pressed={activeRoom===j} onClick={()=>visit(j)}>{r}</button>)}</div>
      <Preview room={activeRoom} pickup={pickup}/>
    </details>
    {!c&&<>{button('teach:0','Ca giáo viên',conflict)}{button('teach:1','Ca giảng viên thực hành',conflict)}</>}
    {a.review&&<small>Ca dạy gần nhất · {a.review.score}/100</small>}
    <strong>Chứng chỉ và tay nghề</strong>
    {courses.map(([title],j)=>qualified(p,j)&&<div className="edu-cert" key={j}>
      <b>{title}</b><br/>{a.certs?.[j]?.code??'Công nhận tay nghề Phase 66'}
      {a.certs?.[j]&&<small>{new Date(a.certs[j].at).toLocaleDateString('vi-VN')} · {a.certs[j].tries} lượt thi{[1,2].includes(j)?' · '+a.certs[j].credits+' tín chỉ':''}</small>}
      <button disabled={busy||conflict||!!c&&!c.paused||!!life.ticket} onClick={()=>advance(j)}>Nhận ca sáng · {tradeName(venue(j))}</button>
    </div>)}
    {old.filter(t=>t!==BASE_QUALIFICATION||!old.includes(AUTOMATIC_QUALIFICATION)).map(t=><small key={t.home}>Đã đạt · {t.title} · 3/3</small>)}
    {life.pilotReceipt&&<small>Đã ghi nhận chuyến bay · {new Date(life.pilotReceipt.at).toLocaleDateString('vi-VN')}</small>}
    <small>Điểm nghề từ 2 được công nhận ca sáng. Quyền lái xe và điều kiện bay hiện có được giữ nguyên.</small>
  </section>;
}
function Preview({room,pickup}){
  const [on,show]=useState(!!pickup);
  return <><button onClick={()=>show(!on)}>{on?'Đóng cảnh 3D':'Xem cảnh 3D'}</button>
    {on&&<div style={{height:184}}><React.Suspense fallback="Đang mở lớp…"><Scene room={room}/></React.Suspense></div>}</>;
}
