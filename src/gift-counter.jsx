import React,{useRef,useState} from 'react';
import {goods,shops,shopTarget} from './game/gift-shop.js';
import {money} from './game/career.js';

export default function GiftCounter({site,person,phone,button}){
  const [chosen,select]=useState(null);
  const [message,say]=useState('');
  const paying=useRef(false);
  const [name,clerk]=shops[site.id],target=shopTarget(person,site);
  const counter=target==='counter',item=counter?chosen:target;
  const {balance,driver_life}=phone.profile;
  const key=site.id+':'+item?.id,owned=driver_life?.gifts??{};
  const count=goods.filter(g=>owned[site.id+':'+g.id]).length;
  const enabled=item&&!owned[key]&&(!counter||balance>=item.price)&&(counter||item!==chosen);
  async function interact(){
    if(!enabled||paying.current)return;
    if(!counter){select(item);say('');return}
    paying.current=true;
    try{
      const next=await phone.act('gift',key);
      if(next?.driver_life?.gifts?.[key]){
        site.giftTime=performance.now();
        person.waveUntil=site.giftTime+1400;
        select(null);
        say('Cảm ơn bạn! Mình đã gói '+item.name.toLowerCase()+' rồi.');
      }else say('Chưa xác nhận được giao dịch. Hãy kiểm tra hồ sơ.');
    }finally{paying.current=false}
  }
  const hint=item&&owned[key]?'Đã có trong bộ sưu tập':
    counter?message||(!item?'Mời bạn chọn một món ở hai bên kệ.':balance<item.price?'Bạn chưa đủ tiền cho món này.':'Mình gói món này cho bạn nhé?'):
    item&&item!==chosen?'Chọn món này rồi đến quầy cuối cửa hàng':
    chosen?'Đã chọn '+chosen.name+' · Đến quầy cuối cửa hàng':'Đến gần kệ để xem từng món';
  return <section className="gift-counter" aria-live="polite">
    <small>{counter?'Nhân viên '+clerk:name} · {count}/4 kỷ vật · {money(balance)}</small>
    {item&&<strong>{item.name} · {money(item.price)}</strong>}
    <span>{hint}</span>
    {enabled&&<button ref={button} onClick={interact}>{counter?'Thanh toán với '+clerk:'Chọn '+item.name} <kbd>Enter</kbd></button>}
    {chosen&&<button className="gift-return" onClick={()=>{select(null);say('')}}>Bỏ chọn</button>}
  </section>;
}
