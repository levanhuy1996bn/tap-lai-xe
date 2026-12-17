import {pollVisible,pollMs} from './game/poll.js';
import {newId} from './uuid.js';
import React,{useEffect,useRef,useState} from 'react';
import {Copy,Users,RefreshCw} from 'lucide-react';
import {socialRpc,useProgress} from './account.jsx';
import {market,money} from './game/career.js';
import {assigned} from './game/business.js';
import {HomeView} from './interior.jsx';
import './friends.css';

function Message({body}){
  const prefix=['/doan-xe#room/','/#doan-xe/'].map(path=>location.origin+path).find(url=>body.startsWith(url));
  const path=prefix&&body.slice(prefix.length);
  return path&&/^[a-zA-Z0-9_-]+(?:\/[a-f0-9-]{36})?$/.test(path)
    ?<a href={'/doan-xe#room/'+path}>Vào đoàn được mời →</a>:body;
}
const labels={friend:'Bạn bè',sent:'Đã mời',received:'Lời mời đến'};
export default function Friends({compact=false,trading=false}){
  const {user}=useProgress();
  return user?<Contacts key={user.id} trading={trading} compact={compact}/>:<section className="friends"><h2><Users/> Bạn bè</h2>
    <p>Đăng nhập để nhận mã kết bạn, nhắn tin riêng, thăm nhà và giao dịch xe. Khách vẫn có thể vào Đoàn xe bằng link mời.</p></section>;
}
function Contacts({compact,trading}){
  const [data,setData]=useState(null),[busy,setBusy]=useState(false);
  const [status,setStatus]=useState(''),[tab,setTab]=useState(trading?'Mua bán xe':'Tin nhắn');
  const [offline,setOffline]=useState(false),[draft,setDraft]=useState('');
  const current=useRef(null),pending=useRef(false),attempt=useRef(null),log=useRef(null);
  async function send(action='read',peer=current.current,value=null,auto=false){
    if(pending.current){
      if(!auto)setStatus('Đang đồng bộ. Vui lòng thử lại sau giây lát.');
      return;
    }
    pending.current=true;
    if(!auto){setBusy(true);setStatus('')}
    try{
      if(action==='message'&&(attempt.current?.value!==value||attempt.current?.peer!==peer)){
        attempt.current={value,peer,id:newId()};
      }
      const result=await socialRpc(action,peer,value,action==='message'?attempt.current.id:null);
      if(action==='message'){setDraft('');attempt.current=null}
      if(action==='purchase')setStatus('Đã nhận xe trong gara.');
      if(action==='remove'||!result.friends.some(f=>f.code===peer))peer=null;
      if(current.current!==peer){setDraft('');setTab(trading?'Mua bán xe':'Tin nhắn')}
      current.current=peer;
      setOffline(false);
      setData(result);
    }catch{
      if(action==='read')setOffline(true);
      else setStatus(action==='invite'?'Không gửi được lời mời. Kiểm tra mã bạn bè.':
        'Chưa xác nhận được thao tác. Hãy làm mới và kiểm tra quyền, xe hoặc số dư.');
      return false;
    }finally{pending.current=false;setBusy(false)}
  }
  const chatting=!!current.current && tab==='Tin nhắn';
  useEffect(()=>pollVisible(
    ()=>send('read',current.current,null,true),
    chatting?pollMs.chat:pollMs.contacts,{immediate:!data}
  ),[chatting]);
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[data?.notes.at(-1)?.id,tab]);
  const peer=current.current;
  const friend=data?.friends.find(f=>f.code===peer);
  const p=data?.profile,shop=p&&market(p);
  const car=id=>shop.fleet.find(v=>v.id===id)?.label??id;
  const home=id=>id==='room'?'Phòng trọ':shop.homes[id]?.label;
  const buy=data?.buying,sell=data?.selling;
  return <section className="friends">
    <header><h2><Users/> Bạn bè</h2>
      {data&&<button onClick={async()=>{try{await navigator.clipboard.writeText(data.code);setStatus('Đã sao chép mã kết bạn.')}catch{setStatus('Mã của bạn · '+data.code)}}}>
        Mã của tôi · {data.code} <Copy size={15}/></button>}
      <button disabled={busy} onClick={()=>send()}><RefreshCw size={16}/> Làm mới</button>
    </header>
    {offline&&<p role="alert">Chưa đồng bộ được. Game sẽ tự thử lại khi có mạng.</p>}
    {status&&<p role="status">{status}</p>}
    {!data&&!offline&&<p>Đang mở danh sách bạn bè…</p>}
    {data&&<div className="friends-grid">
      <div><form onSubmit={e=>{e.preventDefault();send('invite',e.target.elements.code.value.trim().toUpperCase())}}>
        <input name="code" aria-label="Mã bạn bè" placeholder="Mã 12 ký tự" maxLength={12} pattern="[a-fA-F0-9]{12}" required/>
        <button disabled={busy||offline}>Kết bạn</button></form>
        {!data.friends.length&&<p>Gửi mã của bạn cho người muốn kết bạn. Chỉ hai bên đã đồng ý mới nhắn tin được.</p>}
        {data.friends.map(f=><button key={f.code} disabled={busy} aria-pressed={f.code===peer} onClick={()=>send('read',f.code)}>
          {f.code} · {labels[f.state]}{f.invited?' · Mời thăm nhà':''}</button>)}</div>
      <div>{!friend?<p>Chọn một người để xem lời mời hoặc trò chuyện.</p>:<>
        <header><strong>{peer}</strong>
          {friend.state==='received'&&<button disabled={busy||offline} onClick={()=>send('accept')}>Đồng ý</button>}
          <button disabled={busy||offline} onClick={()=>{if(friend.state!=='friend'||confirm('Hủy kết bạn và xóa cuộc trò chuyện của cả hai?'))send('remove')}}>
            {friend.state==='received'?'Từ chối':friend.state==='sent'?'Thu hồi':'Hủy kết bạn'}</button></header>
        {friend.state==='friend'&&!offline&&<>
          {!compact&&<nav>{['Tin nhắn','Thăm nhà','Mua bán xe'].map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}</nav>}
          {tab==='Tin nhắn'&&<>
            <div ref={log} className="friend-chat">{data.notes.length?data.notes.map(n=><p key={n.id} className={n.mine?'mine':''}>{compact?n.body:<Message body={n.body}/>}
              <small>{new Date(n.sent).toLocaleString('vi-VN')}</small></p>):'Chưa có tin nhắn.'}</div>
            <form onSubmit={e=>{e.preventDefault();if(draft.trim())send('message',peer,draft.trim())}}>
              <input aria-label="Tin nhắn riêng" placeholder="Nhắn riêng…" value={draft} disabled={busy} onChange={e=>setDraft(e.target.value)} maxLength={300}/>
              <button disabled={busy||!draft.trim()}>Gửi</button></form>
            <small>Hiển thị 40 tin gần nhất. Dán link mời phòng riêng để cùng đi phượt.</small>
          </>}
          {tab==='Thăm nhà'&&<>
            <label>Cho bạn này xem nội thất<select disabled={busy} value={data.shared??''} onChange={e=>send('share',peer,e.target.value||null)}>
              <option value="">Không cho phép</option>
              {p.homes.map(id=><option key={id} value={id} disabled={!!p.estate?.leases?.[id]}>{home(id)}</option>)}</select></label>
            {data.visit?<><h3>{home(data.visit.home)} · Chỉ xem</h3><HomeView key={peer+data.visit.home} {...data.visit} guest/></>:<p>Bạn này chưa mở cửa hoặc nhà đang cho thuê.</p>}
          </>}
          {tab==='Mua bán xe'&&<>
            <p>Ví · {money(p.balance)}. Giá bán bằng 75% giá mua mới, gồm màu sơn và nâng cấp. Hai bên cần cùng bảng giá và không có chuyến đang làm.</p>
            {buy&&<article><strong>{car(buy.model)} · {money(buy.price)}</strong>
              <p>{buy.xp} XP · Năng lượng {Math.round(buy.energy)}% · Hư hỏng {Math.round(buy.damage)}%</p>
              <p>{p.balance>=buy.price?'Sau khi mua còn '+money(p.balance-buy.price):'Cần thêm '+money(buy.price-p.balance)}
                {shop.prices[buy.model]>buy.price?' · Tiết kiệm '+money(shop.prices[buy.model]-buy.price)+' so với xe mới':''}</p>
              <button disabled={busy||!!p.active||p.xp<buy.xp||p.balance<buy.price||p.owned.includes(buy.model)}
                onClick={()=>{if(confirm('Mua '+car(buy.model)+' với giá '+money(buy.price)+'?'))send('purchase',peer,buy.id)}}>Mua xe</button></article>}
            {sell?<p>Đang chào bán {car(sell.model)} · {money(sell.price)} {p.revision!==sell.revision&&'· Hồ sơ đã đổi, cần gửi lại.'}
              <button disabled={busy} onClick={()=>send('withdraw')}>Rút đề nghị</button></p>:
            <form key={peer} onSubmit={e=>{e.preventDefault();const id=e.target.elements.car.value;
              if(confirm('Cho phép bạn này mua '+car(id)+' với giá '+money(shop.prices[id]*.75)+'?'))send('offer',peer,id)}}>
              <select required name="car" aria-label="Xe chào bán" defaultValue=""><option value="" disabled>Chọn xe dự phòng</option>
                {p.owned.filter(id=>!shop.fleet.find(v=>v.id===id)?.transitId&&id!==shop.base&&id!==p.vehicle&&!assigned(p,id)).map(id=>
                  <option key={id} value={id}>{car(id)} · {money(shop.prices[id]*.75)}</option>)}</select>
              <button disabled={busy||!!p.active}>Chào bán</button></form>}
            <small>Đề nghị hết hiệu lực khi hồ sơ nghề nghiệp của người bán thay đổi.</small>
          </>}
        </>}
      </>}</div>
    </div>}
  </section>;
}
