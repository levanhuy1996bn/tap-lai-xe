import {DeckPanel} from './deck-duty.jsx';
import {RiverRide} from './river-bus.jsx';
import Skipper from './skipper.jsx';
import {syncSkipper} from './game/skipper.js';
import React,{useEffect,useState} from 'react';
import {money} from './game/career.js';
import {datHour} from './dat-clock.js';
import {departures,timeLabel} from './game/river-piers.js';
import {skiffFare,seats,queueMs,onPontoon,nextSailing,boardSkiff,leaveSkiff,sailSeconds} from './game/skiff.js';
import './skiff.css';

export function PierDesk({site,mission,car,close}){
  const phone=mission?.phone,p=phone?.profile,life=p?.driver_life;
  const pass=life?.skiff;
  const [seat,select]=useState(null),[now,tick]=useState(Date.now);
  const [error,tell]=useState('');
  useEffect(()=>{
    if(!pass||pass.vest)return;
    const id=setInterval(()=>tick(Date.now()),200);
    return ()=>clearInterval(id);
  },[pass]);
  const {first,last,next}=departures(site,datHour(car));
  const ahead=pass?Math.min(2,Math.max(0,Math.ceil((pass.issued+queueMs-now)/(queueMs/2)))):0;
  const sailing=nextSailing(site,car);
  const busy=mission?.busy;
  const blocked=!mission?.free||life?.ticket||life?.work?.shift||car.taxiPickup||car.ferry;
  async function startDuty(key){
    const next=await phone.act('skipper',key);
    if(!next){tell('Chưa nhận được ca. Hãy kiểm tra kết nối và vị trí tại sàn chờ.');return}
    syncSkipper(car,next.driver_life.skipper);
    close();
  }
  async function send(key){
    const after=await phone.act('skiff',key);
    if(!after){tell('Chưa xác nhận được vé. Kiểm tra kết nối và thử lại.');return}
    tell('');
    if(key.startsWith('board:')){
      boardSkiff(car,after.driver_life.skiff);
      close();
    }
  }
  return <section className="city-menu river-desk">
    <small>ĐÒ NGANG · CHỈ DÀNH CHO NGƯỜI ĐI BỘ</small>
    <h2>{site.label}</h2>
    <b>Đi bờ {site.side<0?'Đông':'Tây'} · Mỗi 30 phút</b>
    <p>Đầu ngày {timeLabel(first)} · Cuối ngày {timeLabel(last)}</p>
    <p>{next==null?'Đã hết chuyến trong ngày':'Chuyến kế tiếp · '+timeLabel(next)}</p>
    <small>Buýt sông cách mái chờ 11 m về hạ lưu. Xe ở lại bờ xuất phát. Phà chở xe ở phía thượng lưu.</small>
    {!p?<p>Vào Hành trình của tôi để mua vé.</p>:blocked?<p>Hoàn tất ca làm hoặc chuyến đi hiện tại trước khi đi đò.</p>:
      pass&&pass.side!==site.side?<p>Vé còn hiệu lực ở bờ {pass.side<0?'Tây':'Đông'}. Quay lại đó để sử dụng hoặc hoàn vé.</p>:<>
      <b>Ví · {money(p.balance)}{pass?' · Đã mua vé':''}</b>
      {!sailing?<p>Mở bán trước chuyến đầu 30 phút. Vé chưa dùng có thể trả hoặc để hôm sau.</p>:
        !pass?<button disabled={busy||p.balance<skiffFare} onClick={()=>send('buy')}>Mua vé đò · {money(skiffFare)}</button>:
        !pass.vest?<>
          <div className="river-line">{['Mai','An','Bạn'].slice(2-ahead).map(n=><span key={n}>{n}</span>)}</div>
          <button disabled={busy||ahead>0} onClick={()=>send('vest')}>{ahead?'Chờ '+ahead+' khách phía trước':'Mặc áo phao'}</button>
        </>:!onPontoon(car.onFoot)?<button onClick={close}>Đã mặc áo phao · Đi xuống sàn gỗ</button>:<>
          <b>Đã mặc áo phao · Chọn ghế</b>
          <div className="river-seats">{seats.map(n=><button key={n} disabled={n<=2||busy} aria-pressed={seat===n} onClick={()=>select(n)}>
            Ghế {n}{n<=2?' · Có khách':''}</button>)}</div>
          <button disabled={!seat||busy} onClick={()=>send('board:'+seat)}>Lên đò{seat?' · Ghế '+seat:''}</button>
        </>}
      {pass&&<button className="leave" disabled={busy} onClick={()=>send('refund')}>Trả vé · Hoàn {money(skiffFare)}</button>}
    </>}
    {p&&!pass&&!blocked&&<>
      <b>Nghề lái đò · Tối đa 6 khách</b>
      {life?.mallOps?.shift?<small>Hoàn tất ca trung tâm thương mại trước.</small>:!onPontoon(car.onFoot)?
        <small>Đi xuống sàn gỗ để tập lái hoặc nhận ca.</small>:<>
        <button disabled={busy} onClick={()=>startDuty('practice')}>Tập lái không khách</button>
        <button disabled={busy} onClick={()=>startDuty('hire')}>Nhận ca lái đò</button>
        {life?.skipperStats&&<small>Đã chở {life.skipperStats.passengers} khách · Thu nhập {money(life.skipperStats.income)}</small>}
      </>}
    </>}
    {error&&<p role="alert">{error}</p>}
    <button className="leave" disabled={busy} onClick={close}>Rời bảng giờ</button>
  </section>;
}

export function Crossing({car,mission,refresh}){
  const b=car.skiff;
  const [error,tell]=useState('');
  if(b.deck)return <DeckPanel {...{car,mission,refresh}}/>;
  if(b.river)return <RiverRide {...{car,mission,refresh}}/>;
  if(b.pilot)return <Skipper {...{car,mission,refresh}}/>;
  async function ashore(){
    const next=await mission.phone.act('skiff','land');
    if(!next){tell('Chưa xác nhận cập bến. Hãy thử lại.');return}
    leaveSkiff(car);
    refresh();
  }
  return <div className="river-trip">
    <b>Đò ngang · Ghế {b.seat} · Bờ {b.side<0?'Đông':'Tây'}</b>
    <span role="status">{b.phase==='waiting'?'Rời bến sau '+Math.ceil(b.wait)+' s':b.phase==='arrived'?'Đã cập bến':'Đang sang sông · '+Math.ceil(sailSeconds-b.elapsed)+' s'}</span>
    <progress max={sailSeconds} value={b.elapsed}/>
    {error&&<small>{error}</small>}
    {b.phase==='arrived'?<button disabled={mission.busy} onClick={ashore}>Lên bờ</button>:
      <button onClick={()=>{b.view=(b.view+1)%3;refresh()}}>Đổi góc nhìn</button>}
  </div>;
}
