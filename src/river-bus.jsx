import {useStopChime} from './use-stop-chime.js';
import React,{useState} from 'react';
import {quays,riverQuote,station,syncRiver} from './game/river-bus.js';
import {money} from './game/career.js';
import {CoachScene} from './coach.jsx';

export function RiverDesk({site,mission,car,close,taxi}){
  const p=mission?.phone?.profile,life=p?.driver_life;
  const [error,tell]=useState('');
  const blocked=!mission?.free||life?.ticket||life?.skiff||life?.work?.shift||life?.mallOps?.shift||car.taxiPickup||car.ferry;
  async function board(key){
    const next=await mission.phone.act('river',key);
    if(!next)return tell('Chưa mua được vé. Kiểm tra vị trí và kết nối.');
    syncRiver(car,next.driver_life.river);
    close();
  }
  function ticket(key,label){
    const t=riverQuote(site.i,key);
    return <button key={key} disabled={mission.busy||p.balance<t.fare} onClick={()=>board(key)}>
      {label} · {t.legs} chặng · {money(t.fare)}
    </button>;
  }
  return <section className="city-menu river-desk">
    <small>S01 · BUÝT SÔNG HỒ SEN</small><h2>{site.name}</h2>
    <p>{quays.map(q=><React.Fragment key={q.i}>{q.i>0?' — ':''}{q===site?<b>{q.name}</b>:q.name}</React.Fragment>)}</p>
    {!p||blocked?<p>Vào Hành trình của tôi và hoàn tất ca làm hoặc chuyến đi trước.</p>:<>
      <b>Mua vé và lên tàu · Ví {money(p.balance)}</b>
      <small>Xe cá nhân ở lại. Xuống sớm sẽ kết thúc vé, không hoàn phần còn lại.</small>
      {quays.filter(q=>q.i!==site.i).map(q=>ticket('to:'+q.i,q.name))}
      {ticket('tour','Ngắm cảnh vòng sông · Trở về đây')}
      <b>Nối chuyến trên bờ</b>
      {ticket('bus','Buýt đến Showroom · 24 giây')}
      <button disabled={mission.busy} onClick={taxi}>Gọi taxi · Đi bộ đến lề đường theo GPS</button>
    </>}
    {error&&<p role="alert">{error}</p>}
    <button className="leave" onClick={close} disabled={mission?.busy}>Đóng</button>
  </section>;
}

export function RiverRide({car,mission,refresh}){
  const b=car.skiff,t=b.river;
  const [sound,toggle]=useState(true),[error,tell]=useState('');
  const arrived=b.phase==='arrived',more=t.index+1<t.legs;
  const name=t.bus?'Showroom':station(t,1).name;
  const message=(arrived?'Đã đến ':t.bus?'Trạm kế tiếp, ':'Bến kế tiếp, ')+name;
  useStopChime(message,sound);
  async function act(key){
    const next=await mission.phone.act('river',key);
    if(!next)return tell('Chưa xác nhận được. Vui lòng thử lại.');
    syncRiver(car,next.driver_life.river);
    tell('');
    refresh();
  }
  return <div className="river-trip">
    <b>{t.bus?'Buýt nối tuyến':t.tour?'Ngắm cảnh Hồ Sen':'S01 → '+quays[t.to].name} · {t.index+1}/{t.legs}</b>
    {t.bus&&<CoachScene ticket={{service:'bus',seat:2,bags:0}} stage={arrived?'arrival':'seated'} stopped={arrived}/>}
    <span role="status">{message}</span>
    <progress max={t.seconds} value={b.elapsed}/>
    {arrived?<>
      {more&&<button disabled={mission.busy} onClick={()=>act('next')}>Đi tiếp · {station(t,2).name}</button>}
      <button disabled={mission.busy} onClick={()=>act('land')}>{t.bus?'Xuống xe':more?'Xuống sớm · Kết thúc vé':'Lên bờ'}</button>
      {!t.bus&&<small>Lên bờ rồi nhấn F để nối chuyến buýt hoặc gọi taxi.</small>}
    </>:!t.bus&&<button onClick={()=>{b.view=(b.view+1)%3;refresh()}}>Đổi góc nhìn</button>}
    <button onClick={()=>toggle(!sound)}>{sound?'Tắt':'Bật'} chuông báo trạm</button>
    {error&&<small role="alert">{error}</small>}
  </div>;
}
