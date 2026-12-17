import React,{useEffect,useState} from 'react';
import {complete,depotStep,limitKg,lines,newDepot,pallets,weight} from './game/depot.js';
import './depot.css';

const controls={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right',Enter:'mount',' ':'lift'};
const codes='ABC';
function Pallet({id,x,y,lift}){
  return <g transform={`translate(${x*60+4} ${y*60+5})`}>
    <rect y="4" width="52" height="49" rx="5" fill="#533c2d"/>
    <g transform={lift?'translate(0 -7)':''}>
      <rect width="52" height="48" rx="4" fill={id===1?'#fa9976':'#efc082'}/>
      <path d="M6 0V48M46 0V48" stroke="#925a36" strokeWidth="3"/>
      <text x="26" y="19">{codes[id]}</text><text x="26" y="36" fontSize="12">{pallets[id]}</text>
    </g>
  </g>;
}
export function Depot({car,close}){
  const [s,set]=useState(()=>car.depot??newDepot());
  const move=a=>{car.depot=depotStep(car.depot??newDepot(),a);set(car.depot)};
  useEffect(()=>{
    const key=e=>{
      const a=controls[e.key];
      if(typeof a!=='string'||e.altKey||e.metaKey||e.ctrlKey)return;
      e.preventDefault();
      if(!e.repeat||!['mount','lift'].includes(a))move(a);
    };
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[car]);
  const x=s.riding?s.x:1,y=s.riding?s.y:2;
  const done=complete(s),kg=weight(s),carrying=s.cargo!==null;
  const hint=done?'Đủ tải · Ra kho, lên xe tải và xác nhận nhận hàng.':s.message||
    (!s.riding?'Đi sang phải → rồi lên xe nâng (Enter).':carrying?
      (s.cargo===1?'Pallet B không thuộc đơn · Trả lại kệ B.':'Đưa pallet đến ô '+codes[s.cargo]+' trên xe rồi hạ càng.'):
      'Đưa càng vào A và C, nâng bằng Space. Mỗi lần chở một pallet.');
  return <section className="visit-view depot">
    <header><b>Kho vật liệu · {kg} / {limitKg} kg</b><button onClick={close}>Ra kho</button></header>
    <svg viewBox="0 0 540 300" aria-label="Kho nhìn từ trên xuống">
      <defs><pattern id="slab" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#61716e" stroke="#72857d"/></pattern></defs>
      <rect width="540" height="300" rx="10" fill="url(#slab)"/>
      <path d="M60 0V300M238 0V300M477 0V300" stroke="#ffdb7a" strokeWidth="3" strokeDasharray="12 6"/>
      <rect x="479" y="53" width="60" height="194" rx="7" fill="#203b40" stroke="#ebe6ce"/>
      <g fill="#fff2cc"><text x="270" y="32">KỆ</text><text x="505" y="32">XE</text>
        <text x="508" y="96">A</text><text x="508" y="216">C</text></g>
      {lines.map(v=>s.cargo!==v-1&&<Pallet key={v} id={v-1} x={s.loaded.includes(v-1)?8:4} y={v}/>)}
      <g style={{transform:'translate('+x*60+'px,'+y*60+'px)',transition:'transform .1s linear'}}>
        <path d="M51 17H102M51 43H102" stroke={s.raised?'#ffea74':'#19282a'} strokeWidth="6"/>
        <rect x="12" y="1" width="37" height="58" rx="6" fill="#152427"/>
        <rect x="3" y="7" width="51" height="46" rx="10" fill="#ffc43f"/>
        <rect x="16" y="12" width="27" height="36" rx="4" fill="#233c40"/>
        <rect x="49" y="4" width="7" height="52" fill="#19282a"/>
        {carrying&&<Pallet id={s.cargo} x={1} y={0} lift/>}
      </g>
      <circle cx={30+s.x*60} cy={30+s.y*60} r="13" fill="#37b7cc" stroke="#113239" strokeWidth="3"/>
      <circle cx={32+s.x*60} cy={30+s.y*60} r="8" fill="#ffe0b4"/>
    </svg>
    <div><p role="status">{hint}</p>
      <div className="depot-pad">
        {Object.entries({left:'←',up:'↑',down:'↓',right:'→'}).map(([a,label])=><button key={a} onClick={()=>move(a)}>{label}</button>)}
        <button className="visit-save" onClick={()=>move(s.riding?'lift':'mount')}>{!s.riding?'Lên xe nâng':s.raised?'Hạ càng':'Nâng càng'}</button>
      </div>
    </div>
  </section>;
}
