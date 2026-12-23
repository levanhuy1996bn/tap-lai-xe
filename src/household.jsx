import React,{useEffect,useState} from 'react';
import {people,actions,places,stops,relations,rights,tasks,outings,calendar,working,location,spot,hour,day,available,canView,permission} from './game/household.js';
import {homes} from './game/homes.js';
import {money} from './game/career.js';
import './household.css';

const weekdays=['T2','T3','T4','T5','T6','T7','CN'];
function stamp(h,t){
  const {weekday,time}=calendar(h,t);
  return weekdays[weekday]+' '+[Math.floor(time),Math.floor(time%1*60)].map(n=>String(n).padStart(2,'0')).join(':');
}
const Portrait=React.lazy(()=>import('./family-portrait.jsx'));
export default function Household({profile:p,route,navigate,act,busy,initial=0}){
  const [tab,page]=useState(0),[i,choose]=useState(initial),[now,tick]=useState(Date.now),[kin,setKin]=useState(0);
  const [selected,select]=useState(null);
  const [msg,note]=useState(''),[viewer,view]=useState('');
  const h=p.driver_life?.household??{},links=h.links??{},members=h.members??{},b=h.plan,m=members[i],link=links[i];
  const person=people[i],pos=spot(route,p,i,now);
  const {date}=calendar(h,now),remaining=t=>Math.max(0,Math.ceil((t-now)/1000));
  const done=k=>link?.memories.some(e=>e.date===date&&e.what===k);
  const pending=b&&now<b.at+hour;
  const late=h.late?.[i]??(i%2===1);
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),500);return ()=>clearInterval(timer)},[]);
  async function send(op,n,j=i){
    const result=await act('household',op+':'+j+(n==null?'':':'+n));
    note(result?op==='meet'?'Đã lưu ảnh nhóm riêng tư trong Album.':op==='give'?'Đã góp 1.000 ₫ vào quỹ.':'':'Chưa thực hiện được. Kiểm tra lịch, quyền và số dư.');
    tick(Date.now());
    if(result&&op==='book')page(1);
    if(result&&op==='end')page(0);
  }
  const btn=(op,label,disabled=false,n,j=i)=><button key={[op,n,j].join(':')} disabled={busy||disabled} onClick={()=>send(op,n,j)}>{label}</button>;
  const known=Object.keys(links).map(Number);
  const photos=(h.album??[]).map((photo,k)=>({photo,k})).filter(({photo})=>canView(h,photo,viewer===''?undefined:+viewer));
  return <section className="family76">
    <div className="family-heading"><b>An Bình · {stamp(h,now)}</b><span>{money(p.balance)}</span></div>
    <div className="family-tabs">{['Cư dân','Hẹn gặp','Hộ nhà','Album'].map((label,k)=><button key={k} aria-pressed={tab===k} onClick={()=>{page(k);note('');view('')}}>{label}</button>)}</div>
    {msg&&<small role="status">{msg}</small>}
    {tab!==3&&<select aria-label="Chọn cư dân" value={i} onChange={e=>{choose(+e.target.value);note('')}}>
      {people.map(r=><option key={r.id} value={r.id}>{r.name} · {r.role}{members[r.id]?' · Cùng hộ':links[r.id]?' · Bạn':''}</option>)}
    </select>}
    {tab===0&&<>
      <div className="family-person"><b style={{borderColor:person.color}}>{person.name} · {link?.score||0}/100</b>
        <span>{person.role} · {person.vehicle} · Thích {person.hobby}</span>
        <span>{m?'Sống cùng bạn':'An Bình · Căn '+(1+(person.house+(h.moves?.[i]||0))%4)} · {m?.chore?.until>now&&permission(h,i,[0,3,1,2][m.chore.task])?tasks[m.chore.task]:working(h,i,now)?'Đang làm việc':'Ngoài ca'}</span>
        <progress max="100" value={link?.score||0}/>
      </div>
      {pos&&<button onClick={()=>navigate(pos)}>GPS · {pos.label}</button>}
      <small>Ca {late?'12–20h':'8–16h'} · Nghỉ {weekdays[(i+5)%7]} và CN · 40 giây mỗi giờ mô phỏng</small>
      <div className="family-days">{weekdays.map((d,j)=><span key={j} data-current={j===date%7}>{d}<br/>{working(h,i,now+(j-date%7)*day+(14-calendar(h,now).time)*hour)?'Ca':'Nghỉ'}</span>)}</div>
      <details><summary>Theo dõi một ngày</summary>
        {[6,8,12,16,20,21].map(t=><p key={t}>{t}h · {places[location(h,i,now+(t-calendar(h,now).time)*hour+1)]}</p>)}
      </details>
      {!link?btn('hello',h.ended?.[i]===date?'Có thể làm quen lại ngày mai':'Làm quen',h.ended?.[i]===date):<>
        <small>{working(h,i,now)?'Đang trong ca. Mình hẹn sau giờ làm nhé.':person.story}</small>
        {btn('visit',done('visit')?'Đã thăm hôm nay':'Thăm hỏi',done('visit'))}
        {!done('help')&&!done('decline')&&<><small>Nhờ bạn nhận hộ bưu kiện tại sảnh.</small>{btn('help','Nhận giúp')}{btn('decline','Từ chối')}</>}
        <details><summary>Kỷ niệm · {link.memories.length}</summary>{link.memories.map(e=><p key={e.at+e.what}>{stamp(h,e.at)} · {actions[e.what]}</p>)}</details>
        <details><summary>Đổi ca, chuyển căn và quan hệ</summary>
          {btn('shift','Đổi ca làm',pending&&b.guests.includes(i))}{btn('move','Đổi căn hộ',!!m)}
          {btn('end','Kết thúc quan hệ và thu hồi quyền')}
        </details>
      </>}
    </>}
    {tab===1&&<>
      {b&&<div className="family-person"><b>{outings[b.kind]} · {places[stops[b.kind]]}</b>
        <span>{stamp(h,b.at)} · {now<b.at?'Còn '+remaining(b.at)+' giây':!pending?'Lỡ hẹn':now>=b.at+10000?'Đến muộn':'Đúng giờ'}</span>
        <small>Ghế 1 · Tôi {b.guests.map((j,k)=><span key={j}> · Ghế {k+2} · {people[j].name}</span>)}</small>
        {pending&&b.kind>=3&&now<b.at&&m&&!b.guests.includes(i)&&btn('add',available(h,[i],b.at)?'Thêm '+person.name:'Khách bận giờ này',b.guests.length>=3||!available(h,[i],b.at))}
        {pending&&now>=b.at&&spot(route,p,b.guests[0],now)&&<button onClick={()=>navigate(spot(route,p,b.guests[0],now))}>GPS · Điểm hẹn</button>}
        {pending&&btn('meet','Gặp và chụp ảnh',now<b.at,null,b.guests[0])}
        {btn('later','Hẹn lại sau một giờ',false,null,b.guests[0])}
        {btn('cancel','Hủy hẹn',false,null,b.guests[0])}
      </div>}
      {!pending&&link&&<><small>Chọn giờ trống gần nhất. Sự kiện gia đình cần thành viên cùng hộ. Tối đa 4 ghế.</small>
        {outings.map((label,k)=>btn('book',label,k>=3&&!m,k))}</>}
      {!link&&!pending&&<small>Hãy làm quen tại mục Cư dân.</small>}
    </>}
    {tab===2&&<>
      {!link?<p>Làm quen trước khi mời về ở chung.</p>:!h.id?btn('create','Tạo hộ gia đình'):<>
        <b>{homes[p.home]?.label??'Khu nhà trọ'} · {Object.keys(members).length}/4 người ở cùng</b>
        {h.invite&&<>{btn('join',people[h.invite.i].name+' · '+(now<h.invite.at?'Chờ phản hồi '+remaining(h.invite.at)+' giây':'Xác nhận ở chung'),now<h.invite.at,null,h.invite.i)}{btn('cancelinvite','Hủy lời mời',false,null,h.invite.i)}</>}
        {!m&&!h.invite&&<>
          <select aria-label="Quan hệ" value={kin} onChange={e=>setKin(+e.target.value)}>{relations.map((r,k)=><option key={k} value={k}>{r}</option>)}</select>
          {btn('invite',link.score<10?'Cần 10 điểm thân thiết':'Mời ở chung',link.score<10||Object.keys(members).length>=4,kin)}
        </>}
        {m&&<>
          <b>{person.name} · {relations[m.relation]}</b>
          {rights.map((label,k)=><label key={k}><input type="checkbox" checked={permission(h,i,k)} disabled={busy} onChange={()=>send('right',k)}/>{label}</label>)}
          <b>Phân công hôm nay</b>
          {tasks.map((label,k)=>{
            const assigned=h.tasks?.[k]?.date===date,bit=[0,3,1,2][k];
            const reason=assigned?people[h.tasks[k].i].name:!permission(h,i,bit)?'Cần quyền '+rights[bit]:k===1&&h.fund<500?'Thiếu quỹ':k===2&&!p.vehicle?'Cần xe':'';
            return btn('task',label+(k===1?' · 500 ₫':'')+(reason?' · '+reason:''),!!reason,k);
          })}
        </>}
        <b>Quỹ tự nguyện · {money(h.fund)}</b>
        <small>Tôi · {money(h.mine||0)} {Object.entries(h.contributions??{}).map(([j,total])=><span key={j}> · {people[j].name} {money(total)}</span>)}</small>
        {btn('give','Góp 1.000 ₫',p.balance<1000)}
        {m&&btn('share','Nhận đóng góp 500 ₫',m.donated===date)}
        {m&&btn('leave','Rời hộ và thu hồi quyền')}
      </>}
    </>}
    {tab===3&&<>
      <select aria-label="Xem album với tư cách" value={viewer} onChange={e=>view(e.target.value)}><option value="">Chủ album</option>{people.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select>
      {!photos.length&&<small>Chưa có ảnh được phép xem.</small>}
      {photos.map(({photo,k})=><article key={photo.id}>{(photos.some(row=>row.photo.id===selected)?selected:photos[0].photo.id)===photo.id?
          <React.Suspense fallback="Đang mở ảnh…"><Portrait photo={photo}/></React.Suspense>:<button onClick={()=>select(photo.id)}>Xem ảnh</button>}
        <small>Tôi · {photo.guests.map(j=>people[j].name).join(' · ')}</small><b>{outings[photo.kind]} · {stamp(h,photo.at)}</b>
        {viewer===''&&known.length>0&&btn('privacy',photo.shared?'Chuyển về riêng tư':'Chia sẻ với người cùng hộ có trong ảnh',false,k,known[0])}</article>)}
    </>}
  </section>;
}
