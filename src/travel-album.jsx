import {regionalPhoto} from './game/landscapes.js';
import React,{useEffect,useRef,useState} from 'react';
import {Images,Camera,X} from 'lucide-react';
import {travelAlbum,albumLimit} from './game/travel-album.js';
import {souvenirPlace} from './game/parade.js';
import './travel-album.css';

export function Album({owner,close,map=false}){
  const [city,filter]=useState('');

  const dialog=useRef();
  const [photos,setPhotos]=useState(null),[selected,select]=useState(null);
  const visible=photos?.filter(p=>!city||p.city===city);
  const [error,report]=useState(''),[confirm,ask]=useState(false);
  useEffect(()=>{
    const node=dialog.current;
    node.showModal();
    let live=true;
    const urls=[];
    travelAlbum(owner,'list').then(list=>{
      if(!live)return;
      setPhotos(list.map(p=>{
        const url=URL.createObjectURL(p.image);
        urls.push(url);
        const city=p.city||(/^Hải Âu 71|Hải Minh|Bến Ngọc|Hải Đăng/.test(p.place)?'Hải Minh':
          /Vịnh Ngọc|Đảo Ngọc Trai/.test(p.place)?'Vịnh Ngọc':'Bắc Thành');
        return {...p,url,city};
      }));
    }).catch(()=>report('Không mở được album. Kiểm tra quyền lưu trữ của trình duyệt.'));
    return ()=>{live=false;node.close();urls.forEach(url=>URL.revokeObjectURL(url))};
  },[owner]);
  function back(){ask(false);report('');select(null)}
  async function remove(){
    try{
      await travelAlbum(owner,'delete',selected);
      setPhotos(list=>list.filter(p=>p.id!==selected.id));
      if(visible.length===1)filter('');
      back();
    }catch{report('Chưa xóa được ảnh.')}
  }
  return <dialog className="travel-album" ref={dialog} aria-label="Album du lịch" onCancel={e=>{
    e.preventDefault();if(confirm)ask(false);else if(selected)back();else close();
  }}>
    <div className="travel-head"><div><b>Album du lịch</b><small>{photos?.length??0}/{albumLimit} ảnh · Trên trình duyệt này</small></div>
      <button aria-label="Đóng album" onClick={close}><X size={20}/></button></div>
    {error&&<p role="alert">{error}</p>}
    {!selected&&map&&photos&&<PhotoMap {...{photos,city,filter}}/>}
    {!selected&&photos?.length>0&&<label>Tỉnh / thành <select value={city} onChange={e=>filter(e.target.value)}>
      <option value="">Tất cả</option>
      {[...new Set(photos.map(p=>p.city))].map(name=><option key={name}>{name}</option>)}
    </select> · {visible.length} ảnh</label>}
    {selected?<div className="travel-detail">
      <img src={selected.url} alt={selected.place}/>
      <p>{selected.city} · {selected.place} · {new Date(selected.date).toLocaleString('vi-VN')}</p>
      <div>{confirm?<><strong>Xóa ảnh này?</strong><button onClick={()=>ask(false)}>Hủy</button><button onClick={remove}>Xác nhận xóa</button></>:
        <><button onClick={back}>Tất cả ảnh</button><a href={selected.url} download={'Viet-Nam-Life-'+selected.date+'.jpg'}>Tải JPG</a>
          <button onClick={()=>ask(true)}>Xóa ảnh</button></>}</div>
    </div>:!photos?.length?<p>{photos?'Chưa có ảnh. Chọn “Lưu vào album” trong máy ảnh để lưu kỷ niệm đầu tiên.':!error&&'Đang mở album…'}</p>:
    <div className="travel-grid">{visible.map(p=><button key={p.id} onClick={()=>select(p)}>
      <img loading="lazy" src={p.url} alt=""/><b>{p.place}</b><small>{new Date(p.date).toLocaleDateString('vi-VN')}</small>
    </button>)}</div>}
  </dialog>;
}

export default function Souvenirs({owner,car,preview,photo}){
  const [open,show]=useState(false),[busy,setBusy]=useState(false),[status,say]=useState('');
  async function save(){
    setBusy(true);say('');
    try{
      const place=souvenirPlace(car.onFoot??car),date=Date.now();
      const image=photo?await (await fetch(photo)).blob():await new Promise(resolve=>preview.current.toBlob(resolve,'image/jpeg',.94));
      if(!image?.size)throw Error('empty');
      const local=regionalPhoto(car);
      await travelAlbum(owner,'add',{place,date,image,...local});
      say('Đã lưu · '+(local?.place??place));
    }catch(e){say(e?.message==='full'?'Album đầy. Hãy tải và xóa bớt ảnh.':'Chưa lưu được ảnh trên trình duyệt này.')}
    finally{setBusy(false)}
  }
  return <div className="souvenir-tools">
    <button disabled={busy||(!preview&&!photo)} onClick={save}><Camera size={16}/> Lưu vào album</button>
    <button onClick={()=>show(true)}><Images size={16}/> Album</button>
    {status&&<small role="status">{status}</small>}
    {open&&<Album owner={owner} close={()=>show(false)}/>}
  </div>;
}

function PhotoMap({photos,city,filter}){
 const pins=[
  ['Bắc Thành',24,19],['Hà Nội',49,31],['Ninh Bình',54,54],
  ['Huế',88,97],['Đà Nẵng',106,117],['Hải Minh',117,139],['Quảng Nam',122,160],
  ['TP.HCM',84,207],['Cần Thơ',54,226]
 ];
 const route=pins.map(([,x,y])=>x+','+y).join(' ');
 return <details className="vnMap" open>
  <summary>Bản đồ ảnh · Bắc → Nam</summary>
  <svg viewBox="0 0 270 248" width="100%" height="242" aria-label="Bản đồ tuyến xuyên Việt">
   <polyline points={route} fill="none" stroke="#a0cabb" strokeWidth="19" strokeLinejoin="round" strokeLinecap="round"/>
   <polyline points={route} fill="none" stroke="#225f58" strokeDasharray="4 3"/>
   {pins.map(([name,x,y])=>{
    const n=photos.filter(p=>p.city===name).length,active=city===name;
    const pick=()=>filter(active?'':name);
    return <g key={name} role="button" tabIndex={0} aria-pressed={active} onClick={pick}
     onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}}} style={{cursor:'pointer'}}>
      <circle cx={x} cy={y} r={active?8:5} fill={active?'#cb5729':n?'#0f6450':'#fff'}/>
      <text x={x+15} y={y+5} fontSize="14" fontWeight={active?800:500} fill={active?'#ab4222':'#154843'}>{name} · {n}</text>
    </g>;
   })}
  </svg>
 </details>
}
