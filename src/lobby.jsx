import Offline from './offline.jsx';
import {seasonAt,seasonBook} from './game/journeys.js';
import {BetaButton} from './beta.jsx';
import {newId} from './uuid.js';
import {personal} from './game/cloud.js';
import Attendance from './attendance.jsx';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowRight,AudioLines,Bell,CalendarCheck,Check,ChevronRight,Coins,Medal,Newspaper,Settings,UserRound,X,Lock,CarFront} from 'lucide-react';
import {AccountButton,careerRpc} from './account.jsx';
import {guestKey,guestAction,market,careerBike,fleet,readGuest,levelInfo,money,jobs} from './game/career.js';
import {equipment,tuned} from './game/garage.js';
import {outfits} from './game/on-foot.js';
import {readWorld} from './game/world-save.js';
import {badges,checkIn,continuation,dayInVietnam,readLobby,saveLobby} from './game/lobby.js';
const LobbyScene=React.lazy(()=>import('./lobby-scene.jsx'));

class SceneBoundary extends React.Component {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed ? <div className="lobby-scene night"/> : this.props.children;}
}

const tabs={profile:'Hồ sơ tài xế',settings:'Cài đặt sảnh',news:'Tin tức',daily:'Điểm danh',badges:'Thành tựu',alerts:'Thông báo'};
function soundscape(){
  const ctx=new AudioContext();
  const bus=ctx.createGain();
  bus.gain.value=.04;
  bus.connect(ctx.destination);
  const notes=[293.66,369.99,440,554.37,493.88,440,329.63,246.94];
  let index=0;
  function chime(){
    const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime;
    o.frequency.value=notes[index++%notes.length];
    v.gain.setValueAtTime(0,t);
    v.gain.linearRampToValueAtTime(.42,t+.12);
    v.gain.exponentialRampToValueAtTime(.001,t+2.8);
    o.connect(v).connect(bus);o.start();o.stop(t+3);
  }
  const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
  filter.frequency.value=350;
  wind.buffer=buffer;wind.loop=true;wind.connect(filter).connect(bus);wind.start();
  chime();
  const timer=setInterval(chime,950);
  return ()=>{clearInterval(timer);ctx.close()};
}

export default function Lobby({links,user,ready,Navigation}){
  const showSchool=links.some(([id])=>id==='truong-lai');
  const id=user?.id;
  const [profile,setProfile]=useState(null),[failed,setFailed]=useState(false);
  const [panel,setPanel]=useState('profile'),dialog=useRef();
  const [time,setTime]=useState(Date.now);
  const [outfit,selectOutfit]=useState(()=>{
    try {const n=Number(localStorage.getItem(personal('vdo:outfit')));return outfits[n]?n:0;}catch{return 0;}
  });
  useEffect(()=>{
    const update=()=>{selectOutfit(Number(localStorage.getItem(personal('vdo:outfit')))||0);setTime(Date.now())};
    window.addEventListener('vdo-cloud',update);
    return ()=>window.removeEventListener('vdo-cloud',update);
  },[]);
  const [light,setLight]=useState(()=>readLobby(id,'light')||'auto');
  const [paused,setPaused]=useState(()=>(readLobby(id,'motion')??(matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on'))==='off');
  const sound=useRef(null);
  const [playing,setPlaying]=useState(false);
  const [error,setError]=useState('');
  const [legacyStamp,setStamp]=useState(()=>{
    try {
      const data=JSON.parse(readLobby(id,'attendance'));
      if(data && ['day','total','streak'].every(k=>Number.isSafeInteger(data[k]))) return data;
    } catch {}
    return {day:-1,total:0,streak:0};
  });
  useEffect(()=>{
    const timer=setInterval(()=>setTime(Date.now()),15000);
    return ()=>{clearInterval(timer);sound.current?.()};
  },[]);
  useEffect(()=>{
    if (!ready) return;
    let cancelled=false;
    (async()=>user?careerRpc({}):readGuest(localStorage))().then(p=>{
      if(!cancelled)setProfile(p);
    }).catch(()=>{if(!cancelled)setFailed(true)});
    return ()=>{cancelled=true};
  },[ready,id]);
  const vehicle=useMemo(()=>{
    if(profile && careerBike(profile))return careerBike(profile);
    const base=profile && market(profile).fleet.find(v=>v.id===profile?.vehicle);
    return base?tuned(base,profile):fleet[0];
  },[profile]);
  const saved=useMemo(()=>readWorld(),[]);
  const kit=profile && equipment(profile);
  const stranded=kit && (kit.energy<=0 || kit.damage>=100);
  const [href,label]=continuation(profile,null,'career',!user);
  const repair=stranded && href==='nghe-nghiep/tiep-tuc';
  const level=levelInfo(profile?.xp??0);
  const name=[user?.user_metadata?.full_name,user?.user_metadata?.name].find(n=>typeof n==='string'&&n.trim()) || (user?'Tài xế':'Khách');
  const hour=new Date(time+7*3600000).getUTCHours();
  const night=light==='night'||(light!=='day'&&(hour<6||hour>=18));
  const season=seasonAt(time);
  const day=dayInVietnam(time),checked=profile?.attendance?.day>=day;
  const [claiming,setClaiming]=useState(false);
  const stamp=profile?.attendance??legacyStamp;
  const awards=badges(profile,user?(profile?.attendance??{}):{...stamp,best:Math.max(stamp.best??0,legacyStamp.best??legacyStamp.streak)});
  const notices=[];
  if(profile?.active) notices.push(['Tiếp tục '+jobs[profile.active.kind]?.title,'nghe-nghiep/tiep-tuc']);
  if(stranded) notices.push(['Xe cần bảo dưỡng','gara']);
  if(!checked) notices.push(['Bạn chưa điểm danh hôm nay','daily']);
  if(saved) notices.push(['Có chuyến Khám phá đã lưu trên máy','kham-pha/tiep-tuc']);
  function show(tab){
    setPanel(tab);setError('');
    if(!dialog.current.open)dialog.current.showModal();
  }
  const claim=useRef({busy:false});
  async function attend(){
    if(!profile||claim.current.busy||checked)return;
    const token=dayInVietnam(Date.now())+'/'+profile.revision;
    if(claim.current.token!==token)claim.current={token,id:newId()};
    claim.current.busy=true;
    setClaiming(true);
    setError('');
    try{
      const save=()=>{
        const current=readGuest(localStorage);
        if(current.attendance?.day>=dayInVietnam(Date.now()))return current;
        const next=guestAction(current,'attendance');
        localStorage.setItem(guestKey,JSON.stringify(next));
        return next;
      };
      const next=user?await careerRpc({p_action:'attendance',p_id:claim.current.id,p_revision:profile.revision}):
        navigator.locks?await navigator.locks.request(guestKey,save):save();
      setProfile(next);
      setTime(Date.now());
      const local=checkIn(legacyStamp,next.attendance.day);
      if(saveLobby(id,'attendance',JSON.stringify(local)))setStamp(local);
    }catch{
      if(user)try{
        const confirmed=await careerRpc({});
        setProfile(confirmed);
        if(confirmed.attendance?.day>=dayInVietnam(Date.now()))return;
      }catch{/* retain the current wallet */}
      setError('Chưa xác nhận được quà. Kiểm tra ví và thử lại.');
    }finally{claim.current.busy=false;setClaiming(false)}
  }
  function toggleAudio(){
    if(sound.current){sound.current();sound.current=null;setPlaying(false);}
    else try{sound.current=soundscape();setPlaying(true);}catch{setError('Trình duyệt không hỗ trợ âm thanh.');}
  }
  return <main className="lobby">
    <SceneBoundary><React.Suspense fallback={<div className={night?"lobby-scene night":"lobby-scene"}/>}><LobbyScene season={season} vehicle={vehicle} outfit={outfit} night={night} paused={paused}/></React.Suspense></SceneBoundary>
    <header className="lobby-top">
      <Navigation lobby>
        <button onClick={()=>show('alerts')}><Bell size={18}/>Thông báo ({notices.length})</button>
        <button onClick={()=>show('settings')}><Settings size={18}/>Cài đặt sảnh</button>
      </Navigation>
      <button className="driver-card" onClick={()=>show('profile')} aria-label="Hồ sơ tài xế">
        <span className="portrait" style={{background:outfits[outfit][1]}}><UserRound/></span>
        <span><b>{ready?name:'Đang kết nối…'}</b>
          <small>{profile?'Cấp '+level.level+' · '+level.title:failed?'Chưa tải được hồ sơ':'Đang tải hồ sơ…'}</small>
          <progress max="100" value={level.percent} aria-label="Kinh nghiệm cấp hiện tại"/>
        </span>
      </button>
      <div className="lobby-tools">
        {profile&&<span className="wallet"><Coins size={18}/>{money(profile.balance)}</span>}
        <button aria-label="Thông báo" onClick={()=>show('alerts')}><Bell/>{!!notices.length&&<i/>}</button>
        <button aria-label="Cài đặt sảnh" onClick={()=>show('settings')}><Settings/></button>
        <AccountButton/>
      </div>
    </header>
    <section className="lobby-hero">
      <h1 aria-label="Thế Giới Tài Xế"><img src="/favicon.svg" alt="" />THẾ GIỚI<br/><span>TÀI XẾ</span></h1>
      <p><CarFront size={19}/>{profile?vehicle.label:'Xe trưng bày'}</p>
      {ready && (profile||failed) ? <a href={repair?'/gara':'/'+href}>{repair?'Bảo dưỡng xe':label}<ArrowRight/></a> : <span>Đang mở sảnh…</span>}
      <a className="guide-entry" href="/huong-dan">Hướng dẫn cho người mới <ChevronRight size={16}/></a>
    </section>
    <div className="lobby-bottom">
      <nav aria-label="Chế độ chơi" style={{'--mode-count':links.length}}>{links.map(([key,text,Icon])=>
        <a key={key} href={key==='nghe-nghiep'?'/nghe-nghiep/tiep-tuc':'/'+key}><Icon/><span>{text}</span><ChevronRight size={16}/></a>)}</nav>
      <footer>{[['news',Newspaper],['daily',CalendarCheck],['badges',Medal]].map(([tab,Icon])=>
        <button key={tab} disabled={!ready} onClick={()=>show(tab)}><Icon size={17}/>{tabs[tab]}{tab==='daily' && checked && <Check size={15}/>}</button>)}<BetaButton lobby/></footer>
    </div>
    <dialog ref={dialog} className={'lobby-panel '+panel} aria-labelledby="panel-title">
      <header><h2 id="panel-title">{tabs[panel]}</h2><button aria-label="Đóng" onClick={()=>dialog.current.close()}><X/></button></header>
      {panel==='profile'&&<>
        {profile?<><h3>{name} · Cấp {level.level}</h3><p>{profile.xp} XP · Còn {level.left} XP để lên cấp</p>
          <p>{money(profile.balance)} · {profile.owned.length} xe</p><a href="/gara">{vehicle.label} · Mở gara →</a></>:<p>{failed?'Chưa thể tải hồ sơ. Hãy mở Nghề nghiệp để thử lại.':'Đang tải…'}</p>}
        <h3>Ngoại hình trên thiết bị</h3>
        <div className="swatches">{outfits.map(([title,color],i)=><button key={title} style={{background:color}} aria-label={title} aria-pressed={i===outfit}
          onClick={()=>{selectOutfit(i);try{localStorage.setItem(personal('vdo:outfit'),String(i))}catch{setError('Chưa lưu được ngoại hình.')}}}>{i===outfit&&<Check/>}</button>)}</div>
      </>}
      {panel==='settings'&&<>
        <label className="panel-row">Ánh sáng sảnh
          <select value={light} onChange={e=>{setLight(e.target.value);saveLobby(id,'light',e.target.value)}}>
            <option value="auto">Giờ Việt Nam</option><option value="day">Ban ngày</option><option value="night">Ban đêm</option>
          </select>
        </label>
        <button className="panel-row" onClick={()=>{saveLobby(id,'motion',paused?'on':'off');setPaused(!paused)}}>Chuyển động nền <b>{paused?'Tắt':'Bật'}</b></button>
        <button className="panel-row" onClick={toggleAudio}><AudioLines/> Nhạc và môi trường <b>{playing?'Bật':'Tắt'}</b></button>
        <p>Kéo trên cảnh 3D để xoay camera. Âm thanh chỉ phát trong sảnh.</p>
        <Offline/>
      </>}
      {panel==='daily'&&<Attendance day={day} stamp={profile?.attendance} disabled={!ready||!profile||claiming} attend={attend}/>}
      {panel==='badges'&&awards.map(([title,detail,earned])=><div key={title} className="panel-row">
        {earned?<Medal color="#b8790b"/>:<Lock/>}<span>{title}<small>{detail}</small></span>{earned&&<Check/>}</div>)}
      {panel==='news'&&<><h3>{season.name}</h3><p>Vào Khám phá từ 18 đến 20 giờ trong game, mở bản đồ và tìm “{season.name}” ở vùng có lễ hội. Dừng xe trong 12 m để sưu tầm dấu trên máy.</p><p>Bộ sưu tập · {seasonBook().length}/4 · {seasonBook().join(' · ')||'Chưa có dấu'}</p><h3>15.12.2026 · Sảnh mới</h3><p>{showSchool&&'Trường lái tập hợp lý thuyết và sân sa hình. '}Vào Gara để xem Showroom hoặc lái thử xe.</p>
        <p>Trong Khám phá và Nghề nghiệp, dừng xe rồi nhấn Enter để đi bộ. Giữ Shift để chạy.</p>{showSchool&&<a href="/truong-lai">Mở Trường lái →</a>}</>}
      {panel==='alerts'&&(!notices.length?<p>Bạn đã xem hết thông báo.</p>:notices.map(([text,url])=>url==='daily'?
        <button key={url} className="panel-row" disabled={!ready} onClick={()=>show('daily')}>{text}<ChevronRight/></button>:
        <a key={url} className="panel-row" href={'/'+url}>{text}<ChevronRight/></a>))}
      {error&&<p role="alert">{error}</p>}
    </dialog>
  </main>;
}
