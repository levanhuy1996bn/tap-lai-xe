import {later} from './later.js';
import {positionSync,savePosition,restorePosition} from './game/world-position.js';
import {saveTaxi,restoreTaxi,taxiStorageKey} from './game/taxi-resume.js';
import {lastMode} from './climate.jsx';
import {coachDuty} from './game/coach-route.js';
import {terminalNear} from './game/terminal.js';
import './terminal.css';
import {Passenger} from './city-trips.jsx';
import {restorePassenger,placePedestrian} from './game/city-trips.js';
import {resortPrice} from './game/resort.js';
import {validCounter} from './game/winter-tickets.js';
import {giftShopAt,shopTarget} from './game/gift-shop.js';
import {merchant,offerDetail,meet} from './trade.jsx';
import {exchangeAt} from './key-delivery.jsx';
import {atCounter,closestDealer,parkCycle} from './game/dealer.js';
import {garageStop,garageVehicle,prepareGarage} from './game/garage-lot.js';
import {markServer,pendingKey,reconcile,checkpointBank} from './game/bank-clock.js';
import {atHome,prepareHomes} from './game/walk-home.js';
import {RegularCalls} from './regulars.jsx';
import {contact,regulars} from './game/regulars.js';
import {Dispatch,ResponseReview} from './dispatch.jsx';
import {dispatch,responseReview} from './game/dispatch.js';
import {SprintMenu} from './time-trial.jsx';
import {startRace} from './game/time-trial.js';
import {serviceAt} from './game/rescue.js';
import {operationAt} from './game/site-operations.js';
import {stages} from './game/construction.js';
import {siteHint,workSite} from './game/municipal.js';
import {complete,weight} from './game/depot.js';
import {freightCode} from './game/sea-freight.js';
import {containerHint,tow} from './game/semi.js';
import {testDrive} from './game/garage-tools.js';
import {confirmReport,freightLoad} from './game/traffic-records.js';

import WorkPlan,{useGoal} from './work-plan.jsx';
import {jobList} from './game/work-plan.js';
import {newId} from './uuid.js';
import {useJourney} from './use-journey.js';
import {datTimestamp} from './dat-clock.js';
import {designs,housingScale,homeType} from './game/homes.js';
import Interior,{HouseSettings} from './home-interior.jsx';
import {saveLobby} from './game/lobby.js';
import {appointmentLabel,boardingHint,passengerReview} from './game/passenger-service.js';
import {energyBudget,legSummary,pickupCounter} from './game/delivery-plan.js';
import {PairedJobs} from './paired-jobs.jsx';
import {market,careerBike,careerPosition,syncBikeLoad} from './game/career.js';
import {readBuilds,configure} from './game/builds.js';
import {logService,startCare,saveCondition} from './game/maintenance.js';
import {equipment,recordWear,serviceCost} from './game/garage.js';
import React,{useEffect,useState,useRef} from 'react';
const Tour81=React.lazy(()=>import('./tour81.jsx'));
import {encounter,incidentView} from './job-scene.jsx';
import {PlaneLanding,Luggage,Flag,Gamepad2,BriefcaseBusiness,Store,Route,ClipboardList,Bus,Truck,Newspaper,Croissant,House,Package,CarFront,Utensils,Timer,Wrench,Crown} from 'lucide-react';
import {supabase,careerRpc} from './account.jsx';
import {DatDrive} from './dat.jsx';
import {deliveryScene} from './game/delivery-scene.js';
import {qualityBonus,milestones,challenges,offer,levelInfo,levelReward,jobs,guestKey,guestAction,readGuest,resetGuest,canDrive,careerRun,recipient,handoffHint,readyForJob,money} from './game/career.js';

const icons={rice:Truck,citrus:Truck,tipper:Truck,mixer:Truck,airpickup:PlaneLanding,baggage:Luggage,airbus:Bus,aircargo:Package,refuse:Truck,sweep:Truck,lighting:Wrench,container:Truck,ambulance:CarFront,fire:Truck,mechanic:Wrench,shuttle:Bus,transfer:Bus,sand:Truck,gravel:Truck,intercity:Bus,charter:Bus,tea:Utensils,farm:Package,material:Package,waste:Package,school:CarFront,tour:CarFront,bus:CarFront,paper:Newspaper,bread:Croissant,parcel:Package,taxi:CarFront,food:Utensils,express:Timer,assist:Wrench,vip:Crown};
function Challenges({profile}){
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{
    const timer=setInterval(()=>setNow(Date.now()),15000);
    return ()=>clearInterval(timer);
  },[]);
  const progress=challenges(profile,now);
  const earned=milestones.filter(m=>progress[m.counter??m.key]>=m.target);
  return <details className="mission-calendar">
    <summary>Nhiệm vụ · {earned.length}/{milestones.length} mốc <span>Mùa tháng {progress.month.slice(5)} · {Math.min(progress.season,40)}/40 chuyến</span></summary>
    <section aria-label="Nhiệm vụ" className="career-goals">
    {milestones.map(({key,counter=key,title,reward,target})=>{
      const count=Math.min(progress[counter],target);
      return <div key={key}>
        <strong>{title}{key==='season'?' '+progress.month.slice(5):''} · {count}/{target} chuyến</strong>
        <span>{count===target?'Đã nhận ':'+'}{money(reward)}</span>
        <progress aria-label={title} value={count} max={target}/>
      </div>
    })}
    </section>
    <small>Thưởng tự động khi hoàn thành chuyến. Mốc ngày, tuần và mùa đặt lại lúc 0h mỗi ngày, thứ Hai và ngày đầu tháng theo giờ Việt Nam.</small>
  </details>;
}

function Level({xp,small=false}){
  const {level,percent,left,title}=levelInfo(xp);
  return <div className="career-level">
    <div className="xp-dial" style={{'--fill':percent+'%'}} role="progressbar" aria-label="Tiến độ cấp" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <b>{percent}%</b>
    </div>
    <div><b>Cấp {level} · {title}</b><br/><small>Còn {left} XP · +{money(levelReward)}</small>
      {!small && <div>{xp} XP tích lũy</div>}
    </div>
  </div>;
}

export default function Career({user,garage,resume}) {
  const [offline,setOffline]=useState(false);
  return <>
    {offline && <div className="shell"><button className="button button-light" onClick={()=>setOffline(false)}>Quay lại hồ sơ online</button></div>}
    <CareerBoard garage={garage} resume={resume} key={offline?'local':user?.id??'guest'} user={offline?null:user} onGuest={()=>setOffline(true)} />
  </>;
}

import {metroStops} from './game/rail-network.js';
const HaiMinh=later(()=>import('./hai-minh.jsx'));
const Auction=later(()=>import('./auction.jsx'));
const CarMarket=later(()=>import('./car-market.jsx'));
const Business=later(()=>import('./business.jsx'));
const Garage=later(()=>import('./career-garage.jsx'));
const Network=React.lazy(()=>import('./rail-network.jsx'));
const RailJourney=React.lazy(()=>import('./rail-journey.jsx'));
const AirPassenger=React.lazy(()=>import('./air-passenger.jsx'));
const AirportTerminal=React.lazy(()=>import('./terminal.jsx'));
function TerminalEntry({car,open}){
  const [near,show]=useState(()=>terminalNear(car));
  useEffect(()=>{
    const timer=setInterval(()=>show(terminalNear(car)),250);
    return ()=>clearInterval(timer);
  },[car]);
  return near?<button className="gate-enter" onClick={()=>{if(terminalNear(car))open(true)}}>Vào nhà ga Bắc Thành</button>:null;
}

function CareerBoard({user,onGuest,garage:initialGarage,resume}) {
  const [delivery,deliverKeys]=useState(null);
  const [quote,showQuote]=useState(null);
  const [panel,setPanel]=useState(initialGarage?'garage':null);
  const garage=panel==='garage'||panel==='dealer';
  const dealer=panel==='dealer';
  const reopenMenu=useRef(false);
  async function openPanel(id){
    if(id==='dealer'&&!atCounter(run))return;
    showQuote(null);
    if((id==='garage'||id==='dealer')&&run){
      const kit=equipment(profile);
      if(run.car.energy<kit.energy||run.car.damage>kit.damage){
        if(!await act('park',active?.id??'roam',profile,true))return;
      }
    }
    if(id==='business')openBusiness(true);
    else if(id==='race')openSprint(true);
    else setPanel(id);
  }

  const selection=useGoal(user?.id??'guest');
  const [sort,order]=useState('');
  const [ready,filter]=useState(false);
  const carePrefix='vdo:care:1:'+(user?.id??'guest')+':';
  const driveRun=(p,...args)=>{
    const drive=careerRun(p,...args);
    const car=drive.car;
    car.sprintReserve??=100;
    car.coffeeUntil=p.driver_life?.coffee??0;
    car.mealUntil=p.driver_life?.meal??0;
    car.vehicle={...car.vehicle,registeredPlate:user?p.plates?.[p.vehicle]?.[0]??'':''};
    if(!car.careerCycle&&!car.vehicle.serviceBus){
      const builds=readBuilds(carePrefix+p.vehicle,car.vehicle,p);
      car.vehicle=configure(car.vehicle,builds.active);
    }
    if(!user)return startCare(drive,carePrefix+p.vehicle);
    if(!drive.car.careerCycle&&!drive.car.vehicle.serviceBus)
      drive.car.condition={dirt:0,tyres:0,pads:0,...p.care?.[p.vehicle]};
    return drive;
  };
  const [profile,setProfile]=useState(null);
  const cloud=useRef(null),checkpoint=useRef(null);
  const [business,openBusiness]=useState(false);
  const [terminal,openTerminal]=useState(false);
  const [inside,enter]=useState(null);
  const [walkIn,setWalkIn]=useState(false);
  const [sprint,openSprint]=useState(false);
  const [trial,setTrial]=useState(null);
  const [run,setRun]=useState(null);
  useEffect(()=>{
    const due=profile?.estate?.properties?.garden?.stay?.due;
    if(!run||!due)return;
    // Expired keys stop working as soon as the visitor steps outside.
    const timer=setInterval(()=>{
      if(Date.now()<due||atHome(run.route,run.car.onFoot,.35)?.key==='garden')return;
      prepareHomes(run.route,profile);
      clearInterval(timer);
    },500);
    return ()=>clearInterval(timer);
  },[run,profile]);
  useEffect(()=>{
    if(!run?.car.careKey)return;
    const save=()=>saveCondition(run.car.careKey,run.car.condition);
    window.addEventListener('pagehide',save);
    return ()=>{save();window.removeEventListener('pagehide',save)};
  },[run]);
  const [weather,setWeather]=useState(lastMode);
  const [exchange,setExchange]=useState(null);

  const [receipt,setReceipt]=useState(null);


  const timer=useRef(null);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [retry,reload]=useState(0);
  const lock=useRef(false);
  useEffect(()=>{
    if(!run||!panel||inside||trial||busy)return;
    function escape(e){
      if(e.key!=='Escape'||e.repeat||e.defaultPrevented||document.querySelector('dialog[open]'))return;
      e.preventDefault();
      if(dealer){
        if(quote)showQuote(null);
        else setPanel(null);
        return;
      }
      reopenMenu.current=true;
      setPanel(null);
    }
    window.addEventListener('keydown',escape);
    return ()=>window.removeEventListener('keydown',escape);
  },[run,panel,inside,trial,busy,quote]);
  const journey=useJourney(user&&!receipt?run:null,profile,lock);
  const retryAction=useRef(null);
  const [bankStatus,bankMessage]=useState('');
  const pending=user&&pendingKey(user.id);
  function checkBank(p){
    if(!pending)return p;
    const saved=localStorage.getItem(pending);
    if(saved){
      try{bankMessage(reconcile(p,JSON.parse(saved)))}catch{bankMessage('Không đọc được mã yêu cầu. Kiểm tra biên lai.')}
      localStorage.removeItem(pending);
    }
    return markServer(p);
  }
  async function verifyBank(){
    if(!user||lock.current)return;
    lock.current=true;
    try{
      const updated=checkBank(await careerRpc({}));
      if(run&&updated.driver_life?.bank){prepareHomes(run.route,updated);prepareGarage(run.route,updated,market(updated).fleet,run.route.personalGarage?.departing)}
      setProfile(updated);
    }
    catch{bankMessage('Chưa kết nối được. Giữ yêu cầu để đối chiếu.')}
    finally{lock.current=false}
  }
  useEffect(()=>{
    if(!user)return checkpointBank();
    const resume=()=>{if(localStorage.getItem(pending))verifyBank()};
    window.addEventListener('online',resume);
    return ()=>window.removeEventListener('online',resume);
  },[pending,run]);

  useEffect(()=>{
    let ignore=false;
    setError('');
    setProfile(null);
    setDamaged(false);
    (async()=>user ? careerRpc({}) : readGuest(localStorage))()
      .then(async p=>{
        if(ignore)return;
        const sync=user&&positionSync(supabase,user.id);
        const data=await sync?.load(p);
        if(ignore)return;
        cloud.current=sync;
        checkpoint.current=data;
        setProfile(checkBank(p));
      })
      .catch(e=>{
        if(ignore)return;
        setDamaged(e?.code==='GUEST_SAVE');
        setError(user?'Chưa tải được hồ sơ online. Kiểm tra kết nối và migration Nghề nghiệp.':'Không đọc được bản lưu trên máy.');
      });
    return ()=>{ignore=true};
  },[retry,user?.id]);
  const [damaged,setDamaged]=useState(false);
  function startOver(){
    try{
      resetGuest(localStorage);
      reload(n=>n+1);
    }catch{setError('Trình duyệt không cho ghi bản lưu. Kiểm tra dung lượng và quyền lưu trữ. Bản lưu cũ chưa thay đổi.')}
  }
  const launched=useRef(false);
  useEffect(()=>{
    if(!run||!profile)return;
    if(user&&!profile.active&&cloud.current?.vehicle!==profile.vehicle){
      cloud.current=positionSync(supabase,user.id);
      void cloud.current.load(profile);
    }
    const sync=cloud.current;
    const push=()=>sync?.push(run,profile);
    const every=sync&&setInterval(push,10000);
    window.addEventListener('online',push);
    const save=()=>{if(sync&&!sync.writable)return;try{savePosition(localStorage,user?.id,run,profile,sync?.revision)}catch{/* Storage disabled */}};
    const timer=setInterval(save,1500);
    window.addEventListener('pagehide',save);
    document.addEventListener('visibilitychange',save);
    return ()=>{
      clearInterval(timer);
      clearInterval(every);
      window.removeEventListener('online',push);
      window.removeEventListener('pagehide',save);
      document.removeEventListener('visibilitychange',save);
    };
  },[run,profile,user?.id]);
  useEffect(()=>{
    if(!run||!profile)return;
    const save=()=>{try{saveTaxi(sessionStorage,user?.id,run,profile)}catch{/* Storage disabled */}};
    window.addEventListener('pagehide',save);
    return ()=>window.removeEventListener('pagehide',save);
  },[run,profile,user?.id]);
  useEffect(()=>{
    if (!profile||launched.current)return;
    let pendingTaxi=false;
    try{pendingTaxi=!!sessionStorage.getItem(taxiStorageKey(user?.id))}catch{}
    if (!pendingTaxi&&(!resume&&!profile.driver_life?.tour&&!profile.driver_life?.metroRide&&!profile.driver_life?.railStaff&&!profile.driver_life?.railDuty&&!profile.driver_life?.railRide&&!profile.driver_life?.railMiddle&&!profile.driver_life?.airTrip&&!profile.driver_life?.deck&&!profile.driver_life?.river&&!profile.driver_life?.skipper&&!profile.driver_life?.skiff?.seat&&profile.driver_life?.arrival!==3&&!['aboard','resting'].includes(profile.driver_life?.ticket?.status)))return;
    launched.current=true;
    const kit=equipment(profile);
    if (profile.driver_life?.railDuty || profile.driver_life?.deck || profile.driver_life?.river || profile.driver_life?.skipper || profile.driver_life?.skiff?.seat || profile.driver_life?.parking || (kit.energy>0 && kit.damage<100)) {
      const drive=driveRun(profile);
      if(pendingTaxi){
        try{restoreTaxi(sessionStorage,user?.id,drive,profile)}catch{}
      }else{
        try{restorePosition(localStorage,user?.id,drive,profile,checkpoint.current)}catch{}
      }
      setRun(drive);
    }else setPanel("garage");
  },[profile,resume]);
  useEffect(()=>{ if(run) saveLobby(user?.id,'last','career'); },[run,user?.id]);
  useEffect(()=>{
    if(!run||receipt||busy||error)return;
    const interval=setInterval(()=>{
      if(!lock.current&&run.car.reports?.length)act('report',run.car.reports[0]);
    },500);
    return ()=>clearInterval(interval);
  },[run,profile,receipt,busy,error]);
  const active=profile?.active;
  const [cursor,setCursor]=useState(null);
  const operation=serviceAt(active,cursor,profile?.vehicle)??operationAt(active,cursor);
  const [sales,setSales]=useState(null);
  const current=active?offer(profile,active.kind):null;
  const retryButton=<button className="button button-light" onClick={()=>reload(n=>n+1)}>Tải lại hồ sơ</button>;
  if(!profile) return <main className="shell">{error ? <p role="alert">{error} {retryButton} {user && <button className="button button-light" onClick={onGuest}>Chơi thử trên máy</button>}
    {damaged&&<><button className="button button-light" onClick={startOver}>Tạo hồ sơ mới</button> <small>Bản lưu cũ được giữ lại trên máy này.</small></>}</p> : 'Đang mở hồ sơ…'}</main>;

  const {homes,fleet}=market(profile);
  function garageGPS(){
    const drive=run??driveRun(profile);
    drive.homeDestination=garageStop;
    setWalkIn(false);enter(null);setPanel(null);setRun(drive);
  }
  async function collectCar(){
    const spot=garageVehicle(run.route,run.car.onFoot);
    if(!spot||active||lock.current)return;
    const kit=equipment(profile,spot.vehicle.id);
    if(kit.damage>=100||kit.energy<=0){
      setError('Xe cần bảo dưỡng hoặc nạp năng lượng trong Quản lý xe.');
      return;
    }
    const saved=await act('park','roam',profile,true);
    if(!saved)return;
    const next=await act('select',spot.vehicle.id,saved);
    if(!next||next.vehicle!==spot.vehicle.id)return;
    const drive=driveRun(next,null,false,run);
    const c=drive.car,b=spot.vehicle.body;
    // Keep this bay free while its vehicle is driven out.
    prepareGarage(drive.route,next,fleet,spot.slot);
    Object.assign(c,{x:spot.x,z:spot.z+(b.front+b.rear)/2,yaw:Math.PI,
      datClock:run.car.datClock,datStartedAt:run.car.datStartedAt,datWalkers:run.car.datWalkers,
      datTraffic:run.car.datTraffic,engineOn:true,handbrake:true,speed:0});
    if(c.careerCycle)Object.assign(c.onFoot,{x:spot.x,z:spot.z,yaw:Math.PI,facing:Math.PI});
    drive.id=run.id;
    setRun(drive);
  }
  const cycle=careerBike(profile);
  const snapshot=profile;
  async function act(action,key=null,profile=snapshot,keepRun=false) {
    if(lock.current)return;
    if(profile.driver_life?.carrierDuty&&!['carrier','report'].includes(action))return;
    if(profile.driver_life?.airOps&&!['air_ops','pilot','report'].includes(action))return;
    if(profile.driver_life?.airTrip&&!['air_trip','report'].includes(action))return;
    if(profile.driver_life?.pilot&&!['pilot','report'].includes(action))return;
    if(profile.driver_life?.seaFreight&&!['sea_freight','report'].includes(action))return;
    if(profile.driver_life?.bayTrip&&!['bay_trip','report'].includes(action))return;
    if(profile.driver_life?.deck&&!['deck','report'].includes(action))return;
    if(profile.driver_life?.river&&!['river','report'].includes(action))return;
    if(profile.driver_life?.skiff?.seat&&action!=='skiff'&&action!=='report'){
      setError('Hãy lên bờ trước khi bắt đầu việc khác.');return;
    }
    if(profile.driver_life?.work?.shift&&['accept','regular','trip_book'].includes(action)){
      setError('Mở Việc làm để kết ca hoặc xin nghỉ trước.');
      return;
    }
    const {ticket,parking}=profile.driver_life??{};
    if(run?.car.taxiPickup&&['work_shift','accept','ride','regular','trip_book','trip_board','air_trip','select','tow'].includes(action)){
      setError('Hủy taxi đang đón trước khi đổi chuyến.');
      return;
    }
    if((parking||ticket)&&['ride','accept','regular','select','buy','sell','market_buy','tow'].includes(action)){
      setError(parking?'Nhận lại xe gửi trong Chuyến đi trước.':'Hãy sử dụng hoặc hủy vé trong Chuyến đi trước.');
      return;
    }
    if(action==='resort'&&!resortPrice(run?.car,key))return;
    if(action==='winter_ticket'&&!validCounter(run?.car.onFoot,key))return;
    if(action==='gift'){
      const p=run?.car.onFoot,site=run&&giftShopAt(p,run.route);
      if(!site||shopTarget(p,site)!=='counter'||!key?.startsWith(site.id+':'))return;
    }
    if(['buy','order','market_buy','auction_bid'].includes(action)&&!atCounter(run)){
      setError('Hãy dừng tại showroom để gặp nhân viên bán xe.');
      return;
    }
    if(action==='order')action='buy';
    if(action==='bank'&&pending&&localStorage.getItem(pending)){
      await verifyBank();return;
    }
    if(user&&!navigator.onLine){
      setError('Mất kết nối. Dữ liệu tài khoản chưa thay đổi. Kết nối lại rồi thử lại.');
      return;
    }
    lock.current=true;
    if(action!=='report')setBusy(true);
    setError('');
    setNotice('');
    const tool=run?.car.vehicle.special&&['work_site','pickup','deliver'].includes(action)?run.car:null;
    const previousTool=tool?.toolActive;
    const previousOperation=run?.car.operation;
    let nextOperation=previousOperation;
    try {
      const seller=['buy','market_buy'].includes(action)?null:merchant(action,key,profile);
      if(seller){
        const details=offerDetail(action,key,profile);
        if(!await meet(seller,details))return;
      }
      if(tool)tool.toolActive=true;
      if(action==='work_site'||action===operation?.action){
        run.car.operation=operation;
        run.car.workingAt=performance.now();
        await new Promise(done=>{timer.current=setTimeout(done,operation?.duration??3200)});
        if(operation?.next){
          nextOperation=serviceAt(active,operation.next,profile.vehicle)??operationAt(active,operation.next);
          setCursor(operation.next);
          return;
        }
      }
      if(!operation?.group&&!current?.sites && !cycle && !run?.car.onFoot && active?.kind!=='container' && !(active?.kind==='material'&&action==='pickup') && ((action==='pickup'&&!pickupCounter(profile))||action==='deliver')){
        const scene=encounter(run.car,action==='pickup'?run.pickup:run.drop,current.passenger);
        if(active.kind==='ambulance')scene.duration=4600;
        if(!current.passenger&&current.steps&&action==='deliver'){
          scene.duration=active.kind==='fire'?4800:3400;
          scene.incident=incidentView(run.drop);
        }
        setExchange({...scene,begin:performance.now()});
        await new Promise(done=>{timer.current=setTimeout(done,scene.duration)});

      }
      if(action==='deliver'&&!current.passenger&&(cycle||current.handoff)&&run?.car.onFoot){
        const scene=deliveryScene(run.car.onFoot,recipient(run.drop),run.drop);
        // Wait for the rendered handoff even if loading or a hidden tab delays frames.
        await new Promise(finish=>setExchange({...scene,handoff:true,finish}));
        setExchange(e=>({...e,confirming:true}));
      }
      const response=action==='deliver'?responseReview(active,current.seconds,run.car.damage??0):null;
      const token=JSON.stringify([profile.revision,action,key]);
      if(retryAction.current?.token!==token)retryAction.current={token,id:newId()};
      const id=['pickup','deliver','cancel'].includes(action)?active.id:retryAction.current.id;
      let next;
      if(user){
        if(action==='deliver'&&(await journey.send(true))===false)return;
        const pos=action==='rail_doors'&&run?.car.railEngine?{x:run.car.railEngine.s,z:run.car.railEngine.rough,speed:run.car.railEngine.v}:action==='pilot'&&run?.car.pilotPlane?run.car.pilotPlane:action==='captain'&&run?.car.captainBoat?run.car.captainBoat:(action==='deck'&&run?.car.skiff?.deck||action==='skipper'&&run?.car.skiff?.pilot||action==='river'&&run?.car.skiff?.river)?run.car.skiff:['rail_metro','deck','river','skipper','skiff','mall_ops','mall','trip_coast','air_trip','trip_board','trip_collect','resort','winter_ticket','gift','buy','market_buy','auction_bid'].includes(action)&&run?.car.onFoot
          ?{...run.car.onFoot,speed:run.car.onFoot.bike?.speed??run.car.speed}
          :careerPosition(run?.car);
        if(action==='bank'){
          bankMessage('');
          localStorage.setItem(pending,JSON.stringify({id,rev:profile.revision}));
        }
        next=await careerRpc({p_action:action,p_key:action==='deliver'&&current.handoff&&!cycle?JSON.stringify([pos.onFoot.x,pos.onFoot.z,pos.yaw]):key,p_id:id,p_revision:profile.revision,
          p_x:pos?.x,p_z:pos?.z,p_speed:pos?.speed,p_damage:run?.car.damage,p_energy:run?.car.energy});
        markServer(next);
        if(action==='bank')localStorage.removeItem(pending);
        if(next.pending==='route'){
          setError(next.midway?'Chưa đủ quãng đường xác nhận. Tiếp tục lái rồi quay lại điểm giao.':'Chưa ghi nhận chặng giữa. Quay lại giữa tuyến rồi lái đến điểm giao.');
          return;
        }
        if(run&&next.vehicle===profile.vehicle&&next.care){
          const kit=equipment(next);
          run.car.energy=Math.min(run.car.energy??100,kit.energy);
          run.car.damage=Math.max(run.car.damage??0,kit.damage);
        }
      } else {
        const save=()=>{
          const latest=readGuest(localStorage);
          if(latest.revision!==profile.revision)throw Error('stale');
          next=guestAction(latest,action,key,id,run?.car,action==='pickup'||(action==='coach_step'&&active?.status==='accepted')?run?.pickup:run?.drop);
          localStorage.setItem(guestKey,JSON.stringify(next));
          logService(carePrefix+profile.vehicle,action,key,profile.balance-next.balance);
        };
        if(navigator.locks)await navigator.locks.request(guestKey,save);
        else save();
      }
      if(next.replayed&&next.revision!==profile.revision+1){
        setProfile(next);setRun(null);setReceipt(null);
        setNotice('Giao dịch đã được ghi nhận. Đã tải hồ sơ mới nhất.');
        return;
      }
      if(run&&action==='rail_metro'&&key==='exit')placePedestrian(run,metroStops[next.driver_life.metroStop]);
      if(run&&['rail_exit','rail_return'].includes(action)){
        if(next.driver_life.arrival===3)restorePassenger(run,next,false);
        else if(!next.driver_life.railMiddle)placePedestrian(run,run.route.railway?.find(s=>s.id==='rail-0')?.entrance);
      }
      if(run&&action==='air_trip'&&profile.driver_life?.airTrip?.stage==='transfer'&&!next.driver_life.airTrip)restorePassenger(run,next,false);
      if(run&&(action==='trip_arrive'||action==='trip_mid'&&!next.driver_life.ticket))restorePassenger(run,next,false);
      if(run&&action==='mall')run.car.mealUntil=next.driver_life?.meal??0;
      if(run&&action==='consume'){
        const car=run.car;
        car.mealUntil=next.driver_life?.meal??0;
        car.coffeeUntil=next.driver_life?.coffee??0;
        if(key==='water')car.boostUntil=car.datClock+90;
        if(key==='milkTea'&&car.onFoot)car.onFoot.waveUntil=car.onFoot.joyUntil=performance.now()+2800;
        if(key==='bread')car.sprintReserve=100;
        if((key==='bread'||key==='water')&&car.onFoot?.bike)car.onFoot.bike.stamina=100;
      }
      if(action==='work_site'||action==='accept'||action==='cancel'||action==='deliver')nextOperation=null;
      if(run)run.car.ticketCount=next.road?.due?.length??0;
      if(action==='report')confirmReport(run.car,key,next.road);
      if(run){
        const car=run.car;
        car.freight=freightLoad(next.active,car.vehicle);
        if(['accept','cancel','pickup'].includes(action))delete car.depot;
        if(car.semi){
          if(next.active?.kind!=='container')delete car.semi;
          else if(action==='pickup'){
            car.semi.load=car.freight;
            tow(car,true);
          }else if(!car.semi.attached)car.freight=null;
        }
      }
      if((action==='fuel'||action==='service'&&key==='energy')&&run){
        run.car.energy=equipment(next).energy;
        if(run.car.careerCycle)(run.car.parkedCycle??run.car.onFoot).bike.energy=run.car.energy;
      }
      if(run&&(action==='service'&&key==='repair'||action==='roadfix'||action==='tow')){
        run.car.damage=equipment(next).damage;
        run.car.hitSide=null;
        run.car.dents=null;
        if(action==='tow'){
          run.car.towing=performance.now();
          run.car.notice='Xe cứu hộ đang tới · Về gara';
          setProfile(next);
          await new Promise(done=>{timer.current=setTimeout(done,4400)});
          setRun(null);setPanel('garage');
        }
      }
      if(run?.car.vehicle.id==='tipper'&&['pickup','deliver','cancel'].includes(action)){
        run.car.vehicle={...run.car.vehicle,carrying:next.active?.status==='picked_up'?next.active.kind:null};
      }
      if(run && cycle?.motor)syncBikeLoad(run.car,next.active);
      setProfile(next);
      if(action==="vntrip"&&key==="home")enter(next.home);
      if(user&&['plate','equip_plate','buy','sell'].includes(action))
        window.dispatchEvent(new Event('registrationchange'));
      if((action==='buy'&&next.vehicle===key)||(action==='market_buy'&&!profile.owned.includes(next.vehicle))){
        const drive=driveRun(next,null,'showroom',run);
        const person=run.car.onFoot;
        const site=run.route.showroom;
        if(drive.car.careerCycle)parkCycle(drive.car);
        const handover=exchangeAt(site,person);
        site.exchange=handover;
        Object.assign(drive.car,{
          datStartedAt:run.car.datStartedAt,datClock:run.car.datClock,
          datWalkers:run.car.datWalkers,onFoot:person,freshKeys:true,
          datTraffic:run.car.datTraffic.filter(bot=>Math.hypot(bot.x-drive.car.x,bot.z-drive.car.z)>14),
        });
        drive.id=run.id;
        setRun(drive);
        setPanel(null);
        showQuote(null);
        deliverKeys(handover);
      }else if(run&&panel&&next.vehicle!==profile.vehicle)setRun(null);

      if(action==='bank'&&run&&key.startsWith('loan:')){
        prepareHomes(run.route,next);prepareGarage(run.route,next,market(next).fleet,run.route.personalGarage?.departing);
      }
      if(action==='factory'&&run?.route.mill)Object.assign(run.route.mill,{batch:next.driver_life.factory.batch,shelf:next.driver_life.factory.shelf});
      if(action==='village'&&run?.route.village)run.route.village.state=next.driver_life.village;
      if(action==='property'&&run){
        const op=key.split(':')[1];
        if(['finish','transfer'].includes(op))driveRun(next,run);
        else if(['rent','extend','return','list','unlist','out','move'].includes(op))prepareHomes(run.route,next);
      }
      if(action==='build'&&run)driveRun(next,run);
      if(run&&(['house','gift'].includes(action)||(action==='mall'&&key.startsWith('install:'))))prepareHomes(run.route,next);
      if(run&&['sell','paint','upgrade','yard','expand','auction_claim','house','branch'].includes(action))
        prepareGarage(run.route,next,market(next).fleet,run.route.personalGarage?.departing);
      if(run&&['sellhome','lease'].includes(action))setRun(null);
      if(run&&action==='sleep')run.car.datStartedAt=Date.now()+(next.estate?.offset??0)-run.car.datClock*90000;
      if(action==='park'&&!keepRun){
        setReceipt(null);
        setRun(null);
        setNotice(active?'Đã lưu tình trạng xe. Chuyến đang làm vẫn được giữ.':'Đã lưu tình trạng xe.');
      }
      if(['upgrade','service','buy','sell','rescue'].includes(action)){
        const delta=next.balance-profile.balance;
        setNotice(({upgrade:'Đã nâng cấp',service:'Đã bảo dưỡng',buy:'Đã mua xe',sell:'Đã bán xe',rescue:'Đã cứu hộ'})[action]
          +(delta?' · '+(delta>0?'+':'−')+money(Math.abs(delta)):''));
      }
      if(action==='ride'){setPanel(null);setRun(driveRun(next,null,true))}
      if(action==='accept'){setPanel(null);setReceipt(null);setRun(driveRun(next,run))}
      if(action==='deliver'){
        if(run.car.onFoot)run.car.onFoot.carrying=null;
        if(next.active)setRun(driveRun(next,run));
        setNotice(current.title+' hoàn tất · +'+money(next.balance-profile.balance)+' · +'+(next.xp-profile.xp)+' XP');
        const level=levelInfo(next.xp).level;
        setReceipt({regular:current.npc?contact(next,current.npc.id):null,response,...next.history[0],...legSummary(profile,current,run.car,next.history[0].reward),level,up:level>levelInfo(profile.xp).level,kind:active.kind,name:current.customer});
      }
      return next;
    }catch(error){
      if(action==='bank'&&pending&&localStorage.getItem(pending)){
        if(error?.code&&error.code!=='NETWORK_ERROR')localStorage.removeItem(pending);
        else bankMessage('Đang chờ đối chiếu. Chưa gửi lại giao dịch.');
      }
      if(action.startsWith('rail_')){
        if(action==='rail_staff'||action==='rail_metro'){setError('Kiểm tra lại số khách, giờ chạy, ca đã nhận và vị trí tại ga.');return}
        if(error?.message?.includes('Invalid rail journey')){setError('Chưa đủ điều kiện. Kiểm tra giờ tàu, vé, vị trí dừng và tín hiệu.');return}
        setError(error?.code==='23505'?'Chỗ này vừa được giữ. Chọn chỗ khác.':error?.message?.includes('Insufficient funds')?'Số dư không đủ.':'Không thể cập nhật vé tàu. Kiểm tra hạn giữ chỗ và kết nối.');return;
      }
      if(['trip_book','trip_board','trip_change'].includes(action)){
        if(error?.code==='23505'){
          setError('Ghế này đã có người giữ trên chuyến đã chọn. Chọn giờ hoặc ghế khác.');return;
        }
        if(error?.message?.includes('Invalid coach departure')){
          setError('Giờ xe không còn hợp lệ. Chọn chuyến khác trong 24 giờ tới.');return;
        }
      }
      if(action==='plate'||action==='equip_plate'){
        const reason=error?.message??'';
        const text=error?.code==='23505'||reason.includes('Plate taken')?'Biển này đã có người đăng ký.':
          reason.includes('Insufficient funds')?'Số dư không đủ để đăng ký.':
          reason.includes('Stale')?'Hồ sơ đã thay đổi. Tải lại gara để kiểm tra biển.':
          'Chưa xác nhận được biển. Kiểm tra kết nối và tải lại gara trước khi thử lại.';
        setError(text);
        return {plateError:text};
      }
      if(/stale/i.test(error?.message??'')){
        setError('Hồ sơ đã thay đổi trên thiết bị hoặc tab khác. Tải lại hồ sơ trước khi tiếp tục.');
        return;
      }
      setError('Chưa xác nhận được thao tác. Thử lại hoặc về bảng việc để tải lại hồ sơ.');
    }finally{
      if(tool)tool.toolActive=previousTool;
      if(run){
        delete run.car.workingAt;
        if(nextOperation)run.car.operation=nextOperation;
        else delete run.car.operation;
      }
      setExchange(null);
      lock.current=false;
      setBusy(false);
    }
  }
  async function exit(){
    if(lock.current)return false;

    let saved=profile;
    while(run?.car.reports?.length){
      saved=await act('report',run.car.reports[0],saved);
      if(!saved)return false;
      if(user)await new Promise(done=>setTimeout(done,180));
    }
    if(run){
      const {energy,damage}=equipment(saved);
      if(run.car.energy<energy || run.car.damage>damage) return act('park',active?.id??'roam',saved);
    }
    setReceipt(null);
    setRun(null);
    return true;
  }
  async function returnToGarage(){
    if(await exit())setPanel('garage');
  }
  const world={panel,collectCar,restock:()=>prepareGarage(run.route,profile,fleet),delivery,finishDelivery:()=>{
    delete run.route.showroom.exchange;
    deliverKeys(null);
  },reopenMenu,openPanel,balance:money(profile.balance)};
  const roadside={world,phone:{profile,act,bankStatus,verifyBank,openBusiness,online:!!user,albumOwner:user?.id},repairCost:car=>serviceCost(recordWear(profile,car),'repair'),
    balance:profile.balance,repair:()=>act('service','repair')};
  function race(id){
    const drive=testDrive(profile,id);
    startRace(drive.run);
    drive.run.id=newId();
    setTrial(drive);
  }

  if(profile.driver_life?.tour)return <React.Suspense fallback="Đang mở hành trình…"><Tour81 {...{profile,act,busy,error}} owner={user?.id}/></React.Suspense>;
  if(profile.driver_life?.railStaff||profile.driver_life?.metroRide)return <React.Suspense fallback="Đang mở ga…"><Network {...{profile,act,busy,error}}/></React.Suspense>;
  if(profile.driver_life?.railDuty||profile.driver_life?.railRide||profile.driver_life?.railMiddle)
    return <React.Suspense fallback={<main className="shell">Đang mở đường sắt…</main>}>
      {run&&<RailJourney {...{profile,act,busy,error}} car={run.car} online={!!user}/>}
    </React.Suspense>;
  if(profile.driver_life?.airTrip)return <React.Suspense fallback={<main className="shell">Đang mở chuyến bay…</main>}>
    <AirPassenger life={profile.driver_life} act={act} busy={busy} error={error}/>
  </React.Suspense>;
  if(['aboard','resting'].includes(profile.driver_life?.ticket?.status))
    return <Passenger ticket={profile.driver_life.ticket} busy={busy} error={error} act={act}/>;
  if(profile.driver_life?.arrival===3)return run?
    <HaiMinh albumOwner={user?.id} profile={profile} car={run.car} busy={busy} error={error} act={act}/>:<main className="shell">Đang đến Hải Minh…</main>;
  if(sprint&&!trial)return <SprintMenu start={race} close={()=>openSprint(false)}/>;
  if(trial){
    const endTrial=()=>{setTrial(null);return true};
    return <DatDrive key={trial.run.id} run={trial.run} onExit={endTrial} rescue={endTrial}
      weather={sprint?'clear':weather} setWeather={setWeather} mission={{trial:true,race:trial.run.race,
        retry:()=>race(trial.run.car.vehicle.id),title:(sprint?'Giải cá nhân · ':'Lái thử · ')+trial.label,
        detail:sprint?'900 m · Qua cổng xuất phát để tính giờ':'Xe nguyên bản · Không tính phí và không lưu tiến độ'}}/>;
  }
  if(business&&!active)return <Business initialKind={typeof business==='string'?business:null} p={profile} busy={busy} act={act} error={error} close={()=>openBusiness(false)} retry={retryButton}/>;
  if(inside && !active)return <Interior key={inside} decorKey={'vdo:decor:1:'+(user?.id??'guest')+':'+inside} p={profile} returning={!!run} walkIn={walkIn} home={inside} act={act} busy={busy} error={error}
    garageGPS={garageGPS} close={()=>{if(run){prepareHomes(run.route,profile);prepareGarage(run.route,profile,fleet)}setWalkIn(false);enter(null)}} drive={next=>{setPanel(null);setWalkIn(false);enter(null);if(equipment(next).energy>0 && equipment(next).damage<100)setRun(driveRun(next))}}/>;
  let street=null;
  if(run && !active && !receipt){
    if(terminal)return <React.Suspense fallback={<main className="shell">Đang mở nhà ga…</main>}>
      <AirportTerminal close={()=>openTerminal(false)}/>
    </React.Suspense>;
    street=<div inert={panel?true:undefined}><DatDrive key={run.id} run={run} onExit={exit} rescue={returnToGarage} weather={weather} setWeather={setWeather}
      mission={{...roadside,caller:run.route.firstSector===0&&canDrive(profile,'taxi')?regulars(profile)[0]:null,lots:homes,homes:profile.homes??[],home:profile.home,
        plots:profile.estate?.plots,
        homeSettings:key=><HouseSettings home={key} busy={busy} setTab={async tab=>{
          if(tab==='Gara 3D'){garageGPS();return}
          if(await act('enter',key+':'+Math.round(datTimestamp(run.car)-Date.now()))){setWalkIn(tab);enter(key)}
        }}/>,
        leases:profile.estate?.leases,
        buyHome:key=>{
          const h=homes[key];
          act(h.land?'plot':'house',key);
        },
        parkHome:key=>act('homepark',key),free:true,title:'Hành trình của tôi',detail:money(profile.balance)+' · Mở bản đồ bằng phím M',busy,error:error||journey.status,
      }}/></div>;
    if(!panel)return <>{street}{run.route.airport?.length>0&&<TerminalEntry car={run.car} open={openTerminal}/>}</>;
  }
  if(run&&receipt?.haul){
    const ready=car=>readyForJob(car,garageStop,false);
    const finish=()=>{
      delete run.car.operation;
      setReceipt({...receipt,haul:false,returned:true});
      return true;
    };
    return <DatDrive key={run.id} run={run} weather={weather} setWeather={setWeather} onExit={finish} rescue={finish}
      mission={{haul:true,title:'Vận chuyển xe gặp nạn',detail:'Đưa xe về gara · Dừng trong phạm vi 10 m',
        target:garageStop,label:garageStop.label,ready,action:'Bàn giao xe tại gara',stop:()=>{if(ready(run.car))finish()}}}/>;
  }
  if(run && receipt){
    const activeBus=receipt.kind==='bus';
    return <DatDrive run={run} key={run.id} weather={weather} setWeather={setWeather} onExit={exit} rescue={returnToGarage}
      mission={{title:active?(active.leg?'Đã giao đơn '+(active.leg-1)+'/3':'Đã giao đơn 1/2'):'Hoàn thành chuyến',detail:notice,complete:<div className="job-receipt">
        <strong>{receipt.name} · {jobs[receipt.kind].thanks|| (receipt.kind==='assist'?(['pro-tow','pro-flatbed'].includes(profile.vehicle)?'Xe đã được cứu hộ an toàn!':'Xe mình nổ máy rồi, cảm ơn bạn!'):jobs[receipt.kind].passenger?'Cảm ơn bạn, mình xuống đây nhé!':'Mình nhận được hàng rồi, cảm ơn bạn!')}</strong>
        <p>{notice}</p>
        <p>Đã nạp tại trạm {money(receipt.fuel)} · Thu sau nạp {money(receipt.cash)}</p>
        <div className="trip-profit">
          <strong>Lãi ước tính chặng này · {money(receipt.profit)}</strong>
          <small>Thu gồm thưởng {money(receipt.reward)} − năng lượng {money(receipt.energy)} − dự phòng sửa xe {money(receipt.repair)}</small>
          <small>Tính theo quãng đường hợp đồng và mức hỏng tăng từ lúc nhận hàng. Không trừ thêm vào ví.</small>
        </div>
        {receipt.regular&&<section className="response-review">
          <strong>{receipt.name} · Thân thiết {receipt.regular.trust}/5</strong>
          <span>{receipt.regular.rides} chuyến · {receipt.regular.trust>=3?'Hợp đồng riêng '+receipt.regular.progress+'/3':'Mở hợp đồng từ 3 điểm'}</span>
          <span>Đặt xe lại trong Điện thoại → Danh bạ hoặc Bảng việc.</span>
        </section>}
        {receipt.response&&<ResponseReview review={receipt.response}/>}
        {receipt.kind==='assist'&&!active&&!receipt.returned&&['pro-tow','pro-flatbed'].includes(profile.vehicle)&&
          <button className="button exam-primary" onClick={()=>{
            run.car.operation={type:'haul',group:profile.vehicle.slice(4)};
            setReceipt({...receipt,haul:true});
          }}>Đưa xe về gara</button>}
        {receipt.review&&<p>{passengerReview(receipt.review)}</p>}
        {receipt.stars&&<strong>Khách đánh giá {'★'.repeat(receipt.stars)} · {receipt.stars}/5</strong>}
        {Object.entries(receipt.bonuses??{}).map(([key,value])=><span key={key}>
          {({regular:'Hợp đồng khách quen',quality:'Thưởng chất lượng',demand:'Phụ phí khu vực',tip:'Tiền boa 5 sao',rush:'Phụ phí cao điểm',contract:'Hợp đồng 5 chuyến',daily:'Thưởng ngày',daily6:'Tăng ca hôm nay',weekly:'Thưởng tuần',weekly24:'Bền bỉ trong tuần',season:'Thưởng mùa',express:'Giao nhanh đúng giờ'})[key]} · Đã cộng {money(value)}
        </span>)}
        {receipt.up&&<h3>Lên cấp {receipt.level} · Đã cộng {money(levelReward)} vào tổng thưởng</h3>}
        <Level xp={profile.xp}/>
        {active?<button className="button exam-primary" onClick={()=>setReceipt(null)}>Giao đơn tiếp · {active.leg??2} · {current.title} → {current.to}</button>:activeBus?null:<>
        <p>Nhận chuyến từ đây</p>
        {Object.keys(jobs).filter(k=>k!=='bus'&&canDrive(profile,k)).map(k=>{
          const j=offer(profile,k);
          return <button key={k} className="button exam-primary" disabled={busy} onClick={()=>act('accept',k)}>{j.title} → {j.to} · {money(j.quoted)}</button>
        })}</>}
        {error&&<p role="alert">{error}</p>}
        <button className="button button-light" onClick={exit}>{garage?'Về gara':'Về bảng việc'}</button>
      </div>}}/>;
  }
  if(run && !panel && active){
    const pickup=active.status==='accepted';
    const boarding=pickup&&run.pickupBay;
    const site=workSite(active);
    const duty=coachDuty(active,current,run);
    const target=duty?.target||site||boarding||(pickup?run.pickup:run.drop);
    const passenger=current.passenger;
    const recovery=active.kind==='assist'&&['pro-tow','pro-flatbed'].includes(profile.vehicle);
    const tickets=current.tickets;
    const batch=sales?.id===active.id?sales.batch:0;
    const group=pickup&&tickets?.groups[batch];
    const sold=tickets&&(pickup?tickets.groups.slice(0,batch).reduce((a,b)=>a+b,0):tickets.seats);
    const bulk=current.vehicle==='tipper';
    const walk=!pickup && current.handoff && !cycle;
    const boardingMessage=car=>boardingHint(car,target,active.pickupAt);
    const container=active.kind==='container';
    const depot=pickup&&active.kind==='material'?recipient(target):null;
    const depotHint=car=>{
      if(Math.hypot(car.x-target.x,car.z-target.z)>10||Math.abs(car.speed)>.05)return 'Đỗ xe trong phạm vi 10 m';
      if(complete(car.depot))return car.onFoot?'Lên xe xác nhận tải':'';
      if(!car.onFoot)return 'Xuống xe để vào kho';
      const m=Math.hypot(car.onFoot.x-depot.x,car.onFoot.z-depot.z);
      return m>3?'Đến cửa kho · '+Math.ceil(m)+' m':'';
    };
    const ready=car=>site?!siteHint(car,site):depot?!depotHint(car):container?!containerHint(car,pickup):boarding?!boardingMessage(car):readyForJob(car,target,walk);
    const step=active.leg?active.leg+'/3 · ':active.next?'1/2 · ':active.second?'2/2 · ':'';
    return <DatDrive key={run.startedKey ?? run.id} run={run} weather={weather} setWeather={setWeather}
      onExit={exit} rescue={returnToGarage}
      mission={{...roadside,npc:current.npc,operation,site,depot,boarding:!!boarding,pickupAt:pickup?active.pickupAt:null,counter:pickupCounter(profile),recipient:walk?recipient(target):null,exchange,bulk,pickup,kind:active.kind,deadline:active.since+current.seconds*1000,taxi:passenger,level:<Level xp={profile.xp} small/>,
        hint:site?car=>siteHint(car,site):depot?depotHint:container?car=>containerHint(car,pickup):boarding?boardingMessage:walk?car=>handoffHint(car,target):null,dialogue:duty?duty.detail:recovery?(pickup?'Nhận bộ cứu hộ tại trạm':'Cứu hộ · '+operation.label):current.npc?current.customer+' · '+(active.deal?'Hợp đồng '+current.npc.progress+'/3':pickup?current.npc.role:active.reply==='quiet'?'Đang nghỉ ngơi':current.npc.rides?'Khách quen':'Chuyến đầu tiên'):dispatch[active.kind]?'Tổng đài · '+dispatch[active.kind].unit+' · '+current.steps[pickup?0:1]:current.sites?current.title+' · '+active.completed+'/2'+(current.crop?' · '+money(current.purchase)+'/lô':'')+(active.flightAt&&!active.completed?' · Hạ cánh '+new Date(active.flightAt).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})+' (giờ VN)':''):depot?'Kho vật liệu · '+weight(run.car.depot??{loaded:[]})+' / 2.600 kg':pickup&&active.pickupAt?current.customer+' · Hẹn '+appointmentLabel(active.pickupAt):active.kind==='container'?freightCode(active.id)+' · '+(pickup?'Kho vận · Kiểm tra và niêm phong':'Đối chiếu niêm phong · '+current.to):tickets?
          (pickup?'Đã bán ':'Trên xe ')+sold+'/'+tickets.seats+' vé · '+money(sold*tickets.fare)+(pickup?'':' · '+current.to):bulk?current.item+' · '+(exchange?(pickup?'Đang chất vật liệu':'Đang dỡ vật liệu'):pickup?'Điểm bốc hàng':'Trên thùng xe'):walk?current.customer+' · '+current.item+' · Bàn giao trong 3 m':pickup&&active.next?[active,active.next,active.next.next].filter(Boolean).map(a=>offer({...profile,active:a},a.kind).item).join(' + '):cycle?current.item+' · '+(pickup?'Điểm nhận':current.customer):current.steps?current.item+' · '+(exchange?'Đang thực hiện…':current.steps[pickup?0:1]):exchange&&active.kind==='assist'&&!pickup?'Đang hỗ trợ kích bình…':exchange?(passenger?(pickup?'Mình lên xe nhé!':'Cho mình xuống ở đây nhé!'):(pickup?'Mình cất hàng vào cốp nhé!':'Mình lấy hàng từ cốp nhé!')):
          (pickup&&!passenger?'Nhân viên kho':current.customer)+' · '+current.item+(!pickup&&!passenger?' · Trong cốp':''),
        title:current.title,detail:current.from+' → '+current.to+' · '+money(current.quoted)+(walk?' · Đỗ đúng ô bên phải +10 XP':' · Dừng trong 3 m +10 XP')+' · Đúng giờ, không thêm hư hỏng +5 XP',
        label:duty?duty.label:site?(site.label??'Điểm '+(active.completed+1)+'/2'):step+(pickup?current.from:current.to),target,error:error||journey.status,busy,ready,
        action:duty?duty.action:operation?operation.label:current.sites?(pickup?'Nhận ca':site?(site.verb??current.verb):'Kết ca'):depot?'Xác nhận 2.600 kg':current.steps?current.steps[pickup?0:1]:group?'Bán '+group+' vé':bulk?(pickup?'Bốc vật liệu':'Dỡ vật liệu'):walk?'Bàn giao tận tay':active.kind==='container'?(pickup?'Ghép và niêm phong':'Tháo moóc và giao'):pickup&&active.next?(active.leg?'Nhận cả ba đơn':'Nhận cả hai đơn'):passenger?(pickup?'Đón khách':'Trả khách'):(active.kind==='assist'?(pickup?(recovery?'Nhận bộ cứu hộ':'Nhận bộ kích bình'):'Kích bình tại chỗ'):pickup?'Nhận hàng':'Giao hàng'),
        stop:()=>{
          if(!ready(run.car)||depot&&!complete(run.car.depot))return;
          if(duty)act(duty.i===5?'pickup':duty.i===8?'deliver':'coach_step',duty.key);
          else if(site)act('work_site',String(active.completed));
          else if(group)setSales({id:active.id,batch:batch+1});
          else act(pickup?'pickup':'deliver');
        }}}/>;
  }
  const kit=equipment(profile);
  const stranded=kit.energy<=0 || kit.damage>=100;
  function resumeWorld(showroom=false){
    const drive=run??driveRun(profile);
    if(showroom)drive.homeDestination=closestDealer(drive.route,drive.car)?.stop;
    setPanel(null);setRun(drive);
  }
  if(dealer)return <>{street}<aside className="world-panel dealer-panel" aria-label="Giao dịch tại showroom">
    <header><strong>Minh · Tư vấn xe</strong><button disabled={busy} onClick={()=>setPanel(null)}>Đóng</button></header>
    <p>Số dư · {money(profile.balance)}</p>
    {error&&<p role="alert">{error}</p>}
    {quote?<section>
      <h2>{fleet.find(v=>v.id===quote).label}</h2>
      <p>{money(market(profile).prices[quote])}</p>
      <p>Xe mới sẽ đỗ trước cửa. Tôi sẽ cất xe cũ giúp bạn.</p>
      <button disabled={busy} onClick={()=>showQuote(null)}>Để sau</button>
      <button disabled={busy} onClick={()=>act('buy',quote)}>{busy?'Đang xác nhận…':'Đồng ý'}</button>
    </section>:<>
      <div className="dealer-stock">{fleet.filter(v=>!profile.owned.includes(v.id)).map(v=>{
        const {prices,unlockXP}=market(profile);
        const missing=profile.xp<unlockXP[v.id];
        return <article key={v.id}><div><b>{v.label}</b><small>{money(prices[v.id])}</small></div>
          <button disabled={busy||missing||profile.balance<prices[v.id]} onClick={()=>showQuote(v.id)}>
            {missing?unlockXP[v.id]+' XP':profile.balance<prices[v.id]?'Thiếu tiền':'Mua xe'}</button></article>
      })}</div>
      <Auction profile={profile} online={!!user} busy={busy} act={act}/>
      <CarMarket profile={profile} online={!!user} busy={busy} act={act}/>
    </>}
  </aside></>;
  if(!profile.vehicle&&!profile.owned.length)return <>{street}<main className="shell career">
    <h1>Đi bộ và đi xe khách</h1>
    <p>Mở Chuyến đi trên điện thoại để đặt vé hoặc đi bộ tới showroom để mua xe.</p>
    <button className="button" onClick={()=>resumeWorld()}>Hành trình của tôi</button>
    <button className="button" onClick={()=>resumeWorld(true)}>GPS đến showroom</button>
  </main></>;
  return <>{street}<div className="world-panel"><main key={panel} className="shell career">
    <div className="world-panel-bar">
      <button disabled={busy||stranded} onClick={()=>resumeWorld()}>Hành trình của tôi</button>
      {!active&&<button className="garage-entry" disabled={busy} onClick={garageGPS}>GPS đến gara</button>}
      {garage&&!dealer&&!active&&<button disabled={busy||stranded} onClick={()=>resumeWorld(true)}>GPS đến showroom</button>}

    </div>
    <header className="career-wallet">
      <div><h1>{dealer?'Showroom':garage?'Quản lý xe':'Công việc và nhà'}</h1><small>{user?'Hồ sơ online':'Chơi thử · Lưu riêng trên máy, không chuyển tiền và xe sang tài khoản'}</small></div>
      <Level xp={profile.xp}/>
      <strong>{money(profile.balance)}</strong>
    </header>
    {error && <p role="alert">{error} {retryButton}</p>}
    {notice && <p role="status">{notice}</p>}
    {stranded && <p role="alert">Xe chưa thể chạy. Hãy bảo dưỡng hoặc chọn cứu hộ trong gara.</p>}
    {garage ? <Garage jobsPanel={()=>setPanel('jobs')} dealer={dealer} onTrial={id=>setTrial(testDrive(profile,id))} selection={selection} key={carePrefix+profile.vehicle} careKey={carePrefix+profile.vehicle} profile={profile} online={!!user} busy={busy} act={act}/> : <>
    {cycle && <section className="career-start">
      <div><small>{profile.home==='room'?'Phòng trọ · Nhà mái ngói':homes[profile.home]?.label} / {cycle.label}</small>
      <h2>{active?'Đơn đang giao':profile.xp?'Chọn đơn giao tiếp theo':'Nhận đơn đầu tiên'}</h2>
      <p>{active?'Tiếp tục từ điểm nhận hàng.':'Theo GPS đến điểm hẹn. Dừng trong 10 m để nhận và hoàn thành chuyến.'}</p></div>

    </section>}
    {!active&&<RegularCalls profile={profile} disabled={busy||stranded} accept={key=>act('accept',key)}/>}
    {!active&&<Dispatch profile={profile} disabled={busy||stranded} accept={kind=>act('accept',kind)}/>}
    <Challenges profile={profile}/>
    <h2>{active?'Chuyến đang làm':'Bảng việc'}</h2>
    {active&&<small>Thời gian chuyến tính cả lúc tạm dừng và bàn giao.</small>}
    {!active&&<WorkPlan vehicles={garageGPS} selection={selection} profile={profile} sort={sort} order={order} ready={ready} filter={filter}/>}
    {!active&&<PairedJobs profile={profile} disabled={busy||stranded} accept={key=>act('accept',key)}/>}
    <div className="job-grid career-offers">{jobList(profile,sort,ready).map(j=>{
      const kind=j.kind;
      const Icon=icons[kind];
      return <article key={kind}><Icon/><h3>{j.title}</h3>
        {j.airport&&<small>Sân bay Bắc Thành · {j.sites.map(s=>s.label).join(' → ')} · Kéo phanh tay tại mỗi điểm{kind==='airpickup'?' · Chờ TX246 hạ cánh':''}</small>}
        {kind==='assist'&&['pro-tow','pro-flatbed'].includes(profile.vehicle)&&<small>{profile.vehicle==='pro-tow'?'Móc cáp và tời xe gặp nạn':'Hạ sàn, tời xe lên và khóa bánh'} tại điểm cứu hộ.</small>}
        {kind==='fire'&&profile.vehicle==='pro-ladder'&&<small>Dập lửa, nâng thang và đưa người xuống.</small>}
        {j.construction&&<small>Bến Cảng · {stages[profile.construction??0]} ({profile.construction??0}/4) · {kind==='tipper'?'Xúc, quay cần, trút vào ben, đổ đá và lu nền':'Nạp tại trạm, đổ và gạt bê tông'}. Kéo phanh tay tại mỗi điểm.</small>}
        {kind==='rice'&&<small>Gặt lúa, cày lại luống rồi chở lúa đến chợ.</small>}
        {j.crop&&<small>{j.sites[0].label} → Chợ nông sản · Thu mua {money(j.purchase)}/lô + cước {money(j.distancePay)}. Giá chốt khi nhận ca. Giao nhiều một loại làm giảm giá loại đó và tăng giá loại kia. Dừng và kéo phanh tay tại mỗi điểm.</small>}
        {j.sites&&!j.airport&&!j.construction&&!j.crop&&<small>Xe chuyên dụng theo ca · Dừng tại 2 điểm GPS, kéo phanh tay và vận hành thiết bị.</small>}
        {j.steps&&<small>{j.steps.join(" → ")} · Trang bị gắn theo ca</small>}
        {j.tickets&&<small>{j.tickets.seats} vé × {money(j.tickets.fare)} · {kind==='intercity'&&profile.vehicle==='coach'?'Nhận lệnh, kiểm vé, xếp hành lý, dừng trạm và bàn giao':'Bán theo 3 nhóm tại bến, quyết toán khi trả khách'}</small>}
        {!!j.handoffPay&&<small>Đỗ bên phải, xuống xe bê hàng · Đã gồm {money(j.handoffPay)} giao tận tay</small>}
        {!!j.distancePay&&<small>Đã gồm {money(j.distancePay)} theo quãng đường</small>}
        {active?.next&&<p>Đơn {(active.leg??1)+1} · {jobs[active.next.kind].title} → {offer({...profile,active:active.next},active.next.kind).to}</p>}
        <p>{j.customer} · {j.item}</p><p>{j.from} → {j.to} · {j.metres} m</p>
        {qualityBonus[kind]&&<small>Thưởng {money(qualityBonus[kind])} nếu đúng giờ, dừng trong 3 m và không thêm hư hỏng.</small>}
        {kind==='material'&&<small>Xuống xe tại kho, dùng xe nâng xếp pallet A và C lên xe tải.</small>}
        {kind==='container'&&<small>Kho ↔ cảng · {profile.vehicle==='pro-prime'?'Đầu kéo cá nhân':'Có tải C1, 350 XP · Mượn đầu kéo'}. Lùi vào chốt, kéo phanh tay để ghép.</small>}
        {kind==='taxi'&&<small>Phụ phí {money(j.surcharge)} đã gồm trong giá · Chốt khi nhận chuyến</small>}
        <strong>{money(j.quoted)} · +{j.xp} XP</strong>
        {!j.passenger&&!j.steps&&<small>Lãi dự kiến sau năng lượng · {money(j.quoted-energyBudget(profile,j.metres))}</small>}
        {!active&&j.metres>0&&<small>{money(Math.round(j.quoted*1000/j.metres))}/km từ điểm nhận đến đích</small>}
        <p>Thưởng +5 XP nếu đi trong {j.seconds} giây từ lúc nhận và không thêm hư hỏng.</p>{j.passenger&&<small>5 sao · Trừ 1 nếu trễ, 1 nếu dừng cách đích trên 3 m và 2 nếu xe thêm hư hỏng.</small>}
        {kind==='vip'&&!active&&<small>Yêu cầu uy tín 80/100 · Xem biên bản trong Điện thoại → Cứu hộ</small>}
        {kind==='express'&&<small>Đúng giờ thưởng thêm 30.000 ₫</small>}
        <p>{profile.vehicle.startsWith('pro-')&&canDrive(profile,kind)?fleet.find(v=>v.id===profile.vehicle)?.label:kind==='tipper'?'Xe ben hoặc tải C1':j.airport?market(profile).fleet.find(v=>v.id===profile.vehicle)?.label:j.vehicle?fleet.find(v=>v.id===j.vehicle).label:cycle?cycle.label:kind==='bus'?'Có tải C1 · Mượn xe buýt':j.truck?'Tải C1':j.passenger?'Xe con':'Ô tô'} · {j.level} XP {active && (active.status==='accepted'?active.pickupAt?'· Hẹn '+appointmentLabel(active.pickupAt):'· Chưa nhận':'· Đã nhận')}</p>
        <div><button className="button exam-primary" disabled={busy||stranded||!active&&!canDrive(profile,kind)}
          onClick={()=>active?resumeWorld():act('accept',kind)}>{active?'Tiếp tục':canDrive(profile,kind)?'Nhận việc':'Chưa đủ điều kiện'}</button>
          {active && <button className="button button-light" disabled={busy} onClick={()=>act('cancel')}>Hủy chuyến</button>}</div>
      </article>
    })}</div>
    <section className="career-homes" aria-label="Nhà ở">
      <h2><House size={20}/> Nhà ở</h2>
      {profile.homes?.includes('room') && <div><span><strong>Phòng trọ tại nhà mái ngói</strong><small>Miễn phí · {profile.home==='room'?'Điểm xuất phát':'Chỗ ở ban đầu'}</small></span>
        <button className="button button-light" disabled={busy||!!active} onClick={()=>enter('room')}>Vào phòng</button></div>}
      <p>{active?'Hoàn thành hoặc hủy chuyến để mua nhà khi lái tự do.':'Dẫn đường tới lô đất, dừng xe để mua rồi quay về đây chọn mẫu nhà. Đỗ trong ô trắng để lưu điểm xuất phát.'}</p>
      {Object.entries(homes).map(([key,h])=><div key={key}>
        <span><strong>{h.land&&!profile.homes?.includes(key)?'Đất ':''}{h.label}{(!h.land||profile.homes?.includes(key))&&' · '+homeType(key,profile.estate?.plots?.[key])}</strong><small>{profile.home===key?'Điểm xuất phát':profile.homes?.includes(key)?designs[profile.estate?.plots?.[key]]?.name??'Đã sở hữu':profile.estate?.plots?.[key]==='land'?'Đã mua đất · Chọn mẫu nhà':money(h.land??h.price)}</small></span>
        {profile.estate?.plots?.[key]==='land'&&Object.entries(designs).map(([style,plan])=>{
          const cost=plan.cost*housingScale(profile);
          return <button key={style} className="button exam-primary" disabled={busy||!!active||profile.balance<cost}
            onClick={async()=>{
              if(await act('build',key+':'+style))enter(key);
            }}>{plan.name} · {money(cost)}</button>;
        })}
        {profile.homes?.includes(key)&&<button className="button button-light" disabled={busy||!!active} onClick={()=>enter(key)}>
          {profile.estate?.leases?.[key]?'Hợp đồng thuê':'Vào nhà'}</button>}
        <button className="button button-light" disabled={busy||stranded||!!active}
          aria-label={'Dẫn đường đến '+h.label} onClick={()=>{
            const drive=run??driveRun(profile);setPanel(null);
            drive.homeDestination=drive.route.places.find(p=>p.home===key).stop;
            setRun(drive);
          }}>Dẫn đường</button>
      </div>)}
    </section>

    {!!profile.history.length&&<section className="trip-log">
      <header><h2>Chuyến đã hoàn thành</h2><span>{profile.history.length} chuyến gần nhất</span></header>
      <ol>{profile.history.map(h=><li key={h.id}>
        <span>{jobs[h.kind]?.title??'Chuyến cũ'}</span>
        {h.stars>0&&<small aria-label={h.stars+' trên 5 sao'}>{h.stars}/5 ★</small>}
        <strong>+{money(h.reward)}</strong>
      </li>)}</ol>
    </section>}
    </>}


  </main></div></>;
}
