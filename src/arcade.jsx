import React,{useEffect,useRef,useReducer,useState} from 'react';
import {award,bears,launch,pockets,prizes,round,score,tick} from './game/arcade.js';
import './arcade.css';

const games={
  bowling:['Bowling','Lăn bóng','Chạm đường băng để ngắm. Hạ 10 ky trong 2 lượt để nhận cúp.'],
  pool:['Bi-a','Đánh bi','Chạm bàn để ngắm. Đưa 3 bi màu vào lỗ trong 10 lượt để nhận bi số 8.'],
  claw:['Gắp thú','Thả càng','Canh càng trên đầu gấu rồi thả. Mỗi ván có 3 lượt.']
};
function Bear({id,x,y}){
  return <g transform={'translate('+x+' '+y+')'} fill={prizes[id][1]} stroke="#5b3740" strokeWidth="2.5">
    {[-1,1].map(d=><g key={d}><circle cx={d*22} cy="-23" r="12"/><circle cx={d*23} cy="19" r="12"/></g>)}
    <ellipse cy="26" rx="23" ry="25"/><circle cy="-4" r="29"/>
    <ellipse cy="6" rx="14" ry="11" fill="#fff1d8" stroke="none"/>
    <path d="M-4 2H4L0 6Z" fill="#51323c"/>
    {[-1,1].map(d=><g key={d}><circle cx={d*11} cy="-9" r="2" fill="#51323c"/><circle cx={d*16} cy="42" r="10"/></g>)}
  </g>;
}
function Machine({s}){
  const t=s.moving||s.done?s.elapsed:0;
  const y=38+97*Math.max(0,Math.min(1,t/.7,(1.55-t)/.7));
  const x=s.claw+(270-s.claw)*Math.max(0,(t-1.55)/.65);
  const gripped=t>.7&&s.hit;
  return <>
    <rect width="540" height="270" rx="18" fill="#412d60"/>
    <rect x="13" y="13" width="514" height="242" rx="12" fill="#684d8b" stroke="#f5bcec" strokeWidth="4"/>
    <path d="M19 235H521" stroke="#f2a264" strokeWidth="19"/>
    {bears.map((id,i)=>id===gripped?null:<Bear key={id} id={id} x={110+i*160} y={178}/>)}
    {gripped&&<Bear id={gripped} x={x} y={y+43}/>}
    <path d={'M'+x+' 15V'+y} stroke="#2b233d" strokeWidth="7"/>
    <g transform={'translate('+x+' '+y+')'}>
      {[-1,1].map(d=><path key={d} transform={'scale('+d+' 1)'} d={gripped?'M0 0L33 23L24 51':'M0 0L41 26L39 50'} fill="none" stroke="#fff1c0" strokeWidth="8" strokeLinejoin="round"/>)}
      <circle r="12" fill="#ffbb41"/>
    </g>
  </>;
}
function Table({s}){
  const pool=s.kind==='pool',cue=s.balls[0];
  return <>
    <rect width="540" height="270" rx="18" fill={pool?'#794637':'#193b42'}/>
    {pool?<><rect x="20" y="20" width="500" height="230" fill="#187563" rx="8"/>
      {pockets.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="16" fill="#0f2328" stroke="#d6aa61" strokeWidth="3"/>)}</>:
      <>{Array.from({length:12},(_,i)=><rect key={i} x="12" y={39+i*16} width="516" height="16" fill={i%2?'#eeb979':'#e2a965'}/>)}
        <path d="M105 39V231" stroke="#8a4e3a" strokeWidth="4"/>
        {[-2,-1,0,1,2].map(i=><path key={i} transform={'translate('+(194-Math.abs(i)*10)+' '+(135+i*30)+')'} d="M-5 -4L4 0L-5 4Z" fill="#7b543a"/>)}</>}
    {!s.moving&&!s.done&&<path transform={'translate('+cue.x+' '+cue.y+') rotate('+s.aim+')'} d={'M0 0H'+(90+s.power*3.5)} stroke="#fff" strokeWidth="3" strokeDasharray="7 6"/>}
    {s.balls.map((b,i)=>b.out?null:<g key={i} transform={'translate('+b.x+' '+b.y+')'}>
      <ellipse cy="5" rx={b.r+1} ry={b.r} fill="#241c2366"/>
      <circle r={b.r} fill={pool?['#fff','#f9c647','#58a6fc','#ff6b61'][i]:i?'#fff9e9':'#58338c'}/>
      {!pool&&i>0&&<circle r="6" fill="#fff" stroke="#dc443e" strokeWidth="4"/>}
      <circle cx="-3" cy="-4" r="3" fill="#ffffff99"/>
      {!pool&&!i&&<path d="M-6 -2h3m4 0h3m-6 6h3" stroke="#1c1630" strokeWidth="4"/>}
    </g>)}
  </>;
}
function Play({kind}){
  const [s]=useState(()=>round(kind));
  const [,draw]=useReducer(n=>n+1,0);
  const claw=kind==='claw',range=kind==='pool'?180:20;
  useEffect(()=>{
    let id,last=performance.now(),lag=0;
    function frame(now){
      lag+=Math.min(.1,(now-last)/1000);
      last=now;
      if(!s.done&&(s.moving||claw)){
        while(lag>=1/120){
          lag-=1/120;
          const prize=tick(s,1/120);
          if(prize){
            try{s.message+=' '+(award(prize)?'Đã nhận ':'Đã có ')+prizes[prize][0]+'.'}
            catch{s.message+=' Không lưu được quà trên máy.'}
          }
        }
        draw();
      }else lag=0;
      if(!s.done)id=requestAnimationFrame(frame);
    }
    id=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(id);
  },[s,claw]);
  function aim(e){
    if(claw||s.done||s.moving)return;
    const p=e.currentTarget.createSVGPoint();
    p.x=e.clientX;p.y=e.clientY;
    const at=p.matrixTransform(e.currentTarget.getScreenCTM().inverse()),b=s.balls[0];
    s.aim=Math.max(-range,Math.min(range,Math.round(Math.atan2(at.y-b.y,at.x-b.x)*180/Math.PI)));
    draw();
  }
  return <div className="arc-play">
    <svg viewBox="0 0 540 270" aria-label={games[kind][0]} onPointerDown={aim}>{claw?<Machine s={s}/>:<Table s={s}/>}</svg>
    <div>
      <strong>Lượt {s.shots}/{claw?3:kind==='pool'?10:2}{!claw&&' · '+score(s)+(kind==='pool'?' bi vào lỗ':' ky đổ')}</strong>
      <p role="status">{s.message||games[kind][2]}</p>
      {!claw&&['aim','power'].map(key=><label key={key}>{key==='aim'?'Góc '+s.aim+'°':'Lực '+s.power+'%'}
        <input type="range" min={key==='aim'?-range:10} max={key==='aim'?range:100} value={s[key]} disabled={s.moving||s.done}
          onChange={e=>{s[key]=Number(e.target.value);draw()}}/></label>)}
      <button className="arc-go" disabled={s.moving||s.done} onClick={()=>{launch(s);draw()}}>{s.done?'Hết ván':games[kind][1]}</button>
    </div>
  </div>;
}
export default function Arcade({close}){
  const [kind,set]=useState('bowling'),[game,reset]=useReducer(n=>n+1,0);
  return <section className="arcade">
    <header><h2>Khu vui chơi</h2><button onClick={close}>Quay lại</button></header>
    <div className="arc-tabs">{Object.entries(games).map(([id,[name]])=><button key={id} aria-pressed={kind===id} onClick={()=>set(id)}>{name}</button>)}</div>
    <Play key={kind+game} kind={kind}/>
    <footer><small>Miễn phí · Xem quà ở nhà → Tủ trưng bày</small><button onClick={reset}>Chơi lại</button></footer>
  </section>;
}

export function Cabinet({book}){
  return <section><h2>Tủ trưng bày · {Object.keys(prizes).filter(id=>book[id]).length}/5</h2>
    <p>Quà lưu niệm từ khu vui chơi · Mỗi mẫu giữ một món.</p>
    <div className="arc-cabinet">{Object.entries(prizes).map(([id,[name]])=><div key={id} data-owned={!!book[id]}>
      <svg viewBox="0 0 120 110" aria-hidden="true">
        {id==='strike'?<g fill="#ffc85b" stroke="#96521e" strokeWidth="4">
          <path d="M38 25H18Q19 59 46 58M82 25H102Q101 59 74 58M32 15H88Q85 58 66 64V79L84 88H36L54 79V64Q35 58 32 15"/>
          <path d="M30 89H90V99H30Z" fill="#2c4946"/><text x="60" y="47" textAnchor="middle" stroke="none" fill="#875216" fontSize="20">★</text></g>:
        id==='eight'?<><circle cx="60" cy="55" r="43" fill="#182833"/><circle cx="60" cy="55" r="21" fill="#fff8df"/><text x="60" y="65" fontSize="30" textAnchor="middle">8</text></>:<Bear id={id} x={60} y={49}/>}
      </svg>
      <b>{name}</b><small>{book[id]?'Đã nhận':id==='strike'?'Hạ 10 ky':id==='eight'?'Dọn bàn bi-a':'Gắp đúng mẫu'}</small>
    </div>)}</div>
  </section>;
}
