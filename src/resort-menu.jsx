import React from 'react';
import {lobby,orderAt} from './game/resort.js';
import './resort.css';

export default function ResortMenu({car,phone,close}){
  const {phase,site,error,key}=car.onFoot.order;
  const hotel=site===lobby;
  const item=site?.items.find(([id])=>id===key);
  if(phase!=='menu')return <div className={'sen-status '+phase} role="status">
    {({pending:'Đang thanh toán…',serve:'Đang phục vụ',eat:'Mời bạn thưởng thức',key:'Lễ tân trao chìa khóa',sleep:'Chúc ngủ ngon · Hẹn gặp lúc 6h'})[phase]}
    {item&&<strong>{item[1]}</strong>}
  </div>;
  return <section className="sen-service" aria-label={site.name}>
    <small>{hotel?'NHẬN PHÒNG':'THỰC ĐƠN'} · HỒ SEN</small>
    <h2>{site.name}</h2>
    <p>{hotel?'Một đêm trong phiên này. Ngủ đến 6h sẽ trả phòng.':'Chọn món để thanh toán và dùng tại bàn.'}</p>
    {site.items.map(([id,name,price])=><button key={id} onClick={()=>orderAt(car,phone,id)}>
      {name}<strong>{price.toLocaleString('vi-VN')} ₫</strong>
    </button>)}
    {error&&<p role="alert">{error}</p>}
    <button className="sen-close" onClick={()=>close()}>Để sau</button>
  </section>;
}
