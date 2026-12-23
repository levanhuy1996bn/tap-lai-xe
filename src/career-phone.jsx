import World82 from './world82.jsx';
import {TourPlanner} from './tour-planner.jsx';
import {health} from './game/hospital.js';
import Bank,{Reminder} from './bank.jsx';
import Mill from './mill.jsx';
import Village from './village.jsx';
import Property from './property.jsx';
import Household from './household.jsx';
import Academy from './academy.jsx';
import Hospital from './hospital.jsx';
import RailBoard from './rail-board.jsx';
import {ClimatePanel} from './climate.jsx';
import {quays} from './game/river-bus.js';
import {ServiceBoard} from './service-board.jsx';
import {TaxiForm} from './taxi-pickup.jsx';
import {CityTrips} from './city-trips.jsx';
import {keepsakes,hasKeepsake} from './game/night-market.js';
import Souvenirs from './travel-album.jsx';
import {journal} from './game/parish-journal.js';
import {goods as parishGoods} from './game/gift-shop.js';
import {parishPlan as giftParishes} from './game/parish-plan.js';
import {auctionLabels,dealerPrice} from './game/auction.js';
import {RegularCalls} from './regulars.jsx';
import {floors,occupied,parkingFee} from './game/smart-parking.js';
import {personal} from './game/cloud.js';
import {fold} from './game/journeys.js';
import {deductions,licencePoints,findPicture,pictures} from './game/traffic-records.js';
import {supplies,effectSeconds} from './game/supplies.js';
import {closestDealer} from './game/dealer.js';
import {rentalSlot,assigned,companies,drivers} from './game/business.js';
import React,{useEffect,useRef,useState} from 'react';
import {Music2,ShieldCheck,Backpack,ContactRound,CloudSun,LifeBuoy,ArrowLeft,MapPinned,BriefcaseBusiness,CarTaxiFront,Landmark,House,CarFront,MessagesSquare,Camera,UserRound,X,ChevronRight,Download} from 'lucide-react';
import {appointmentLabel,passengerReview} from './game/passenger-service.js';
import {PairedJobs} from './paired-jobs.jsx';
import {taxiRequest,canDrive,offer,levelInfo,market,money,stations,rideFare,jobs} from './game/career.js';
import './phone.css';

import {DAT_WEATHER,datDayPart,datHour} from './dat-clock.js';
const Friends=React.lazy(()=>import('./friends.jsx'));
const tips={
  clear:'Tầm nhìn tốt. Chú ý giới hạn tốc độ từng khu vực.',
  fog:'Tầm nhìn hạn chế. Bật đèn và giữ khoảng cách.',
  rain:'Mặt đường ướt. Bật gạt mưa và phanh sớm.',
  snow:'Độ bám thấp. Giảm tốc, tránh đánh lái đột ngột.'
};
const apps=[
  ['receipts','Hóa đơn',Landmark,'#985335'],
  ['music','Nhạc trên xe',Music2,'#a74965'],['remote','Chìa khóa',CarFront,'#246f65'],
  ['cab','Gọi taxi',CarTaxiFront,'#006b65'],['trips','Chuyến đi',Backpack,'#157c76'],['gps','GPS',MapPinned,'#287363'],['work','Việc làm',BriefcaseBusiness,'#ba5d36'],['ride','Đặt xe',CarTaxiFront,'#98630a'],
  ['bag','Túi đồ',Backpack,'#7e5036'],['taximeter','Nhận khách',CarTaxiFront,'#187463'],
  ['wallet','Ngân hàng',Landmark,'#35649c'],['homes','Nhà đất',House,'#87538c'],['cars','Chợ xe',CarFront,'#39565e'],
  ['world82','Chợ liên vùng',House,'#15635a'],['vntrip','Xuyên Việt',Backpack,'#11675a'],['factory','Nhà máy',House,'#9c581b'],['village','Đồng Nam',House,'#367052'],['household','Gia đình',ContactRound,'#a14e45'],['academy','Học tập',Backpack,'#225674'],['hospital','Bệnh viện',LifeBuoy,'#11766e'],['rail','Đường sắt',MapPinned,'#31506f'],['contacts','Danh bạ',ContactRound,'#397674'],['weather','Thời tiết',CloudSun,'#256593'],['rescue','Cứu hộ',LifeBuoy,'#ae4437'],
  ['traffic','Giao thông',ShieldCheck,'#235078'],['chat','Tin nhắn',MessagesSquare,'#308454'],['photo','Máy ảnh',Camera,'#454552'],['me','Hồ sơ',UserRound,'#994258']
];
import {reputation,offences,sides,assistance} from './game/road-care.js';
import {garageStop} from './game/garage-lot.js';
import {recordWear as wearAtStop} from './game/garage.js';
const giftLabels=Object.fromEntries(giftParishes.flatMap(site=>parishGoods.map(item=>
  [site.id+':'+item.id,item.name+' · '+site.name])));
const labels={world82:'Chợ liên vùng',vntrip:'Xuyên Việt',bank:'Ngân hàng',factory:'Nhà máy',village:'Đồng Nam',property:'Nhà đất',household:'Quỹ sinh hoạt',academy:'Học tập',hospital:'Hòa An',work_shift:'Lương ca làm',resort:'Ẩm thực & lưu trú Hồ Sen',gift:'Mua quà lưu niệm',...auctionLabels,branch:'Mở chi nhánh',brand:'Tên và logo công ty',rent_out:"Cho thuê xe",rent_return:"Lãi cho thuê xe",parking_start:'Lấy vé đỗ xe',parking_pay:'Phí đỗ xe',toll:'Phí cao tốc Hồ Sen',ferry:'Vé phà Hồ Sen',fleetcare:'Bảo dưỡng xe dự phòng',market_buy:'Mua xe từ người chơi',market_sale:'Bán xe cho người chơi',plot:'Mua đất',build:'Xây nhà',expand:'Mở rộng gara',recruit:'Tuyển tài xế',payout:'Lãi vận tải',tow:'Kéo xe về gara',roadfix:'Sửa lưu động',fine:'Nộp phạt',fuel:'Nạp tại trạm',insure:'Bảo hiểm',plate:'Đăng ký biển số',supply:'Mua đồ ăn, nước uống',freight:'Giao hàng nhóm',trade:'Mua bán xe với bạn',invest:'Vốn mở cơ sở',settle:'Lãi kinh doanh',collect:'Tiền thuê nhà',furnish:'Nội thất',buy:'Mua xe',sell:'Bán xe',order:'Mua xe',house:'Mua nhà',ride:'Đặt xe',upgrade:'Nâng cấp',service:'Bảo dưỡng',attendance:'Điểm danh',deliver:'Tiền chuyến'};
function ParishJournal(){
  const [id,select]=useState(giftParishes[0].id);
  const rows=journal(id);
  return <details>
    <summary>Nhật ký giáo xứ</summary>
    <select aria-label="Giáo xứ" value={id} onChange={e=>select(e.target.value)}>
      {giftParishes.map(site=><option key={site.id} value={site.id}>{site.name}</option>)}
    </select>
    <p>Hang đá Đức Mẹ ở giữa sân sau nhà thờ. Nhật ký giữ 200 lần gần nhất trên máy, theo giờ game.</p>
    {!rows.length&&<p>Chưa có hoạt động tại giáo xứ này.</p>}
    {rows.map(({at,kind,title},i)=><Row key={i} title={({event:'Sinh hoạt cộng đoàn',light:'Thắp nến',mass:'Dự Thánh lễ',passion:'Nghi thức Thương Khó'})[kind]}
      detail={[new Date(at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}),title].filter(Boolean).join(' · ')}/>)}
  </details>;
}
function Row({title,detail,action,disabled,children}){
  const Tag=action?'button':'div';
  return <Tag className="mobile-row" disabled={disabled} onClick={action}><span><b>{title}</b>{detail&&<small>{detail}</small>}</span>{children}{action&&<ChevronRight size={16}/>}</Tag>;
}

function AppGrid({go}){
  const key=personal('vdo:phone-pins:1');
  const [pins,setPins]=useState(()=>{
    try{
      const list=JSON.parse(localStorage.getItem(key));
      return [...new Set(list.filter(id=>apps.some(([k])=>id===k)))].slice(0,4);
    }catch{return []}
  });
  const [editing,edit]=useState(false),[query,search]=useState(''),[error,warn]=useState('');
  const order=id=>pins.includes(id)?pins.indexOf(id):4;
  const shown=apps.filter(([,name])=>fold(name).includes(fold(query))).sort(([a],[b])=>order(a)-order(b));
  function pin(id){
    const next=pins.includes(id)?pins.filter(k=>k!==id):[...pins,id];
    if(next.length>4)return warn('Bỏ ghim một mục trước khi thêm.');
    try{localStorage.setItem(key,JSON.stringify(next));setPins(next);warn('')}
    catch{warn('Không lưu được trên máy.')}
  }
  return <div className="phone-launcher">
    <div className="phone-search"><input type="search" aria-label="Tìm ứng dụng" placeholder="Tìm ứng dụng" value={query} onChange={e=>search(e.target.value)}/>
      <button onClick={()=>{edit(!editing);warn('');search('')}}>{editing?'Xong':'Ghim'}</button></div>
    {editing&&<small>{error||'Chạm để ghim hoặc bỏ ghim · '+pins.length+'/4'}</small>}
    {!shown.length&&<small>Không có ứng dụng phù hợp.</small>}
    <div className="mobile-grid">{shown.map(([id,name,Icon,color])=><button key={id} aria-label={name}
      aria-pressed={editing?pins.includes(id):undefined} onClick={()=>editing?pin(id):go(id)}>
      <span style={{background:color}}><Icon size={24}/>{pins.includes(id)&&<i aria-hidden="true">★</i>}</span>{name}</button>)}</div>
  </div>;
}

function TicketPicture({ticket,rows}){
  const entry=findPicture(ticket,rows);
  if(!entry)return <small>Không có ảnh trong phiên này.</small>;
  return <div className="traffic-proof">
    <small>{entry.method} · {entry.speed} km/h · Giới hạn {entry.limit} km/h
      {entry.kg>0?' · '+entry.kg+' kg':''} · Vị trí ({entry.x}, {entry.z})</small>
    {typeof entry.image==='string'&&entry.image.startsWith('data:image/jpeg;base64,')&&<img loading="lazy" src={entry.image} alt="Góc nhìn khi ghi nhận vi phạm"/>}
  </div>;
}

export default function CareerPhone({climateModel,openMusic,remote,startPhoto,dialog,initial,mission,run,close,openMap,navigate,capture,area,setTakingPhoto,weather,rescue}){
  const {profile:p,act,online}=mission.phone;
  const {fleet,prices,unlockXP,homes,base}=market(p);
  const [stack,setStack]=useState(['hail','northcab'].includes(initial)?['home','cab']:initial==='counter'?['home','trips']:initial==='home'?['home']:['home',initial]);
  const page=stack.at(-1);
  const hour=datHour(run.car);
  const sky=climateModel?.active.kind==='cloud'?{label:'Nhiều mây'}:DAT_WEATHER[weather]??DAT_WEATHER.clear;
  const [delay,setDelay]=useState(0);
  const [request,rotateRequest]=useState(0);
  const [listening,listen]=useState(false);
  const [waitUntil,wait]=useState(0);
  useEffect(()=>{
    if(!waitUntil)return;
    const timer=setTimeout(()=>wait(0),Math.max(0,waitUntil-Date.now()));
    return ()=>clearTimeout(timer);
  },[waitUntil]);
  const [ask,setAsk]=useState(null);
  const [info,setInfo]=useState('');
  const [photo,setPhoto]=useState(null);
  const [reply,setReply]=useState(null);
  const body=useRef(),submitting=useRef(false);
  useEffect(()=>{
    const el=dialog.current,v=window.visualViewport;
    if(!v||!matchMedia('(pointer:coarse)').matches)return;
    const fit=()=>{
      el.style.setProperty('--keyboard-height',v.height+'px');
      el.style.setProperty('--screen-top',v.offsetTop+'px');
      if(el.contains(document.activeElement)&&document.activeElement.matches('input,textarea'))
        document.activeElement.scrollIntoView({block:'nearest'});
    };
    fit();v.addEventListener('resize',fit);v.addEventListener('scroll',fit);
    return ()=>{v.removeEventListener('resize',fit);v.removeEventListener('scroll',fit)};
  },[]);
  const active=p.active,job=active&&offer(p,active.kind);
  const model=fleet.find(v=>v.id===p.vehicle)??{label:'Đi bộ'};
  const vehicle=run.car;
  const ticket=p.road?.parking;
  const parkingRows=<>
    {vehicle.onFoot&&vehicle.parkedAt&&<Row title="Tìm xe của tôi" detail={vehicle.parkedAt.label+' · '+Math.ceil(Math.hypot(vehicle.onFoot.x-vehicle.parkedAt.x,vehicle.onFoot.z-vehicle.parkedAt.z))+' m'} action={()=>directions(vehicle.parkedAt)}/>}
    {ticket&&<Row title={'Trả vé '+ticket.id+' · '+money(parkingFee(ticket))}
      detail={p.balance<parkingFee(ticket)?'Chưa đủ tiền':'Từ '+new Date(ticket.start).toLocaleTimeString('vi-VN')+' · Tối đa 5.000 ₫'}
      disabled={mission.busy||p.balance<parkingFee(ticket)} action={()=>act('parking_pay',ticket.id)}/>}
  </>;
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
    setPhoto(null);
    setTakingPhoto(true);
    const shoot=canvas=>{
      setTakingPhoto(false);
      try{setPhoto(canvas.toDataURL('image/jpeg',.93))}
      catch{setInfo('Không thể chụp khung hình này.')}
    };
    capture.current=shoot;
    return ()=>{capture.current=null;setTakingPhoto(false)};
  },[page,setTakingPhoto]);
  const go=dest=>{
    if(page==='photo')setPhoto(null);
    setStack(prev=>dest==='home'?['home']:dest==='back'?prev.slice(0,-1):[...prev,dest]);
    setInfo('');setAsk(null);
  };
  const back=()=>ask?setAsk(null):page==='home'?close():go('back');
  async function submit(action,key){
    if(submitting.current||mission.busy)return;
    submitting.current=true;
    let next;
    try{next=await act(action,key)}finally{submitting.current=false}
    if(!next)return;
    if(action==='contract'){setAsk(null);setInfo('Đã ký hợp đồng. Không giới hạn thời gian.');return}
    if(action==='tow')return;
    if(['fine','insure','roadfix'].includes(action)){
      setInfo(labels[action]+' thành công · '+money(p.balance-next.balance));setAsk(null);return;
    }
    if(action==='accept'||action==='ride'||action==='consume'){close();return}
    setInfo(action==='order'?'Xe đã về gara. Bạn vẫn lái xe hiện tại.':'Đã bán xe. Tiền đã về ví.');
    setAsk(null);
  }
  const taxi=!active&&canDrive(p,'taxi')&&run.route.firstSector===0?taxiRequest(p,request):null;
  const demand=taxi?.demand??0;
  const target=mission.target;
  const directions=point=>{close();navigate(point)};
  const home=page==='home';
  const busy=mission.busy;
  const road=p.road??{};
  const covered=road.insured?.[p.vehicle];
  const bankPolicy=p.driver_life?.bank?.cover[0];
  const bankCovered=bankPolicy&&bankPolicy.asset===p.vehicle&&!bankPolicy.bill;
  const due=road.due??[];
  const rows=React.useMemo(()=>page==='traffic'||page==='rescue'?pictures():[],[page,road.tickets]);
  const points=licencePoints(due);
  const total=due.reduce((sum,k)=>sum+offences[k][1],0);
  const wear=covered&&vehicle.damage>0?wearAtStop(p,vehicle):null;
  const incident=(action,title,fee,key=null)=> <Row key={action} title={title}
    detail={money(fee)+(action==='fine'?' · −'+deductions[key]+' điểm':'')+(p.balance<fee?' · Không đủ tiền':'')} disabled={busy||!stopped||p.balance<fee}
    action={()=>setAsk({action,key,title,detail:money(fee)+(action==='tow'?' · Xe kéo sẽ đưa bạn về gara. Thời hạn đơn vẫn chạy.':'')})}/>;
  return <dialog className="career-phone" ref={dialog} aria-label="Điện thoại" onCancel={e=>{e.preventDefault();if(!busy)back()}}>
    <header>
      {!home&&<button disabled={busy} aria-label="Quay lại" onClick={back}><ArrowLeft size={18}/></button>}
      <b>{home?'Việt Nam Life':page==='railcab'?'Taxi ga Bắc Thành':apps.find(([key])=>key===page)[1]}</b>
      <time>{new Date(time).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Ho_Chi_Minh'})}</time>
      <button disabled={busy} aria-label="Đóng điện thoại" onClick={close}><X size={19}/></button>
    </header>
    <div ref={body} className="mobile-body">
      {home&&!ask&&<nav className="phone-fast" aria-label="Truy cập nhanh">
        {[['gps','GPS'],['work','Việc'],['trips','Vé'],['receipts','Hóa đơn'],['bag','Túi']].map(([id,name])=>
          <button key={id} onClick={()=>go(id)} aria-label={'Mở nhanh '+name}>{name}</button>)}
      </nav>}
      {mission.error&&<p role="alert">{mission.error}</p>}
      {info&&<p role="status">{info}</p>}
      {ask?<><h3>{ask.title}</h3><p>{ask.detail}</p>
        <button className="mobile-primary" disabled={busy} onClick={()=>submit(ask.action,ask.key)}>{busy?'Đang xử lý…':'Xác nhận'}</button>
        <button className="mobile-back" disabled={busy} onClick={()=>setAsk(null)}>Hủy</button></>:<>
      {(home||page==='wallet')&&<div className="mobile-card"><small>SỐ DƯ · {online?'TÀI KHOẢN':'KHÁCH'}</small><strong>{money(p.balance)}</strong>
        <span>{model.label} · Cấp {level}</span>
        {home&&<button className="phone-sky" onClick={()=>go('weather')}><CloudSun size={17}/>{sky.label} · {datDayPart(hour)}</button>}</div>}
      {home&&<>
        {health(p,Date.now()).fatigue>=60&&<Row title="Nhân vật đang mệt" detail="Nghỉ 8 giây · Giữ nhiệm vụ đang làm" action={()=>go('hospital')}/>}
        {mission.caller&&<Row title={mission.caller.name+' gọi đặt xe'} detail="Xem cuộc gọi trong Danh bạ" action={()=>go('contacts')}/>}
        <Reminder p={p} online={online}/><AppGrid go={id=>id==='music'?openMusic():go(id)}/>
        <Row title={job?.title??'Tìm việc quanh đây'} detail={job?mission.label:area} action={()=>go('work')}/>
        <small>Xe tạm dừng khi mở điện thoại. Thời hạn giao hàng vẫn chạy.</small>
      </>}
      {page==='remote'&&<>{parkingRows}{remote}</>}
      {page==='world82'&&<World82 owner={mission.phone.albumOwner}/>}
      {page==='vntrip'&&<TourPlanner {...{p,act,busy}} owner={mission.phone.albumOwner}/>}
      {page==='factory'&&<Mill car={run.car} {...{p,act,busy,directions}} route={run.route}/>}
      {page==='village'&&<Village {...{p,act,busy,directions,weather}} hour={hour} seasonOverride={online?undefined:vehicle.climate?.season}/>}
      {page==='household'&&<Household initial={initial==='household'?vehicle.greeting:0} profile={p} act={act} busy={busy} route={run.route} navigate={directions}/>}
      {page==='contacts'&&<Row title="Cư dân An Bình" detail="Bạn bè, gia đình và lịch hẹn" action={()=>go('household')}/>}
      {page==='academy'&&<Academy profile={p} act={act} busy={busy} route={run.route} navigate={directions} work={()=>go('work')}/>}
      {page==='hospital'&&<Hospital profile={p} {...{act,busy}} site={run.route.cityLots?.find(l=>l.type==='hospital')} navigate={directions}/>}
      {page==='rail'&&<RailBoard owner={mission.phone.albumOwner} enterHall={initial==='rail'} profile={p} act={act} busy={busy} online={online} taxi={()=>go('railcab')} car={vehicle} site={!active&&run.route.railway?.find(p=>p.id==='rail-0')} navigate={directions}/>}
      {page==='weather'&&<>
        <div className="mobile-card"><small>THỜI TIẾT TRONG GAME</small>
          <strong><CloudSun size={24}/> {sky.label}</strong>
          <span>{area} · {datDayPart(hour)} · {String(Math.floor(hour)).padStart(2,'0')}:{String(Math.floor(hour%1*60)).padStart(2,'0')}</span>
        </div>
        <ClimatePanel model={climateModel}/>
        <p>{tips[weather]??tips.clear}</p>
        <Row title="Xem bản đồ" action={()=>{close();openMap()}}/>
      </>}
      {(page==='contacts'||page==='taximeter')&&!active&&run.route.firstSector===0&&
        <RegularCalls profile={p} disabled={busy} accept={key=>submit('accept',key)}/>}
      {page==='contacts'&&!Object.keys(p.driver_life?.regulars??{}).length&&<p>Hoàn thành chuyến taxi hoặc xe ôm đầu tiên để có khách quen.</p>}
      {page==='contacts'&&(online?<React.Suspense fallback={<p>Đang mở danh bạ…</p>}><Friends compact/></React.Suspense>:
        <p>Đăng nhập để thêm bạn bằng mã và nhắn tin riêng. Khi có đơn, bạn vẫn có thể nhắn khách trong mục Tin nhắn.</p>)}
      {(page==='traffic'||page==='rescue')&&<>
        {page==='traffic'&&<>
          <div className="mobile-card">
            <small>BẰNG LÁI TRONG GAME</small>
            <strong>{points}/12 điểm</strong>
            <meter aria-label="Điểm bằng lái" min="0" max="12" low="4" high="8" optimum="12" value={points}/>
            <span>{due.length} biên bản chưa nộp · {money(total)}</span>
          </div>
          <p>Điểm bị trừ khi còn biên bản chưa nộp và được tính lại sau khi thanh toán. Không khóa xe khi hết điểm.</p>
          {vehicle.freight&&<Row title={'Tải hàng · '+vehicle.freight.kg+' kg'}
            detail={vehicle.freight.limit?'Tối đa '+vehicle.freight.limit+' km/h hoặc thấp hơn theo biển báo':'Theo giới hạn trên đường'}/>}
          <Row title={bankCovered?'Bảo hiểm An Bình':covered?'Đã bảo hiểm':'Chưa bảo hiểm'} detail="Xem bảo hiểm và sửa xe" action={()=>go('rescue')}/>
        </>}
        <h3>Uy tín · {reputation(p)}/100</h3>
        <p>Khách VIP cần 80 điểm. Mỗi biên bản chưa nộp trừ 10 điểm. Dừng xe để thanh toán.</p>
        {!(road.due?.length)&&<p>Không có biên bản tồn đọng.</p>}
        {road.due?.map((key,i)=><div key={i}>{incident('fine',offences[key][0],offences[key][1],key)}</div>)}
        {!!road.paid?.length&&<details><summary>Đã nộp gần đây</summary>{road.paid.map((k,i)=><p key={i}>{offences[k][0]} · {money(offences[k][1])}</p>)}</details>}
        {!!road.tickets?.length&&<details><summary>Lịch sử vi phạm · {road.tickets.length}</summary>
          <small>Giữ tối đa 10 ảnh trên tab này. Đóng tab sẽ mất ảnh.</small>
          {road.tickets.map(({key,at,vehicle,paid},i)=><div className="ticket-entry" key={at+'-'+i}>
            <strong>{offences[key]?.[0]} · {money(offences[key]?.[1]??0)}</strong><br/>
            {new Date(Number(at)).toLocaleString('vi-VN')} · {fleet.find(v=>v.id===vehicle)?.label??vehicle} · {paid?'Đã nộp':'Chưa nộp'}
            <TicketPicture rows={rows} ticket={road.tickets[i]}/>
          </div>)}
        </details>}
      </>}
      {page==='rescue'&&<>
        <button onClick={()=>go('hospital')}>Cấp cứu · Hòa An</button>
        <h3>{model.label}</h3>
        {!vehicle.careerCycle&&<>
          <p>Hư hỏng {Math.ceil(vehicle.damage)}% · {bankCovered?'Bảo hiểm An Bình':covered?'Đã bảo hiểm':'Chưa bảo hiểm'}</p>
          {bankCovered?<p>Trả tiền sửa rồi đính kèm hóa đơn tại Ngân hàng → Bảo hiểm. Phí điều xe không được bồi thường.</p>:<p>Bảo hiểm giảm 75% tiền sửa cho một lần gọi cứu hộ, chưa gồm phí điều xe. Mua khi xe nguyên vẹn.</p>}
          {wear&&<p>Bảo hiểm chi trả {money(assistance({...wear,road:{...road,insured:{}}},false)-assistance(wear,false))} nếu sửa ngay.</p>}
          {!covered&&!bankCovered&&!vehicle.damage&&incident('insure','Mua bảo hiểm',25000)}
          {vehicle.damage>0&&['roadfix','tow'].map(a=>incident(a,labels[a],assistance(wearAtStop(p,vehicle),a==='tow')))}
          {!!road.crashes?.length&&<details><summary>Va chạm mạnh gần đây</summary><p>{road.crashes.map(k=>sides[k]).join(' · ')}</p></details>}
        </>}
        <p>Về gara để bảo dưỡng, nạp năng lượng hoặc sử dụng cứu hộ khi xe không thể chạy.</p>
        {['garage','energy'].map(kind=>{
          const point=places.filter(v=>v.kind===kind&&v.stop).sort((a,b)=>Math.hypot(a.stop.x-vehicle.x,a.stop.z-vehicle.z)-Math.hypot(b.stop.x-vehicle.x,b.stop.z-vehicle.z))[0];
          return point&&<Row key={kind} title={kind==='garage'?'GPS tới xưởng gần nhất':'GPS tới trạm năng lượng'}
            detail={point.label+' · '+Math.round(Math.hypot(point.stop.x-vehicle.x,point.stop.z-vehicle.z))+' m đường thẳng'} action={()=>directions(point.stop)}/>;
        })}
        {!stopped&&<p>Lên xe và dừng hẳn để về gara.</p>}
        <button className="mobile-primary" disabled={busy||!!active} onClick={()=>directions(garageStop)}>GPS đến gara</button>
      </>}
      {page==='gps'&&<>
        {run.route.containerYard&&<Row title={run.route.containerYard.label} detail="Đường xe tải · Ô vàng giữa hai dãy container" action={()=>directions(run.route.containerYard.stop)}/>}
        {run.route.ports?.map(q=><Row key={q.id} title={q.label} detail="Dừng xe lấy vé · Đi bộ nhận ca lái phà, tàu hàng" action={()=>directions(q.stop)}/>)}
        {run.route.landings&&quays.map(q=><Row key={q.id} title={q.label} detail={'Từ đường vòng đi về hạ lưu '+(q.z-498)+' m, sát bờ sông'} action={()=>directions(q.stop)}/>)}
        {run.route.landings?.map(l=><Row key={l.id} title={l.label} detail="Đò đi bộ · Dừng ở đường vòng, đi bộ ra bến" action={()=>directions(l.stop)}/>)}
        {run.route.cityLots?.filter(l=>l.north).map(l=><Row key={l.id} title={l.label} detail="Siêu thị · Thu ngân · 9–22h" action={()=>directions(l.stop)}/>)}
        {parkingRows}
        {floors.map(f=>{
          const place=run.route.district?.find(d=>d.icon===f.id);
          return place&&<Row key={f.id} title={'Hồ Sen · '+place.label}
            detail={'Còn '+(f.bays.length-occupied(f,vehicle).length)+' ô · Dừng gọn trong ô để lấy vé'}
            action={()=>directions(place.stop)}/>;
        })}
        <button className="mobile-primary" onClick={()=>{close();openMap()}}>Mở bản đồ</button>
        {target&&<Row title={mission.label} detail="Điểm nhiệm vụ" action={()=>directions(target)}/>}
        {p.home&&homePoint(p.home)&&<Row title="Về nhà" action={()=>directions(homePoint(p.home))}/>}
        {stations.map(([id,name])=>{
          const point=places.find(v=>v.id==='vdo3:'+id)?.stop;
          return point&&<Row key={id} title={name} action={()=>directions(point)}/>;
        })}
      </>}
      {page==='bag'&&<>
        <ParishJournal/>
        {p.driver_life?.gifts&&<>
          <h3>Kỷ vật giáo xứ · {Object.keys(p.driver_life.gifts).length}/{Object.keys(giftLabels).length}</h3>
          {Object.keys(p.driver_life.gifts).map(key=><Row key={key} title={giftLabels[key]}/>)}
        </>}
        <p>Ghé Vòm Lá, chợ hoặc phố đi bộ để mua đồ. Dùng tùy thích khi dừng xe.</p>
        {Object.entries(supplies).map(([id,item])=>{
          const left=effectSeconds(vehicle,id);
          const stock=p.supplies?.[id]??0;
          const walking=vehicle.onFoot&&!vehicle.onFoot.bike&&!vehicle.onFoot.carrying;
          return <Row key={id} title={item.label+' × '+stock}
            detail={left?'Còn '+left+' giây':id==='milkTea'&&!walking?'Xuống xe để dùng':item.effect}
            disabled={busy||!stock||left>0||(!walking&&!stopped)||id==='milkTea'&&!walking}
            action={()=>setAsk({title:'Dùng '+item.label+'?',detail:item.effect,action:'consume',key:id})}/>;
        })}
      </>}
      {page==='taximeter'&&(active?<Row title={job.title} detail={active.status==='accepted'&&active.pickupAt?'Hẹn đón '+appointmentLabel(active.pickupAt):'Đang có chuyến'} action={()=>go('work')}/>:
        !taxi?<p>Cần 50 XP, phương tiện chở khách phù hợp và đang ở khu trung tâm.</p>:<>
          <button className="mobile-primary" aria-pressed={listening} onClick={()=>listen(!listening)}>
            {listening?'Tắt nhận khách':'Bật nhận khách'}</button>
          <p>Phụ phí 20.000 ₫ từ 6–9h và 16–19h theo giờ Việt Nam lúc nhận chuyến. Khách đánh giá 5 sao boa thêm 15.000 ₫.</p>
          {listening&&(waitUntil?<p role="status">Đang tìm khách…</p>:<>
            <Row title={taxi.customer+' · '+taxi.title} detail={taxi.npc.role+' · '+taxi.from+' → '+taxi.to+' · '+taxi.metres+' m'}/>
            <small>6–18h đến kho, cảng +35.000 ₫ · 18–6h đến quán mái ngói +45.000 ₫. Chốt lúc nhận theo giờ Việt Nam.</small>
            <Row title={money(taxi.quoted)} detail={'Khu vực '+money(demand)+' · Cao điểm '+money(taxi.surcharge-demand)}/>
            <div className="taxi-times" role="group" aria-label="Giờ đón khách">
              {[0,60,180].map(seconds=><button key={seconds} aria-pressed={delay===seconds}
                onClick={()=>setDelay(seconds)}>{seconds?'Sau '+seconds/60+' phút':'Đón ngay'}</button>)}
            </div>
            {delay>0&&<small>Hẹn theo thời gian thực từ lúc nhận. Có thể đến sớm và chờ. Đồng hồ chuyến chạy khi khách lên xe.</small>}
            <button className="mobile-primary" disabled={busy} onClick={()=>submit('accept',delay?'taxi:'+request+':'+delay:request?'taxi:'+request:'taxi')}>{delay?'Xác nhận lịch đón':'Nhận chuyến'}</button>
            <button className="mobile-back" disabled={busy} onClick={()=>{rotateRequest((request+1)%7);wait(Date.now()+4000)}}>Từ chối</button>
          </>)}
        </>)}
      {page==='work'&&!p.driver_life?.work?.shift&&<Row title={'Hợp đồng 5 chuyến · '+(p.driver_life?.contract??0)+'/5'}
        detail={p.driver_life?.contract!=null?'Đã ký · Thưởng 100.000 ₫ khi đủ 5 chuyến':'Thưởng 100.000 ₫ · Không giới hạn thời gian'}
        action={active||p.driver_life?.contract!=null?null:()=>setAsk({action:'contract',key:'five',title:'Ký hợp đồng 5 chuyến?',detail:'Mỗi đơn hoàn thành được tính một lần. Hủy chuyến không mất tiến độ.'})}/>}
      {page==='work'&&(job?<><Row title={job.title} detail={job.from+' → '+job.to+' · '+money(job.quoted)}/>
        <Row title={'Dẫn đường · '+mission.label} action={()=>directions(target)}/><Row title={job.customer} detail={job.item} action={()=>go('chat')}/></>:
        <><ServiceBoard openBusiness={kind=>{close();mission.phone.openBusiness(kind)}} camera={{capture,setTakingPhoto,owner:mission.phone.albumOwner}} profile={p} act={act} busy={busy} central={run.route.firstSector===0} model={model}
          accept={(key,j)=>setAsk({title:'Nhận việc · '+j.title,detail:j.from+' → '+j.to+' · '+money(j.quoted),action:'accept',key})}/>
        {p.vehicle&&!p.driver_life?.work?.shift&&run.route.firstSector===0&&<PairedJobs profile={p} disabled={mission.busy} accept={key=>setAsk({title:'Nhận tuyến '+key.split(',').length+' đơn',detail:key.split(',').map(k=>jobs[k].title).join(' → '),action:'accept',key})}/>}</>)}
      {(page==='cab'||page==='railcab')&&<TaxiForm rail={page==='railcab'} north={initial==='northcab'} run={run} profile={p} wave={initial==='hail'} close={close} directions={directions}/>}
      {page==='trips'&&<CityTrips owner={mission.phone.albumOwner} profile={p} car={run.car} act={act} busy={busy}
        directions={directions} close={close} counter={initial==='counter'}/>}
      {page==='ride'&&(active?<p>Hoàn thành chuyến hiện tại trước khi đặt xe.</p>:<>
        <p>Di chuyển nhanh cùng phương tiện đến trạm. Phí mỗi lần {money(rideFare)}.</p>
        {!stopped&&<p>Dừng hẳn trên xe của bạn để đặt chuyến.</p>}
        {p.balance<rideFare&&<p>Ví chưa đủ tiền.</p>}
        {stations.map(([key,name])=><Row key={key} title={name} disabled={!stopped||p.balance<rideFare}
          action={()=>setAsk({title:'Đến '+name,detail:'Trừ '+money(rideFare)+' và chuyển cả xe của bạn đến trạm.',action:'ride',key})}/>)}
      </>)}
      {(page==='wallet'||page==='receipts')&&<>{page==='wallet'&&<Bank {...{p,act,busy,online,directions,vehicle}} status={mission.phone.bankStatus} verify={mission.phone.verifyBank}/>}<h3>Giao dịch gần đây</h3>
        {(p.transactions??p.history.map(h=>({action:'deliver',amount:h.reward,kind:h.kind}))).map((e,i)=>
          <Row key={e.revision??i} title={labels[e.action]??e.action} detail={e.action==='gift'?giftLabels[e.kind]:['recruit','payout'].includes(e.action)?drivers[e.kind?.replace('fleet_','').split(':')[0]]?.name:e.action==='plate'?e.kind:companies[e.kind?.split(':')[0]]?.name??jobs[e.kind]?.title??fleet.find(v=>v.id===e.kind?.split(':')[0])?.label??homes[e.kind?.split(':')[0]]?.label??stations.find(([id])=>id===e.kind)?.[1]}>
            <b className={e.amount>0?'credit':'debit'}>{e.amount>0?'+':'−'}{money(Math.abs(e.amount))}</b></Row>)}
        {!p.transactions?.length&&!p.history.length&&<p>Chưa có giao dịch.</p>}</>}
      {page==='homes'&&<><Property profile={p} route={run.route} car={run.car} act={act} busy={busy} gps={k=>directions(homePoint(k))}/><p>Chọn địa chỉ để dẫn đường. Dừng trước nhà trong lái tự do để mua.</p>
        {p.homes?.map(key=><Row key={key} title={key==='room'?'Phòng trọ':homes[key]?.label} detail={p.estate?.leases?.[key]?'Đang cho thuê':p.home===key?'Điểm xuất phát':'Đã sở hữu'} disabled={!homePoint(key)} action={()=>directions(homePoint(key))}/>)}
        {Object.entries(homes).filter(([key])=>!p.homes?.includes(key)).map(([key,h])=>
          <Row key={key} title={(h.land?'Đất ':'')+h.label} detail={p.estate?.plots?.[key]==='land'?'Đã mua · Xây tại bảng việc':money(h.land??h.price)} disabled={!homePoint(key)} action={()=>directions(homePoint(key))}/>)}</>}
      {page==='cars'&&<><h3>Đại lý</h3><p>{active?'Hoàn thành chuyến để giao dịch.':'Đến showroom để mua xe. Đại lý trả 60% giá mới, hoặc 76% cho xe đấu giá đã phục chế.'}</p>
        {fleet.map(v=>{
          const owned=p.owned.includes(v.id),sell=owned&&v.id!==base&&v.id!==p.vehicle;
          const price=sell?dealerPrice(prices[v.id],p.garage?.[v.id]):prices[v.id],locked=p.xp<unlockXP[v.id];
          if(!owned)return <Row key={v.id} title={v.label} detail={money(price)+' · GPS đến showroom'} disabled={!!active}
            action={()=>directions(closestDealer(run.route,run.car).stop)}/>;
          return <Row key={v.id} title={v.label} detail={p.business?.[rentalSlot(v.id)]?.shift?'Đang cho thuê':assigned(p,v.id)?'Đang chạy ca':sell?'Bán · '+money(price):owned?v.id===p.vehicle?'Đang lái':'Xe ban đầu':money(price)+(locked?' · Cần '+unlockXP[v.id]+' XP':p.balance<price?' · Thiếu tiền':'')}
            disabled={assigned(p,v.id)||!!active||(!sell&&(owned||locked||p.balance<price))}
            action={()=>setAsk({title:(sell?'Bán ':'Mua ')+v.label,detail:money(price)+(sell?' · Mất các nâng cấp và tùy chỉnh.':' · Giao về gara.'),action:sell?'sell':'order',key:v.id})}/>;
        })}</>}
      {page==='chat'&&<><Row title="Tin nhắn bạn bè" detail="Mở danh bạ" action={()=>go('contacts')}/>{job?<><h3>{job.customer}</h3>
        {job.npc&&<><small>{job.npc.role} · {job.npc.address} · Thân thiết {job.npc.trust}/5</small>
          {active.reply&&<p className="bubble">{active.reply==='chat'?job.npc.story:'Mình nghỉ một lát, tới nơi gọi mình nhé!'}</p>}</>}
        <p className="bubble">Mình hẹn ở {mission.label} nhé. {job.item}.</p>
        {reply&&<><p className="bubble sent">{reply}</p><p className="bubble">{reply.startsWith('Cho')?'Điểm hẹn là '+mission.label+'. Mình đã gửi vị trí qua GPS.':'Được rồi, mình sẽ chờ bạn.'}</p></>}
        {['Mình đang đến','Cho mình xin vị trí'].map(text=><button className="mobile-back" key={text} onClick={()=>setReply(text)}>{text}</button>)}
        <Row title="Mở vị trí trên GPS" action={()=>directions(target)}/></>:<p>Nhận việc để nhắn với khách trong game.</p>}
        {p.history.slice(0,4).map(h=><Row key={h.id} title={jobs[h.kind]?.title??'Chuyến cũ'} detail={'Đã thanh toán '+money(h.reward)+(h.stars?' · '+h.stars+'/5 ★ '+passengerReview(h.review):'')}/>)}</>}
      {page==='photo'&&<><Souvenirs car={run.car} owner={mission.phone.albumOwner} photo={photo}/><button className="mobile-primary" disabled={!photo} onClick={startPhoto}>Chụp ảnh điện ảnh</button>{photo?<><img src={photo} alt="Ảnh khung cảnh hiện tại"/><a className="mobile-primary" href={photo} download={'The-Gioi-Tai-Xe-'+time+'.jpg'}> <Download size={17}/> Lưu ảnh JPG</a></>:<p>Đang chụp…</p>}<p>Ảnh dùng góc nhìn hiện tại và ẩn bảng điều khiển.</p></>}
      {page==='me'&&<><h3>Quà chợ đêm Hồ Sen · {keepsakes.filter(([key])=>hasKeepsake(p,key)).length}/{keepsakes.length}</h3>
        <p>{keepsakes.map(([id,name])=><span key={id}>{hasKeepsake(p,id)?'✓':'○'} {name}<br/></span>)}</p><h3>{title} · Cấp {level}</h3><progress max={100} value={100-left}/><p>{p.xp} XP · Còn {left} XP để lên cấp</p>
        <Row title="Phương tiện" detail={model.label+' · '+p.owned.length+' xe'} action={()=>go('cars')}/>
        <Row title="Nơi ở" detail={p.home==='room'?'Phòng trọ':homes[p.home]?.label??'Chưa đặt điểm xuất phát'} action={()=>go('homes')}/>
        <Row title="Điểm danh" detail={(p.attendance?.total??0)+' lần nhận quà'}/></>}
      </>}
    </div>
    <button className="mobile-home" aria-label="Màn hình chính" disabled={busy} onClick={()=>home?close():go('home')}/>
  </dialog>;
}
