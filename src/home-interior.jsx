import {HomeView} from './interior.jsx';
import {assigned} from './game/business.js';
import React,{useEffect,useState} from 'react';
import {Bike,CarFront,Truck,House,Sun,Moon} from 'lucide-react';
import {market,money} from './game/career.js';
import {equipment} from './game/garage.js';
import WalkGarage from './walk-garage.jsx';
import {socialRpc,useProgress} from './account.jsx';
import {homeType,resale,themes,capacity,expansionFee,layout,furnishings,rentRate} from './game/homes.js';
import './home-interior.css';

const point=(x,y,h=0)=>[(x-y)*54,(x+y)*27-h];
function Block({x=0,y=0,w=1,d=1,h,z=0,color}){
  const a=point(x,y,z+h),b=point(x+w,y,z+h),c=point(x+w,y+d,z+h),e=point(x,y+d,z+h);
  return <g fill={color}>
    <polygon points={[a,b,c,e].join(' ')}/>
    <polygon style={{filter:'brightness(.82)'}} points={[e,c,point(x+w,y+d,z),point(x,y+d,z)].join(' ')}/>
    <polygon style={{filter:'brightness(.66)'}} points={[b,c,point(x+w,y+d,z),point(x+w,y,z)].join(' ')}/>
  </g>;
}
function Furniture({item}){
  if(item==='bed')return <>
    <Block x={.06} y={.04} w={.88} d={.92} h={13} color="#965736"/>
    <Block x={.06} y={.04} w={.88} d={.1} h={36} color="#a36640"/>
    <Block x={.06} y={.14} w={.88} d={.82} z={13} h={7} color="#fff6dd"/>
    <Block x={.19} y={.15} d={.2} w={.62} z={20} h={5} color="white"/>
    <Block x={.06} y={.42} w={.88} d={.54} z={17} h={6} color="#55a99e"/></>;
  if(item==='plant')return <><Block x={.3} y={.3} d={.4} w={.4} h={19} color="#e79769"/>
    {[0,45,-45,68,-68].map((angle,i)=><ellipse key={angle} transform={`rotate(${angle} 0 8)`} cy="-9" rx="8" ry="22" fill={['#32745b','#509957','#7faf54'][i%3]}/>)}</>;
  if(item==='rug')return <><Block h={2} color="#b65438"/><Block x={.12} y={.12} d={.76} w={.76} z={2} h={1} color="#ffc669"/></>;
  if(item==='lamp')return <><ellipse cy="27" rx="14" ry="7" fill="#484538"/><path d="M0 27V-24" stroke="#484538" strokeWidth="4"/><path d="M-12 -34H12L21 -11Q0 1 -21 -11Z" fill="#ffd366"/></>;
  if(item==='desk')return <>{[.12,.8].map(x=><Block key={x} x={x} y={.2} w={.08} d={.58} h={29} color="#654531"/>)}
    <Block y={.15} d={.68} z={29} h={5} color="#cc8953"/><Block x={.26} y={.25} z={34} w={.49} d={.06} h={18} color="#293b43"/></>;
  return <><Block y={.1} d={.8} h={16} color="#df8849"/><Block y={.1} d={.2} h={35} color="#ed9e61"/>
    {[0,.85].map(x=><Block key={x} x={x} y={.3} w={.15} d={.6} h={24} color="#ffc37c"/>)}</>;
}
export function Room({room,pick,place,busy,night}){
  return <svg className="apt-view" viewBox="-190 -100 434 330" aria-label="Phòng có 12 ô đặt đồ">
    <Block w={4} d={3} h={10} z={-10} color="#975e46"/>
    <Block w={4} d={.06} h={93} color="#f6dda9"/><Block w={.06} d={3} h={93} color="#9ac3b7"/>
    <g transform="matrix(1 .5 0 1 108 -22)" stroke="#fff7dc" strokeWidth="4">
      <rect width="77" height="53" fill={night?'#33496a':'#9ddafa'}/><circle cx="58" cy="16" r="8" fill="#ffe88e" stroke="none"/>
      <path d="M38 0V53M0 30H77"/></g>
    {Array.from({length:12},(_,i)=>{
      const item=Object.keys(room).find(k=>room[k]===i);
      const act=()=>item?pick(item):place(i);
      return <g key={i} transform={`translate(${point(i%4,Math.floor(i/4))})`} role={pick?"button":"img"} tabIndex={pick?0:-1}
        aria-label={'Ô '+(i+1)+(item?' · '+furnishings[item][0]:' trống')} onClick={()=>!busy&&act()}
        onKeyDown={e=>{if(!busy&&['Enter',' '].includes(e.key)){e.preventDefault();act()}}}>
        <path d="M0 0L54 27 0 54 -54 27Z" fill={i%2?'#ebbf8b':'#f2ce99'} stroke="#c28e60"/>
        {item?<Furniture item={item}/>:<text y="32" textAnchor="middle" fill="#926341">+</text>}
      </g>
    })}
  </svg>;
}
function InviteHome({home}){
  const {user}=useProgress();
  const [list,set]=useState([]),[message,notify]=useState(''),[busy,lock]=useState(false);
  useEffect(()=>{
    let active=true;
    if(user)socialRpc('read').then(data=>{if(active)set(data.friends.filter(f=>f.state==='friend'))})
      .catch(()=>{if(active)notify('Chưa tải được danh sách bạn bè.')});
    return ()=>{active=false};
  },[user]);
  async function share(code){
    lock(true);
    try{
      await socialRpc('share',code,home);
      notify('Đã mở nhà cho '+code+'. Bạn ấy có thể vào Bạn bè → Thăm nhà. Thu hồi quyền tại đó.');
    }catch{notify('Chưa mở được nhà. Kiểm tra kết nối và tình trạng cho thuê.')}
    finally{lock(false)}
  }
  return <section><h2>Mời bạn thăm nhà</h2>
    <p>{user?'Bạn được mời có thể xem nhà 3D. Mỗi người chỉ xem được một nhà của bạn tại một thời điểm.':'Đăng nhập để mời bạn.'}</p>
    <div className="room-links">{list.map(f=><button key={f.code} disabled={busy} onClick={()=>share(f.code)}>Mời {f.code}</button>)}</div>
    {user&&!list.length&&!message&&<p>Kết bạn trong mục Bạn bè để mời thăm nhà.</p>}
    <p role="status">{message}</p>
  </section>;
}
export default function Interior({p,home,walkIn,act,close,busy,error,drive}){
  const [pick,setPick]=useState('plant');
  const [vehicle,setVehicle]=useState(p.vehicle);
  const [tab,setTab]=useState(walkIn===true?'Gara 3D':walkIn==='door'?'Xem nhà 3D':'Phòng');
  const slots=capacity(p,home),fee=expansionFee(p,home);
  const [now,tick]=useState(Date.now);
  useEffect(()=>{const id=setInterval(()=>tick(Date.now()),1000);return ()=>clearInterval(id)},[]);
  useEffect(()=>tick(Date.now()),[p.estate?.offset]);
  const {fleet,homes}=market(p),room=layout(p,home),yard=p.estate?.yard??{},lease=p.estate?.leases?.[home];
  const design=p.estate?.plots?.[home],theme=p.estate?.themes?.[home]??'oak';
  const refund=resale(p,home,homes);
  const label=home==='room'?'Phòng trọ':homes[home].label;
  const clock=new Date(now+(p.estate?.offset??0)+25200000).toISOString().slice(11,16);
  const price=room[pick]==null?furnishings[pick][1]:0;
  const parked=Object.values(yard).some(v=>v.startsWith(home+':'));
  const name=id=>fleet.find(v=>v.id===id)?.label??id;
  const send=(action,...args)=>act(action,[home,...args].join(':'));
  return <main className="shell apt">
    <header><h1><House/> {label}</h1>{home!=='room'&&<small>{homeType(home,design)}</small>}<strong>{money(p.balance)}</strong>
      <button disabled={busy} onClick={close}>Về bảng việc</button></header>
    {error&&<p role="alert">{error}</p>}
    {lease?<section><h2>Đang cho thuê · {money(lease.amount)}</h2>
      <p>Hết hạn lúc {new Date(lease.due).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} (giờ Việt Nam)</p>
      <button disabled={busy||now<lease.due} onClick={()=>send('collect')}>Nhận tiền và lấy lại nhà</button></section>:<>
    <nav>{['Phòng','Xem nhà 3D','Sân xe','Gara 3D','Mời bạn','Cho thuê','Bán nhà'].filter(t=>home!=='room'||!['Cho thuê','Bán nhà'].includes(t)).map(t=>
      <button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}<strong>{clock} · Giờ game</strong></nav>
    {tab==='Xem nhà 3D'&&<HomeView home={home} design={design} theme={theme} garage={()=>setTab('Gara 3D')} room={room} night={clock<'06'||clock>='19'} sleep={()=>send('sleep',6)} busy={busy}/>}
    {tab==='Mời bạn'&&<InviteHome home={home}/>}
    {tab==='Bán nhà'&&<section>
      <h2>Bán lại {label}</h2>
      {refund?<><p>Nhận {money(refund)} · 70% giá mua hoặc tổng tiền đất và xây dựng. Đồ nội thất và nâng cấp gara sẽ mất, không được hoàn tiền. Quyền thăm nhà cũng kết thúc.</p>
      <button disabled={busy} onClick={async()=>{
        if(window.confirm('Bán '+label+' cùng toàn bộ nội thất và gara để nhận '+money(refund)+'? Không thể hoàn tác.')&&await send('sellhome'))close();
      }}>Bán nhà · {money(refund)}</button></>:<p>{parked?'Chuyển hết xe khỏi sân trước khi bán.':'Ngủ tại nơi ở khác để đổi điểm xuất phát trước khi bán.'}</p>}
    </section>}
    {tab==='Phòng'&&<div className="apt-grid">
      <Room room={room} pick={setPick} busy={busy} night={clock<'06'||clock>='19'} place={i=>{
        if(price>p.balance)return;
        if(!price||window.confirm('Mua '+furnishings[pick][0]+' với giá '+money(price)+'?'))send('furnish',pick,i);
      }}/>
      <section><h2>Màu tường và sàn · Miễn phí</h2>
        <div className="room-links">{Object.entries(themes).map(([id,[name,wood,,accent]])=>
          <button key={id} disabled={busy} aria-pressed={id===theme} onClick={()=>id!==theme&&send('decorate',id)}>
            <span className="room-chip" style={{background:'linear-gradient(120deg,'+wood+' 50%,'+accent+' 50%)'}}/>{name}</button>)}</div>
        <h2>Nội thất</h2>
        <div className="apt-items">{Object.entries(furnishings).map(([id,[title,cost]])=>
          <button key={id} aria-pressed={pick===id} onClick={()=>setPick(id)}>{title}<small>{room[id]!=null?'Đã có':money(cost)}</small></button>)}</div>
        <p>{price>p.balance?'Chưa đủ tiền mua món này.':'Chọn ô + để '+(price?'mua và đặt ':'di chuyển ')+furnishings[pick][0].toLowerCase()+'.'}</p>
        <h2>Ngủ đến</h2><div className="apt-hours">{[6,12,18,22].map(h=><button disabled={busy} key={h} onClick={()=>send('sleep',h)}>{h<18?<Sun/>:<Moon/>}{h}h</button>)}</div>
        <small>Khi thức dậy, bạn sẽ xuất phát từ đây. Giờ thuê nhà và điểm danh vẫn theo thời gian thực.</small>
      </section></div>}
    {tab==='Gara 3D'&&<WalkGarage {...{p,home,busy,send,drive,error}} close={()=>setTab('Xem nhà 3D')} back={()=>setTab('Sân xe')}/>}
    {tab==='Sân xe'&&<section><h2>Sân xe · {slots} chỗ</h2>
      {home!=='room'&&fee&&<button disabled={busy||p.balance<fee} onClick={()=>{
        if(window.confirm('Mở rộng lên '+(slots+3)+' chỗ với '+money(fee)+'?'))send('expand');
      }}>Mở rộng lên {slots+3} ô · {money(fee)}</button>}
      <p>Chọn xe đưa vào sân rồi mở Gara 3D để đi bộ. Xe đang chạy ca sẽ trở lại khi bạn nhận lãi.</p>
      <select aria-label="Xe trong gara" value={vehicle} onChange={e=>setVehicle(e.target.value)}>{p.owned.map(id=><option key={id} value={id} disabled={assigned(p,id)}>{name(id)}{assigned(p,id)?' · Đang chạy ca':''}</option>)}</select>
      <p>Mỗi xe có một chỗ đỗ. Chọn ô trống để chuyển xe đến đây.</p>
      <div className="apt-yard">{Array.from({length:slots},(_,i)=>i+1).map(n=>{
        const id=p.owned.find(v=>yard[v]===home+':'+n);
        const kit=id&&equipment(p,id);
        const stranded=id&&(kit.damage>=100||kit.energy<=0);
        const Icon=id?.startsWith('dat-')?Bike:id==='truck-c1'?Truck:CarFront;
        return <article key={n}><small>Ô 0{n}</small>{id?<><Icon size={58} color={p.paints?.[id]??'#255849'}/><strong>{name(id)}</strong>
          <button disabled={busy||assigned(p,id)||stranded} onClick={async()=>{const next=await send('driveout',id);if(next)drive(next)}}>{assigned(p,id)?'Đang chạy ca':stranded?'Cần bảo dưỡng':'Lái xe này'}</button>
          <button disabled={busy||assigned(p,id)} onClick={()=>send('yard',id,0)}>Trả về gara</button></>:
          <button disabled={busy||assigned(p,vehicle)} onClick={()=>send('yard',vehicle,n)}>Đỗ vào ô {n}</button>}</article>
      })}</div></section>}
    {tab==='Cho thuê'&&<section><h2>{money(rentRate(homes,home))} / 24 giờ thực</h2>
      <p>Khách thuê trọn nhà một ngày. Quay lại đây khi hết hạn để nhận tiền và lấy lại nhà.</p>
      {p.home===home?<p>Ngủ tại nơi ở khác để đổi điểm xuất phát trước.</p>:parked?<p>Hãy đưa hết xe ra khỏi sân trước.</p>:
      <button disabled={busy} onClick={()=>{if(window.confirm('Cho thuê '+label+' trong 24 giờ thực?'))send('lease')}}>Ký hợp đồng</button>}</section>}
    </>}
  </main>;
}
