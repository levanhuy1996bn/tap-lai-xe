import React,{useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {classes,difference,ghostAt,records,season,time} from './game/time-trial.js';
import {Box,Sign} from './yard.jsx';
import './time-trial.css';

export function SprintMenu({start,close}){
  const [book]=useState(()=>records()),[month,choose]=useState(()=>season());
  const board=Object.entries(book[month]??{}).filter(([id])=>Object.hasOwn(classes,id)).sort((a,b)=>a[1].total-b[1].total);
  return <main className="shell sprint">
    <button className="button button-light" onClick={close}>Về bảng việc</button>
    <h1>Giải đua cá nhân</h1>
    <p>Đường thử 900 m · 3 chặng · Xe nguyên bản. Đồng hồ chạy khi qua cổng xuất phát. Bám đường chính và qua đủ các cổng trong 3 phút.</p>
    <div className="sprint-options">{Object.entries(classes).map(([id,[type,name,target]])=>
      <button key={id} onClick={()=>start(id)}><small>{type} · Mục tiêu {target} giây</small><b>{name}</b>
        {book[season()]?.[id]?'Đua với bóng ma · '+time(book[season()][id].total):'Bắt đầu →'}</button>)}</div>
    <h2>Thành tích cá nhân</h2>
    <label>Mùa <select value={month} onChange={e=>choose(e.target.value)}>
      {[...new Set([season(),...Object.keys(book)])].sort().reverse().map(m=><option key={m}>{m}</option>)}
    </select></label>
    <p>Kỷ lục từng xe trên trình duyệt này · Giữ 6 mùa gần nhất. Xe bóng ma chạy theo lượt tốt nhất của mùa hiện tại.</p>
    {!board.length&&<p>Chưa có lượt về đích trong mùa này.</p>}
    {board.map(([id,row],i)=><article key={id}><strong>{i+1}. {classes[id][1]} · {time(row.total)}</strong>
      <p>{row.splits.map((v,j)=>'C'+(j+1)+' · '+time(v)).join(' / ')}</p></article>)}
  </main>;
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
