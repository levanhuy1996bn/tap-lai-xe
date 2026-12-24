import {excursions,pairOptions,pairUp,leavePair} from './game/park-pair.js';
import {Company,contracts} from './convoy-company.jsx';
import ExploreModes from './explore-modes.jsx';
import {roomInvite} from './game/room-invite.js';
import Guild,{guildRequest} from './guild.jsx';
import {rally,rallyDistance,sharedStage} from './game/rally.js';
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
  const [loan,chooseGuild]=useState(null);
  const guildCar=!world&&!!user&&loan===user.id;
  const [trade,setTrade]=useState(false);
  const [vehicle,setVehicle]=useState(models[0].id);
  const [sharing,share]=useState(false);
  const [busy,setBusy]=useState(false);
  const [previous,remember]=useState(null);
  const [status,setStatus]=useState('');
  const [team,setTeam]=useState(null);
  useEffect(()=>{track(null)},[team?.goal?.x,team?.goal?.z,team?.trip?.id]);
  const [nearby,setNearby]=useState(false);
  const [chat,setChat]=useState([]);
  const [blocked,setBlocked]=useState([]);
  const [muted,setMuted]=useState([]);
  const [expanded,expand]=useState(false);
  const live=useRef(null);
  function leave(message=''){
    const net=live.current;
    if(!message)remember(null);
    live.current=null;share(false);
    net?.close();
    setTeam(null);setRun(null);setBusy(false);setStatus(message);
    track(null);setNearby(false);setChat([]);setBlocked([]);setMuted([]);expand(false);
  }
  useEffect(()=>()=>leave(),[]);
  async function join(mode,member){
    if(live.current)return;
    setBusy(true);setStatus('Đang kết nối…');
    const net=createConvoy(supabase,{owner:user?.id,run:setRun,team:setTeam,ranking:setRanking,chat:setChat,
      status:setStatus,exit:message=>{
        if(live.current!==net)return;
        remember(roomInvite(net.link));
        leave(message);
      },forgot:()=>{setClub('');setStatus('Đã xóa hồ sơ xếp hạng.')}});
    live.current=net;
    try{
      await net.join(mode,member?.room??roomId,{club,vehicle,name,guildCar,invite:member?member.invite:roomId?invite:undefined,region});
      if(live.current===net)remember(null);
    }catch(error){
      if(live.current===net)leave(convoyError(error));
    }
  }
  const resumeSeat=()=>{
    try{
      const saved=user&&JSON.parse(sessionStorage.getItem('vdo:convoy:1:'+user.id));
      return saved?.until>Date.now()&&(!roomId||roomId===saved.room);
    }catch{return false}
  };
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
    {!world&&<Guild selected={guildCar?vehicle:null} borrow={id=>{setVehicle(id);chooseGuild(user.id)}} user={user} name={name} join={join} busy={busy}/>}
    {!world&&user&&<details className="guild" onToggle={e=>setTrade(e.currentTarget.open)}>
      <summary>Mua bán xe với bạn bè</summary>
      {trade&&<React.Suspense fallback="Đang tải…"><TradeContacts trading/></React.Suspense>}
    </details>}
    <section className="trip-grid convoy-setup">
      <div className="trip-pane"><h2><CarFront/> Tài xế và xe</h2>
        <label className="dat-picker">Tên hiển thị<input value={name} placeholder="Tài xế" disabled={busy} maxLength={22} onChange={e=>setName(e.target.value)}/></label>
        <label className="dat-picker">Xe tự động<select value={vehicle} disabled={busy} onChange={e=>{chooseGuild(null);setVehicle(e.target.value)}}>
          {models.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
        <small>Cứu hộ cần xe kéo và sàn trượt. Thi công cần máy xúc và xe lu. Mỗi người chọn một xe trước khi vào phòng.</small>
        {!busy&&(guildCar?<button className="button button-light" onClick={()=>chooseGuild(null)}>Đang mượn xe hội · Trả xe</button>:<ConvoyPlate id={vehicle}/>)}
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
      {resumeSeat()&&<button className="button exam-primary" disabled={busy} onClick={()=>join('resume')}>Trở lại ghế trong đoàn</button>}
      {previous&&<button className="button button-light" disabled={busy||!supabase}
        onClick={()=>join('link',previous)}>Thử vào lại phòng trước</button>}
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
  const riders=team.members.filter(m=>m.riding===me);
  const message=text=>{if(text.trim())send(nearby?'nearChat':'chat',{text:text.trim()})};
  const trip=team.trip;
  const group=rally(team);
  const stage=sharedStage(team);
  const stopped=Math.abs(run.car.speed)<.1&&!run.car.onFoot&&!seat;
  const canStart=stopped&&!group.hint&&net.connected;
  const panel=<aside className="convoy-panel">
    <button className="convoy-toggle" aria-expanded={expanded} onClick={()=>expand(!expanded)}><Users size={14}/> {team.members.length}/4 · {host?'Trưởng đoàn':'Đoàn xe'} {expanded?'−':'+'}</button>
    {run.route.district&&!trip&&<PairPanel {...{run,team,expand}}/>}
    {team.region&&<div>{frontierName(team.region)} · {guide&&!team.trip?'GPS tới '+guide.name:'Mở M để xem đoàn'}</div>}
    {seat&&<div>Đi cùng {seat.name} · Chế độ hành khách</div>}
    {trip&&<div>{contracts[trip.contract]??titles[trip.type]} · {trip.stage==='driving'?
      'Chặng '+(trip.index+1)+'/'+trip.total+' · Đã tới '+group.arrived+'/'+trip.ids.length:
      trip.stage==='contest'?Object.keys(trip.scores).length+'/'+trip.ids.length+' đã gửi kết quả':
      trip.stage==='paying'?'Đang chia thưởng…':trip.stage==='failed'?'Chưa xác nhận thanh toán':
      trip.share?'Đã cộng '+trip.share.toLocaleString('vi-VN')+' ₫/người':'Hoàn thành!'}</div>}
    {trip?.tasks?.[trip.step]&&<div>Lượt {models.find(v=>v.id===trip.tasks[trip.step])?.label} · Mở bảng đoàn</div>}
    {!expanded&&self?.offered&&<div>Bạn có lời mời làm tài xế</div>}
    {stage&&<div>Chặng {stage.progress} · {team.goal.label}</div>}
    {!net.connected&&<button onClick={net.retry}>Thử nối lại</button>}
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
      {!stage&&<Company {...{team,self,send,canStart,stopped}} connected={net.connected}/>}
      {!!riders.length&&<div>Đang chở {riders.length}/3 · {riders.map(m=>m.name).join(', ')}</div>}
      {!trip&&self.account&&!self.guildCar&&!self.vehicle.startsWith('pro-')&&<>
        {stopped&&riders.filter(m=>m.account&&!m.away&&!m.guildCar&&!m.vehicle.startsWith('pro-')).map(m=>
          <button key={m.id} onClick={()=>send('offerWheel',{id:m.id})}>Giao lái cho {m.name}</button>)}
        {seat?.proposal?.kind==='wheel'&&seat.proposal.to===me&&
          <button onClick={()=>send('takeWheel',{id:seat.id})}>Nhận lái · Đổi xe trong phòng</button>}
      </>}
      {(seat||!!riders.length)&&<button onClick={()=>send('unseat')}>{seat?'Xuống xe':'Trả tất cả khách'} · Dừng trước</button>}
      {stage&&<section className="rally-board">
        <strong>Tuyến chung · Dừng trong vòng 12 m</strong>
        {team.goal.route.map((stop,i)=><span key={i}>{i<team.goal.stage?'✓':i===team.goal.stage?'➜':'○'} {i+1}. {stop.label}</span>)}
        {stage.waiting.length>0&&<span>Đang chờ {stage.waiting.map(m=>
          hidden.includes(m.id)?'tài xế':m.name+(m.away?' (mất mạng)':'')).join(', ')}</span>}
        {host&&<>
          <button disabled={!net.connected||!stopped||stage.waiting.length>0}
            onClick={()=>send('nextStop',stage.request)}>{stage.final?'Hoàn thành tuyến':'Chặng tiếp theo'}</button>
          <button disabled={!net.connected} onClick={()=>send('cancelRoute',stage.request)}>Dừng tuyến chung</button>
        </>}
      </section>}
      {!trip&&!stage&&<section className="rally-board">
        {host&&<span>Mở bản đồ M → Tìm địa điểm để chia sẻ tuyến tối đa 5 điểm.</span>}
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
          <div className="crew-actions">
            <button disabled={!canStart} onClick={()=>send('expo')}>Triển lãm xe</button>
            {!team.region&&<button disabled={!canStart} onClick={()=>send('crossCountry')}>Xuyên Việt · 7 chặng</button>}
          </div>
          <span>Mở bản đồ (M) đặt đích cách mọi xe từ 10 m khi thi đỗ hoặc 200 m khi đua, tối đa 5 km.</span>
          <div className="crew-actions">
            <button disabled={!canStart||!team.goal} onClick={()=>send('parking')}>Thi đỗ xe</button>
            <button disabled={!canStart||!team.goal} onClick={()=>send('timed')}>Đua tính giờ</button>
          </div>
        </>}
      </section>}
      {trip?.scores&&<Contest {...{team,me,stopped,send}}/>}
      <div className="crew-actions" aria-label="Phạm vi trò chuyện">
        <button aria-pressed={!nearby} onClick={()=>setNearby(false)}>Cả đoàn</button>
        <button aria-pressed={nearby} onClick={()=>setNearby(true)}>Xe gần · 50 m</button>
      </div>
      {nearby&&<p>Tính theo vị trí xe đã đồng bộ khi gửi. Người tới sau không nhận tin cũ.</p>}
      <div className="crew-actions" aria-label="Tin nhắn nhanh">
        {['Đợi tôi','Đi trước nhé','Dừng nghỉ'].map(text=><button key={text} disabled={!net.connected}
          onClick={()=>message(text)}>{text}</button>)}
      </div>
      {trip?.stage==='driving'&&<p>Các tài xế cùng dừng trong 12 m tại điểm hẹn. {trip.type==='freight'&&!trip.share?'Chuyến thử không thưởng.':''}</p>}
      {host&&['done','driving','contest'].includes(trip?.stage)&&<button onClick={()=>{if(trip.stage==='done'||confirm('Hủy chuyến nhóm?'))send('endTrip')}}>{trip.stage==='done'?'Đóng kết quả':'Hủy chuyến nhóm'}</button>}
      {ranking&&<p>{ranking.alias} · {ranking.today} / {ranking.goal} m {ranking.today>=ranking.goal?'🏅':''}<br/>Tháng này · {ranking.metres} m</p>}
      {user&&<button onClick={()=>{if(confirm('Xóa toàn bộ điểm và biệt danh xếp hạng?'))send('forget')}}>Xóa hồ sơ xếp hạng</button>}

      {team.members.map(m=><div key={m.id} className="convoy-member">
        <strong>{m.id===team.host?'★ ':''}{m.name}{m.id===me?' (bạn)':''} · {m.away?'Mất mạng':m.riding?'Hành khách':m.arrived?'Đã tới':m.ready?'Sẵn sàng':'Chờ'}</strong>
        {!hidden.includes(m.id)&&<div>{rallyDistance(m,team)}</div>}
        <div>{m.riding?'Đi cùng '+team.members.find(v=>v.id===m.riding)?.name:models.find(v=>v.id===m.vehicle)?.label+' '+(m.plate??'')}</div>
        {m.id!==me&&<>
          {!m.away&&!m.riding&&!seat&&riders.length<3&&!hidden.includes(m.id)&&<>
            {!trip&&(!riders.length||!run.car.onFoot)&&<Invitation {...{m,me,self,net,run,send,stopped}}/>}
            {m.request===me?<button onClick={()=>send('allowRide',{id:m.id})}>Đồng ý chở</button>:
            self?.request===m.id?<button onClick={()=>send('cancelRide')}>Hủy xin đi cùng</button>:
            !trip&&!riders.length&&<button onClick={()=>send('askRide',{id:m.id})}>Xin đi cùng</button>}
          </>}
          {!m.away&&!m.riding&&!hidden.includes(m.id)&&!trip&&<>
            <button aria-pressed={follow===m.id} onClick={()=>track(follow===m.id?null:m.id)}>
              {follow===m.id?'Ngừng dẫn':'GPS tới xe'} · {Math.round(Math.hypot(m.x-run.car.x,m.z-run.car.z))} m
            </button>
            <button onClick={()=>message('Chào '+m.name+'! Hẹn gặp trên đường nhé.')}>Chào</button>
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
      {chat.filter(m=>!hidden.includes(m.id)&&!muted.includes(m.id)).slice(-5).map((m,i)=><p key={i}><b>{m.nearby?'[50 m] ':''}{m.name}</b> {m.text}</p>)}
      <form onSubmit={e=>{e.preventDefault();message(e.target.elements.message.value);e.target.reset()}}>
        <input name="message" placeholder={nearby?'Nhắn xe trong 50 m':'Nhắn cho đoàn'} maxLength={160}/><button>Gửi</button>
      </form>
      <button className="crew-leave" onClick={()=>leave()}>Rời phòng</button>
    </>}
  </aside>;
  return <DatDrive key={net.generation} run={run} convoy={{net,panel,host,goal:!trip&&target?{x:target.x,z:target.z}:team.goal,send}}
    onExit={()=>leave()} weather={team.weather} setWeather={value=>send('weather',{value})}
    rescue={()=>{if(Math.abs(run.car.speed)<.1)send('rescue');else setStatus('Dừng xe trước khi cứu hộ.')}}/>;
}


const TradeContacts=React.lazy(()=>import('./friends.jsx'));
const titles={tour:'Đoàn phượt',freight:'Giao hàng nhóm',crossCountry:'Xuyên Việt',expo:'Triển lãm xe',timed:'Đua tính giờ',parking:'Thi đỗ xe'};

function Invitation({m,me,self,net,run,send,stopped}){
  const p=run.car.onFoot,q=net.peers.get(m.id)?.foot;
  const near=p&&q&&Math.hypot(p.x-q.x,p.z-q.z)<2;
  const incoming=m.proposal?.to===me&&m.proposal.kind;
  const outgoing=self?.proposal?.to===m.id&&self.proposal.kind;
  const act=op=>send(op,{id:m.id});
  if(incoming==='shake'||outgoing==='shake')return <div>Đã bắt tay</div>;
  if(incoming){
    const hand=incoming==='hand';
    return <><div>{hand?'Cùng đi bộ đến gần nhau trong 2 m để bắt tay.':'Bạn được mời ngồi ghế phụ. Dừng xe trong 15 m.'}</div>
      <div className="crew-actions">
        <button disabled={hand?!near:!stopped} onClick={()=>act(hand?'shake':'takeSeat')}>{hand?'Bắt tay':'Lên ghế phụ'}</button>
        <button onClick={()=>act('dismiss')}>Từ chối</button>
      </div></>;
  }
  if(outgoing)return <button onClick={()=>act('dismiss')}>Hủy lời mời</button>;
  if(self?.proposal||net.team.members.some(v=>v.riding===m.id))return null;
  if(p)return <div className="crew-actions">
    <button onClick={()=>{if(q)p.facing=Math.atan2(p.x-q.x,p.z-q.z);p.waveUntil=performance.now()+2500}}>Vẫy tay</button>
    <button disabled={!near} onClick={()=>act('hand')}>Bắt tay · 2 m</button>
  </div>;
  return <button disabled={!stopped} onClick={()=>act('inviteRide')}>Mời lên xe</button>;
}

function RaceClock({since}){
  const [now,tick]=useState(Date.now);
  useEffect(()=>{
    const timer=setInterval(()=>tick(Date.now()),250);
    return ()=>clearInterval(timer);
  },[]);
  return <span>Đồng hồ tạm tính · {Math.max(0,(now-Date.parse(since))/1000).toFixed(1)} s</span>;
}

function Contest({team,me,stopped,send}){
  const {scores,type,ids,stage}=team.trip;
  const vote=type==='expo',park=type==='parking';
  const pending=stage==='contest'&&ids.includes(me)&&!(me in scores);
  const results=ids.map(id=>({id,name:team.members.find(m=>m.id===id)?.name??'Đã rời phòng',
    value:vote?Object.values(scores).filter(v=>v===id).length:scores[id]}));
  results.sort((a,b)=>vote?b.value-a.value:(a.value??Infinity)-(b.value??Infinity));
  return <section className="rally-board">
    <strong>{vote?'Chọn xe bạn yêu thích':park?'Đỗ gần tâm nhất':'Thời gian ngắn nhất'}</strong>
    <span>{vote?'Mỗi người một phiếu cho xe khác.':park?'Dừng trong 6 m rồi chốt một lần.':'Đi ít nhất 160 m trong tối thiểu 8 giây rồi dừng trong 12 m ở đích.'}</span>
    {type==='timed'&&stage==='contest'&&<RaceClock since={team.trip.since}/>}
    {results.map(({id,name,value})=><div key={id}>
      {type==='timed'&&value!=null&&'#'+(results.findIndex(v=>v.value===value)+1)+' · '}{name} · {value==null?'Chưa về đích':value+(vote?' phiếu':park?' cm':' giây')}
      {type==='timed'&&value>results[0].value&&' (+'+(value-results[0].value).toFixed(2)+' s)'}
      {pending&&vote&&id!==me&&<button onClick={()=>send('score',{id})}>Bình chọn</button>}</div>)}
    {pending&&!vote&&<button disabled={!stopped} onClick={()=>send('score')}>{park?'Chốt vị trí':'Về đích'}</button>}
  </section>;
}

function PairPanel({run,team,expand}){
  const [,refresh]=useState(0);
  useEffect(()=>{
    const timer=setInterval(()=>refresh(i=>i+1),500);
    return ()=>clearInterval(timer);
  },[]);
  return run.car.onFoot&&<div>
      {run.car.onFoot.ride?.park?<button onClick={()=>leavePair(run.car)}>Hủy chuyến · Về ga</button>:
        'Đi đôi · Cùng đi bộ tới ga cáp treo Hồ Sen'}
      {team.members.map(m=>{
        const options=pairOptions(run.car,m.id);
        if(!options)return null;
        return <div key={m.id}>{(options.accept?[options.accept]:Object.keys(excursions)).map(kind=>
          <button key={kind} onClick={()=>{pairUp(run.car,m.id,kind);expand(false)}}>
            {options.accept?'Nhận lời':'Mời'} {m.name} · {excursions[kind]}
          </button>)}</div>;
      })}
    </div>;
}
