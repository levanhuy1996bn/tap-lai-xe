import React,{useState} from 'react';
import {findStops,readJourneys} from './game/journeys.js';

export default function JourneyBook({storageKey,places,origin,waypoint,select,pilot,start,share,progress}){
  const [query,search]=useState(''),[name,rename]=useState(''),[note,say]=useState('');
  const [saved,update]=useState(()=>readJourneys(storageKey)),[draft,plan]=useState([]);
  const [expanded,toggle]=useState(false);
  const planning=start||share;
  const results=expanded?findStops(places,query,origin):[];
  function store(rows){
    try{localStorage.setItem(storageKey,JSON.stringify(rows));update(rows);return true}
    catch{say('Không lưu được trên trình duyệt này.');return false}
  }
  function add({x,z,label}){
    if(draft.length>=5)return say('Mỗi tuyến tối đa 5 điểm.');
    if(draft.length&&Math.hypot(x-draft.at(-1).x,z-draft.at(-1).z)<10)return say('Hai điểm liên tiếp quá gần nhau.');
    plan([...draft,{x,z,label}]);say('');search('');
  }
  return <details className="journey-book" onToggle={e=>toggle(e.currentTarget.open)}>
    <summary>Tìm địa điểm{planning?' · Hành trình đã lưu ('+saved.length+')':''}{progress&&' · '+progress}</summary>
    <input type="search" placeholder="Tìm không dấu, ví dụ ca phe" aria-label="Tìm địa điểm" value={query} onChange={e=>search(e.target.value)}/>
    {planning&&<>
      {share&&<p>Chọn Thêm tại từng địa điểm rồi gửi tuyến cho đoàn. Cả đoàn dừng trong vòng 12 m để đi tiếp.</p>}
      <div className="journey-row"><input aria-label="Tên hành trình" placeholder="Tên hành trình" maxLength={40} value={name} onChange={e=>rename(e.target.value)}/>
        <button disabled={!draft.length||saved.length>=6} onClick={()=>{
          if(store([{name:name.trim()||draft[0].label.slice(0,40),stops:draft},...saved])){
            plan([]);rename('');say('Đã lưu trên máy cho thế giới này.');
          }
        }}>Lưu ({draft.length}/5)</button></div>
      {waypoint&&<button onClick={()=>add({...waypoint,label:'Điểm trên bản đồ'})}>Thêm đích GPS</button>}
      {draft.map((p,i)=><div className="journey-row" key={i}><span>{i+1}. {p.label}</span>
        <button onClick={()=>plan(draft.filter((_,j)=>j!==i))}>Bỏ</button></div>)}
      {share&&draft.length>0&&<button onClick={()=>share(draft)}>Chia sẻ tuyến · {draft.length} điểm</button>}
      {note&&<p role="status">{note}</p>}
      {saved.length>=6&&<p>Đã đủ 6 tuyến. Xóa một tuyến để lưu thêm.</p>}
      {saved.map(({name,stops},i)=><div className="journey-row" key={i}>
        <span>{name}<small>{stops.map(p=>p.label).join(' → ')}</small></span>
        <button onClick={()=>planning(stops)}>{share?'Chia sẻ tuyến':'Bắt đầu'}</button>
        <button onClick={()=>{if(confirm('Xóa hành trình '+name+'?'))store(saved.filter((_,j)=>j!==i))}}>Xóa</button>
      </div>)}
    </>}
    {expanded&&!results.length&&<p>Chưa tìm thấy trong vùng đã tải.</p>}
    {results.map((p,i)=><div className="journey-row" key={i}><span>{p.label} · {p.distance} m</span>
      <button onClick={()=>select(p)}>Chỉ đường</button>{pilot&&<button className="journey-auto" onClick={()=>select(p,true)}>Tự lái đến</button>}{planning&&<button onClick={()=>add(p)}>Thêm</button>}</div>)}
  </details>;
}
