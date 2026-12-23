import React,{useLayoutEffect,useRef,useState} from 'react';
import Souvenirs from './travel-album.jsx';
import {Camera,RotateCcw,X} from 'lucide-react';
import {DAT_WEATHER} from './dat-clock.js';
import {composePhoto,compositions} from './game/photo.js';
import './photo-mode.css';

const controls=[
  ['orbit','Xoay',0,360,1,'°'],['distance','Khoảng cách',2,32,.1,' m'],
  ['height','Độ cao',.25,12,.05,' m'],['pan','Dịch ngang',-6,6,.1,' m'],
  ['lift','Ngắm lên',-2,6,.1,' m'],['fov','Góc nhìn',20,85,1,'°'],
  ['roll','Nghiêng máy',-25,25,1,'°'],['focus','Dịch tiêu điểm',-8,18,.1,' m'],['blur','Xóa phông',0,10,.5,''],
  ['hour','Giờ chụp',0,23,1,'h']
];
export default function PhotoMode({owner,car,photo,setPhoto,preview,close,reset}){
  const dialog=useRef(),drag=useRef();
  const [message,say]=useState('');
  useLayoutEffect(()=>{
    const node=dialog.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  function change(key,value){setPhoto(p=>({...p,[key]:value}));say('')}
  function save(){
    const canvas=preview.current;
    if(!canvas?.width)return;
    try{
      const link=document.createElement('a');
      link.href=canvas.toDataURL('image/jpeg',.96);
      link.download='The-Gioi-Tai-Xe-'+Date.now()+'.jpg';
      link.click();
      say('Đã tạo ảnh '+canvas.width+' × '+canvas.height);
    }catch{say('Không thể xuất ảnh trên thiết bị này.')}
  }
  return <dialog className="photo-mode" ref={dialog} aria-label="Chụp ảnh điện ảnh"
    onCancel={e=>{e.preventDefault();close()}}>
    <div className="photo-stage">
      <canvas ref={preview} width="0" height="0" aria-label="Khung hình điện ảnh"
        onWheel={e=>change('distance',Math.max(2,Math.min(32,photo.distance*Math.exp(e.deltaY*.001))))}
        onPointerDown={e=>{
          if(!e.isPrimary)return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current={x:e.clientX,y:e.clientY,photo};
        }}
        onPointerMove={e=>{
          const d=drag.current;
          if(!d||!e.currentTarget.hasPointerCapture(e.pointerId))return;
          setPhoto({...d.photo,orbit:(d.photo.orbit+Math.round((e.clientX-d.x)*.6)+3600)%360,
            height:Math.min(12,Math.max(.25,Math.round((d.photo.height+(d.y-e.clientY)*.025)*20)/20))});
          say('');
        }} onLostPointerCapture={()=>{drag.current=null}}/>
      <small role="status">{message||'Kéo ảnh để xoay và nâng máy'}</small>
    </div>
    <section>
      <header><strong>Điện ảnh</strong><button aria-label="Đặt lại camera" onClick={()=>{say('');reset()}}><RotateCcw size={18}/></button>
        <button aria-label="Thoát điện ảnh" onClick={close}><X size={20}/></button></header>
      <div className="photo-options">
        <div className="photo-shots" role="group" aria-label="Góc máy">
          {Object.entries(compositions).map(([id,[title]])=><button key={id} onClick={()=>{
            setPhoto(p=>composePhoto(car,p,id));say('');
          }}>{car.onFoot&&id==='portrait'?'Chân dung':title}</button>)}
        </div>
        <label>Khung ảnh<select value={photo.ratio} onChange={e=>change('ratio',Number(e.target.value))}>
          <option value={0}>Gốc</option><option value={2.39}>Điện ảnh 2.39:1</option>
          <option value={16/9}>Ngang 16:9</option><option value={1}>Vuông 1:1</option>
          <option value={4/5}>Dọc 4:5</option><option value={9/16}>Dọc 9:16</option>
        </select></label>
        <label>Thời tiết ảnh<select value={photo.weather} onChange={e=>change('weather',e.target.value)}>
          {Object.entries(DAT_WEATHER).map(([id,w])=><option key={id} value={id}>{w.label}</option>)}
        </select></label>
        {controls.map(([key,label,min,max,step,suffix])=><label key={key}>{label}
          <output>{Number(photo[key].toFixed(2))}{suffix}</output>
          <input type="range" aria-label={label} min={min} max={max} step={step} value={photo[key]}
            onChange={e=>change(key,Number(e.target.value))}/></label>)}
      </div>
      <div><Souvenirs car={car} owner={owner} preview={preview}/>
      <button className="photo-save" onClick={save}><Camera size={18}/> Lưu ảnh JPG</button></div>
    </section>
  </dialog>;
}
