import React,{useState,useEffect,Suspense,lazy} from 'react';
import {places,edges,fold,tours,itinerary,stop,restore,names,duration,fare} from './game/atlas.js';
import {Album} from './travel-album.jsx';
import {islandPoints} from './game/island-points.js';
import {landPath} from './game/vietnam-shape.js';
import './atlas.css';

const Trip=lazy(()=>import('./atlas-trip.jsx'));
const quick=[
 ['Miền Bắc',['hn','nb','hl']],
 ['Tây Bắc',['hn','kp','pd','oq','sp']],
 ['Xuyên Việt',['hn','hue','dn','sg','ct','cm']]
];
const islands=[['Quần đảo Hoàng Sa',350,243,386,202],['Quần đảo Trường Sa',392,449,391,376]];
const list=Object.values(places);
const title=leg=>leg.item??places[leg.to].name;
function read(key,otherwise){
 try{return JSON.parse(localStorage.getItem(key))??otherwise}catch{return otherwise}
}
export function CountryLayer({ids,mode,zoom,focusPin}){
 const plan=itinerary(ids,mode);
 const lines=legs=>legs.map(({from,to,id,mode},i)=>{
   const a=places[from],b=places[to];
   return <line key={id+i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeDasharray={mode==='road'?undefined:'4 3'}/>;
 });
 return <>
    <defs>
      <linearGradient id="atlas-land" x2=".8" y2="1"><stop stopColor="#357359"/><stop offset=".48" stopColor="#739150"/><stop offset="1" stopColor="#34735c"/></linearGradient>
      <clipPath id="atlas-coast"><path d={landPath}/></clipPath>
    </defs>
    <path d={landPath} fill="url(#atlas-land)" stroke="#c3d992" strokeWidth={1.3/zoom}/>
    <g clipPath="url(#atlas-coast)">
      {Array.from({length:40},(_,i)=><path key={i} d={'M0 '+(i*14)+' q110 -48 163 5 t167 2'} stroke="#b4c484" strokeWidth="4" fill="none" opacity=".18"/>)}
      <g stroke="#fce9bc" strokeWidth={1.5/zoom}>{lines(edges.filter(e=>e.mode==='road'))}</g>
    </g>
    <g stroke="#ffbc34" strokeWidth={3.2/zoom} strokeLinecap="round">{lines(plan??[])}</g>
    {islandPoints.map(({name,x,y,group})=><g key={name} transform={`translate(${x} ${y}) scale(${1/zoom})`}>
      <title>{name} · {group}</title>
      <ellipse rx={zoom>2?4:1.86} ry={zoom>2?2.75:1.22} transform="rotate(-34)" stroke="#ffeaab" strokeWidth=".58" fill="#86bd76"/>
      {zoom>=12&&(!focusPin||focusPin===name||zoom>=60)&&<text x="7" y="5" fontSize={focusPin===name?19:14} fill="#fff5ce" stroke="#042433" strokeWidth="2.8" paintOrder="stroke">{name}</text>}
    </g>)}
    {zoom<10&&islands.map(([label,x,y,a,b])=><g key={label}>
      <path d={'M'+x+' '+y+' L'+a+' '+b} stroke="#ffda77" strokeWidth={1/zoom}/>
      <g transform={`translate(${a} ${b}) scale(${1/zoom})`}>
        <rect x="-104" y="-15" width="208" height="30" rx="14" fill="#052c3d" stroke="#ffcf64"/>
        <text y="6" textAnchor="middle" fontSize="17" fill="white">{label}</text>
      </g>
    </g>)}
    {list.map(({id,name,x,y})=>{
      const selected=ids.includes(id);
      const label=id!=='bn'&&(selected||['hn','dn','sg','ct','hl','cm','hue'].includes(id)||zoom>=2.6);
      const left=['hn','nb','dn','ct','cm','sp','oq','pd','kp','hue','pn'].includes(id);
      return <g key={id} transform={'translate('+x+' '+y+') scale('+1/zoom+') translate('+(-x)+' '+(-y)+')'} data-place={id} style={{cursor:'pointer'}}>
       <circle cx={x} cy={y} r={selected?6:3.3} fill={id===ids[0]?'#32f3ea':selected?'#ffcf64':'#faefc6'} stroke="#16443b"/>
       {id===ids.at(-1)&&<path d={'M'+x+' '+y+'v-21l17 5-17 6'} stroke="#fff4c5" fill="#ffba27"/>}
       {label&&<text x={x+(left?-9:9)} y={y+(id==='hn'?-11:4)} fill="white" stroke="#082e39" strokeWidth="4" paintOrder="stroke" fontSize={zoom>2?10:14} textAnchor={left?'end':'start'}>{name}</text>}
      </g>;
    })}
 </>;
}
export default function Atlas({storageKey:key,albumOwner,ids,setIds,mode,setMode,location,home,locateIsland,country,focusPin,localPlaces,goLocal}){
 const [album,openAlbum]=useState(false);
 const [log,setLog]=useState(()=>{
   const data=read(key,{});
   const valid=ids=>Array.isArray(ids)?ids.filter(id=>Object.hasOwn(places,id)):[];
   return {saved:restore(data?.saved),stars:valid(data?.stars),seen:valid(data?.seen)};
 });
 const [search,find]=useState('');
 useEffect(()=>{if(!focusPin)find('')},[focusPin]);
 const [active,start]=useState(false),[favs,filter]=useState(false);
 const [warning,warn]=useState(false);
 const [queued,queue]=useState(null);
 useEffect(()=>queue(null),[ids,mode]);
 const dest=places[ids.at(-1)],plan=itinerary(ids,mode);
 const localMatches=fold(search).length>=2?localPlaces.filter(p=>{
   const point=p.stop??p;
   return Number.isFinite(point.x)&&Number.isFinite(point.z)&&fold(p.name||p.label||'').includes(fold(search));
 }).slice(0,8):[];
 const match=list.filter(p=>(!favs||log.stars.includes(p.id))&&fold([p.name,...p.items].join(' ')).includes(fold(search)));
 useEffect(()=>{
   try{localStorage.setItem(key,JSON.stringify(log))}catch{warn(true)}
 },[key,log]);
 function launch(legs){
   if(!legs?.length)return;
   if(log.saved&&!queued){queue(legs);return}
   setLog(old=>({...old,saved:{legs,index:0,progress:0}}));start(true);queue(null);
 }
 function save(saved,seen){
   setLog(old=>({...old,saved,seen:seen?[...new Set([...old.seen,seen])]:old.seen}));
 }
 function select(id){if(focusPin)country();setIds(old=>[...old.slice(0,-1),id]);queue(null)}
 if(active&&log.saved)return <Suspense fallback={<p>Đang tải chặng…</p>}><Trip albumOwner={albumOwner} trip={log.saved} save={save} exit={()=>start(false)} warning={warning}/></Suspense>;
 return <aside className="atlas-sidebar">
  {album&&<Album owner={albumOwner} close={()=>openAlbum(false)}/>}
  <div className="atlas-options">
   <button className="atlas-locate" onClick={home}>◎ Bạn đang ở Bắc Ninh<br/><small>{location}</small></button>
   <small>Tìm địa điểm trong phố để đặt GPS hoặc chọn điểm đến liên tỉnh.</small>
   <div className="atlas-row"><button onClick={country}>Toàn quốc</button><button onClick={()=>openAlbum(true)}>Album</button>
   <button onClick={()=>find('Hoàng Sa')}>Hoàng Sa</button><button onClick={()=>find('Trường Sa')}>Trường Sa</button></div>
   {warning&&<p>Không lưu được trên thiết bị.</p>}
   {log.saved&&<button className="atlas-resume" onClick={()=>start(true)}>Tiếp tục · {title(log.saved.legs[log.saved.index])} · {Math.round(log.saved.progress*100)}%</button>}
   {queued&&<div role="alert">Thay chuyến đang lưu? <button onClick={()=>launch(queued)}>Thay chuyến</button> <button onClick={()=>queue(null)}>Giữ lại</button></div>}
   <div className="atlas-row">{quick.map(([name,route])=><button key={name} onClick={()=>{if(focusPin)country();setIds(route);setMode('auto');queue(null)}}>{name}</button>)}</div>
   <label>Đi từ<select value={ids[0]} onChange={e=>{setIds([e.target.value,dest.id]);queue(null)}}>{list.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
   <div className="atlas-row"><input aria-label="Tìm điểm đến" placeholder="Tìm tỉnh, đảo, danh thắng…" value={search} onChange={e=>find(e.target.value)}/><button aria-pressed={favs} onClick={()=>filter(!favs)}>★</button></div>
   <div className="atlas-results">
    {fold(search)&&islandPoints.filter(p=>fold(p.name+' '+p.group).includes(fold(search))).map(p=><button key={p.name} onClick={()=>locateIsland(p)}>{p.name} · {p.group}</button>)}
    {localMatches.map((p,i)=><button key={'local'+i} onClick={()=>goLocal(p)}>GPS · {p.name||p.label}</button>)}
    {match.map(p=><button key={p.id} aria-pressed={dest.id===p.id} onClick={()=>select(p.id)}>{log.seen.includes(p.id)?'✓ ':''}{p.name}</button>)}{!localMatches.length&&!match.length&&!islandPoints.some(p=>fold(p.name+' '+p.group).includes(fold(search)))&&'Không tìm thấy điểm phù hợp'}</div>
   {focusPin?<div role="status"><strong>{focusPin}</strong><p>Đang xem vị trí đảo. Chưa có tuyến đến điểm này.</p><button onClick={country}>Trở về toàn cảnh</button></div>:<>
   <div className="atlas-row"><strong>{dest.name}</strong><button onClick={()=>setLog({...log,stars:log.stars.includes(dest.id)?log.stars.filter(id=>id!==dest.id):[...log.stars,dest.id]})}>{log.stars.includes(dest.id)?'★ Đã lưu':'☆ Yêu thích'}</button></div>
   <label>Phương tiện<select value={mode} onChange={e=>{setMode(e.target.value);queue(null)}}><option value="auto">Nối tuyến</option>{['road','rail','sea','air'].map(m=><option key={m} value={m}>{names[m]}</option>)}</select></label>
   {plan?<><p>{plan.map(e=>names[e.mode]+' → '+title(e)).join(' · ')}</p>
    <small>Ước tính {plan.reduce((a,e)=>a+e.km,0)} km · {plan.reduce((a,e)=>a+duration(e),0)} giây chơi · {plan.reduce((a,e)=>a+fare(e),0)} điểm</small>
    <button className="atlas-start" onClick={()=>launch(plan)}>▶ Bắt đầu</button></>:<p>Chọn điểm khác hoặc đổi sang nối tuyến.</p>}
   <strong>Tham quan tại chỗ</strong>
   <div className="atlas-row">{dest.items.map(item=><button key={item} onClick={()=>launch([stop(dest.id,item)])}>{item}</button>)}</div>
   <strong>Chuyến liên tuyến</strong>
   {tours.map(([label,legs])=><button key={label} onClick={()=>launch(legs)}>{label} · {legs.length} chặng</button>)}
   </>}
   <small>Chặng tham quan rút gọn, lưu trên máy. Điểm dự toán không trừ ví. Hải Minh là địa danh hư cấu. Nền © Natural Earth · phạm vi minh họa.</small>
  </div>
 </aside>;
}
