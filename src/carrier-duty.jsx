import React,{useEffect,useMemo,useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {periods,course,helmTarget} from './game/carrier-duty.js';
import {deckLab,liftCommand} from './game/deck-lab.js';
import {stops} from './game/carrier-tour.js';
import CarrierTour from './carrier-tour.jsx';
import {Rig} from './deck-lab.jsx';

const money=n=>n.toLocaleString('vi-VN')+' đ';
const talks=['Giới thiệu thang nâng và khoang chứa','Hướng dẫn đi trong vạch an toàn','Giới thiệu đảo chỉ huy và toàn cảnh boong'];
function equipment(slot,step){
  const s=deckLab();
  s.turn=0;s.speed=0;
  if(slot===2){
    const [x,z]=course[step];
    Object.assign(s,{helm:true,x,z,target:course[step+1],radius:step===2?24:32,throttle:0,rudder:0});
  }else{
    if(step)s.lift=s.person.y=s.plane.y=-8;
    if(step===2)s.plane.x=-7;
    s.control='plane';
  }
  return s;
}
function Station({slot,step,shirt,cancel,confirm,busy,feedback,title}){
  const helm=slot===2;
  const [s,reset]=useState(()=>equipment(slot,step));
  const keys=useMemo(()=>new Set(),[]);
  const [h,report]=useState({...s});
  const target=helm&&helmTarget(h,step);
  const ready=helm?target.ready:!h.ride&&(step===0?h.lift===-8:step===1?h.plane.x>=-10:h.lift===0);
  function change(field,value){s[field]=value;report({...s})}
  function retry(){
    keys.clear();
    const next=equipment(slot,step);reset(next);report({...next});
  }
  return <main className="hm-city hm-port">
    <Canvas camera={{near:helm?12:.2,far:2500,fov:55}} dpr={[1,1.35]}><Rig {...{s,keys,report,shirt}}/></Canvas>
    <header><strong>{title} · {step+1}/3</strong>{cancel}</header>
    <section>
      {helm?<><b>{step===2?'Vùng neo':'Điểm dẫn '+(step+1)} · {Math.round(target.distance)} m · {Math.abs(target.angle)<2?'Thẳng hướng':(target.angle>0?'Trái ':'Phải ')+Math.round(Math.abs(target.angle))+'°'} · {h.speed.toFixed(1)} m/s</b>
        <p>Đưa tâm tàu vào vòng vàng {h.radius} m. {step===2?'Giảm ga sớm, dừng dưới 0,5 m/s.':'Xác nhận khi vào vòng để lưu chặng.'}</p>
        <nav>{[0,4,8,12].map(n=><button key={n} aria-pressed={h.throttle===n} onClick={()=>change('throttle',n)}>Ga {n} m/s</button>)}</nav>
        <nav>{['Trái','Giữa','Phải'].map((name,i)=><button key={name} aria-pressed={h.rudder===1-i} onClick={()=>change('rudder',1-i)}>{name}</button>)}</nav>
      </>:<>
        <b>Boong đóng khách · {['Hạ máy bay vào khoang','Kéo máy bay ra khỏi thang về phía mũi','Nâng thang trống máy bay lên boong'][step]}</b>
        <p>Thang {h.lift.toFixed(1)} m · {h.ride?'Đang di chuyển':step===1?'Còn '+Math.max(0,-10-h.plane.x).toFixed(1)+' m':'Đã dừng'}</p>
        {step===1?<button style={{touchAction:'none'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add('KeyW')}} onLostPointerCapture={()=>keys.clear()}>Giữ để kéo về mũi</button>:
          <button disabled={!!h.ride||ready} onClick={()=>{if(!s.ride&&s.lift===(step?-8:0))liftCommand(s)}}>{step?'Nâng thang':'Hạ thang'}</button>}
      </>}
      <button disabled={busy} onClick={retry}>Thử lại chặng</button>
      {confirm(ready,step===2?'Bàn giao ca':'Xác nhận chặng')}
      {feedback}
    </section>
  </main>;
}

export default function CarrierDuty({profile,act,busy,error,shirt,albumOwner,close,train}){
  const life=profile.driver_life,d=life.carrierDuty,slot=life.carrierSlot??0,p=periods[slot],step=d?.step;
  const [now,tick]=useState(Date.now),[note,say]=useState('');
  useEffect(()=>{
    if(!d)return;
    const timer=setInterval(()=>tick(Date.now()),500);
    return ()=>clearInterval(timer);
  },[d]);
  async function send(key){
    say('');
    const next=await act('carrier',key);
    if(!next)return say('Chưa ghi nhận. Kiểm tra kết nối và thử lại.');
    tick(Date.now());
    if(d&&!next.driver_life.carrierDuty)say(key==='abort'?'Đã hủy ca.':'Đã bàn giao · +'+money(p.pay));
  }
  const feedback=(note||error)&&<p role="status">{error||note}</p>;
  if(!d)return <main className="hm-city hm-port">
    <header><strong>Hải Âu 71 · Lịch mô phỏng</strong><button disabled={busy} onClick={close}>Về bến khách</button></header>
    <section style={{top:'50%',bottom:'auto',transform:'translate(-50%,-50%)',maxHeight:'75dvh',left:'50%'}}>
      <b>{slot?'Đóng tuyến tham quan':'Đang đón khách tại HM01'} · {p.hours}</b>
      {periods.map((item,i)=><p key={i}>{i===slot?'▶ ':''}{item.hours} · {item.mode} · {item.job} · {money(item.pay)}</p>)}
      <p>Ca giữ nguyên khung giờ đến khi bàn giao. Hủy ca sẽ không nhận công. Bài bay huấn luyện chỉ mở khi chưa nhận ca trong giờ bay.</p>
      {slot===1&&<button disabled={busy} onClick={train}>Huấn luyện bay Hải Âu 71</button>}
      <button disabled={busy} onClick={()=>send('start:'+slot)}>Nhận ca · {p.job}</button>
      <button disabled={busy} onClick={()=>send('wait')}>Chờ đến {periods[(slot+1)%3].hours.slice(0,5)}{slot===2?' ngày mai':''}</button>
      {feedback}
    </section>
  </main>;
  const cancel=<button disabled={busy} onClick={()=>send('abort')}>Hủy ca</button>;
  const remaining=Math.max(0,Math.ceil((d.since+p.seconds[step]*1000-now)/1000));
  const confirm=(ok,label)=><button disabled={busy||!ok||remaining>0} onClick={()=>send(p.steps[step])}>{label}{remaining?' · '+remaining+' s':''}</button>;
  if(slot===0)return <CarrierTour owner={albumOwner} shirt={shirt} guide={{step,cancel,panel:h=><>
    <b>Dẫn đoàn · {step<3?'Đến '+stops[step].name:'Đưa hai khách về HM01'}</b>
    {step<3&&h.phase==='visit'&&confirm(h.stop===step,talks[step])}
    {h.phase==='landed'&&confirm(step===3,'Kiểm đủ hai khách · Bàn giao ca')}
    {feedback}
  </>}}/>;
  return <Station key={step} {...{slot,step,shirt,cancel,confirm,busy,feedback}} title={p.job}/>;
}
