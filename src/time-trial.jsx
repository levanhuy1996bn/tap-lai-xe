import React,{useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {classes,difference,ghostAt,records,season,time} from './game/time-trial.js';
import {Box,Sign} from './yard.jsx';
import './time-trial.css';

import {ArrowLeft,ArrowRight,Flag,Timer,Trophy} from 'lucide-react';

const profiles={
  vf3:['#ffd263','#ca7721','M44 79L49 49Q50 42 60 42L156 42L187 65L219 70L225 83V103H40Z','M59 49H104V67H57ZM111 49H154L176 67H111Z',79,188],
  xforce:['#9be5de','#26778b','M15 75L21 56L54 39Q69 35 137 39L190 65L244 73L251 92L244 105H16Z','M32 58L62 45H99V66ZM106 45H138L178 66H106Z',56,207],
  'bmw-330i':['#f4f6ff','#7992b5','M10 78L15 68L55 64L92 44Q123 38 151 45L195 67L240 72Q257 76 254 102H12Z','M67 65L97 49L116 48V66ZM122 48L150 50L182 66H122Z',53,211]
};
function RaceCar({id}){
  const [light,dark,body,windows,rear,front]=profiles[id];
  return <svg viewBox="0 0 266 132" aria-hidden="true" className="race-car">
    <defs><linearGradient id={id+'-body'} x2="0" y2="1">
      <stop stopColor={light}/><stop offset=".48" stopColor={light}/><stop offset=".55" stopColor={dark}/><stop offset=".86" stopColor={light}/><stop offset="1" stopColor={dark}/>
    </linearGradient></defs>
    <ellipse cx="133" cy="112" rx="126" ry="7" fill="#031516" opacity=".54"/>
    <path d={body} fill={'url(#'+id+'-body)'}/>
    <path d={windows} fill="#183543" stroke="#122632" strokeWidth="2"/>
    <path d={windows} fill="#bcf8ff" opacity=".18" transform="translate(0 -1)"/>
    <path d={'M'+(rear-36)+' 101H'+(front+33)} stroke="#14232e" strokeWidth="7"/>
    <path d={'M'+(rear-36)+' 76h18'} stroke="#fc5543" strokeWidth="5"/>
    <path d={'M'+(front+14)+' 76h20'} stroke="#fffbd2" strokeWidth="5"/>
    <path d="M116 70V98M124 76h10M150 94h23" stroke="#102c36" opacity=".54" strokeWidth="1.6"/>
    {[rear,front].map(x=><g key={x} transform={'translate('+x+' 97)'}>
      <circle r="21" fill="#101b24"/><circle r="14" fill="#263b49" stroke="#b5c9d1" strokeWidth="2"/>
      {[0,60,120,180,240,300].map(a=><path key={a} transform={'rotate('+a+')'} d="M-2 0L-1 -13H2L3 0" fill="#d5e1e7"/>)}
      <circle r="4" fill="#111e24"/>
    </g>)}
  </svg>;
}
export function SprintMenu({start,close}){
  const [book]=useState(()=>records()),[month,choose]=useState(()=>season());
  const board=Object.entries(book[month]??{}).filter(([id])=>Object.hasOwn(classes,id)).sort((a,b)=>a[1].total-b[1].total);
  React.useEffect(()=>{
    const escape=e=>{if(e.key==='Escape'&&!e.repeat&&e.target.tagName!=='SELECT')close()};
    window.addEventListener('keydown',escape);
    return ()=>window.removeEventListener('keydown',escape);
  },[close]);
  return <main className="sprint"><div className="race-wrap">
    <header><button onClick={close}><ArrowLeft size={17}/>Trở lại hành trình</button><span><Flag size={16}/>ĐƯỜNG THỬ · 900 M</span></header>
    <h1>Giải đua cá nhân</h1>
    <p>Chọn xe nguyên bản. Đồng hồ bắt đầu khi bạn qua vạch xuất phát. Đi đúng đường và hoàn thành 3 chặng trong 3 phút.</p>
    <div className="sprint-options">{Object.entries(classes).map(([id,[type,name,target]],i)=>
      <button key={id} onClick={()=>start(id)}>
        <span className="race-type">{type}<em>0{i+1}</em></span>
        <RaceCar id={id}/>
        <b>{name}</b>
        <span className="race-goal"><Timer size={17}/>Mục tiêu {target} giây</span>
        <span className="race-start">{book[season()]?.[id]?'Đua với bóng ma · '+time(book[season()][id].total):'Bắt đầu'}<ArrowRight size={18}/></span>
      </button>)}</div>
    <section className="race-board">
      <header><h2><Trophy size={21}/>Thành tích cá nhân</h2>
        <label>Mùa <select value={month} onChange={e=>choose(e.target.value)}>
          {[...new Set([season(),...Object.keys(book)])].sort().reverse().map(m=><option key={m}>{m}</option>)}
        </select></label></header>
      {!board.length&&<p>Chưa có lượt về đích trong mùa này.</p>}
      {board.map(([id,row],i)=><article key={id}><strong>{i+1}. {classes[id][1]}</strong>
        <span>{row.splits.map((v,j)=>'C'+(j+1)+' · '+time(v)).join(' / ')}</span><b>{time(row.total)}</b></article>)}
      <small>Trình duyệt lưu 6 mùa gần nhất. Xe bóng ma chạy theo lượt tốt nhất của bạn trong mùa hiện tại.</small>
    </section>
  </div></main>;
}
export function SprintHud({race:r,exit,retry}){
  const i=r.splits.length-1;
  if(r.finished)return <div className="sprint-result"><section>
    <h2>{r.error??(r.record?'Kỷ lục mới!':'Đã về đích')}</h2>
    {!r.error&&<>
      <b>{time(r.clock)} · {r.clock<=classes[r.id][2]?'Đạt mục tiêu':'Mục tiêu '+classes[r.id][2]+' giây'}</b>
      {r.splits.map((v,j)=><p key={j}>Chặng {j+1} · {time(v)} {r.best&&' / '+difference(v-r.best.splits[j])}</p>)}
      {r.unsaved&&<p>Trình duyệt không lưu được kỷ lục.</p>}
    </>}
    <button className="button exam-primary" onClick={retry}>Đua lại</button>
    <button className="button button-light" onClick={exit}>Bảng thành tích</button>
  </section></div>;
  return <div className="job-hud"><button onClick={exit}>Rời giải</button>
    <button disabled>{r.started?'C'+(i+2)+' · '+time(r.clock):'Qua vạch để bắt đầu'}
      {i>=0&&<div>{r.best?difference(r.splits[i]-r.best.splits[i]):time(r.splits[i])}</div>}</button></div>;
}
export function SprintTrack({race,route,vehicle}){
  const ghost=useRef();
  useFrame(()=>{
    const point=race.started&&ghostAt(race.best?.trace,race.clock);
    ghost.current.visible=!!point;
    if(!point)return;
    ghost.current.position.set(point.x,route.heightAt(point.x,point.z)+.04,point.z);
    ghost.current.rotation.y=point.yaw;
  });
  const {front,rear,halfWidth}=vehicle.body;
  return <>
    {race.gates.map((p,i)=><group key={i} position={[p.x,route.heightAt(p.x,p.z),p.z]} rotation-y={-p.angle-Math.PI/2}>
      {[-1,1].map(s=><Box key={s} position={[s*8.6,2.65,0]} size={[.26,5.3,.3]} color="#ffd055"/>)}
      <Box position={[0,.1,0]} size={[17,.035,.48]} color="#fff5bf"/>
      <Sign post={false} position={[0,5.15,0]} width={17.4} height={1.5} fontSize={126}
        text={['XUẤT PHÁT','300 M','600 M','VỀ ĐÍCH'][i]} color={i===3?'#a3392e':'#10483c'} ink="#ffe294"/>
    </group>)}
    <group ref={ghost} visible={false}>
      {[[.68,halfWidth*2,.78,rear-front],[1.32,halfWidth*1.76,.63,(rear-front)*.55]].map(([y,w,h,l])=>
        <mesh key={y} position={[0,y,(front+rear)/2]}><boxGeometry args={[w,h,l]}/><meshBasicMaterial color="#63efff" transparent opacity={.27} depthWrite={false}/></mesh>)}
      {vehicle.tires.map((t,i)=><mesh key={i} rotation-z={Math.PI/2} position={[t.x,vehicle.wheelRadius,t.z]}>
        <cylinderGeometry args={[vehicle.wheelRadius,vehicle.wheelRadius,.21,16]}/><meshBasicMaterial transparent opacity={.54} color="#238da2" depthWrite={false}/>
      </mesh>)}
    </group>
  </>;
}
