import React,{useState,useEffect,useRef} from 'react';
import {money} from './game/career.js';
import {personal} from './game/cloud.js';
import {stations} from './game/intercity-rail.js';
import {passengerState,railDoor} from './game/rail-journey.js';
import {newEngine,drive,driveInfo} from './game/rail-drive.js';
import {trainCode} from './game/rail-tickets.js';
import RailStation from './rail-station.jsx';
import RailView from './rail-view.jsx';
import './rail-journey.css';

const name=n=>stations[n].name;
function Views({angle,set,driver}){
  return <div className="rj-buttons">{[['front',driver?'Buồng lái':'Lối đi'],['left','Cửa sổ trái'],['right','Cửa sổ phải'],['outside','Toàn cảnh']].map(([id,label])=>
    <button key={id} aria-pressed={angle===id} onClick={()=>set(id)}>{label}</button>)}</div>;
}
function Passenger({ride:t,act,busy,now}){
  const key=personal('rail-view'),[saved]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}});
  const previous=saved?.id===t.id?saved:null;
  const [coach,walk]=useState(previous?.coach??t.coach),[angle,set]=useState(previous?.angle??'front'),[sat,sit]=useState(previous?.sat??false);
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify({id:t.id,coach,angle,sat}))}catch{}},[key,t.id,coach,angle,sat]);
  const state=passengerState(t,now),place=name(state.next);
  const seat=(t.coach===1?'Ghế ':'Giường ')+t.seat;
  const right=coach===t.coach;
  const announce=state.canExit?'Đã tới '+place:state.wait?'Khởi hành sau '+state.wait+' giây':
    (state.arriving?'Sắp đến ':'Ga tiếp theo · ')+place+' · '+state.remaining+' giây';
  return <>
    <h2>{trainCode(t.slot,t.from,t.to)} · {name(t.from)} → {name(t.to)}</h2>
    <div className="rj-screen"><RailView view={state.view} ride={state} angle={angle} coach={coach} stored={t.stored&&right} seat={right?t.seat:0}/></div>
    <Views angle={angle} set={set}/>
    <p className="rj-info" aria-live="polite">{announce}</p>
    {state.missed&&<p role="alert">Bạn đã qua Đồng An. Xuống tại {place}, mở quầy vé và chọn chuyến ngược về Đồng An.</p>}
    <b>Toa {coach} · Vé cửa {railDoor(t)} · {seat}</b>
    <div className="rj-buttons">
      {!t.stored?<button disabled={busy} onClick={()=>act('rail_store',t.id)}>Cất hành lý lên giá</button>:<>
        <button onClick={()=>{walk(3-coach);sit(false);set('front')}}>Đi sang toa {3-coach}</button>
        <button onClick={()=>{walk(t.coach);sit(true);set(t.seat%2?'left':'right')}}>Về {seat.toLowerCase()} của tôi</button>
      </>}
      {t.from!==1&&!t.request&&now<t.slot+52000&&<button disabled={busy} onClick={()=>act('rail_request',t.id)}>Báo xuống Đồng An</button>}
      {state.canExit&&t.stored&&<button disabled={busy} onClick={()=>act('rail_exit',t.id)}>Lấy hành lý và xuống {place}</button>}
    </div>
    {t.to!==1&&t.from!==1&&!t.request&&now<t.slot+52000&&<small>Báo xuống sớm sẽ kết thúc vé tại Đồng An. Chặng còn lại không được hoàn tiền.</small>}
    {t.request&&!state.canExit&&<p>Đã báo xuống Đồng An. Chặng còn lại sẽ kết thúc tại ga này.</p>}
    {sat&&<small>Đúng chỗ · Toa {coach} · {seat}</small>}
    {t.stored&&!right&&<small>Hành lý ở toa {t.coach}. Đi qua cửa nối để về đúng chỗ.</small>}
  </>;
}
function Driver({duty:d,act,busy,car,now}){
  const [checks,mark]=useState([]),[angle,set]=useState('front'),[msg,warn]=useState('');
  const key=personal('vdo:rail-cab:'+d.id+':'+d.leg);
  const [engine]=useState(()=>{
    try{
      const e=JSON.parse(localStorage.getItem(key));
      if(e?.start===d.start&&e?.leg===d.leg&&Number.isFinite(e.s+e.v+e.seconds+e.acc+e.rough))return e;
    }catch{}
    return newEngine(d.leg);
  });
  const running=d.stage==='run';
  useEffect(()=>{
    car.railEngine=engine;
    if(!running)return ()=>{delete car.railEngine};
    let frame,last=performance.now();
    const loop=t=>{
      drive(engine,Math.max(0,Math.min(.2,(t-last)/1000)));
      last=t;frame=requestAnimationFrame(loop);
    };
    const save=()=>{try{localStorage.setItem(key,JSON.stringify({...engine,start:d.start}))}catch{}};
    const interval=setInterval(save,1000);
    window.addEventListener('pagehide',save);frame=requestAnimationFrame(loop);
    return ()=>{cancelAnimationFrame(frame);clearInterval(interval);window.removeEventListener('pagehide',save);delete car.railEngine};
  },[running,engine,car,key,d.start]);
  const info=driveInfo(engine),wait=Math.max(0,Math.ceil((d.ready-now)/1000));
  const unlock=running&&info.aligned&&!engine.failed&&now>=d.start+30000;
  function adjust(which,n){
    engine.assist=false;
    engine[which]=Math.min(1,Math.max(0,n));
    if(n>0)engine[which==='power'?'brake':'power']=0;
  }
  async function finish(action,value){
    if(await act(action,value))try{localStorage.removeItem(key)}catch{}
  }
  return <>
    <h2>Ca lái tàu · {name(d.leg)} → {name(d.leg+1)}</h2>
    <div className="rj-screen"><RailView view={0} engine={engine} angle={angle}/></div>
    <Views angle={angle} set={set} driver/>
    {d.stage==='inspect'?<>
      <p>Kiểm tra đầu máy · {checks.length}/3</p>
      <div className="rj-buttons">{['Nguồn điện','Thử phanh','Bộ đàm'].map(item=><button key={item} disabled={checks.includes(item)} onClick={()=>mark(v=>[...v,item])}>{checks.includes(item)?'✓ ':''}{item}</button>)}
      <button disabled={busy||checks.length!==3} onClick={()=>act('rail_inspect','power:brake:radio')}>Xin tín hiệu</button></div>
    </>:!running?<><p className="rj-info">{d.leg?'Đã mở cửa Đồng An · '+d.score+'/100 · ':''}{wait?'Đèn đỏ · chờ '+wait+' giây':'Đèn xanh · đường thông'}</p>
      <button disabled={busy||!!wait} onClick={()=>act('rail_signal',d.id)}>Đóng cửa và nhận tín hiệu</button></>:<>
      <p className="rj-info">{engine.failed?'Đã vượt giới hạn. Hãy chạy lại chặng.':info.aligned?'Đã dừng đúng mốc · Sân bên phải':info.red?'Đèn đỏ · dừng trước tín hiệu '+Math.max(0,info.distance).toFixed(1)+' m':'Đèn xanh · còn '+info.left.toFixed(1)+' m đến mốc'}</p>
      <b>{(engine.v*3.6).toFixed(1)} km/h · Khuyến nghị {Math.round(info.limit*3.6)} km/h · {Math.floor(engine.seconds)} / {d.leg?52:48} giây</b>
      {['power','brake'].map((k,i)=><label key={k}>{i?'Phanh':'Lực kéo'} {Math.round(engine[k]*100)}%
        <input aria-label={i?'Phanh':'Lực kéo'} type="range" min="0" max="100" value={Math.round(engine[k]*100)} disabled={busy||engine.failed} onChange={e=>adjust(k,+e.target.value/100)}/></label>)}
      <div className="rj-buttons">
        <button aria-pressed={engine.assist} onClick={()=>{engine.assist=!engine.assist;if(!engine.assist)engine.power=engine.brake=0}}>Trợ lái</button>
        <button onClick={()=>adjust('brake',1)}>Phanh hết</button>
        <button disabled={busy} onClick={()=>{Object.assign(engine,newEngine(d.leg));warn('')}}>Chạy lại chặng</button>
        <button disabled={!unlock||busy} onClick={()=>warn('Cửa trái khóa. Sân ga ở bên phải.')}>Mở cửa trái</button>
        <button disabled={!unlock||busy} onClick={()=>finish('rail_doors','R:'+info.score)}>Mở cửa phải</button>
      </div>
      <small>Êm {info.comfort}/100 · Đúng giờ {info.punctual}/100 · Điểm chặng {info.score}/100. Dừng cách mốc tối đa 1,5 m.</small>
      {msg&&<p role="alert">{msg}</p>}
    </>}
    <div><button disabled={busy} onClick={()=>finish('rail_quit',d.id)}>Bỏ ca không nhận lương</button></div>
  </>;
}
export default function RailJourney(props){
  const {profile,act,busy,error}=props;
  const {railRide,railDuty}=profile.driver_life;
  const [now,tick]=useState(Date.now);
  useEffect(()=>{const t=setInterval(()=>tick(Date.now()),150);return ()=>clearInterval(t)},[]);
  return <main className="rail-journey"><section>
    <header>ĐƯỜNG SẮT LIÊN TỈNH <b>{money(profile.balance)}</b></header>
    {error&&<p role="alert">{error}</p>}
    {railRide?<Passenger {...props} ride={railRide} now={now}/>:railDuty?<Driver key={railDuty.id+':'+railDuty.leg} {...props} duty={railDuty} now={now}/>:<>
      <h2>Đã xuống ga Đồng An</h2>
      <RailStation {...props}/>
      <button disabled={busy} onClick={()=>act('rail_return','bus')}>Xe trung chuyển về Bắc Thành · Miễn phí</button>
    </>}
  </section></main>;
}
