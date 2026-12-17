import React,{useEffect,useRef,useState} from 'react';
import {supabase} from './account.jsx';
import {pollVisible} from './game/poll.js';
import {syncCloud,importDevice} from './game/cloud.js';

import {choices,lookIndex} from './game/appearance.js';
import {outfits} from './game/outfits.js';

function describe(field,value){
  if(value==null)return 'Chưa có dữ liệu';
  if(field==='shirt')return outfits[value]?.[0]??'Chưa chọn áo';
  if(field==='look')return Object.entries(choices).map(([key,list])=>list[lookIndex(value,key)]).join(' · ');
  return `Bụi bẩn ${Math.round(value.dirt)}% · Mòn lốp ${Math.round(value.tyres)}% · Mòn má phanh ${Math.round(value.pads)}%`;
}
const labels={shirt:'Áo',look:'Ngoại hình'};
export function CloudStatus({id,page}){
  const [status,show]=useState('Đang kết nối'),[conflicts,set]=useState({});
  const [busy,lock]=useState(false);
  const active=useRef(false),mounted=useRef(false),dialog=useRef();
  async function run(resolution={},restore=false){
    if(active.current)return;
    if(!navigator.onLine&&!restore){show('Ngoại tuyến · Chờ kết nối');return false}
    active.current=true;lock(true);
    try{
      if(restore)importDevice(localStorage,id);
      const result=await syncCloud(supabase,localStorage,id,resolution);
      if(!mounted.current)return;
      set(result.conflicts);
      show(Object.keys(result.conflicts).length?'Cần chọn bản lưu':'Đã đồng bộ');
      if(result.changed||restore)window.dispatchEvent(new Event('vdo-cloud'));
      return true;
    }catch(e){
      if(mounted.current)show(e?.code==='PGRST202'?'Cần cập nhật SQL 023':'Chờ đồng bộ');
      return false;
    }finally{
      active.current=false;
      if(mounted.current)lock(false);
    }
  }
  useEffect(()=>{
    mounted.current=true;
    const refresh=()=>{if(!document.hidden&&navigator.onLine)run()};
    const offline=()=>show('Ngoại tuyến · Chờ kết nối');
    const stop=pollVisible(()=>run(),30000,{immediate:false});
    window.addEventListener('offline',offline);
    window.addEventListener('focus',refresh);
    return ()=>{
      mounted.current=false;
      stop();
      window.removeEventListener('offline',offline);
      window.removeEventListener('focus',refresh);
    };
  },[id]);
  useEffect(()=>{run()},[page]);
  const pending=Object.keys(conflicts).length>0;
  return <>
    {(page==='gara'||page==='nghe-nghiep'||pending)&&
      <button className="cloud-state" onClick={()=>dialog.current.showModal()}>☁ {status}</button>}
    <dialog ref={dialog} className="visit-room cloud-dialog" aria-label="Đồng bộ dữ liệu">
      <h2>Đồng bộ tài khoản</h2>
      <p role="status">{status} · Ngoại hình, kỷ vật và dấu khám phá cá nhân.</p>
      <p>Khi mất mạng, thay đổi lưu trên máy và được gửi lại khi kết nối. Tiền, XP, bảo dưỡng và tài sản dùng sổ giao dịch riêng của máy chủ.</p>
      {Object.entries(conflicts).map(([field,row])=><section key={field}>
        <strong>{labels[field]??'Bảo dưỡng · '+field.slice(5)}</strong>
        <p>Hai thiết bị đã cùng thay đổi mục này. Chọn bản cần giữ.</p>
        <p><b>Máy này</b> · {describe(field,row.local)}<br/>
          <b>Đám mây</b> · {describe(field,row.value)}</p>
        <button disabled={busy} onClick={()=>run({[field]:{use:'local',revision:row.revision}})}>Giữ bản máy này</button>
        <button disabled={busy} onClick={()=>run({[field]:{use:'cloud'}})}>Dùng bản đám mây</button>
      </section>)}
      <button disabled={busy} onClick={()=>run()}>Đồng bộ ngay</button>
      <button disabled={busy||pending} onClick={()=>{if(confirm('Nhập dấu, kỷ vật và phần ngoại hình còn thiếu từ dữ liệu khách trên trình duyệt này?'))run({},true)}}>Nhập bản lưu cũ</button>
      <button onClick={()=>dialog.current.close()}>Đóng</button>
    </dialog>
  </>;
}
