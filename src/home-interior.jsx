import {mallOrders,product} from './game/mall-retail.js';
import {readDecor,presets} from './game/decor.js';
import {encodeRoom,decodeRoom,arrangeRoom} from './game/homes.js';
import {HomeView} from './interior.jsx';
import {assigned} from './game/business.js';
import React,{useEffect,useState} from 'react';
import {Settings,ChevronDown,Armchair,Palette,Warehouse,KeyRound,Users,Landmark,Check,Box as Cube,Bike,CarFront,Truck,House,Sun,Moon} from 'lucide-react';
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
export function Room({room,pick,place,busy,night,theme,selected}){
  const [,wood,wall,accent]=themes[theme]??themes.oak;
  return <svg className="apt-view"  viewBox="-190 -100 434 330" aria-label="Phòng có 12 ô đặt đồ">
    <Block w={4} d={3} h={10} z={-10} color="#975e46"/>
    <Block w={4} d={.06} h={93} color={wall}/><Block w={.06} d={3} h={93} color={accent}/>
    <g transform="matrix(1 .5 0 1 108 -22)" stroke="#fff7dc" strokeWidth="4">
      <rect width="77" height="53" fill={night?'#33496a':'#9ddafa'}/><circle cx="58" cy="16" r="8" fill="#ffe88e" stroke="none"/>
      <path d="M38 0V53M0 30H77"/></g>
    {Array.from({length:12},(_,i)=>{
      const item=Object.keys(room).find(k=>room[k]===i);
      const act=()=>item?pick(item):place(i);
      return <g key={i} transform={`translate(${point(i%4,Math.floor(i/4))})`} role={pick?"button":"img"} tabIndex={pick?0:-1}
        aria-label={'Ô '+(i+1)+(item?' · '+furnishings[item][0]:' trống')} onClick={()=>!busy&&act()}
        onKeyDown={e=>{if(!busy&&['Enter',' '].includes(e.key)){e.preventDefault();act()}}}>
        <path d="M0 0L54 27 0 54 -54 27Z" fill={item&&item===selected?'#ffdb62':theme?wood:i%2?'#ebbf8b':'#f2ce99'} stroke="#c28e60"/>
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
const actions=[
  ['Xem nhà 3D',Cube],['Trang trí',Palette],['Phòng',Armchair,'Sắp xếp nội thất'],
  ['Sân xe',CarFront,'Sân xe và nâng cấp gara'],['Gara 3D',Warehouse,'GPS đến gara'],
  ['Mời bạn',Users],['Cho thuê',KeyRound],['Bán nhà',Landmark]
];
export function HouseSettings({home,tab,setTab,busy}){
  const ref=React.useRef(),button=React.useRef();
  const [open,toggle]=useState(false);
  useEffect(()=>{
    if(!open)return;
    const dismiss=e=>{if(!ref.current.contains(e.target))toggle(false)};
    const escape=e=>{if(e.key==='Escape'){e.stopPropagation();toggle(false);button.current.focus()}};
    document.addEventListener('pointerdown',dismiss);
    document.addEventListener('keydown',escape,true);
    return ()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape,true)};
  },[open]);
  return <div className="house-settings" ref={ref} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}>
    <button className="house-toggle" disabled={busy} ref={button} aria-expanded={open} aria-controls="house-options" onClick={()=>toggle(!open)}>
      <Settings size={18}/>Cài đặt nhà<ChevronDown size={16}/>
    </button>
    {open&&<div className="house-options" id="house-options">
      {actions.filter(([key])=>home!=='room'||!['Cho thuê','Bán nhà'].includes(key)).map(([key,Icon,title])=>
        <button key={key} aria-pressed={tab===key} onClick={()=>{setTab(key);toggle(false);button.current.focus()}}>
          <Icon size={18}/>{title??key}{key===tab&&<Check size={16}/>}
        </button>)}
    </div>}
  </div>;
}

export default function Interior({garageGPS,p,home,decorKey,walkIn,act,close,busy,error,drive,returning}){
  const [decor,setDecor]=useState(()=>readDecor(decorKey));
  const [notice,notify]=useState('');
  function store(next){
    setDecor(next);
    try{localStorage.setItem(decorKey,JSON.stringify(next));notify('Đã lưu trên máy này.')}
    catch{notify('Không lưu được trên máy. Thay đổi chỉ giữ trong lần mở nhà này.')}
  }
  const [pick,setPick]=useState('plant');
  const [vehicle,setVehicle]=useState(p.vehicle);
  const [tab,setTab]=useState(walkIn||'Xem nhà 3D');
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
    <header className="house-heading">
      <div className="house-title"><h1><House/> {label}</h1>
        <small>{home!=='room'&&homeType(home,design)+' · '}{clock} · {money(p.balance)}</small>
      </div>
      {!lease&&<HouseSettings home={home} tab={tab} busy={busy} setTab={key=>key==='Gara 3D'&&garageGPS?garageGPS():setTab(key)}/>}
      <button disabled={busy} onClick={close}>{returning?'Quay lại':'Về bảng việc'}</button>
    </header>
    {error&&<p role="alert">{error}</p>}
    {lease?.managed?<section><h2>Đang quản lý cho thuê</h2><p>Mở Điện thoại → Nhà đất → Quản lý để xem hợp đồng, công tơ và cọc.</p></section>:lease?<section><h2>Đang cho thuê · {money(lease.amount)}</h2>
      <p>Hết hạn lúc {new Date(lease.due).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} (giờ Việt Nam)</p>
      <button disabled={busy||now<lease.due} onClick={()=>send('collect')}>Nhận tiền và lấy lại nhà</button></section>:<>
    {Object.entries(mallOrders(p)).filter(([,o])=>o.home===home).map(([id])=><section key={id}>
      <b>Kiện hàng · {product(id)?.name}</b>
      {room[id]!=null?<p>Đã có món này. Mang hóa đơn về trung tâm để đổi trả.</p>:
        <button disabled={busy} onClick={()=>act('mall','install:'+id)}>Mở kiện và lắp tại nhà</button>}
    </section>)}
    {notice&&<p role="status">{notice}</p>}
    {tab==='Trang trí'&&<Studio {...{room,theme,decor,store,busy,send}} night={clock<'06'||clock>='19'}/>}
    {tab==='Xem nhà 3D'&&<HomeView gifts={p.driver_life?.gifts} lights={decor.lights} setLights={lights=>store({...decor,lights})} home={home} design={design} theme={theme} garage={garageGPS??(()=>setTab('Gara 3D'))} room={room} night={clock<'06'||clock>='19'} sleep={()=>send('sleep',6)} busy={busy}/>}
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
        send('furnish',pick,i);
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
        send('expand');
      }}>Mở rộng lên {slots+3} ô · {money(fee)}</button>}
      <p>Chọn ô ưu tiên cho xe. GPS đến gara sẽ dẫn bạn tới lô đất riêng. Xe đang chạy ca sẽ trở lại khi bạn nhận lãi.</p>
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

function Studio({room,theme,decor,store,busy,send,night}){
  const original={room,theme,lights:decor.lights};
  const [draft,preview]=useState(original);
  const [selected,select]=useState(null);
  const [slot,choose]=useState(0);
  const saved=decor.slots[slot];
  const code=encodeRoom(draft.room);
  const changed=code!==encodeRoom(room)||draft.theme!==theme;
  function show(next){
    preview(next);
    select(null);
  }
  function place(cell,other){
    if(!selected)return;
    const moved={...draft.room,[selected]:cell};
    if(other)moved[other]=draft.room[selected];
    show({...draft,room:moved});
  }
  function save(){
    if(saved&&!window.confirm('Ghi đè mẫu '+(slot+1)+' trên máy này?'))return;
    const slots=decor.slots.slice();
    slots[slot]={code,theme:draft.theme,lights:draft.lights};
    store({...decor,slots});
  }
  async function apply(){
    if(changed&&!await send('arrange',draft.theme,code))return;
    store({...decor,lights:draft.lights});
    select(null);
  }
  return <div className="apt-grid decor-studio">
    <div>
      <Room room={draft.room} theme={draft.theme} selected={selected} night={night} busy={busy}
        pick={id=>selected?place(draft.room[id],id):select(id)} place={place}/>
      <p role="status">{selected?furnishings[selected][0]+' · Chọn ô trống để di chuyển hoặc món khác để đổi chỗ.':'Chạm vào một món để sắp xếp phòng khách.'}</p>
    </div>
    <section>
      <h2>Xem trước · {themes[draft.theme][0]}</h2>
      <div className="decor-options">
        {presets.map(([name,t,c])=><button key={name} disabled={busy}
          onClick={()=>show({...draft,theme:t,room:arrangeRoom(room,decodeRoom(c))})}>{name}</button>)}
        <button disabled={busy} onClick={()=>show(original)}>Đặt lại</button>
      </div>
      <h2>Mẫu của tôi</h2>
      <small>Mỗi nhà có 3 mẫu trên máy này, gồm vị trí đồ, màu phòng và đèn. Chỉnh đèn trong Xem nhà 3D.</small>
      <div className="decor-options">
        <select aria-label="Chọn mẫu trang trí" value={slot} disabled={busy} onChange={e=>choose(Number(e.target.value))}>
          {decor.slots.map((v,i)=><option key={i} value={i}>Mẫu {i+1} · {v?themes[v.theme][0]:'Trống'}</option>)}
        </select>
        <button disabled={busy||!saved} onClick={()=>show({...saved,room:arrangeRoom(room,decodeRoom(saved.code))})}>Xem mẫu</button>
        <button disabled={busy} onClick={save}>Lưu mẫu</button>
        <button disabled={busy} className="apply-decor" onClick={apply}>Áp dụng</button>
      </div>
      <small>Áp dụng miễn phí với đồ đã có. Đồ mua sau sẽ tự tìm ô trống.</small>
    </section>
  </div>;
}
