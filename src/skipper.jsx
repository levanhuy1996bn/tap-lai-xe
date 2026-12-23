import React,{useEffect,useState} from 'react';
import {canMoor,capacity,earnings,pilotControl,syncSkipper,targetGap,waiting} from './game/skipper.js';
import {pierZ} from './game/river-piers.js';
import {skiffFare} from './game/skiff.js';
import {money} from './game/career.js';

const keys={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'stop',KeyC:'center',KeyB:'assist'};
const bank=side=>side===-1?'Tây':'Đông';

export default function Skipper({car,mission,refresh}){
  const b=car.skiff,s=mission.phone.profile.driver_life?.skipper;
  const [notice,notify]=useState('');
  const [count,pick]=useState(6);
  const [abort,confirm]=useState(false);
  const lock=mission.busy;
  useEffect(()=>{
    if(lock||abort)return;
    const control=e=>{
      const cmd=keys[e.code];
      if(!cmd||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
      e.preventDefault();
      if(!e.repeat)pilotControl(car.skiff,cmd);
    };
    window.addEventListener('keydown',control);
    return ()=>window.removeEventListener('keydown',control);
  },[car,lock,abort]);
  if(!s||!b?.pilot)return null;
  const max=Math.min(waiting(s),capacity),n=Math.min(count,max);
  const sailing=s.stage==='sailing',gap=targetGap(b),offset=b.z-pierZ;
  const stopDistance=Math.max(b.speed,0)**2/7.2;
  const ready=canMoor(b);
  function drive(key){pilotControl(b,key);refresh()}
  async function send(key){
    const next=await mission.phone.act('skipper',key);
    if(!next){notify('Chưa xác nhận được thao tác. Kiểm tra vị trí và kết nối rồi thử lại.');return}
    syncSkipper(car,next.driver_life.skipper);
    if(!car.skiff)car.notice=(s.practice?'Đã kết thúc tập lái':'Đã chốt ca · +'+money(earnings(s)));
    if(key==='moor')pick(6);
    notify(key==='moor'?(s.practice?'Đã neo đúng bến':s.count+' khách đã lên bờ · +'+money(s.count*skiffFare)+' vào quỹ ca'):'');
    refresh();
  }
  const hint=ready?'Đúng vị trí · Có thể neo':b.warning?b.message:
    gap<1.61&&Math.abs(offset)>1?'Lùi ra và chỉnh lệch dòng trước khi neo':
    gap<1.61&&Math.abs(b.angle)>.18?'Trả thẳng lái để neo':
    gap<=stopDistance+1.55?'Hãm đò · Trả thẳng lái':gap<8?'Tiếp cận chậm bằng ga 1':
    'W/S đổi ga · A/D chỉnh hướng · B bù dòng · Space hãm';
  return <div className="river-trip skipper-panel">
    <b>{s.practice?'Tập lái':'Lái đò'} · {sailing?'Đến bờ '+bank(-s.side):'Neo bờ '+bank(s.side)} · {s.count}/6 khách</b>
    {!s.practice&&<small>{s.trips} lượt · {s.passengers} khách đã giao · Quỹ ca {money(earnings(s))}</small>}
    {notice&&<small role="status">{notice}</small>}
    <fieldset disabled={lock}>
      {abort?<><span>Trở về bờ xuất phát của lượt này. Chỉ thanh toán các lượt đã neo.</span>
        <button onClick={()=>confirm(false)}>Tiếp tục lái</button>
        <button onClick={()=>send('abort')}>Xác nhận bàn giao</button></>:
      sailing?<>
        <div className="skipper-readout">
          <b>{Math.max(0,gap).toFixed(1)} m</b>
          <span>{b.speed.toFixed(1)} m/s</span><span>Ga {b.gear<0?'lùi':b.gear}</span>
          <span>Dòng {b.flow.toFixed(1)} m/s</span>
          <span>Lệch {Math.abs(offset).toFixed(1)} m {offset*b.side>0?'←':'→'}</span>
          <span>Lái {Math.round(b.angle*180/Math.PI)}°</span>
        </div>
        <small>{hint}</small>
        <div className="skipper-keys">
          <button onClick={()=>drive('left')}>← Trái</button>
          <button onClick={()=>drive('up')}>Ga +</button>
          <button onClick={()=>drive('right')}>Phải →</button>
          <button onClick={()=>drive('center')}>Thẳng</button>
          <button onClick={()=>drive('down')}>Ga −</button>
          <button onClick={()=>drive('stop')}>Hãm đò</button>
        </div>
        <button aria-pressed={b.assist} onClick={()=>drive('assist')}>Bù dòng · {b.assist?'Bật':'Tắt'}</button>
        <button disabled={!ready} onClick={()=>send('moor')}>Neo đò</button>
      </>:<>
        {s.stage==='moored'&&!s.practice&&<>
          <span>{waiting(s)} người chờ · Mỗi khách {money(skiffFare)}</span>
          <div className="skipper-keys">
            {Array.from({length:6},(_,i)=><button key={i} disabled={i>=max} aria-pressed={n===i+1} onClick={()=>pick(i+1)}>{i+1} khách</button>)}
          </div>
          <button onClick={()=>send('load:'+n)}>Nhận {n} khách</button>
        </>}
        {s.stage==='loaded'&&<button onClick={()=>send('collect')}>Thu vé · {money(s.count*skiffFare)}</button>}
        {(s.stage==='paid'||s.practice)&&<button onClick={()=>send('cast')}>Rời bến · Bờ {bank(-s.side)}</button>}
        {s.stage==='moored'&&<button onClick={()=>send('finish')}>{s.practice?'Kết thúc tập lái':'Chốt ca · '+money(earnings(s))}</button>}
      </>}
      {!abort&&<>
        <button className="pilot-sub" onClick={()=>{b.view=(b.view+1)%3;refresh()}}>Đổi góc nhìn</button>
        {s.stage!=='moored'&&<button className="pilot-sub" onClick={()=>confirm(true)}>Bàn giao ca</button>}
      </>}
    </fieldset>
  </div>;
}
