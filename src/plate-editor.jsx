import React,{useState,useSyncExternalStore} from 'react';
import {plateKey,plateNumber,readPlate} from './game/plate.js';

function subscribe(fn){
  window.addEventListener('storage',fn);
  window.addEventListener('platechange',fn);
  return ()=>{window.removeEventListener('storage',fn);window.removeEventListener('platechange',fn)};
}
export const usePlate=id=>useSyncExternalStore(subscribe,()=>readPlate(id));
export default function PlateEditor({id}){
  const saved=usePlate(id);
  return <Editor key={id+saved} id={id} saved={saved}/>;
}
function Editor({id,saved}){
  const [value,setValue]=useState(saved);
  const [failed,setFailed]=useState(false);
  const number=plateNumber(value);
  function save(next){
    if(next===null)return;
    try{
      if(next)localStorage.setItem(plateKey(id),next);
      else localStorage.removeItem(plateKey(id));
      setValue(next);
      setFailed(false);
      window.dispatchEvent(new Event('platechange'));
    }catch{setFailed(true)}
  }
  return <div className="plate-editor">
    <label>Biển số xe<input type="text" value={value} maxLength={16} placeholder="99A-123.45"
      onChange={e=>setValue(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();save(number)}}}/></label>
    <output>{number||saved||(['truck-c1','isuzu-nqr','volvo-fh-container'].includes(id)?'99C-012.34':'99A-012.34')}</output>
    <div className="plate-actions"><button type="button" className="button exam-primary" disabled={number===null||number===saved} onClick={()=>save(number)}>Lưu biển</button>
    {saved && <button type="button" className="button button-light" onClick={()=>save('')}>Xóa biển</button>}</div>
    <small aria-live="polite">{failed?'Không lưu được trên máy.':number===null?'Nhập theo mẫu 99A-123.45 hoặc 99AB-123.45.':
      saved && number===saved?'Đã lưu trên máy · Người cùng đoàn sẽ thấy biển này.':'Dùng biển giả lập. Bấm Lưu biển trước khi vào đoàn.'}</small>
  </div>;
}
