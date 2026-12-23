import {parkHours} from './game/park-hours.js';
import React,{useState} from 'react';
import {ArrowLeft,Navigation,Search,X} from 'lucide-react';
import {parkPlaces,zones,parkDestination} from './game/park-guide.js';
import {paradeAt,mascots} from './game/parade.js';
import {reserves,species} from './game/wildlife.js';
import './park-map.css';

const zooSearch=['Safari','Cá heo','Cá hề','Cá mập','Cá đuối','Rùa biển',...species,
  ...reserves.map(e=>e.name+' '+e.habitat)].join(' ');

const colors=['#27638c','#963767','#20734e','#126885','#aa4327','#604899','#096e77','#365f28'];
// Compress the long promenades while keeping east and west on their actual sides.
function pin(p){
  if(!p.zone){
    // Spread the adjacent boarding lines so the numbered targets never overlap.
    const offset={balloon:[211,28],coaster:[184,81],planes:[184,119],cable:[239,74],train:[237,119]};
    return offset[p.id]??[25+(p.x+600)*5.38,32+(p.z-280)*1.77];
  }
  if(p.zone===7)return [47,604];
  if(p.zone===6)return [55+(p.x+578)*7.15,545];
  return [p.x< -561?48:312,256+(p.zone-1)*54];
}
function currentZone(p){
  if(p.x< -623||p.x> -510||p.z<254||p.z>999)return -1;
  if(p.z<400)return 0;
  if(p.z>=855||p.x< -582&&p.z>=640)return 7;
  if(p.z>=640)return 6;
  return 1+Math.floor((p.z-400)/48);
}
export default function ParkMap({car,waypoint,back,go,close}){
  const [query,setQuery]=useState('');
  const [selected,select]=useState(waypoint?.park??parkPlaces[0]);
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d');
  const parade=paradeAt(car.datClock??0);
  const stop=zones.indexOf(parade.place);
  const paradeSearch=['diễu hành','tung hứng','linh vật','chụp ảnh',...mascots].join(' ');
  const matches=parkPlaces.filter(p=>normalize(p.number+' '+p.name+' '+zones[p.zone]+(p.zone===stop?' '+paradeSearch:'')+(p.id==='safari'?' '+zooSearch:'')).includes(normalize(query.trim())));
  const here=currentZone(car);
  const target=matches.includes(selected)?selected:matches[0];
  const hours=target&&parkHours(target.id,car);
  const listRef=React.useRef(null);
  function pick(p){
    setQuery('');select(p);
    requestAnimationFrame(()=>{
      const list=listRef.current,item=list?.querySelector('[aria-pressed=true]');
      if(item)list.scrollTop+=item.getBoundingClientRect().top-list.getBoundingClientRect().top-36;
    });
  }
  return <section className="sen-guide">
    <header>
      <button aria-label="Bản đồ thành phố" onClick={back}><ArrowLeft size={19}/></button>
      <div><small>VIỆT NAM LIFE　/　HỒ SEN</small><h2 id="dat-map-title">Bản đồ công viên</h2></div>
      <button aria-label="Đóng bản đồ" onClick={close}><X size={19}/></button>
    </header>
    <div className="sen-columns">
      <svg viewBox="0 0 360 636" role="group" aria-label="Sơ đồ 8 khu từ bắc xuống nam">
        <rect width="360" height="636" rx="23" fill="#cee7da"/>
        <rect x="8" y="8" width="344" height="207" rx="18" fill="#e1f4ff"/>
        <path d="M100 44 Q55 70 103 108 T118 201 C302 245 344 121 293 92 Q219 70 100 44" stroke="#fff" strokeWidth="14" fill="none"/>
        <path d="M180 153V546" stroke="#fff6d9" strokeWidth="24" strokeLinecap="round"/>
        <text x="285" y="32">Sân tuyết</text><text x="324" y="69">↑ B</text>
        {zones.slice(1,6).map((name,i)=><g key={name} transform={'translate(180 '+(256+i*54)+')'}>
          <rect x="-166" y="-23" width="332" height="46" rx="15" fill={colors[i+1]}/>
          <text fill="white" y={i+1===stop?-3:5}>{name}</text>
          {i+1===stop&&<text fill="#ffedab" y="14" fontSize="11">{parade.moving?'Đoàn sắp đến':parade.show} · {parade.seconds}s</text>}
        </g>)}
        <rect x="8" y="496" width="344" height="76" rx="18" fill="#91e1dc"/>
        <text x="180" y="516">Công viên nước</text>
        <rect x="8" y="578" width="344" height="51" rx="16" fill="#365f28"/>
        <text x="200" y="600" fill="white">Vườn thú &amp; Thủy cung</text>
        <text x="200" y="618" fill="#fbe8ad" fontSize="12">Cá heo · 9h · 12h · 15h · 18h · 21h</text>
        {parkPlaces.map(p=>{
          const [x,y]=pin(p);
          return <g key={p.id} transform={'translate('+x+' '+y+')'} role="button" tabIndex={0}
            aria-label={'Chọn '+p.name} aria-pressed={target===p}
            onClick={()=>pick(p)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(p)}}}>
            <circle r="15" fill={target===p?'#ffcd62':colors[p.zone]} stroke={target===p?'#183644':'white'} strokeWidth="2"/>
            <text y="4" fill={target===p?'#183644':'white'} fontSize="12">{p.number}</text>
          </g>;
        })}
      </svg>
      <div className="sen-directory">
        <label><Search size={18}/><input type="search" placeholder="Tìm trò chơi, con vật hoặc số quầy" aria-label="Tìm trò chơi" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        <small>{here<0?'8 khu · 24 trò · Cáp treo · Vườn thú':'Bạn đang ở gần '+zones[here]}</small>
        <button className="sen-parade" onClick={()=>pick(parkPlaces.find(p=>p.zone===stop))}>
          ★ Đoàn linh vật {parade.moving?'đang tới':'ở'} {parade.place}
        </button>
        <div className="sen-list"  ref={listRef}>
          {!matches.length&&<p>Không tìm thấy trò chơi. Thử tên khu hoặc số quầy.</p>}
          {zones.map((name,i)=>{
            const list=matches.filter(p=>p.zone===i);
            return list.length>0&&<section key={name}><h3>{name}</h3>{list.map(p=>
              <button key={p.id} aria-pressed={target===p} onClick={()=>select(p)}>
                <b style={{background:colors[i]}}>{p.number}</b>{p.name}{parkHours(p.id,car).reason&&<small> Tạm đóng</small>}
              </button>)}</section>;
          })}
        </div>
        {target&&<footer>
          {hours.schedule&&<small>{hours.reason||'Đang mở'} · {hours.schedule}</small>}
          <strong>{target.number} · {target.name}</strong>
          <small>{target.price.toLocaleString('vi-VN')} ₫ · {car.onFoot?'Đi bộ tới hàng chờ':target.zone>=4?'Lối vào phía nam':'Cổng sân tuyết'}</small>
          {target.id==='safari'&&<small>Khu Safari và hai bể mới nằm sau khán đài. Đi theo lối sát hồ cá heo.</small>}
          <button onClick={()=>go(parkDestination(target))}><Navigation size={17}/> Dẫn đường đến quầy {target.number}</button>
        </footer>}
      </div>
    </div>
  </section>;
}
