import React,{useEffect,useRef,useState} from 'react';
import {fuelPrice,fillAmount,litres,tankLabel} from './game/fuel.js';
import {stationQuote} from './game/road-care.js';
import {recordWear} from './game/garage.js';

const money=n=>n.toLocaleString('vi-VN')+' ₫';
export default function FuelMeter({car,mission,site,refuel,close}){
  const profile=mission?.phone?.profile;
  const id=profile?.vehicle??car.vehicle.id;
  const [amount,setAmount]=useState('full');
  const [reading,setReading]=useState(0);
  const [phase,setPhase]=useState('idle');
  const timer=useRef(null);
  const request=amount==='full'?Infinity:Math.max(0,Math.round((Number(amount)||0)*1000));
  const quote=profile?stationQuote(recordWear(profile,car),site.pump,Date.now(),request):fillAmount(id,car.energy,request);
  const idle=phase==='idle',over=request!==Infinity&&request>quote.space;
  const affordable=!profile||profile.balance>=quote.cost;
  useEffect(()=>()=>clearInterval(timer.current),[]);
  function cancel(){
    clearInterval(timer.current);
    timer.current=null;setReading(0);setPhase('idle');
  }
  function pump(){
    if(timer.current||!idle||!quote.ml||over||!affordable||Math.abs(car.speed)>.1)return;
    setPhase('filling');
    const start=performance.now(),duration=Math.min(7000,1200+quote.ml/7000*1000);
    timer.current=setInterval(async()=>{
      const t=Math.min(1,(performance.now()-start)/duration);
      setReading(Math.round(t*quote.ml));
      if(t<1)return;
      clearInterval(timer.current);
      setPhase('paying');
      if(!profile)return refuel(quote.after);
      const result=await mission.phone.act('fuel',quote.key);
      if(result)setPhase('done');
      else cancel();
    },60);
  }
  return <section className="city-menu fuel-meter">
    <header><strong>RON 95 · 18.000 ₫/lít</strong>
      <button className="leave" onClick={close} disabled={phase==='paying'}>Đóng</button></header>
    <small>Bình xe · {tankLabel(id,car.energy)} {profile?' · Ví '+money(profile.balance):' · Khám phá miễn phí'}</small>
    <div className="fuel-display">
      <span>THÀNH TIỀN</span><b>{money(reading*fuelPrice/1000)}</b>
      <span>SỐ LÍT</span><b>{(reading/1000).toFixed(3).replace('.',',')} L</b>
    </div>
    <progress max={100} value={phase==='done'?car.energy:Math.min(100,car.energy+reading/(10*quote.capacity))}/>
    {idle&&<>
      <div className="fuel-choices">
        {[1,5,10,'full'].map(n=><button key={n} aria-pressed={String(n)===amount}
          disabled={n!=='full'&&n*1000>quote.space} onClick={()=>setAmount(String(n))}>{n==='full'?'Đầy bình':n+' L'}</button>)}
      </div>
      <label>Số lít <input type="number" inputMode="decimal" step=".001" min=".001" max={quote.space/1000}
        value={amount==='full'?quote.space/1000:amount} onChange={e=>setAmount(e.target.value)}/></label>
      {mission?.error&&<span role="alert">{mission.error}</span>}
      <button onClick={pump} disabled={mission?.busy||!quote.ml||over||!affordable}>
        {!quote.space?'Bình đã đầy':over?'Còn chỗ cho '+litres(quote.space/1000)+' L':!affordable?'Không đủ tiền · Chọn ít lít hơn':
          'Bơm '+litres(quote.ml/1000)+' L · '+(profile?money(quote.cost):'Miễn phí')}</button>
    </>}
    {phase==='filling'&&<button onClick={cancel}>Hủy bơm · Chưa thanh toán</button>}
    {phase==='paying'&&<p role="status">Đang thanh toán…</p>}
    {phase==='done'&&<button onClick={close}>Đã bơm {litres(reading/1000)} L · Tiếp tục lái</button>}
  </section>;
}
