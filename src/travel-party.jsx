import React,{useEffect,useRef,useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {CoachView} from './coach.jsx';
import {Window as FlightWindow} from './air-passenger.jsx';
import BayScene from './bay-scene.jsx';
import {readPlan} from './game/itinerary.js';
import {partyRoute,partyRegion,partySeat,partyProgress,phases} from './game/travel-party.js';
import './travel-party.css';

const problems={'Tour missing':'Mã không đúng hoặc phòng đã đóng.','Pair full':'Hai ghế đã được giữ.',
  'Wait for friends':'Chờ ít nhất một hành khách kết nối.','Boarding closed':'Chuyến đã khởi hành.',
  'Seat offline':'Bạn này đang ngoại tuyến.','Tour changed':'Trạng thái đã đổi. Kiểm tra lại trước khi tiếp tục.',
  'Already travelling':'Bạn đang ở phòng khác. Mở lại để khôi phục.'};
function Journey({r,send,busy,progress}){
  const driver=r.mine===0,look=useRef(0),drag=useRef(null);
  const [view,change]=useState(false);
  const {mode,from,to,back,last}=partyRoute(r);
  const seat=partySeat(r,r.mine||1),f=progress();
  const group=[0,1,2].map(i=>r.members.find(m=>m.seat===i));
  const active=r.phase==='moving',done=r.phase==='done';
  return <>
    <div className="party-code">Mã mời <b>{r.code}</b> <button onClick={async e=>{
      const el=e.currentTarget;
      try{await navigator.clipboard.writeText(r.code);el.textContent='Đã sao chép'}catch{el.textContent='Chọn mã để chép'}
    }}>Sao chép</button></div>
    <h3>{from} → {to}</h3>
    <p>Chặng {r.leg+1}/{last+1} · {{coach:'Xe khách',air:'Máy bay',boat:'Tàu khách'}[mode]} · {driver?'Bạn lái':'Ghế '+seat}</p>
    {r.phase!=='waiting'&&<div className="party-scene" style={{touchAction:'pan-y'}}
      onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{
        if(drag.current==null)return;
        look.current=Math.max(-1,Math.min(1,look.current+(e.clientX-drag.current)/160));
        drag.current=e.clientX;
      }} onLostPointerCapture={()=>{drag.current=null}}>
      <Canvas dpr={1} camera={{fov:65,far:6000}}>
        {mode==='air'&&<>
          <color attach="background" args={['#acdff1']}/><fog attach="fog" args={['#baddf2',400,1850]}/>
          <hemisphereLight args={['#fff7ea','#bbd3de',2]}/><directionalLight position={[7,10,6]} intensity={1.7}/>
        </>}
        {mode==='coach'?<CoachView ticket={{seat:Number(seat)}} stage="seated" driver={driver} progress={progress}/>:
          mode==='air'?<FlightWindow t={{back,seat}} driver={driver} look={look} progress={progress}/>:
          <BayScene ticket={{back,seat,stage:'crossing'}} view={driver||view?'deck':'seat'} look={look} progress={progress}/>}
      </Canvas>
    </div>}
    <progress value={f} max={1}/>
    <p role="status">{phases[r.phase]} · {partyRegion(r,f)} · {Math.floor(f*100)}%</p>
    {mode==='boat'&&!driver&&<button onClick={()=>change(!view)}>{view?'Về ghế':'Lên boong'}</button>}
    <div className="party-seats">{group.map((m,i)=><div key={i} className={r.mine===i?'mine':''}>
      <b>{i?'Ghế '+partySeat(r,i):'Người lái'}</b>
      <span>{m?<><span>{m.name}</span><small> · {m.bags??0} vali{m.online?'':' · Mất mạng'}</small></>:r.phase==='waiting'?'Giữ cho bạn':'Trống'}</span>
      {driver&&i>0&&m?.online&&!done&&<button disabled={busy} onClick={()=>send('give',{seat:i})}>Giao lái</button>}
    </div>)}</div>
    {driver&&!done&&<div>
      <button disabled={busy} onClick={()=>send(active?'pause':'go')}>{active?'Dừng chuyến':r.phase==='stop'?'Đi chặng kế tiếp':r.phase==='paused'?'Tiếp tục':'Khởi hành'}</button>
      {active&&<button disabled={busy} onClick={()=>send('pace')}>{r.pace===100?'Giảm tốc ngắm cảnh':'Tốc độ thường'}</button>}
    </div>}
    <p>{driver?'Bạn điều khiển tốc độ và điểm dừng trên tuyến tự lái.':'Bạn có thể tiếp quản nếu người lái rời phòng.'} Đóng cửa sổ vẫn giữ chỗ. Sau 20 giây người lái vắng mặt, chuyến dừng để bạn còn online tiếp quản.</p>
    <button disabled={busy} onClick={()=>send('leave')}>Rời nhóm</button>
  </>;
}

export default function TravelParty({client,owner,close}){
  const dialog=useRef(),lock=useRef(false),live=useRef(false),latest=useRef(null);
  const [plan]=useState(()=>readPlan(owner));
  const [mode,choose]=useState(plan?.air?'air':'coach'),[island,visit]=useState(plan?.island??true);
  const retry=useRef(false);
  const [bags,pack]=useState(0);
  const [name,identify]=useState(''),[code,invite]=useState(''),[row,pick]=useState(1);
  const [r,update]=useState(null),[busy,wait]=useState(true),[note,say]=useState('');
  const [,draw]=useState(0);
  async function send(op,extra={}){
    if(lock.current)return;
    const before=latest.current;
    lock.current=true;
    if(op!=='sync')wait(true);
    const start=performance.now();
    try{
      const {data,error}=await client.rpc('vdo_travel',{p_op:op,p_code:before?.code??code.trim().toLowerCase(),
        p_data:{revision:before?.revision,name,mode,island,row,bags,...extra}}).abortSignal(AbortSignal.timeout(8000));
      if(!live.current)return;
      if(error)throw error;
      retry.current=false;
      const next=data?{...data,received:performance.now()-Math.min(500,(performance.now()-start)/2)}:null;
      if(op==='restore'&&next){
        const self=next.members.find(m=>m.seat===next.mine);
        if(self){identify(self.name);pack(self.bags??0)}
      }
      latest.current=next;update(next);
      if(before&&!next&&op!=='leave'){say('Đã hết thời gian giữ chỗ. Hãy tạo hoặc vào nhóm mới.');return}
      if(op!=='sync'||before?.revision!==data?.revision)say('');
      else say(v=>v.startsWith('Mất kết nối')?'':v);
    }catch(e){
      if(!live.current)return;
      retry.current=!problems[e.message]&&e.code!=='PGRST202';
      if(e.message==='Tour missing'&&before){latest.current=null;update(null)}
      say(problems[e.message]||(e.code==='PGRST202'?'Máy chủ chưa có migration 106.':'Mất kết nối · Đang giữ mốc cuối. Thử đồng bộ lại.'));
    }finally{lock.current=false;if(live.current)wait(false)}
  }
  useEffect(()=>{
    live.current=true;
    const node=dialog.current;
    node.showModal();
    send('restore');
    const timer=setInterval(resume,2000);
    const paint=setInterval(()=>{if(latest.current?.phase==='moving')draw(n=>n+1)},250);
    function resume(){
      if(document.hidden||!navigator.onLine)return;
      if(latest.current)send('sync');
      else if(retry.current)send('restore');
    }
    window.addEventListener('online',resume);
    document.addEventListener('visibilitychange',resume);
    return ()=>{live.current=false;window.removeEventListener('online',resume);node.close();clearInterval(timer);clearInterval(paint);document.removeEventListener('visibilitychange',resume)};
  },[]);
  return <dialog ref={dialog} className="party72" aria-label="Du lịch cùng bạn" onCancel={e=>{e.preventDefault();if(!busy)close()}}>
    <header><strong>Du lịch cùng bạn</strong><button disabled={busy} onClick={close}>Đóng</button></header>
    {note&&<p role="alert">{note}</p>}
    {r?<Journey {...{r,send,busy}} progress={()=>partyProgress(r,performance.now())}/>:<>
      <p>Chuyến ngắm cảnh riêng · Một người lái và hai ghế cạnh nhau. Chia sẻ mã riêng cho bạn bè. Không trừ ví hoặc thay đổi vé cá nhân.</p>
      <label>Tên trong nhóm<input maxLength={24} value={name} onChange={e=>identify(e.target.value)}/></label>
      <label>Mã mời<input maxLength={12} value={code} onChange={e=>invite(e.target.value)}/></label>
      <button disabled={busy||!name.trim()||!/^[a-f0-9]{12}$/i.test(code.trim())} onClick={()=>send('join')}>Vào nhóm</button>
      <h3>Tạo chuyến từ Bắc Thành</h3>
      {plan&&<small>Đã lấy tuyến và phương tiện từ lịch đã lưu.</small>}
      <label>Đến Hải Minh<select value={mode} onChange={e=>choose(e.target.value)}><option value="coach">Xe khách</option><option value="air">Máy bay</option></select></label>
      <label>Nối tàu Vịnh Ngọc<input type="checkbox" checked={island} onChange={e=>visit(e.target.checked)}/></label>
      <label>Hành lý<select aria-label="Hành lý" value={bags} onChange={e=>pack(+e.target.value)}>{[0,1,2].map(n=><option key={n} value={n}>{n} vali</option>)}</select></label>
      <label>Giữ hai ghế<select value={row} onChange={e=>pick(+e.target.value)}>{[1,2].map(i=><option key={i} value={i}>Hàng {i} · {mode==='air'?i+'A và '+i+'B':(i*2-1)+' và '+i*2}</option>)}</select></label>
      <button disabled={busy||!name.trim()} onClick={()=>send('create')}>Tạo nhóm và lái</button>
      {note&&<button disabled={busy} onClick={()=>send('restore')}>Khôi phục nhóm</button>}
    </>}
  </dialog>;
}
