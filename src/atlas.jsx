import {routes as boats} from './game/landscapes.js';
import {projectWorld} from './game/world-map.js';
import {destinations} from './game/intercity.js';
import React,{useState,useEffect} from 'react';
import {places,edges,fold,itinerary,names} from './game/atlas.js';
import {Album} from './travel-album.jsx';
import {islandPoints} from './game/island-points.js';
import {landPath} from './game/vietnam-shape.js';
import './atlas.css';

const islands=[['Quần đảo Hoàng Sa',350,243,386,202],['Quần đảo Trường Sa',392,449,391,376]];
const list=Object.values(places);
const title=leg=>leg.item??places[leg.to].name;
function read(key,otherwise){
 try{return JSON.parse(localStorage.getItem(key))??otherwise}catch{return otherwise}
}
export function CountryLayer({preview,ids,mode,zoom,focusPin}){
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
    <g stroke="#ffbc34" strokeWidth={3.2/zoom} strokeLinecap="round">{preview?.points?<polyline fill="none" strokeLinejoin="round" points={preview.points.map(p=>{const q=projectWorld(p);return q.x+','+q.y}).join(' ')}/>:!preview?.blocked&&lines(plan??[])}</g>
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
export default function Atlas({passage,preview,origin,startGPS,available,storageKey:key,albumOwner,ids,setIds,mode,setMode,location,home,locateIsland,country,focusPin,localPlaces,goLocal}){
 const [album,openAlbum]=useState(false);
 const [log,setLog]=useState(()=>{
   const data=read(key,{});
   const valid=ids=>Array.isArray(ids)?ids.filter(id=>Object.hasOwn(places,id)):[];
   return {saved:data?.saved,stars:valid(data?.stars),seen:valid(data?.seen)};
 });
 const [search,find]=useState('');
 useEffect(()=>{if(!focusPin)find('')},[focusPin]);
 const [favs,filter]=useState(false);
 const [warning,warn]=useState(false);
 const dest=places[ids.at(-1)],plan=itinerary(ids,mode==='auto'&&Object.hasOwn(destinations,dest.id)?'road':mode);
 const localMatches=fold(search).length>=2?localPlaces.filter(p=>{
   const point=p.stop??p;
   return Number.isFinite(point.x)&&Number.isFinite(point.z)&&fold(p.name||p.label||'').includes(fold(search));
 }).slice(0,8):[];
 const match=list.filter(p=>(!favs||log.stars.includes(p.id))&&fold([p.name,...p.items].join(' ')).includes(fold(search)));
 useEffect(()=>{
   try{localStorage.setItem(key,JSON.stringify(log))}catch{warn(true)}
 },[key,log]);
 function select(id){if(focusPin)country();setIds([origin,id])}
 const piers=Object.keys(boats).filter(id=>boats[id][0]===dest.id);
 const connected=available&&Object.hasOwn(destinations,dest.id)&&dest.id!==origin&&['auto','road'].includes(mode);
 return <aside className="atlas-sidebar">
  {album&&<Album owner={albumOwner} close={()=>openAlbum(false)}/>}
  <div className="atlas-options">
   <button className="atlas-locate" onClick={home}>◎ Bạn đang ở {passage?.name??places[origin].name}<br/><small>{location}</small></button>
   <small>Tìm địa điểm trong phố để đặt GPS hoặc chọn điểm đến liên tỉnh.</small>
   <div className="atlas-row"><button onClick={country}>Toàn quốc</button><button onClick={()=>openAlbum(true)}>Album</button>
   <button onClick={()=>find('Hoàng Sa')}>Hoàng Sa</button><button onClick={()=>find('Trường Sa')}>Trường Sa</button></div>
   {warning&&<p>Không lưu được trên thiết bị.</p>}
   <div className="atlas-row"><input aria-label="Tìm điểm đến" placeholder="Tìm tỉnh, đảo, danh thắng…" value={search} onChange={e=>find(e.target.value)}/><button aria-pressed={favs} onClick={()=>filter(!favs)}>★</button></div>
   <div className="atlas-results">
    {fold(search)&&islandPoints.filter(p=>fold(p.name+' '+p.group).includes(fold(search))).map(p=><button key={p.name} onClick={()=>locateIsland(p)}>{p.name} · {p.group}</button>)}
    {localMatches.map((p,i)=><button key={'local'+i} onClick={()=>goLocal(p)}>GPS · {p.name||p.label}</button>)}
    {match.map(p=><button key={p.id} aria-pressed={dest.id===p.id} onClick={()=>select(p.id)}>{log.seen.includes(p.id)?'✓ ':''}{p.name}</button>)}{!localMatches.length&&!match.length&&!islandPoints.some(p=>fold(p.name+' '+p.group).includes(fold(search)))&&'Không tìm thấy điểm phù hợp'}</div>
   {focusPin?<div role="status"><strong>{focusPin}</strong><p>Điểm đảo tham khảo · Không có tuyến tàu trong game.</p><button onClick={country}>Trở về toàn cảnh</button></div>:<>
   <div className="atlas-row"><strong>{dest.name}</strong><button onClick={()=>setLog({...log,stars:log.stars.includes(dest.id)?log.stars.filter(id=>id!==dest.id):[...log.stars,dest.id]})}>{log.stars.includes(dest.id)?'★ Đã lưu':'☆ Yêu thích'}</button></div>
   <label>Phương tiện<select disabled={!!passage} value={passage?'sea':mode} onChange={e=>{setMode(e.target.value)}}><option value="auto">Nối tuyến</option>{['road','rail','sea','air'].map(m=><option key={m} value={m}>{names[m]}</option>)}</select></label>
   {available&&dest.id==='nb'&&<button className="atlas-start" onClick={()=>startGPS('nb',true)}>GPS bến Tràng An · Tam Cốc</button>}
   {passage?<p>{passage.name} · Xe ở bến gốc</p>:available&&piers.length?piers.map(pier=><button key={pier} className="atlas-start" onClick={()=>startGPS(pier,true)}>GPS bến {places[pier].name} → {dest.name}</button>):plan?<>{connected&&preview?<p>{preview.blocked?'Tạm đóng · '+preview.blocked:
     (preview.metres/1000).toFixed(2)+' km trong game · '+(preview.detour?'Đi vòng tránh '+preview.detour:'GPS hai chiều')}</p>:<p>{plan.map(e=>names[e.mode]+' → '+title(e)).join(' · ')}</p>}
    {connected&&!preview?.blocked?<button className="atlas-start" onClick={()=>startGPS(dest.id)}>Đặt GPS đến {dest.name}</button>:
      <small>{dest.id===origin?'Bạn đang ở khu vực này.':'Tuyến dự kiến · Chưa nối với đường trong thế giới chính.'}</small>}
    </>:<p>Chọn điểm khác hoặc đổi phương tiện.</p>}
    <strong>Địa điểm tại {dest.name}</strong>
    <small>{dest.items.join(' · ')}</small>
   </>}
   <small>Đường trong game được rút gọn. Nền © Natural Earth · phạm vi minh họa.</small>
  </div>
 </aside>;
}
