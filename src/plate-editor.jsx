import React,{createContext,useContext,useEffect,useState,useSyncExternalStore} from 'react';
import {supabase} from './account.jsx';
import {plateKey,plateNumber,plateOffer,readPlate} from './game/plate.js';

const Registry=createContext(null);
export function PlateRegistry({owner,children}){
  const [data,setData]=useState(null);
  useEffect(()=>{
    if(!owner||!supabase)return;
    let version=0;
    async function refresh(){
      const request=++version;
      try{
        const {data,error}=await supabase.from('vdo_profiles').select('plates,owned').eq('owner',owner).maybeSingle();
        if(!error&&request===version)setData(data);
      }catch{/* Convoy membership still comes from the server. */}
    }
    refresh();
    window.addEventListener('focus',refresh);
    window.addEventListener('registrationchange',refresh);
    return ()=>{version++;window.removeEventListener('focus',refresh);window.removeEventListener('registrationchange',refresh)};
  },[owner]);
  return <Registry.Provider value={data}>{children}</Registry.Provider>;
}
function subscribe(fn){
  window.addEventListener('storage',fn);
  window.addEventListener('platechange',fn);
  return ()=>{window.removeEventListener('storage',fn);window.removeEventListener('platechange',fn)};
}
export function usePlate(id,preview=false){
  const profile=useContext(Registry);
  const local=useSyncExternalStore(subscribe,()=>readPlate(id));
  const active=profile?.owned?.includes(id)?profile.plates?.[id]?.[0]:null;
  return (preview&&local)||active||'';
}
export function ConvoyPlate({id}){
  const number=usePlate(id);
  return <div className="plate-editor"><strong>Biển số trong đoàn</strong>
    <output>{number||'VNL'}</output>
    <small>Chỉ dùng biển được máy chủ xác nhận khi vào phòng. <a href="/gara">Mở gara</a></small>
  </div>;
}
const money=n=>n.toLocaleString('vi-VN')+' ₫';
export default function PlateEditor({id,profile,online,act,locked=false}){
  const saved=useSyncExternalStore(subscribe,()=>readPlate(id));
  const owned=online?profile?.plates?.[id]??[]:[];
  const active=owned[0];
  const [value,setValue]=useState(null);
  const [note,notify]=useState('');
  const [confirm,ask]=useState(null);
  const raw=value??saved;
  const number=plateNumber(raw);
  const offer=plateOffer(raw);
  const mine=owned.includes(number);
  const price=mine?0:offer?.price;
  const ready=online&&profile?.plates!=null;
  function change(next){
    setValue(next);ask(null);notify('');
  }
  function save(next){
    if(next===null)return;
    try{
      if(next)localStorage.setItem(plateKey(id),next);
      else localStorage.removeItem(plateKey(id));
      change(next);
      window.dispatchEvent(new Event('platechange'));
    }catch{notify('Không lưu được trên máy.')}
  }
  async function register(){
    if(!offer||locked||!ready||number===active||profile.balance<price)return;
    if(!mine&&confirm!==number){ask(number);return}
    ask(null);
    const next=await act(mine?'equip_plate':'plate',number);
    if(next?.plateError)return notify(next.plateError);
    if(next?.plates?.[id]?.[0]===number){
      change(number);
      notify(mine?'Đã đổi biển.':'Đã đăng ký '+number+' · '+money(price));
    }
  }
  return <div className="plate-editor">
    {active&&<label>Đang dùng<select disabled={locked||owned.length===1} value={active} onChange={async e=>{
        const key=e.target.value;
        change(key);
        const next=await act('equip_plate',key);
        notify(next?.plateError??(next?.plates?.[id]?.[0]===key?'Đã đổi biển miễn phí.':'Chưa đổi được biển.'));
      }}>
      {owned.map(n=><option key={n}>{n}</option>)}</select></label>}
    <label>Biển số xe<input type="text" disabled={locked} value={raw} maxLength={16} placeholder="99A-123.45"
      onChange={e=>change(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();save(number)}}}/></label>
    <output>{number||active||'VNL'}</output>
    {offer&&<small>{mine?'Đã sở hữu':offer.tier+' · '+money(price)}{ready&&!mine&&profile.balance<price?' · Thiếu '+money(price-profile.balance):''}</small>}
    <div className="plate-actions">
      {!confirm&&<button type="button" className="button button-light" disabled={!number||number===saved} onClick={()=>save(number)}>Lưu bản thử</button>}
      {!confirm&&saved&&<button type="button" className="button button-light" onClick={()=>save('')}>Xóa bản thử</button>}
      {ready&&<button type="button" className="button exam-primary" disabled={locked||!offer||number===active||price>profile.balance} onClick={register}>
        {number&&active===number?'Đang dùng':mine?'Dùng biển này':confirm?'Xác nhận trả '+money(price):'Đăng ký biển'}</button>}
      {confirm&&<button type="button" className="button button-light" onClick={()=>ask(null)}>Hủy</button>}
    </div>
    <small aria-live="polite">{note||(number===null?'Nhập theo mẫu 99A-123.45 hoặc 99AB-123.45.':
      confirm?'Đăng ký '+confirm+' cho xe này bằng tiền trong game. Không hoàn phí.':
      online&&!ready?'Chưa có dữ liệu biển số. Kiểm tra SQL 030.':
      ready?'Biển thuộc tài khoản theo mẫu xe. Đổi lại biển đã mua miễn phí.':
      profile?'Đăng nhập để đăng ký biển trong gara.':'Đăng ký biển trong Gara cá nhân.')}</small>
    <small>Bản thử chỉ hiện ở Showroom trên máy này.</small>
  </div>;
}
