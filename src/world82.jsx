import React,{useState,useRef,useEffect,useMemo} from 'react';
import {newId} from './uuid.js';
import {worldClient} from './world-client.js';
import {regions82 as zones,distance82,timetable,offers82} from './game/world82.js';
import './world82.css';

const titles={create:'Mở hợp tác xã',join:'Gia nhập',rotate:'Đổi mã mời',role:'Phân quyền',leave:'Rời hợp tác xã',
 fund:'Góp quỹ',withdraw:'Rút quỹ',store:'Nhập kho',collect:'Rút hàng',npcBuy:'Mua của NPC',npcSell:'Bán cho NPC',
 job:'Ký quỹ',sale:'Đăng bán',hold:'Giữ hàng',release:'Nhả hàng',pay:'Thanh toán',make:'Đóng gói',deliver:'Giao hàng',
 zone:'Chuyển vùng',cancel:'Hủy lô',block:'Đổi chặn',report:'Báo cáo'};
const ranks=['Khách','Nhân viên','Quản lý','Chủ'];
const stages={open:'Đang mở',held:'Đang giữ',made:'Đã đóng gói',done:'Hoàn tất',cancelled:'Đã hủy'};
const errors={'Pilot full':'Chợ đã đủ 100 lô đang xử lý.','Already holding':'Hãy thanh toán hoặc nhả lô đang giữ trước.','Frozen lot':'Lô đang tạm khóa để xử lý tranh chấp.','Settle firm first':'Hãy tất toán các lô, rút quỹ và hàng trước.',
 'Invalid invitation':'Mã không còn hiệu lực hoặc nhóm đã đủ người.','Unavailable transaction':'Giao dịch không còn khả dụng. Hãy kiểm tra thời hạn, số dư và quyền của bạn.'};
const short=id=>id.slice(0,8);
export default function World82({owner}){
 const client=useMemo(()=>worldClient(owner),[owner]);
 return client?<Exchange key={client.owner} client={client}/>:<section className="w82">
  <header><strong>Chợ Đồng Nam</strong><p>Đồng Nam · Bắc Thành · Hải Minh</p></header>
  <p>Đăng nhập để tham gia chợ thử nghiệm, lập hợp tác xã, đóng gói và giao gạo cùng bạn bè.</p>
  <p>Mỗi tài khoản có 10.000 điểm và 10 bao gạo riêng cho chợ. Điểm không đổi sang tiền nghề nghiệp.</p>
 </section>
}
function Exchange({client}){
 const [data,set]=useState(null),[busy,wait]=useState(false),[note,say]=useState(''),[tick,clock]=useState(0);
 const [tab,go]=useState(0),[qty,count]=useState(1),[price,ask]=useState(100),[code,invite]=useState('');
 const [max,limit]=useState(''),[range,within]=useState(200),[issue,reason]=useState('fraud');
 const lock=useRef(false),stamp=useRef(0),key='vdo:market82:'+client.owner;
 const [pending,save]=useState(()=>localStorage.getItem(key));
 async function run(op='read',payload={},retry=false){
  if(lock.current)return;
  lock.current=true;
  if(op!=='read'||retry)wait(true);
  let req;
  try{
   const cached=localStorage.getItem(key);
   if(cached&&!retry&&op!=='read'){save(cached);say('Cần đối chiếu yêu cầu trước.');return}
   req=retry?JSON.parse(cached):{p_op:op,p_data:payload,p_nonce:op==='read'?null:newId()};
   if(!req){save(null);return}
   if(req.p_nonce){localStorage.setItem(key,JSON.stringify(req));save(JSON.stringify(req))}
   const {data:next,error}=await client.request(req);
   if(error&&(!error.code||error.code==='PGRST000'))throw error;
   if(req.p_nonce&&localStorage.getItem(key)===JSON.stringify(req)){localStorage.removeItem(key);save(null)}
   if(error){
    say(errors[error.message]||(error.code==='PGRST202'?'Cần cập nhật máy chủ 0121.':error.code==='23514'?'Không đủ điểm, hàng hoặc nguồn cung.':'Yêu cầu bị từ chối. Kiểm tra mã và lịch sử.'));
    return;
   }
   stamp.current=performance.now();clock(stamp.current);set(next);
   if(req.p_nonce)say(next.replay?'Đã đối chiếu, giao dịch chỉ ghi một lần.':titles[req.p_op]+' thành công.');
   else if(!cached)say(v=>v.startsWith('Mất mạng')?'':v);
  }catch{say('Mất mạng · Đang giữ trạng thái đã xác nhận.')}
  finally{lock.current=false;wait(false)}
 }
 useEffect(()=>{
  run();
  const resume=()=>{if(!document.hidden)run()};
  const poll=setInterval(resume,5000),timer=setInterval(()=>clock(performance.now()),1000);
  window.addEventListener('online',resume);document.addEventListener('visibilitychange',resume);
  return ()=>{clearInterval(timer);clearInterval(poll);window.removeEventListener('online',resume);document.removeEventListener('visibilitychange',resume)};
 },[]);
 const status=<>{note&&<p role="status">{note}</p>}{pending&&<button disabled={busy} onClick={()=>run('read',{},true)}>Đối chiếu giao dịch</button>}</>;
 if(!data)return <div className="w82">{status}<button onClick={()=>run()}>Tải lại chợ</button></div>;
 const {me,firm,world,orders}=data,now=data.now+tick-stamp.current,cal=timetable(now),manager=me.grade>=2;
 const btn=(label,op,p={},disabled=false,confirmText='')=><button disabled={busy||!!pending||disabled}
  onClick={()=>{if(!confirmText||confirm(confirmText))run(op,p)}}>{label}</button>;
 const amount=<label>Số lượng <input aria-label="Số lượng" type="number" min="1" value={qty} onChange={e=>count(e.target.value)}/></label>;
 const goods={qty:+qty,price:+price};
 const visible=offers82(orders,me.zone,max,range);
 const row=o=>{
  const lot={lot:o.id},job=o.kind==='job',next=(o.zone+1)%3,left=Math.max(0,Math.ceil((o.until_at-now)/1000));
  return <article key={o.id}>
   <b>#{o.id} · {o.qty} bao gạo · {o.price} điểm</b>
   <small>{zones[o.zone]} {job?'→ '+zones[next]: '· '+distance82(me.zone,o.zone)+' km'} · {o.ours?'HTX của bạn':short(o.author)}</small>
   <p>{o.frozen?'Tạm khóa':stages[o.stage]} {o.stage==='held'&&left+'s'}</p>
   {!o.frozen&&<>
    {o.ours&&manager&&['open','made'].includes(o.stage)&&btn('Hủy lô','cancel',lot,false,job?'Hoàn phần công chưa trả, hàng đã đóng về kho?':'Thu hồi hàng về kho?')}
    {!job&&!o.ours&&o.stage==='open'&&btn('Giữ 30 giây','hold',lot,me.cash<o.price)}
    {o.held&&o.stage==='held'&&<>{btn('Trả '+o.price+' điểm','pay',lot,!left)}{btn('Nhả hàng','release',lot)}</>}
    {job&&o.stage==='open'&&btn('Đóng gói · +'+Math.floor(o.price*.6),'make',lot,me.zone!==o.zone||me.stock<o.qty)}
    {job&&o.stage==='made'&&(o.produced?<small>Chờ đồng đội giao hàng</small>:btn('Giao hàng · +'+(o.price-Math.floor(o.price*.6)),'deliver',lot,me.zone!==next))}
   </>}
   {!o.ours&&o.author!==me.tag&&btn(me.blocked.includes(o.author)?'Bỏ chặn':'Chặn','block',{target:o.author})}
   {btn('Báo cáo','report',{...lot,issue},data.cases.some(x=>x.lot===o.id),'Gửi báo cáo lô #'+o.id+' cho quản trị viên?')}
  </article>
 };
 return <section className="w82">
  <header><small>CHỢ ĐỒNG NAM · THỬ NGHIỆM</small>
   <strong>{me.cash.toLocaleString('vi-VN')} điểm · {me.stock} bao</strong>
   <small>Quỹ thử riêng · Không đổi sang ví nghề</small>
   <p>{zones[me.zone]} · {cal.hour}h · {cal.open?'Ca '+cal.clerk:'Đóng cửa'}</p>
   <small>Xe hàng sau {cal.truck}s · Tàu sau {cal.boat}s</small>
  </header>
  <label>Khu giao nhận<select aria-label="Khu giao nhận" disabled={busy||!!pending} value={me.zone} onChange={e=>run('zone',{qty:+e.target.value})}>{zones.map((z,i)=><option key={z} value={i}>{z}</option>)}</select></label>
  <nav>{['Chợ','HTX','Việc','Sổ'].map((x,i)=><button key={x} aria-pressed={tab===i} onClick={()=>go(i)}>{x}</button>)}<button onClick={()=>run()} aria-label="Làm mới">↻</button></nav>
  {status}
  {tab===0&&<>
   <label>Tổng giá tối đa<input type="number" min="0" placeholder="Tất cả" value={max} onChange={e=>limit(e.target.value)}/></label>
   <label>Bán kính<select value={range} onChange={e=>within(e.target.value)}>{[0,50,150,200].map(n=><option key={n} value={n}>{n} km</option>)}</select></label>
   {visible.length?visible.map(row):<p>Chưa có lô phù hợp. Vào HTX để đăng bán.</p>}
   <article><b>Kho NPC · {world.supply} bao</b><p>Đồng Nam · 0h–20h · Tối đa 20 bao/lần</p>{amount}
    {btn('Mua · '+120*qty,'npcBuy',{qty:+qty},me.zone!==0||!cal.open)}
    {btn('Bán · '+80*qty,'npcSell',{qty:+qty},me.zone!==0||!cal.open)}
   </article>
  </>}
  {tab===1&&(!firm?<>{btn('Mở hợp tác xã','create')}<label>Mã mời<input value={code} onChange={e=>invite(e.target.value.trim())}/></label>{btn('Gia nhập','join',{code},!code)}</>:<>
   <b>{ranks[me.grade]} · {firm.cash} điểm · {firm.stock} bao</b>
   {firm.invite&&<><label>Mã mời<input readOnly value={firm.invite} onFocus={e=>e.target.select()}/></label>{btn('Đổi mã mời','rotate')}</>}
   {amount}
   <div>{btn('Góp quỹ','fund',{qty:+qty})}{btn('Nhập kho','store',{qty:+qty})}
   {me.grade===3&&<>{btn('Rút quỹ','withdraw',{qty:+qty})}{btn('Rút hàng','collect',{qty:+qty})}</>}</div>
   {manager&&<><label>Giá cả lô<input type="number" min="10" value={price} onChange={e=>ask(e.target.value)}/></label>
    {btn('Đăng bán','sale',goods,qty>firm.stock)}
    {btn('Ký quỹ hợp đồng','job',goods,price>firm.cash,'Giữ '+price+' điểm để trả công đóng gói và giao hàng?')}</>}
   {firm.members.map(m=><article key={m.tag}>{m.tag===me.tag?'Bạn':short(m.tag)} · {ranks[m.grade]}
    {me.grade===3&&m.tag!==me.tag&&<div>{btn(m.grade===1?'Bổ nhiệm':'Hạ quyền','role',{target:m.tag,qty:m.grade===1?2:1})}
     {btn('Giao chủ','role',{target:m.tag,qty:3},false,'Chuyển toàn quyền quản lý quỹ và kho?')}</div>}</article>)}
   {btn('Rời hợp tác xã','leave',{},false,'Kho và tiền góp ở lại HTX. Nếu bạn là chủ, người có cấp cao nhất sẽ tiếp quản. Rời nhóm?')}
  </>)}
  {tab===2&&<><p>Đóng gói bằng gạo cá nhân tại điểm xuất phát nhận 60%. Đồng đội đổi khu giao nhận tới đích và giao hàng nhận phần còn lại.</p>
   {orders.filter(x=>x.kind==='job'&&x.ours&&['open','made'].includes(x.stage)).map(row)}</>}
  {tab===3&&<>
   <article><b>Toàn chợ · {world.peak}% hàng ở kho lớn nhất</b>
    <p>Phát {world.minted} · Thu {world.sunk} điểm</p>
    <small>Tồn kho người chơi {world.inventory} bao · Giá bình quân {world.average??'—'} / bao · NPC bổ sung {world.rate} bao/phút · Tổng cấp {world.issued}</small></article>
   {me.blocked.map(target=><div key={target}>{btn('Bỏ chặn '+short(target),'block',{target})}</div>)}
   {data.cases.map(x=><p key={x.lot}>#{x.lot} · {x.decision||'Chờ xử lý'}</p>)}
   {orders.filter(x=>['cancelled','done'].includes(x.stage)).map(row)}
   {data.history.map((x,i)=><small key={i}>{new Date(x.stamp).toLocaleTimeString('vi-VN')} · {titles[x.op]} {x.lot?'#'+x.lot:''} · {x.money} điểm · {x.units} bao</small>)}
  </>}
  <label>Lý do báo cáo<select value={issue} onChange={e=>reason(e.target.value)}><option value="fraud">Gian lận</option><option value="abuse">Quấy rối</option><option value="delivery">Bàn giao</option></select></label>
 </section>
}
