import React,{useEffect,useRef,useState} from 'react';
import {stations} from './game/street-audio.js';
import './vehicle-tech.css';

export function Remote({car,settings,update}){
  const [,refresh]=useState(0);
  const foot=car.onFoot;
  function ping(){
    car.flashUntil=car.datClock+4.5;
    refresh(n=>n+1);
  }
  return <div className="vehicle-remote">
    <strong>{car.vehicle.label} · {car.locked?'Đã khóa':'Đã mở khóa'}</strong>
    {foot&&<span>Cách xe {Math.round(Math.hypot(car.x-foot.x,car.z-foot.z))} m</span>}
    <button type="button" disabled={!foot||!!foot.bike} onClick={()=>{
      car.locked=!car.locked;
      if(!car.locked&&car.notice?.startsWith('Xe đang khóa'))car.notice='';
      ping();
    }}>
      {car.locked?'Mở khóa':foot?'Khóa xe':'Xuống xe để khóa'}</button>
    <button type="button" onClick={ping}>Nháy đèn tìm xe</button>
    <label>Radio<select value={settings.radioStation} onChange={e=>update('radioStation',e.target.value)}>
      {Object.entries(stations).map(([id,label])=><option key={id} value={id}>{label}</option>)}
    </select></label>
    <label>Âm lượng · {settings.radioVolume}%
      <input type="range" value={settings.radioVolume} step={5} onChange={e=>update('radioVolume',Number(e.target.value))}/>
    </label>
  </div>;
}

export function Replay({recorder}){
  const canvas=useRef();
  const [frames,setFrames]=useState(()=>recorder.read());
  const [index,seek]=useState(0);
  const [playing,play]=useState(false);
  useEffect(()=>{
    if(!playing)return;
    const timer=setInterval(()=>seek(n=>(n+1)%frames.length),250);
    return ()=>clearInterval(timer);
  },[playing,frames]);
  useEffect(()=>{
    const frame=frames[index],node=canvas.current;
    if(!frame||!node)return;
    node.width=frame.width;node.height=frame.height;
    node.getContext('2d').drawImage(frame,0,0);
  },[frames,index]);
  if(!frames.length)return <small>Đóng cài đặt và lái xe để ghi hình.</small>;
  return <div className="vehicle-remote">
    <strong>{recorder.held?'Đã giữ đoạn trước va chạm':'Đoạn gần nhất'} · {frames.length/4} giây</strong>
    <canvas ref={canvas} aria-label="Xem lại hành trình"/>
    <input aria-label="Tua hành trình" type="range" min={0} max={frames.length-1} value={index}
      onChange={e=>{play(false);seek(Number(e.target.value))}}/>
    <button type="button" onClick={()=>play(!playing)}>{playing?'Tạm dừng':'Phát lại'}</button>
    <button type="button" onClick={()=>{play(false);recorder.clear();setFrames([]);seek(0)}}>Xóa đoạn và ghi tiếp</button>
  </div>;
}
