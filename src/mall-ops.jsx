import React,{memo,useEffect,useRef,useState} from 'react';
import {SIMULATION_RATE} from './dat-clock.js';
import {personal} from './game/cloud.js';
import {money} from './game/career.js';
import {answer,guestName,lineFor,mallNames,mallIndex,mallTime,rent,roles} from './game/mall-ops.js';
import './mall-ops.css';

// The driving scene pauses in a dialog. Advance only time it did not simulate.
export function useMallClock(car,active){
  const [,tick]=useState(0);
  useEffect(()=>{
    if(!active)return;
    let last=performance.now(),previous=car.datClock,hour=mallTime(car).hour;
    const timer=setInterval(()=>{
      const t=performance.now();
      const missed=Math.max(0,t-last-(car.datClock-previous)*1000);
      car.datStartedAt+=missed*SIMULATION_RATE;
      last=t;previous=car.datClock;
      const current=mallTime(car).hour;
      if(current!==hour){hour=current;tick(v=>v+1)}
    },500);
    return ()=>clearInterval(timer);
  },[car,active]);
  return active?mallTime(car):null;
}
const Queue=memo(function Queue({peak,event,open,step}){
  const {total,visible}=lineFor({peak,event,open},{step});
  return <div className="ops-queue">
    <b>{!open?'Đã đóng cửa':(peak?'Giờ cao điểm':'Đang phục vụ')+' · '+total+' khách'}</b>
    <div className="ops-line" aria-label="Hàng chờ">
      {visible.map(n=><div key={n}>
        <svg viewBox="0 0 50 60" aria-hidden="true">
          <path fill={['#da7540','#32798b','#87467a','#b33f44','#327357'][n%5]} d="M5 57v-9q0-15 20-15t20 15v9Z"/>
          <circle cx="25" cy="21" r="15" fill={n%2?'#f2bf91':'#edab73'}/>
          <path fill="#433133" d={n%2?'M8 25Q4 3 25 3T42 28L34 13 19 19 15 14Z':'M9 21Q8 1 24 4Q44 2 41 23L30 11Q26 18 9 21'}/>
          <circle cx="19" cy="23" r="1.6"/><circle cx="31" cy="23" r="1.6"/>
          <path d="M21 29Q25 32 29 29" stroke="#71312c" fill="none"/>
        </svg>
        <small>{guestName(n)}</small>
      </div>)}
    </div>
  </div>;
});
function Festival({clock,site}){
  const key=personal('vdo:mall-festival:'+site);
  const [stars,set]=useState(()=>{try{return Number(localStorage.getItem(key))===clock.day?3:0}catch{return 0}});
  const symbol=['◆','★','●'];
  const target=(clock.day+site+stars)%3;
  return <div className="ops-fest">
    <b>Hội cuối tuần · Săn huy hiệu</b>
    {stars===3?<p>★ Đã nhận huy hiệu {mallNames[site]} hôm nay.</p>:<>
      <p>Chọn đúng 3 biểu tượng liên tiếp · {stars}/3 · Tìm {symbol[target]}</p>
      {symbol.map((icon,i)=><button key={icon} onClick={()=>{
        const n=i===target?stars+1:0;
        set(n);
        if(n===3)try{localStorage.setItem(key,String(clock.day))}catch{/* Session only. */}
      }}>{icon}</button>)}
    </>}
  </div>;
}
function Panel({clock,site,p,act,busy,close}){
  const dialog=useRef();
  const [message,tell]=useState('');
  const ops=p.driver_life?.mallOps??{},shift=ops.shift,role=roles[shift?.role];
  const here=shift?.site===site;
  const paused=p.driver_life?.work?.shift||p.driver_life?.ticket||p.active;
  useEffect(()=>{
    const d=dialog.current;
    d.showModal();
    return ()=>d.close();
  },[]);
  async function send(key){
    const next=await act('mall_ops',key);
    if(!next){tell('Chưa xác nhận. Kiểm tra vị trí, ca làm và kết nối rồi thử lại.');return}
    const delta=next.balance-p.balance;
    tell(key==='finish'?'Đã quyết toán · +'+money(delta):key==='cancel'?'Đã dừng ca.':
      delta<0?'Đã thuê quầy · −'+money(-delta):key.startsWith('serve:')?'Đã phục vụ '+guestName(shift.step):'Đã nhận ca');
  }
  const [,refresh]=useState(0);
  useEffect(()=>{
    if(shift?.step!==3)return;
    const timer=setTimeout(()=>refresh(n=>n+1),Math.max(0,shift.started+3010-Date.now()));
    return ()=>clearTimeout(timer);
  },[shift]);
  const ready=shift&&Date.now()>=shift.started+3000;
  return <dialog className="mall-ops" ref={dialog} aria-label="Điều hành trung tâm" onCancel={e=>{e.preventDefault();close()}}>
    <header><b>{mallNames[site]} · {money(p.balance)}</b><button onClick={close}>Rời quầy</button></header>
    <Queue open={clock.open} peak={clock.peak} event={clock.event} step={here?shift.step:0}/>
    {!clock.open?<p>Đã đóng cửa lúc 22h. Ca dở dang được giữ đến lần mở cửa tiếp theo lúc 9h. Có thể rời quầy và nhận xe.</p>:
      clock.closing&&<p>Sắp đóng cửa lúc 22h. Ca chưa xong sẽ được lưu.</p>}
    {clock.event&&<Festival key={clock.day} {...{clock,site}}/>}
    <p>Đã xong · Bảo vệ {ops.guard??0} · Quản lý {ops.manager??0} · Thuê quầy {ops.kiosk??0}</p>
    {message&&<p role="status">{message}</p>}
    {paused?<p>Hoàn tất công việc hoặc chuyến đi đang giữ trước khi tiếp tục.</p>:
      <fieldset disabled={busy}>
        {!shift&&clock.open&&<>
          <b>Chọn ca · 3 lượt khách</b>
          {Object.entries(roles).map(([id,r])=><button key={id} disabled={id==='kiosk'&&p.balance<rent} onClick={()=>send(id)}>
            {r.name} · {id==='kiosk'?'Phí '+money(rent):'Lương '+money(r.pay)}</button>)}
          <small>Thuê quầy cho 3 đơn. Doanh thu 18.000 ₫, tiền hàng 6.000 ₫, tiền thuê 6.000 ₫. Lãi 6.000 ₫ nếu hoàn tất. Hủy mất tiền thuê.</small>
        </>}
        {shift&&<>
          <b>{role.name} · {mallNames[shift.site]} · {shift.step}/3</b>
          {!here?<p>Quay lại {mallNames[shift.site]} để tiếp tục.</p>:shift.step===3?
            <button disabled={!ready} onClick={()=>send('finish')}>{ready?'Quyết toán · '+money(role.pay):'Đang đối soát…'}</button>:
            clock.open&&<>
              <p>{guestName(shift.step)} · {role.requests[answer(shift)]}</p>
              {role.options.map((option,i)=><button key={option} onClick={()=>i===answer(shift)?
                send('serve:'+shift.step+':'+i):tell('Chưa đúng yêu cầu. Khách vẫn đang chờ.')}>{option}</button>)}
            </>}
          {shift.role==='kiosk'&&<small>Doanh thu {money(shift.step*6000)} · Vốn hàng {money(shift.step*2000)} · Phí thuê {money(rent)} · Lãi dự tính {money(shift.step*4000-rent)}</small>}
          {shift.step<3&&<button className="ops-stop" onClick={()=>send('cancel')}>{shift.role==='kiosk'?'Hủy thuê · Mất phí và doanh thu':'Hủy ca · Không nhận lương'}</button>}
        </>}
      </fieldset>}
  </dialog>;
}
export function MallOps({clock,p,act,car,busy,onToggle}){
  const [shown,show]=useState(false);
  const site=mallIndex(p,car.onFoot);
  if(site<0)return null;
  function toggle(value){show(value);onToggle?.(value)}
  return <>
    <button onClick={()=>toggle(true)}>Điều hành trung tâm{clock.event?' · Hội cuối tuần':''}</button>
    {shown&&<Panel {...{clock,p,act,busy,site}} close={()=>toggle(false)}/>}
  </>;
}
