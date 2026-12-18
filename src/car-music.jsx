import React,{useEffect,useImperativeHandle,useRef,useState} from 'react';
import {Disc3,Heart,Minus,Pause,Play,Repeat1,Shuffle,SkipBack,SkipForward} from 'lucide-react';
import {audioChain,cabinMix,nextSong,radioList} from './game/car-music.js';
import {stations} from './game/street-audio.js';
import './car-music.css';

const radio=radioList(import.meta.env.VITE_RADIO_STATIONS);
const storage='vdo:music:1';
function preferences(){
  try{
    const saved=JSON.parse(localStorage.getItem(storage));
    return {stars:radio.filter(r=>saved.stars.includes(r.id)).map(r=>r.id),auto:saved.auto===true};
  }catch{return {stars:[],auto:false}}
}

function useTags(file){
  const [tags,set]=useState(null);
  useEffect(()=>{
    if(!file)return;
    let stale=false,cover;
    import('music-metadata').then(async({parseBlob})=>{
      const {common}=await parseBlob(file,{skipPostHeaders:true});
      if(stale)return;
      const image=common.picture?.find(p=>/^image\/(jpeg|png|webp)$/.test(p.format)&&p.data.length<6000000);
      if(image)cover=URL.createObjectURL(new Blob([image.data],{type:image.format}));
      set({file,title:common.title,artist:common.artist,cover});
    }).catch(()=>{}); // Files without readable ID3 tags still play.
    return ()=>{stale=true;if(cover)URL.revokeObjectURL(cover)};
  },[file]);
  return tags?.file===file?tags:null;
}

export default function CarMusic({ref,car,settings,update,duck,onClose}){
  const dialog=useRef(),input=useRef(),chain=useRef(),audio=useRef(),currentUrl=useRef();
  const pausedStation=useRef(null);
  const [tracks,setTracks]=useState([]),[selected,select]=useState(null);
  const [playing,play]=useState(false),[error,warn]=useState('');
  const [shuffle,mix]=useState(false),[repeat,loop]=useState(false);
  const [prefs,save]=useState(preferences);
  const [tab,show]=useState('MP3');
  const attempts=useRef(new Set()),timer=useRef(),latest=useRef();
  const tags=useTags(selected?.file);
  const synthetic=settings.radioStation!=='off';
  const active=playing||synthetic;
  const title=synthetic?stations[settings.radioStation]:tags?.title||selected?.name||'Nhạc trên xe';
  const artist=synthetic?'Radio tổng hợp':selected?.file?tags?.artist||'Nhạc cá nhân':selected?.scheduled?'Tài Xế · Kênh theo giờ':selected?'Radio trực tuyến':'Chọn MP3 hoặc khám phá radio';
  useEffect(()=>{try{localStorage.setItem(storage,JSON.stringify(prefs))}catch{}},[prefs]);
  function stop(){
    clearTimeout(timer.current);
    const el=audio.current;
    if(el){
      el.onerror=el.onended=el.onwaiting=el.onplaying=el.onloadedmetadata=null;
      el.pause();el.removeAttribute('src');el.load();
    }
    if(currentUrl.current)URL.revokeObjectURL(currentUrl.current);
    currentUrl.current=null;
  }
  useEffect(()=>()=>{stop();chain.current?.close();chain.current=null;audio.current=null},[]);
  useEffect(()=>{
    if(synthetic){pausedStation.current=null;stop();play(false);select(null);warn('')}
  },[synthetic]);
  useEffect(()=>{
    settings.musicState.current.playing=playing;
    if(!playing)return;
    function adjust(){
      const {settings:s,duck}=latest.current;
      const level=document.hidden?0:s.roadVolume*s.radioVolume/10000;
      chain.current?.mix(cabinMix(car,duck,performance.now()),level);
    }
    adjust();
    const id=setInterval(adjust,80);
    return ()=>clearInterval(id);
  },[playing,car,settings.musicState]);

  function fail(item){
    stop();play(false);
    if(!item.file&&prefs.auto){
      attempts.current.add(item.id);
      const next=radio.find(r=>!attempts.current.has(r.id));
      if(next)return start(next,true);
    }
    warn(item.file?'Không đọc được MP3. Hãy chọn bài khác.':'Mất kết nối đài. Nhấn phát để thử lại.');
  }
  function start(item,automatic=false,resume=false){
    if(!item)return;
    pausedStation.current=null;
    if(!automatic)attempts.current.clear();
    if(synthetic)update('radioStation','off');
    warn('');select(item);
    const el=audio.current??=new Audio();
    if(!resume)stop();
    try{
      el.crossOrigin='anonymous';
      chain.current??=audioChain(el);
      const failed=()=>latest.current.fail(item);
      const waiting=()=>{
        clearTimeout(timer.current);
        timer.current=setTimeout(failed,12000);
      };
      el.onerror=failed;
      el.onplaying=()=>{
        clearTimeout(timer.current);
        if(!item.file)timer.current=setTimeout(()=>attempts.current.clear(),15000);
      };
      el.onwaiting=item.file?null:waiting;
      el.onended=()=>latest.current.ended(item);
      if(!resume){
        if(item.scheduled)el.onloadedmetadata=()=>{
          if(Number.isFinite(el.duration)&&el.duration>0)el.currentTime=Date.now()/1000%el.duration;
        };
        el.src=item.file?(currentUrl.current=URL.createObjectURL(item.file)):item.url;
      }
      if(!item.file)waiting();
      play(true);
      Promise.all([chain.current.resume(),el.play()]).catch(e=>{
        if(el.onerror!==failed||e.name==='AbortError')return;
        if(e.name==='NotAllowedError'){stop();play(false);warn('Nhấn phát để bật âm thanh.')}
        else failed();
      });
    }catch{stop();play(false);warn('Thiết bị chưa hỗ trợ phát âm thanh.')}
  }
  function step(direction){
    if(synthetic||(!selected&&tab==='Có sẵn')){
      const keys=Object.keys(stations).filter(k=>k!=='off');
      return update('radioStation',keys[nextSong(keys.indexOf(pausedStation.current||settings.radioStation),keys.length,direction,false)]);
    }
    const files=selected?!!selected.file:tab==='MP3';
    const list=files?tracks:radio;
    const index=nextSong(list.indexOf(selected),list.length,direction,files&&shuffle);
    if(index>=0)start(list[index]);
    else if(dialog.current.open)input.current.click();
  }
  function toggle(){
    if(synthetic){
      pausedStation.current=settings.radioStation;
      return update('radioStation','off');
    }
    if(pausedStation.current)return update('radioStation',pausedStation.current);
    if(playing){
      clearTimeout(timer.current);
      if(selected.file)audio.current.pause();
      else stop();
      play(false);
    }else if(selected)start(selected,false,!!selected.file&&!!currentUrl.current);
    else step(1);
  }
  latest.current={settings,duck,fail,ended(item){
    if(item.scheduled||(item.file&&repeat))start(item);
    else if(item.file)step(1);
    else fail(item);
  }};
  useImperativeHandle(ref,()=>({
    get open(){return dialog.current.open},
    toggle(){if(dialog.current.open)dialog.current.close();else dialog.current.showModal()},
    step
  }));
  const starred=r=>prefs.stars.includes(r.id);
  return <dialog ref={dialog} className="car-music" aria-label="Nhạc trên xe" onClose={onClose}>
    <header><strong>Nhạc trên xe</strong><button aria-label="Thu gọn trình phát" onClick={()=>dialog.current.close()}><Minus/></button></header>
    <div className="deck">
      <div className="album">{!synthetic&&tags?.cover?<img alt="Ảnh bìa" src={tags.cover}/>:<Disc3 size={46}/>}</div>
      <div><b>{title}</b><small>{artist}</small></div>
    </div>
    <div className="transport">
      <button aria-label="Ngẫu nhiên MP3" aria-pressed={shuffle} onClick={()=>mix(!shuffle)}><Shuffle/></button>
      <button aria-label="Bài trước" title="Bài trước ( [ )" onClick={()=>step(-1)}><SkipBack/></button>
      <button className="listen" aria-label={active?'Tạm dừng':'Phát'} onClick={toggle}>{active?<Pause/>:<Play/>}</button>
      <button aria-label="Bài tiếp" title="Bài tiếp ( ] )" onClick={()=>step(1)}><SkipForward/></button>
      <button aria-label="Lặp một MP3" aria-pressed={repeat} onClick={()=>loop(!repeat)}><Repeat1/></button>
    </div>
    <label>Âm lượng <input type="range" value={settings.radioVolume} onChange={e=>update('radioVolume',+e.target.value)}/>{settings.radioVolume}%</label>
    {!settings.roadVolume&&<small>Âm lượng tổng đang tắt trong cài đặt.</small>}
    {error&&<p role="alert">{error}</p>}
    <nav>{['MP3','Radio','Có sẵn'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>show(t)}>{t}</button>)}</nav>
    <input hidden ref={input} type="file" multiple accept=".mp3,audio/mpeg" onChange={e=>{
      const list=Array.from(e.target.files).filter(f=>/\.mp3$/i.test(f.name)).map(file=>({file,name:file.name.slice(0,-4)}));
      e.target.value='';
      if(!list.length)return warn('Hãy chọn tệp MP3.');
      setTracks([...tracks,...list]);start(list[0]);
    }}/>
    {tab==='MP3'?<>
      <button className="add-song" onClick={()=>input.current.click()}>＋ Thêm MP3</button>
      <small>Chỉ phát trên máy trong chuyến này.</small>
      {tracks.map((item,i)=><button key={i} className="song" aria-pressed={selected===item} onClick={()=>start(item)}>{i+1} · {item.name}</button>)}
    </>:tab==='Radio'?<>
      <label><input type="checkbox" checked={prefs.auto} onChange={()=>save({...prefs,auto:!prefs.auto})}/>Tự chuyển đài khi mất kết nối</label>
      {[...radio].sort((a,b)=>Number(starred(b))-Number(starred(a))).map(r=><div className="channel" key={r.id}>
        <button className="song" aria-pressed={selected===r} onClick={()=>start(r)}>{r.name}</button>
        <button aria-label={'Yêu thích '+r.name} aria-pressed={starred(r)} onClick={()=>save({...prefs,stars:starred(r)?prefs.stars.filter(id=>id!==r.id):[...prefs.stars,r.id]})}><Heart/></button>
      </div>)}
    </>:Object.entries(stations).map(([id,name])=><button className="song" key={id} aria-pressed={settings.radioStation===id&&!playing} onClick={()=>{pausedStation.current=null;stop();warn('');play(false);select(null);update('radioStation',id)}}>{name}</button>)}
  </dialog>;
}
