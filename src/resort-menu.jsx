import {hasKeepsake} from './game/night-market.js';
import React from 'react';
import {lobby,orderAt} from './game/resort.js';
import './resort.css';

export default function ResortMenu({car,phone,close}){
  const {phase,site,error,key}=car.onFoot.order;
  const hotel=site===lobby;
  const item=site?.items.find(([id])=>id===key);
  if(phase!=='menu')return <div className={'sen-status '+phase} role="status">
    {({souvenir:'Đã nhận quà · Xem trong Hồ sơ',snack:'Mời bạn thưởng thức',pending:'Đang thanh toán…',serve:'Đang phục vụ',eat:'Mời bạn thưởng thức',key:'Lễ tân trao chìa khóa',sleep:'Chúc ngủ ngon · Hẹn gặp lúc 6h'})[phase]}
    {item&&<strong>{item[1]}</strong>}
  </div>;
  return <section className="sen-service" aria-label={site.name}>
    <small>{hotel?'NHẬN PHÒNG':site.market?'CHỢ ĐÊM 18H–5H':'THỰC ĐƠN'} · HỒ SEN</small>
    <h2>{site.name}</h2>
    <p>{hotel?'Một đêm trong phiên này. Ngủ đến 6h sẽ trả phòng.':site.gift?'Quà được lưu trong Điện thoại → Hồ sơ.':site.market?'Dùng tại quầy để hồi thể lực.':'Chọn món để thanh toán và dùng tại bàn.'}</p>
    {site.items.map(([id,name,price])=><button key={id} disabled={site.gift&&hasKeepsake(phone.profile,id)} onClick={()=>orderAt(car,phone,id)}>
      {name}<strong>{site.gift&&hasKeepsake(phone.profile,id)?'Đã có':price.toLocaleString('vi-VN')+' ₫'}</strong>
    </button>)}
    {error&&<p role="alert">{error}</p>}
    <button className="sen-close" onClick={()=>close()}>Để sau</button>
  </section>;
}
