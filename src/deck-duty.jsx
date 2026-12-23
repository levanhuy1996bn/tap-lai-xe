import React,{useState,useEffect} from 'react';
import {deckControl,dispatch,distanceLeft,limitKg,loads,pay,readyToDock,selected,syncDeck,weight} from './game/deck-duty.js';
import {money} from './game/career.js';
import {datHour} from './dat-clock.js';
import {timeLabel} from './game/river-piers.js';

const names={ferry:'Lái phà',cargo:'Tàu hàng sông'};
const tons=kg=>(kg/1000).toLocaleString('vi-VN')+' t';
const bank=side=>side<0?'Tây':'Đông';
const keys={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',KeyC:'center',KeyB:'assist',Space:'stop'};

export function DeckDesk({car,mission,site,close}){
  const [error,tell]=useState('');
  const life=mission?.phone?.profile?.driver_life;
  const blocked=!mission?.free||life?.ticket||life?.skiff||life?.work?.shift||life?.mallOps?.shift||car.taxiPickup||car.ferry;
  async function start(kind){
    const next=await mission.phone.act('deck',kind);
    if(!next)return tell('Không thể nhận ca. Kiểm tra vị trí và kết nối.');
    syncDeck(car,next.driver_life.deck);
    close();
  }
  return <section className="city-menu river-desk">
    <small>ĐIỀU ĐỘ · {site.label}</small><h2>Nhận ca đường sông</h2>
    <p>Xuất bến 06h00–19h59 · Từ 19h30 chỉ chạy một lượt cuối. Xe cá nhân ở lại bờ.</p>
    {blocked?<p>Hoàn tất chuyến đi hoặc công việc đang có trước khi nhận ca.</p>:!dispatch(car,life)?<p>Đã đóng bến. Quay lại từ 06h00.</p>:
      Object.entries(names).map(([kind,name])=><React.Fragment key={kind}>
        <button disabled={mission.busy} onClick={()=>start(kind)}>{name} · {tons(limitKg(kind))}</button>
        <small>{kind==='cargo'?'Luồng vòng thượng lưu':'Qua ngang Hồ Sen'} · Đã giao {tons(life?.deckStats?.[kind]?.kg??0)}</small>
      </React.Fragment>)}
    {error&&<p role="alert">{error}</p>}
    <button className="leave" disabled={mission?.busy} onClick={close}>Đóng</button>
  </section>;
}

export function DeckPanel({car,mission,refresh}){
  const b=car.skiff,s=b.deck,stage=s.stage;
  const [mask,pick]=useState(0),[abort,confirm]=useState(false),[error,tell]=useState('');
  const busy=mission.busy,lock=busy||b.rampTime>0;
  const departure=dispatch(car),kg=weight(s.kind,s.mask||mask),max=limitKg(s.kind);
  const gap=distanceLeft(b),ready=readyToDock(b);
  useEffect(()=>{
    if(abort||busy||stage!=='sailing')return;
    const drive=e=>{
      if(!keys[e.code]||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
      e.preventDefault();
      if(!e.repeat)deckControl(b,keys[e.code]);
    };
    window.addEventListener('keydown',drive);
    return ()=>window.removeEventListener('keydown',drive);
  },[abort,b,busy,stage]);
  async function send(key){
    const next=await mission.phone.act('deck',key);
    if(!next)return tell('Chưa xác nhận. Kiểm tra bến, giờ hoặc kết nối rồi thử lại.');
    syncDeck(car,next.driver_life.deck);
    pick(0);tell('');refresh();
  }
  function button(key,label,disabled=false){
    return <button disabled={lock||disabled} onClick={()=>send(key)}>{label}</button>;
  }
  const hint=b.warning?'Va bến · Dùng ga 1 và hãm sớm':ready?'Đã vào vùng neo':Math.abs(b.offset)>1?'Lệch luồng · Bật bù dòng, lùi lấy đà nếu đã sát bờ':
    gap<=b.speed*b.speed/(2*b.brake)+1.4?'Hãm về ga 0 để cập bến':'W/S ga · A/D lái · C thẳng · B bù dòng · Space hãm';
  return <div className="river-trip skipper-panel">
    <b>{names[s.kind]} · {bank(s.side)} → {bank(-s.side)} · {timeLabel(Math.floor(datHour(car)*60))}</b>
    <small>{s.trips} lượt · Quỹ {money(s.income)} · {tons(kg)} / {tons(max)}</small>
    {(s.last||departure?.startsWith('last:')&&['moored','loading','loaded','ready'].includes(stage))&&<strong>Chuyến cuối ngày</strong>}
    {error&&<small role="alert">{error}</small>}
    <fieldset disabled={busy}>
    {abort?<><span>Bàn giao cho lái dự phòng tại bờ {bank(b.shore)}. Chỉ trả tiền các lượt đã dỡ xong.</span>
      <button onClick={()=>confirm(false)}>Quay lại</button><button onClick={()=>send('abort')}>Xác nhận bàn giao</button></>:<>
      {b.rampTime>0?<span>{b.ramp?'Đang hạ cầu…':'Đang nâng cầu…'}</span>:
        stage==='moored'?<>
          {!s.last&&departure?button('lower','Hạ cầu nhận tải'):<span>Hết lượt hôm nay · Chốt ca tại bến</span>}
          {button('finish','Chốt ca · '+money(s.income))}
        </>:stage==='loading'?<>
          <div className="skipper-keys">{loads[s.kind].map(([name,w],i)=><button key={name} aria-pressed={selected(mask,i)} onClick={()=>pick(mask^(1<<i))}>{name} · {tons(w)}</button>)}</div>
          {kg>max&&<span role="alert">Quá tải {tons(kg-max)} · Bỏ bớt tải</span>}
          {button('load:'+mask,'Xếp lên boong',!mask||kg>max)}
        </>:stage==='loaded'?button('raise','Khóa tải · Nâng cầu'):
        stage==='ready'?departure?button(departure,'Rời bến · '+money(pay(s))):<span>Đã hết giờ xuất bến. Hãy bàn giao ca.</span>:
        stage==='sailing'?<>
          <div className="skipper-readout">
            <b>Còn {gap.toFixed(1)} m</b><span>{b.speed.toFixed(1)} m/s</span><span>Ga {b.gear}</span>
            <span>{car.rainLevel>.1?'Mưa':'Êm'} · Sóng {Math.round(Math.abs(b.wave)*100)} cm</span>
            <span>Lệch {b.offset.toFixed(1)} m</span><span>Lái {b.helm}</span>
          </div>
          <small>{hint}</small>
          <div className="skipper-keys">{Object.entries({left:'← Trái',up:'Ga +',right:'Phải →',center:'Thẳng',down:'Ga −',stop:'Hãm'}).map(([cmd,label])=>
            <button key={cmd} onClick={()=>{deckControl(b,cmd);refresh()}}>{label}</button>)}</div>
          <button aria-pressed={b.assist} onClick={()=>{deckControl(b,'assist');refresh()}}>Bù dòng · {b.assist?'Bật':'Tắt'}</button>
          {button('dock','Neo tại bờ '+bank(-s.side),!ready)}
        </>:stage==='docked'?button('lower','Hạ cầu trả tải'):button('unload','Dỡ tải · '+money(pay(s)))}
      <button className="pilot-sub" onClick={()=>{b.view=(b.view+1)%3;refresh()}}>Đổi góc nhìn</button>
      {stage!=='moored'&&<button className="pilot-sub" onClick={()=>{deckControl(b,'stop');confirm(true)}}>Bàn giao ca</button>}
    </>}
    </fieldset>
  </div>;
}
