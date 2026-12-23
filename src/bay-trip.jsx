import React,{useEffect,useRef,useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {deckStep,bayPlaces,bayFare,bayProgress,cabin} from './game/bay-trip.js';
import {money} from './game/career.js';
import {islands} from './game/islands.js';
import {CityPhoto,Snapshot} from './city-photo.jsx';
import {readPlan} from './game/itinerary.js';
import BayScene from './bay-scene.jsx';

export default function BayTrip({albumOwner,profile,act,busy,error,close,shirt}){
  const photoRequest=useRef(null);
  const [plan]=useState(()=>readPlan(albumOwner));
  const life=profile.driver_life,t=life.bayTrip,stage=t?.stage;
  const [view,show]=useState('seat'),[bags,pack]=useState(0);
  const [now,tick]=useState(Date.now),[notice,tell]=useState('');
  const walk=useRef({x:0,z:-7});
  const look=useRef(0),pointer=useRef(null);
  const island=stage==='island',back=island||t?.back,cross=stage==='crossing';
  const sale=!t||island&&view==='return';
  const f=t?.started?bayProgress(t,now):0;
  useEffect(()=>{
    if(!t?.started)return;
    const timer=setInterval(()=>tick(Date.now()),150);
    return ()=>clearInterval(timer);
  },[t?.started]);
  function change(mode){walk.current={x:0,z:-7};look.current=0;show(mode)}
  async function send(key){
    if(busy)return;
    const next=await act('bay_trip',key);
    if(!next){tell('Chưa xác nhận được. Kiểm tra kết nối và thử lại.');return}
    tell('');tick(Date.now());change('seat');
    if(!next.driver_life.bayTrip)close();
  }
  const action=(key,label,disabled=false)=><button disabled={busy||disabled} onClick={()=>send(key)}>{label}</button>;
  const label=seat=>(cabin(seat)?'Cabin ':'Ghế ')+seat;
  return <main className="hm-city hm-port bay-trip">
    <div className="bay-water" onPointerDown={e=>{
      if(!cross)return;
      pointer.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);
    }} onPointerMove={e=>{
      if(pointer.current==null)return;
      look.current=Math.max(-1.55,Math.min(1.55,look.current+(pointer.current-e.clientX)*.007));
      pointer.current=e.clientX;
    }} onLostPointerCapture={()=>{pointer.current=null}}>
      <Canvas dpr={[1,1.35]} camera={{fov:68,far:500}}>
        <Snapshot request={photoRequest}/>
        <BayScene walk={walk} ticket={t??{stage:'sale'}} view={view} shirt={shirt} look={look}/>
      </Canvas>
    </div>
    <header><b>{island?'Vịnh Ngọc · '+islands[2].name:back?'Vịnh Ngọc → Hải Minh':'Hải Minh → Vịnh Ngọc'}</b>
      <span>{money(profile.balance)}</span></header>
    <section>
      {(notice||error)&&<p role="alert">{error||notice}</p>}
      {plan?.island&&plan.arrived&&plan.returns===(life.bayReturns??0)&&(sale||island)&&
        <p>Giờ tàu dự kiến · {new Date(plan.legs.find(l=>l.id===(back?'boatBack':'port'))?.begin).toLocaleString('vi-VN')} · Lịch tính ghế thường</p>}
      {sale?<>
        <b>{back?'Mua vé về Hải Minh':'Quầy vé HM01 · Đảo Ngọc Trai'}</b>
        {life.ticket?<p>Hãy hủy vé xe về đô thị trước khi đi đảo.</p>:<>
          <p>Vé một chiều · 32 giây · {back?t.bags+' kiện mang về':'Tối đa 2 kiện miễn phí. Cần giữ lại 2.000 ₫ mua vé về.'}</p>
          <nav>{bayPlaces.map(seat=><button key={seat} disabled={busy||profile.balance<bayFare(seat)+(back?0:2000)}
            onClick={()=>send(seat)}>{label(seat)} · {money(bayFare(seat))}</button>)}</nav>
        </>}
        <button disabled={busy} onClick={()=>back?change('seat'):close()}>{back?'Ở lại đảo':'Về cảng'}</button>
      </>:island?<>
        <b>{view==='rest'?'Hiên bungalow · Nghỉ ngơi':view==='beach'?'Bãi biển Ngọc Trai':'Bến đảo · Đã nhận '+t.bags+' kiện'}</b>
        <CityPhoto request={photoRequest} owner={albumOwner} city="Vịnh Ngọc" place={islands[2].name}/>
        <p>Chọn nơi ngắm cảnh hoặc trở về quầy vé.</p>
        <nav>{[['seat','Cầu tàu'],['beach','Bãi biển'],['rest','Nghỉ tại bungalow']].map(([id,text])=>
          <button key={id} aria-pressed={view===id} onClick={()=>change(id)}>{text}</button>)}</nav>
        <button onClick={()=>change('return')}>Quầy vé về Hải Minh</button>
      </>:<>
        <b>{label(t.seat)} · {money(bayFare(t.seat))}{stage!=='booked'&&' · '+t.bags+' kiện'}</b>
        {stage==='booked'?<>
          {!back&&<nav>{[0,1,2].map(n=><button key={n} aria-pressed={bags===n} onClick={()=>pack(n)}>{n} kiện</button>)}</nav>}
          <p>Vé chỉ hoàn được trước khi làm thủ tục.</p>
          {action('bags:'+(back?t.bags:bags),'Làm thủ tục · Gửi '+(back?t.bags:bags)+' kiện')}
          {action('cancel','Hủy và hoàn vé')}
        </>:stage==='checked'?<>
          <p>Đã kiểm vé và nhận hành lý. Lối lên tàu đã mở.</p>
          {action('board','Qua cầu dẫn')}
        </>:<>
          <progress value={f} max={1}/>
          {cross?<>
            <p role="status">{f===1?'Đã cập bến':(view==='deck'?'Boong trước':label(t.seat))+' · Còn '+Math.ceil((1-f)*32)+' giây · Kéo ngang để ngắm biển'}</p>
            {view==='deck'&&f<1&&<nav>{[['Trái',-.6,0],['Tới mũi',0,-.6],['Lùi',0,.6],['Phải',.6,0]].map(([label,x,z])=>
              <button key={label} onClick={()=>{walk.current=deckStep(walk.current,x,z)}}>{label}</button>)}</nav>}
            <button onClick={()=>change(view==='deck'?'seat':'deck')}>{view==='deck'?'Về '+label(t.seat):'Lên boong'}</button>
            <button onClick={()=>{look.current=0}}>Nhìn thẳng</button>
            {action('land',back?'Xuống cảng Hải Minh':'Xuống đảo',f<1)}
          </>:stage==='gangway'?action('sail','Vào '+label(t.seat)+' và khởi hành',f<1):
            action('claim',t.bags?'Nhận lại '+t.bags+' kiện':back?'Về cảng':'Vào đảo',f<1)}
        </>}
      </>}
    </section>
  </main>;
}
