import {assigned,companies} from './game/business.js';
import React,{useEffect,useRef,useState} from 'react';
import {ArrowLeft,MapPinned,BriefcaseBusiness,CarTaxiFront,Landmark,House,CarFront,MessagesSquare,Camera,UserRound,X,ChevronRight,Download} from 'lucide-react';
import {PairedJobs} from './paired-jobs.jsx';
import {canDrive,offer,levelInfo,market,money,stations,rideFare,jobs} from './game/career.js';
import './phone.css';

const apps=[
  ['gps','GPS',MapPinned,'#287363'],['work','Việc làm',BriefcaseBusiness,'#ba5d36'],['ride','Đặt xe',CarTaxiFront,'#98630a'],
  ['wallet','Ngân hàng',Landmark,'#35649c'],['homes','Nhà đất',House,'#87538c'],['cars','Chợ xe',CarFront,'#39565e'],
  ['chat','Tin nhắn',MessagesSquare,'#308454'],['photo','Máy ảnh',Camera,'#454552'],['me','Hồ sơ',UserRound,'#994258']
];
const labels={supply:'Mua đồ ăn, nước uống',freight:'Giao hàng nhóm',trade:'Mua bán xe với bạn',invest:'Vốn mở cơ sở',settle:'Lãi kinh doanh',collect:'Tiền thuê nhà',furnish:'Nội thất',buy:'Mua xe',sell:'Bán xe',order:'Mua xe',house:'Mua nhà',ride:'Đặt xe',upgrade:'Nâng cấp',service:'Bảo dưỡng',attendance:'Điểm danh',deliver:'Tiền chuyến'};
function Row({title,detail,action,disabled,children}){
  const Tag=action?'button':'div';
  return <Tag className="mobile-row" disabled={disabled} onClick={action}><span><b>{title}</b>{detail&&<small>{detail}</small>}</span>{children}{action&&<ChevronRight size={16}/>}</Tag>;
}

export default function CareerPhone({dialog,initial,mission,run,close,openMap,navigate,capture,area}){
  const {profile:p,act,online}=mission.phone;
  const {fleet,prices,unlockXP,homes,base}=market(p);
  const [page,setPage]=useState(initial);
  const [ask,setAsk]=useState(null);
  const [info,setInfo]=useState('');
  const [photo,setPhoto]=useState(null);
  const [reply,setReply]=useState(null);
  const body=useRef();
  const active=p.active,job=active&&offer(p,active.kind);
  const model=fleet.find(v=>v.id===p.vehicle);
  const vehicle=run.car;
  const stopped=Math.abs(vehicle.onFoot?.bike?.speed??vehicle.speed)<.1 && (!vehicle.onFoot||vehicle.careerCycle);
  const {level,left,title}=levelInfo(p.xp);
  const places=run.route.places;
  const homePoint=key=>places.find(v=>v.home===(key==='room'?'tile':key))?.stop;
  const [time,setTime]=useState(Date.now);
  useEffect(()=>{
    dialog.current.showModal();
    const timer=setInterval(()=>setTime(Date.now()),10000);
    return ()=>{clearInterval(timer);capture.current=null};
  },[]);
  useEffect(()=>{body.current.scrollTop=0},[page,ask]);
  useEffect(()=>{
    if(page!=='photo')return;
    const shoot=canvas=>{
      try{setPhoto(canvas.toDataURL('image/jpeg',.93))}
      catch{setInfo('Không thể chụp khung hình này.')}
    };
    capture.current=shoot;
    return ()=>{capture.current=null};
  },[page]);
  const go=dest=>{setPage(dest);setInfo('');setAsk(null)};
  async function submit(action,key){
    const next=await act(action,key);
    if(!next)return;
    if(action==='accept'||action==='ride'){close();return}
    setInfo(action==='order'?'Xe đã về gara. Bạn vẫn lái xe hiện tại.':'Đã bán xe. Tiền đã về ví.');
    setAsk(null);
  }
  const target=mission.target;
  const directions=point=>{close();navigate(point)};
  const home=page==='home';
  const busy=mission.busy;
  return <dialog className="career-phone" ref={dialog} aria-label="Điện thoại" onCancel={e=>{e.preventDefault();if(!busy)close()}}>
    <header>
      {!home&&<button disabled={busy} aria-label="Quay lại" onClick={()=>ask?setAsk(null):go('home')}><ArrowLeft size={18}/></button>}
      <b>{home?'VDO':apps.find(([key])=>key===page)[1]}</b>
      <time>{new Date(time).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Ho_Chi_Minh'})}</time>
      <button disabled={busy} aria-label="Đóng điện thoại" onClick={close}><X size={19}/></button>
    </header>
    <div ref={body} className="mobile-body">
      {mission.error&&<p role="alert">{mission.error}</p>}
      {info&&<p role="status">{info}</p>}
      {ask?<><h3>{ask.title}</h3><p>{ask.detail}</p>
        <button className="mobile-primary" disabled={busy} onClick={()=>submit(ask.action,ask.key)}>{busy?'Đang xử lý…':'Xác nhận'}</button>
        <button className="mobile-back" disabled={busy} onClick={()=>setAsk(null)}>Hủy</button></>:<>
      {(home||page==='wallet')&&<div className="mobile-card"><small>SỐ DƯ · {online?'TÀI KHOẢN':'KHÁCH'}</small><strong>{money(p.balance)}</strong>
        <span>{model.label} · Cấp {level}</span></div>}
      {home&&<>
        <div className="mobile-grid">{apps.map(([key,name,Icon,color])=><button key={key} onClick={()=>go(key)}><span style={{background:color}}><Icon size={24}/></span>{name}</button>)}</div>
        <Row title={job?.title??'Tìm việc quanh đây'} detail={job?mission.label:area} action={()=>go('work')}/>
        <small>Xe tạm dừng khi mở điện thoại. Thời hạn giao hàng vẫn chạy.</small>
      </>}
      {page==='gps'&&<>
        <button className="mobile-primary" onClick={()=>{close();openMap()}}>Mở bản đồ</button>
        {target&&<Row title={mission.label} detail="Điểm nhiệm vụ" action={()=>directions(target)}/>}
        {p.home&&homePoint(p.home)&&<Row title="Về nhà" action={()=>directions(homePoint(p.home))}/>}
        {stations.map(([id,name])=>{
          const point=places.find(v=>v.id==='vdo3:'+id)?.stop;
          return point&&<Row key={id} title={name} action={()=>directions(point)}/>;
        })}
      </>}
      {page==='work'&&(job?<><Row title={job.title} detail={job.from+' → '+job.to+' · '+money(job.reward)}/>
        <Row title={'Dẫn đường · '+mission.label} action={()=>directions(target)}/><Row title={job.customer} detail={job.item} action={()=>go('chat')}/></>:
        run.route.firstSector!==0?<p>Hãy về khu trung tâm để nhận việc.</p>:
        <><PairedJobs profile={p} disabled={mission.busy} accept={key=>setAsk({title:'Nhận hai đơn',detail:key.split(',').map(k=>jobs[k].title).join(' → '),action:'accept',key})}/>
        {Object.keys(jobs).filter(k=>k!=='bus'&&canDrive(p,k)).map(k=>{
          const j=offer(p,k);
          return <Row key={k} title={j.title+' · '+money(j.reward)} detail={j.from+' → '+j.to+' · '+j.metres+' m'} action={()=>setAsk({title:'Nhận việc · '+j.title,detail:j.from+' → '+j.to+' · '+money(j.reward),action:'accept',key:k})}/>;
        })}</>)}
      {page==='ride'&&(active?<p>Hoàn thành chuyến hiện tại trước khi đặt xe.</p>:<>
        <p>Di chuyển nhanh cùng phương tiện đến trạm. Phí mỗi lần {money(rideFare)}.</p>
        {!stopped&&<p>Dừng hẳn trên xe của bạn để đặt chuyến.</p>}
        {p.balance<rideFare&&<p>Ví chưa đủ tiền.</p>}
        {stations.map(([key,name])=><Row key={key} title={name} disabled={!stopped||p.balance<rideFare}
          action={()=>setAsk({title:'Đến '+name,detail:'Trừ '+money(rideFare)+' và chuyển cả xe của bạn đến trạm.',action:'ride',key})}/>)}
      </>)}
      {page==='wallet'&&<><h3>Giao dịch gần đây</h3>
        {(p.transactions??p.history.map(h=>({action:'deliver',amount:h.reward,kind:h.kind}))).map((e,i)=>
          <Row key={e.revision??i} title={labels[e.action]??e.action} detail={companies[e.kind?.split(':')[0]]?.name??jobs[e.kind]?.title??fleet.find(v=>v.id===e.kind)?.label??homes[e.kind]?.label??stations.find(([id])=>id===e.kind)?.[1]}>
            <b className={e.amount>0?'credit':'debit'}>{e.amount>0?'+':'−'}{money(Math.abs(e.amount))}</b></Row>)}
        {!p.transactions?.length&&!p.history.length&&<p>Chưa có giao dịch.</p>}</>}
      {page==='homes'&&<><p>Chọn địa chỉ để dẫn đường. Dừng trước nhà trong lái tự do để mua.</p>
        {p.homes?.map(key=><Row key={key} title={key==='room'?'Phòng trọ':homes[key]?.label} detail={p.estate?.leases?.[key]?'Đang cho thuê':p.home===key?'Điểm xuất phát':'Đã sở hữu'} disabled={!homePoint(key)} action={()=>directions(homePoint(key))}/>)}
        {Object.entries(homes).filter(([key])=>!p.homes?.includes(key)).map(([key,h])=>
          <Row key={key} title={h.label} detail={money(h.price)} disabled={!homePoint(key)} action={()=>directions(homePoint(key))}/>)}</>}
      {page==='cars'&&<><p>{active?'Hoàn thành chuyến để giao dịch.':'Xe mua được gửi về gara. Bán xe dự phòng nhận 60% giá mua.'}</p>
        {fleet.map(v=>{
          const owned=p.owned.includes(v.id),sell=owned&&v.id!==base&&v.id!==p.vehicle;
          const price=prices[v.id]*(sell?.6:1),locked=p.xp<unlockXP[v.id];
          return <Row key={v.id} title={v.label} detail={assigned(p,v.id)?'Đang chạy ca':sell?'Bán · '+money(price):owned?v.id===p.vehicle?'Đang lái':'Xe ban đầu':money(price)+(locked?' · Cần '+unlockXP[v.id]+' XP':p.balance<price?' · Thiếu tiền':'')}
            disabled={assigned(p,v.id)||!!active||(!sell&&(owned||locked||p.balance<price))}
            action={()=>setAsk({title:(sell?'Bán ':'Mua ')+v.label,detail:money(price)+(sell?' · Mất các nâng cấp và tùy chỉnh.':' · Giao về gara.'),action:sell?'sell':'order',key:v.id})}/>;
        })}</>}
      {page==='chat'&&<>{job?<><h3>{job.customer}</h3><p className="bubble">Mình hẹn ở {mission.label} nhé. {job.item}.</p>
        {reply&&<><p className="bubble sent">{reply}</p><p className="bubble">{reply.startsWith('Cho')?'Điểm hẹn là '+mission.label+'. Mình đã gửi vị trí qua GPS.':'Được rồi, mình sẽ chờ bạn.'}</p></>}
        {['Mình đang đến','Cho mình xin vị trí'].map(text=><button className="mobile-back" key={text} onClick={()=>setReply(text)}>{text}</button>)}
        <Row title="Mở vị trí trên GPS" action={()=>directions(target)}/></>:<p>Nhận việc để nhắn với khách trong game.</p>}
        {p.history.slice(0,4).map(h=><Row key={h.id} title={jobs[h.kind]?.title??'Chuyến cũ'} detail={'Đã thanh toán '+money(h.reward)}/>)}</>}
      {page==='photo'&&<>{photo?<><img src={photo} alt="Ảnh khung cảnh hiện tại"/><a className="mobile-primary" href={photo} download={'VDO-'+time+'.jpg'}> <Download size={17}/> Lưu ảnh JPG</a></>:<p>Đang chụp…</p>}<p>Ảnh dùng góc nhìn hiện tại và ẩn bảng điều khiển.</p></>}
      {page==='me'&&<><h3>{title} · Cấp {level}</h3><progress max={100} value={100-left}/><p>{p.xp} XP · Còn {left} XP để lên cấp</p>
        <Row title="Phương tiện" detail={model.label+' · '+p.owned.length+' xe'} action={()=>go('cars')}/>
        <Row title="Nơi ở" detail={p.home==='room'?'Phòng trọ':homes[p.home]?.label??'Chưa đặt điểm xuất phát'} action={()=>go('homes')}/>
        <Row title="Điểm danh" detail={(p.attendance?.total??0)+' lần nhận quà'}/></>}
      </>}
    </div>
    <button className="mobile-home" aria-label="Màn hình chính" disabled={busy} onClick={()=>home?close():go('home')}/>
  </dialog>;
}
