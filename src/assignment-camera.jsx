import React,{useEffect,useState,useRef} from 'react';
import {travelAlbum} from './game/travel-album.js';
import {frames,shots} from './game/field-jobs.js';

function crop(canvas,frame){
  const ratio=[16/9,1,4/5][frame];
  const w=Math.min(canvas.width,canvas.height*ratio)*(frame===1?.75:1);
  const h=w/ratio;
  const out=document.createElement('canvas');
  out.width=Math.round(Math.min(w,1280));
  out.height=Math.round(out.width/ratio);
  out.getContext('2d').drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,out.width,out.height);
  return new Promise(resolve=>out.toBlob(resolve,'image/jpeg',.92));
}

export default function AssignmentCamera({camera,shift:s,order:o,busy,pick}){
  const {owner,capture,setTakingPhoto}=camera;
  const [urls,show]=useState(null),[saving,save]=useState(false),[error,report]=useState('');
  const live=useRef(false),resources=useRef([]);
  const variant=(s.seed+s.done)%2;
  const formats=shots(variant);
  const key=s.started+'/'+s.done+'/';
  function preview(image){
    const url=URL.createObjectURL(image);
    resources.current.push(url);
    return url;
  }
  useEffect(()=>{
    live.current=true;
    travelAlbum(owner,'list').then(list=>{
      if(!live.current)return;
      show([0,1].map(i=>{
        const photo=list.find(p=>p.assignment===key+i);
        return photo&&preview(photo.image);
      }));
    }).catch(()=>report('Không mở được album. Kiểm tra quyền lưu trữ trên máy.'));
    return ()=>{
      live.current=false;
      resources.current.forEach(url=>URL.revokeObjectURL(url));
      capture.current=null;
      setTakingPhoto(false);
    };
  },[key,owner,capture,setTakingPhoto]);

  async function take(i,advance){
    save(true);
    report('');
    try{
      const image=await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>{
          if(capture.current===shoot){capture.current=null;setTakingPhoto(false)}
          reject(Error('timeout'));
        },6000);
        function shoot(canvas){
          clearTimeout(timeout);
          setTakingPhoto(false);
          try{resolve(crop(canvas,formats[i]))}catch(e){reject(e)}
        }
        shoot.assignment=true;
        capture.current=shoot;
        setTakingPhoto(true);
      });
      if(!image?.size||!live.current)throw Error('empty');
      await travelAlbum(owner,'add',{assignment:key+i,date:Date.now(),image,
        place:o.name+' · '+frames[formats[i]]});
      if(!live.current)return;
      const next=urls.slice();
      next[i]=preview(image);
      show(next);
      if(advance)await pick(o.answer);
    }catch(e){
      if(live.current)report(e.message==='full'?'Album đầy. Vào Máy ảnh → Album để xóa bớt ảnh.':'Chưa lưu được ảnh. Thử chụp lại.');
    }finally{if(live.current)save(false)}
  }
  const slot=s.step-2;
  const blocked=busy||saving||!urls;
  const missing=urls&&formats.some((_,i)=>i<slot&&!urls[i]);
  return <>
    <div className="assignment-shots">{formats.map((frame,i)=><div key={i}>
      {urls?.[i]?<img src={urls[i]} alt={frames[frame]}/>:i<slot&&urls?
        <button className="mobile-back" disabled={blocked} onClick={()=>take(i,false)}>Chụp lại ảnh {i+1}</button>:null}
    </div>)}</div>
    {error&&<p role="alert">{error}</p>}
    {saving&&<small>Đang lưu ảnh vào album trên máy…</small>}
    <div className="shift-options">{o.options.map((label,i)=>
      <button key={label} disabled={blocked||missing}
        onClick={()=>i===o.answer&&slot<2&&!urls[slot]?take(slot,true):pick(i)}>{label}</button>)}</div>
  </>;
}
