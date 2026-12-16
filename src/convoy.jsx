import ExploreModes from './explore-modes.jsx';
import {roomInvite} from './game/room-invite.js';
import Guild,{guildRequest} from './guild.jsx';
import {rally,rallyDistance} from './game/rally.js';
import {pollVisible,pollMs} from './game/poll.js';
import {DAT_REGIONS,frontierName} from './dat-frontier.js';
import {ConvoyPlate} from './plate-editor.jsx';
import React,{useRef,useState,useEffect} from 'react';
import {createConvoy,convoyError} from './game/realtime-convoy.js';
import {Users,Link2,CarFront,Flag} from 'lucide-react';
import {supabase,useProgress} from './account.jsx';
import {DatDrive} from './dat.jsx';
import {models} from './game/convoy.js';

export default function Convoy({route}){
  const {user}=useProgress();
  const [club,setClub]=useState('');
  const [ranking,setRanking]=useState(null);
  const [,slug,invite]=route.split('/');
  const world=slug==='the-gioi';
  const roomId=world?null:slug;
  const [code,setCode]=useState('');
  const pasted=roomInvite(code);
  const [region,choose]=useState(DAT_REGIONS.includes(invite)?invite:'city');
  const [run,setRun]=useState(null);
  const [directory,list]=useState(null);
  const [follow,track]=useState(null);
  const [refresh,bump]=useState(0);
  useEffect(()=>{
    if(!world||!supabase||run)return;
    let closed=false;
    async function load(){
      try{
        const {data,error}=await supabase.rpc('vdo_worlds',{});
        if(!closed)list(!error&&data?.counts?data:null);
        return !error;
      }catch{if(!closed)list(null);return false}
    }
    const stop=pollVisible(load,pollMs.directory);
    return ()=>{closed=true;stop()};
  },[world,run,refresh]);
  async function restore(ticket){
    const {data,error}=await supabase.rpc('vdo_worlds',{p_restore:ticket});
    if(error)setStatus('Chưa bỏ chặn được. Thử lại khi có mạng.');
    else{list(data);bump(v=>v+1)}
  }
  const [name,setName]=useState('');
  const [vehicle,setVehicle]=useState(models[0].id);
  const [sharing,share]=useState(false);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState('');
  const [team,setTeam]=useState(null);
  useEffect(()=>{track(null)},[team?.goal?.x,team?.goal?.z,team?.trip?.id]);
  const [chat,setChat]=useState([]);
  const [blocked,setBlocked]=useState([]);
  const [muted,setMuted]=useState([]);
  const [expanded,expand]=useState(false);
  const live=useRef(null);
  function leave(message=''){
    const net=live.current;
    live.current=null;share(false);
    net?.close();
    setTeam(null);setRun(null);setBusy(false);setStatus(message);
    track(null);setChat([]);setBlocked([]);setMuted([]);expand(false);
  }
  useEffect(()=>()=>leave(),[]);
  async function join(mode,member){
    if(live.current)return;
    setBusy(true);setStatus('Đang kết nối…');
    const net=createConvoy(supabase,{run:setRun,team:setTeam,ranking:setRanking,chat:setChat,
      status:setStatus,exit:leave,forgot:()=>{setClub('');setStatus('Đã xóa hồ sơ xếp hạng.')}});
    live.current=net;
    try{
      await net.join(mode,member?.room??roomId,{club,vehicle,name,invite:member?member.invite:roomId?invite:undefined,region});
    }catch(error){
      if(live.current===net)leave(convoyError(error));
    }
  }
  const net=live.current;
  if(!run||!team||!net)return <main className="shell trip-setup">
    <header ><div><h1>Khám phá<span>.</span></h1><p>Cùng khám phá một bản đồ với tối đa 4 tài xế. Xe trong đoàn đi xuyên nhau.</p></div><Users size={42}/></header>
    <ExploreModes mode={world?'world':'friends'} region={region}/>
    {world&&<section className="world-directory">
      <header><div><h2>Gặp nhau trên đường</h2><small>Chọn vùng để ghép với người đang lái. Mỗi phòng tối đa 4 người.</small></div>
        <button className="button exam-primary" disabled={busy||!directory} onClick={()=>join('world')}>Vào {frontierName(region)}</button>
      </header>
      <div>{DAT_REGIONS.map(id=><button key={id} disabled={busy} aria-pressed={id===region} onClick={()=>choose(id)}>
        {frontierName(id)}<small>{directory?(directory.counts[id]?directory.counts[id]+' đang lái':'Mở phòng mới'):'Chưa có dữ liệu'}</small>
      </button>)}</div>
      {!directory&&<small>Đang tìm phòng. Nếu không tải được, kiểm tra mạng và migration 023.</small>}
      {directory?.avoid.length>0&&<details><summary>Tài khoản đã chặn · {directory.avoid.length}</summary>
        {directory.avoid.map(m=><button key={m.ticket} onClick={()=>restore(m.ticket)}>Bỏ chặn · {m.name}</button>)}</details>}
    </section>}
    {!world&&<Guild user={user} name={name} join={join} busy={busy}/>}
    <section className="trip-grid convoy-setup">
      <div className="trip-pane"><h2><CarFront/> Tài xế và xe</h2>
        <label className="dat-picker">Tên hiển thị<input value={name} placeholder="Tài xế" disabled={busy} maxLength={22} onChange={e=>setName(e.target.value)}/></label>
        <label className="dat-picker">Xe tự động<select value={vehicle} disabled={busy} onChange={e=>setVehicle(e.target.value)}>
          {models.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
        {!busy && <ConvoyPlate id={vehicle}/>}
      </div>
      <div className="trip-pane">
        <h2><Flag/> {world?'Thông tin chuyến đi':'Tham gia đoàn'}</h2>
        {!world&&!roomId&&<label className="dat-picker">Liên kết mời hoặc mã phòng
          <input value={code} disabled={busy} autoComplete="off" spellCheck={false} maxLength={512}
            placeholder="Dán lời mời của bạn bè" onChange={e=>setCode(e.target.value)}/>
          <small>{code.trim()&&!pasted?'Mã không hợp lệ. Hãy dán đầy đủ liên kết mời.':'Phòng riêng cần liên kết có mã mời.'}</small>
        </label>}
        {!user && <p>Bạn đang chơi với tư cách khách. Đăng nhập để tham gia bảng xếp hạng tháng.</p>}
      {user && <label className="dat-picker">Bảng xếp hạng tháng
        <select disabled={busy} value={club} onChange={e=>setClub(e.target.value)}>
          <option value="">Không ghi quãng đường chuyến này</option>
          <option value="sun">Tham gia · Nắng</option><option value="sea">Tham gia · Biển</option><option value="forest">Tham gia · Rừng</option>
        </select>
        <small>Đội được giữ từ lần đăng ký đầu. Biệt danh ngẫu nhiên, đội và số mét có thể hiện công khai.</small>
      </label>}
      <p role="status">{status||'Mở bảng đoàn để xin đi cùng, giao hàng nhóm hoặc phượt 3 chặng. Trưởng đoàn có thể đặt điểm hẹn bằng M.'}</p>
      {!supabase&&<p role="alert">Cần cấu hình Supabase trên Vercel để mở Đoàn xe.</p>}
      <div className="convoy-buttons">{roomId && <button className="button exam-primary" disabled={!supabase||busy} onClick={()=>join('link')}>Vào đoàn được mời</button>}
        {!world&&<>
        {!roomId&&<button className="button exam-primary" disabled={!supabase||busy||!pasted} onClick={()=>join('link',pasted)}>Vào phòng theo mã</button>}
        <button className="button exam-primary" disabled={!supabase||busy} onClick={()=>join('private')}>Tạo phòng riêng</button>
        <button className="button button-light" disabled={!supabase||busy} onClick={()=>join('public')}>Vào phòng công khai</button></>}
        {busy&&<button className="button button-light" onClick={()=>leave()}>Hủy</button>}
      </div>
      </div>
    </section>
  </main>;
  const me=net.room.sessionId,host=team.host===me;
  const send=(type,data={})=>net.action(type,data);
  const toggle=(set,id)=>set(a=>a.includes(id)?a.filter(i=>i!==id):[...a,id]);
  const hidden=[...blocked,...team.members.filter(m=>m.avoided).map(m=>m.id)];
  net.blocked=hidden;
  const guide=team.members.find(m=>m.id===follow&&!m.away&&!hidden.includes(m.id));
  const target=guide&&(net.peers.get(guide.id)??guide);
  const self=team.members.find(m=>m.id===me);
  const seat=team.members.find(m=>m.id===self?.riding);
  const rider=team.members.find(m=>m.riding===me);
  const trip=team.trip;
  const group=rally(team);
  const stopped=Math.abs(run.car.speed)<.1&&!run.car.onFoot&&!seat;
  const canStart=stopped&&!group.hint&&net.connected;
  const panel=<aside className="convoy-panel">
    <button className="convoy-toggle" aria-expanded={expanded} onClick={()=>expand(!expanded)}><Users size={14}/> {team.members.length}/4 · {host?'Trưởng đoàn':'Đoàn xe'} {expanded?'−':'+'}</button>
    {team.region&&<div>{frontierName(team.region)} · {guide&&!team.trip?'GPS tới '+guide.name:'Mở M để xem đoàn'}</div>}
    {seat&&<div>Đi cùng {seat.name} · Chế độ hành khách</div>}
    {trip&&<div>{trip.type==='tour'?'Đoàn phượt':'Giao hàng nhóm'} · {trip.stage==='driving'?
      'Chặng '+(trip.index+1)+'/'+trip.total+' · Đã tới '+group.arrived+'/'+trip.ids.length:
      trip.stage==='paying'?'Đang chia thưởng…':trip.stage==='failed'?'Chưa xác nhận thanh toán':
      trip.share?'Đã cộng '+trip.share.toLocaleString('vi-VN')+' ₫/người':'Hoàn thành!'}</div>}
    {team.goal && !trip && <div>{group.arrived===group.count?'Cả đoàn đã tới!':'Đã tới '+group.arrived+'/'+group.count}</div>}
    {status && <div role="status">{status}</div>}
    {expanded && <>
      {user&&host&&net.privateRoom&&<div className="crew-actions">
        <button disabled={!!trip&&!sharing} onClick={async()=>{
          try{
            await guildRequest(sharing?'hide':'share',net.room.roomId);
            if(live.current===net){share(!sharing);setStatus(sharing?'Đã ẩn phòng khỏi hội.':'Đã mời hội. Đồng đội mở Bang hội và bấm Làm mới.')}
          }catch{setStatus('Hãy tham gia bang hội và kiểm tra kết nối trước khi mời.')}
        }}>{sharing?'Ẩn phòng khỏi hội':'Mời bang hội'}</button>
      </div>}
      <div className="crew-actions"><button onClick={async()=>{try{await navigator.clipboard.writeText(net.link);setStatus('Đã sao chép link mời.')}catch{prompt('Link mời',net.link)}}}><Link2 size={14}/> Mời bạn</button>
      <button disabled={!!seat||!!trip||!net.connected} aria-pressed={!!self?.ready} onClick={()=>send('ready')}>Sẵn sàng</button></div>
      {(seat||rider)&&<button onClick={()=>send('unseat')}>{seat?'Xuống xe':'Trả khách'} · Dừng trước</button>}
      {!trip&&<section className="rally-board">
        <strong>{group.ready}/{group.count} tài xế sẵn sàng</strong>
        <progress value={group.ready} max={group.count||1} aria-label="Tài xế sẵn sàng"/>
        <span>{group.hint||'Cùng dừng xe trong 120 m quanh trưởng đoàn để xuất phát.'}</span>
        {host&&!stopped&&<span>Trưởng đoàn cần lên xe và dừng hẳn.</span>}
        <span>{group.share?'Giao nhóm · Dự kiến '+group.share.toLocaleString('vi-VN')+' ₫/người · Cách nhau 10 phút':
          'Cần ít nhất 2 tài xế sẵn sàng và tất cả cùng đăng nhập để nhận thưởng.'}</span>
        {host&&<>
          <button disabled={!stopped||!net.connected} onClick={()=>{track(null);send('goal',{x:run.car.x,z:run.car.z})}}>Tập kết tại xe tôi</button>
          <div className="crew-actions">
            <button disabled={!canStart} onClick={()=>send('tour')}>Phượt 3 chặng</button>
            <button disabled={!canStart} onClick={()=>send('freight')}>Giao hàng nhóm</button>
          </div>
        </>}
      </section>}
      <div className="crew-actions" aria-label="Tin nhắn nhanh">
        {['Đợi tôi','Đi trước nhé','Dừng nghỉ'].map(text=><button key={text} disabled={!net.connected}
          onClick={()=>send('chat',{text})}>{text}</button>)}
      </div>
      {trip?.stage==='driving'&&<p>Các tài xế cùng dừng trong 12 m tại điểm hẹn. {trip.type==='freight'&&!trip.share?'Chuyến thử không thưởng.':''}</p>}
      {host&&['done','driving'].includes(trip?.stage)&&<button onClick={()=>{if(trip.stage==='done'||confirm('Hủy chuyến nhóm?'))send('endTrip')}}>{trip.stage==='done'?'Đóng kết quả':'Hủy chuyến nhóm'}</button>}
      {ranking&&<p>{ranking.alias} · {ranking.today} / {ranking.goal} m {ranking.today>=ranking.goal?'🏅':''}<br/>Tháng này · {ranking.metres} m</p>}
      {user&&<button onClick={()=>{if(confirm('Xóa toàn bộ điểm và biệt danh xếp hạng?'))send('forget')}}>Xóa hồ sơ xếp hạng</button>}

      {team.members.map(m=><div key={m.id} className="convoy-member">
        <strong>{m.id===team.host?'★ ':''}{m.name}{m.id===me?' (bạn)':''} · {m.away?'Mất mạng':m.riding?'Hành khách':m.arrived?'Đã tới':m.ready?'Sẵn sàng':'Chờ'}</strong>
        {!hidden.includes(m.id)&&<div>{rallyDistance(m,team)}</div>}
        <div>{m.riding?'Đi cùng '+team.members.find(v=>v.id===m.riding)?.name:models.find(v=>v.id===m.vehicle)?.label+' '+(m.plate??'')}</div>
        {m.id!==me&&<>
          {!m.away&&!m.riding&&!seat&&!rider&&!hidden.includes(m.id)&&<>
            {m.request===me?<button onClick={()=>send('allowRide',{id:m.id})}>Đồng ý chở</button>:
            self?.request===m.id?<button onClick={()=>send('cancelRide')}>Hủy xin đi cùng</button>:
            !trip?.ids.includes(me)&&<button onClick={()=>send('askRide',{id:m.id})}>Xin đi cùng</button>}
          </>}
          {!m.away&&!m.riding&&!hidden.includes(m.id)&&!trip&&<>
            <button aria-pressed={follow===m.id} onClick={()=>track(follow===m.id?null:m.id)}>
              {follow===m.id?'Ngừng dẫn':'GPS tới xe'} · {Math.round(Math.hypot(m.x-run.car.x,m.z-run.car.z))} m
            </button>
            <button onClick={()=>send('chat',{text:'Chào '+m.name+'! Hẹn gặp trên đường nhé.'})}>Chào</button>
          </>}
          <button onClick={()=>toggle(setMuted,m.id)}>{muted.includes(m.id)?'Bật chat':'Tắt chat'}</button>
          {m.avoided?<span>Đã chặn · Bỏ chặn ở sảnh</span>:<>
            <button onClick={()=>toggle(setBlocked,m.id)}>{blocked.includes(m.id)?'Hiện lại':'Ẩn trong phòng'}</button>
            {user&&m.account&&<button onClick={()=>{if(confirm('Ẩn người chơi này và tránh ghép chung trong những lần sau?'))send('avoid',{id:m.id})}}>Chặn tài khoản</button>}
          </>}
          <button onClick={()=>send('report',{id:m.id})}>Báo cáo</button>
          {host&&<button onClick={()=>send('kick',{id:m.id})}>Mời ra</button>}
        </>}
      </div>)}
      {chat.filter(m=>!hidden.includes(m.id)&&!muted.includes(m.id)).slice(-5).map((m,i)=><p key={i}><b>{m.name}</b> {m.text}</p>)}
      <form onSubmit={e=>{e.preventDefault();send('chat',{text:e.target.elements.message.value});e.target.reset()}}>
        <input name="message" placeholder="Nhắn cho đoàn" maxLength={160}/><button>Gửi</button>
      </form>
      <button className="crew-leave" onClick={()=>leave()}>Rời phòng</button>
    </>}
  </aside>;
  return <DatDrive key={net.generation} run={run} convoy={{net,panel,host,goal:!trip&&target?{x:target.x,z:target.z}:team.goal,send}}
    onExit={()=>leave()} weather={team.weather} setWeather={value=>send('weather',{value})}
    rescue={()=>{if(Math.abs(run.car.speed)<.1)send('rescue');else setStatus('Dừng xe trước khi cứu hộ.')}}/>;
}

