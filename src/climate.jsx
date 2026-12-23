import React,{useEffect,useState,useMemo} from 'react';
import {calendar,climateAtTime,dayMs,forecast,hourMs,labels,seasons} from './game/climate.js';
import {datTimestamp,SIMULATION_RATE,VIETNAM_OFFSET} from './dat-clock.js';
import {personal} from './game/cloud.js';
import './climate.css';

const defaults={globalSnow:false,noFlash:false,particles:100,reflection:true};
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem(personal(key)))??fallback}catch{return fallback}
}
function write(key,value){
  try{localStorage.setItem(personal(key),JSON.stringify(value))}catch{}
}
export function lastMode(){
  const mode=read('vdo:weather-mode','season');
  return ['clear','rain','snow','fog','season'].includes(mode)?mode:'season';
}

export function useClimate(car,region,mode,change,{net,career,locked}){
  const solo=career&&!net&&!locked;
  const [options,update]=useState(()=>({...defaults,...read('vdo:climate',{})}));
  const [offset,setOffset]=useState(()=>{
    const saved=solo?read('vdo:calendar',null):null;
    return saved&&Number.isFinite(saved.ms)&&Math.abs(saved.ms-Date.now())<dayMs*800?
      saved.ms-datTimestamp(car):0;
  });
  const auto=!locked&&(mode==='season'||mode==='auto');
  const ms=net&&car.datStartedAt?car.datStartedAt+Math.max(0,Date.now()-car.datStartedAt)*SIMULATION_RATE:
    datTimestamp(car)+(solo?offset:0);
  const allSnow=!net&&options.globalSnow;
  const sample=climateAtTime(ms,region,allSnow);
  const weather=auto?sample.weather:mode==='auto'||mode==='season'?'clear':mode;
  const active=auto?sample:{...sample,weather,kind:weather,clouds:0,fog:0,wet:0,gust:0,
    strength:weather==='rain'||weather==='snow'?1:0,cover:weather==='snow'?.85:0,storm:weather==='rain'};
  car.climate=locked?null:{...active,auto,...options,globalSnow:allSnow};
  useEffect(()=>{
    if(!solo)return;
    const save=()=>write('vdo:calendar',{ms:datTimestamp(car)+offset});
    save();
    const timer=setInterval(save,3000);
    window.addEventListener('pagehide',save);
    return ()=>{clearInterval(timer);window.removeEventListener('pagehide',save);save()};
  },[solo,car,offset]);
  function select(value){
    if(solo)write('vdo:weather-mode',value);
    change(value);
  }
  function edit(patch){
    const next={...options,...patch};
    update(next);write('vdo:climate',next);
  }
  return {now:datTimestamp(car),weather,mode,auto,ms,region,active,allSnow,options,edit,select,solo,net,locked,
    seek:time=>{if(solo){select('season');setOffset(time-datTimestamp(car))}}};
}

export function ClimatePanel({model}){
  return !model||model.locked?null:<Forecast model={model}/>;
}
function Forecast({model:m}){
  const {ms,region,active,options,edit,allSnow}=m;
  const c=calendar(ms),local=new Date(ms+VIETNAM_OFFSET),year=local.getUTCFullYear();
  const jan=Date.UTC(year,0,1)-VIETNAM_OFFSET;
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/dayMs;
  const day=Math.floor((ms-jan)/dayMs);
  const rows=useMemo(()=>forecast(ms,region,allSnow),[day,year,region,allSnow]);
  return <section className="climate-panel" aria-label="Lịch thời tiết">
    <strong>{seasons[c.season]} · {labels[active.kind]} · {c.date.split('-').reverse().join('/')} · {String(c.hour).padStart(2,'0')}h</strong>
    <small>{region==='highlands'?'Vùng cao':region==='coast'?'Ven biển':region==='desert'?'Vùng khô':'Nội địa'} · {m.auto?'Theo mùa':'Chọn tay'}{active.cover>.01?' · Tuyết phủ '+Math.round(active.cover*100)+'%':''}</small>
    {m.solo&&<>
      <label>Tua lịch thời tiết<input type="range" min="0" max={days*24-1} value={day*24+c.hour}
        onChange={e=>m.seek(jan+Number(e.target.value)*hourMs)}/></label>
      <div>{seasons.map((name,i)=><button type="button" key={name} onClick={()=>m.seek(Date.UTC(year,2+i*3,15,5))}>{name}</button>)}</div>
      <small>Tua chỉ đổi mùa và thời tiết. Giờ nhiệm vụ và sự kiện vẫn chạy riêng.</small>
      <button type="button" onClick={()=>m.seek(ms-(ms-jan)%hourMs+hourMs)}>+1 giờ</button>
    </>}
    {m.solo&&<button type="button" onClick={()=>m.seek(m.now)}>Theo giờ game</button>}
    <details><summary>Dự báo tự động 7 ngày</summary>
      {rows.map(r=><p key={r.date}>{r.date.slice(5).split('-').reverse().join('/')} · {r.hours.map((k,h)=>h&&k===r.hours[h-1]?null:h+'h '+labels[k]).filter(Boolean).join(' · ')}</p>)}
    </details>
    {!m.net&&<label><input type="checkbox" checked={allSnow} onChange={e=>edit({globalSnow:e.target.checked})}/> Tuyết mùa đông toàn bản đồ</label>}
    <label><input type="checkbox" checked={options.noFlash} onChange={e=>edit({noFlash:e.target.checked})}/> Giảm chớp</label>
    <label>Mật độ hạt {options.particles}%<input type="range" min="0" max="100" step="10" value={options.particles} onChange={e=>edit({particles:+e.target.value})}/></label>
    <label><input type="checkbox" checked={options.reflection} onChange={e=>edit({reflection:e.target.checked})}/> Phản chiếu động</label>
  </section>;
}
