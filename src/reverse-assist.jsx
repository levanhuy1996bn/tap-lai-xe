import React,{useState,useEffect} from 'react';
import {reverseAssist} from './game/reverse-assist.js';

export function ReverseAssist({session,route,saver}){
  const [mode,setMode]=useState(0);
  const [map,setMap]=useState(()=>reverseAssist(session.current,route));
  useEffect(()=>{
    const timer=setInterval(()=>setMap(reverseAssist(session.current,route)),saver?180:100);
    return ()=>clearInterval(timer);
  },[session,route,saver]);
  const {corners,obstacles,span,front,rear,w}=map;
  const danger=corners.some(c=>c.danger);
  return <button type="button" className={'reverse-assist size-'+mode} data-danger={danger}
    aria-label={['Phóng to','Thu gọn','Mở'][mode]+' sơ đồ đầu xe'}
    onClick={()=>setMode((mode+1)%3)}>
    <span>{corners[0].danger?'⚠':'‹'} Đầu xe {corners[1].danger?'⚠':'›'}</span>
    {mode!==2&&<svg viewBox={[-span/2,front-1.8,span,span].join(' ')} aria-hidden="true">
      {obstacles.map((o,i)=><rect key={i} transform={`translate(${o.x} ${o.z}) rotate(${o.angle})`}
        x={-o.l} y={-o.h} width={2*o.l} height={2*o.h} stroke="#f7cd94" strokeWidth=".08" fill="#af825b"/>)}
      <rect x={-w} y={front} width={2*w} height={rear-front} rx=".28" fill="#e3efe9"/>
      <rect x={-.82*w} y={front+.24*(rear-front)} width={1.64*w} height={.17*(rear-front)} rx=".12" fill="#244d4b"/>
      {corners.map(({x,path,danger})=>{
        const color=danger?'#ff5746':'#67f3bf';
        return <g key={x} fill={color}>
          <polygon points={path.map(p=>p.x+','+p.z).join(' ')+ ' '+x+','+path.at(-1).z} opacity=".38"/>
          <polyline fill="none" stroke={color} strokeWidth=".14" points={path.map(p=>p.x+','+p.z).join(' ')}/>
          <circle cx={x} cy={front} r=".24" stroke="#143632" strokeWidth=".06"/>
        </g>;
      })}
    </svg>}
  </button>;
}
