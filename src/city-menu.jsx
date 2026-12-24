import {DeckDesk} from './deck-duty.jsx';
import {RiverDesk} from './river-bus.jsx';
import {PierDesk} from './skiff.jsx';
import {MallOps,useMallClock} from './mall-ops.jsx';
import Academy from './academy.jsx';
import Hospital from './hospital.jsx';
import {MallDesk} from './mall-desk.jsx';
import FuelMeter from './fuel-meter.jsx';
import {tankSize} from './game/fuel.js';
import {tiles,newBoard,flip} from './game/neighborhood.js';
import React,{useState,useRef} from 'react';
import {canDrive,money,offer} from './game/career.js';
import {stationQuote} from './game/road-care.js';
import {recordWear} from './game/garage.js';
import {schedule} from './game/city-lots.js';
import {effectSeconds,supplies} from './game/supplies.js';
import {serviceDesk} from './game/service-desks.js';
import {sportChallenge,sports,shoot,startActivity} from './game/city-actions.js';
const Retail=React.lazy(()=>import('./mall-retail.jsx'));
const MallFloors=React.lazy(()=>import('./mall-floors.jsx'));
const CounterRoom=React.lazy(()=>import('./venue.jsx').then(m=>({default:m.CounterRoom})));
import {datHour} from './dat-clock.js';
import './city-menu.css';

const counters={
  bar:['Sen Bar · Nước mát tại quầy.', 'water',[]],
  karaoke:['Karaoke Hồ Sen · Trà sữa tại quầy.', 'milkTea',[]],
  night:['Sạp bánh mì đêm đang nhận đơn giao tận nơi.', 'bread',['bread','food','tea']],
  mall:['Quầy dịch vụ Vịnh Sao · Nhận đơn tại sảnh.', 'coffee',['parcel','express','tea']],
  hospital:['Quầy nước khu chờ · Mở cửa cả ngày.', 'water',['taxi','parcel']],
  school:['Căng tin Ban Mai · Tìm chuyến đưa đón học sinh.', 'bread',['school','paper']],
  market:['Bánh mì vừa ra lò. Bạn lấy một ổ nhé?', 'bread',['food','farm','bread']],
  mart:['Bạn cần mua nước hay nhận chuyến giao hàng?', 'water',['parcel','material','paper']],
  cafe:['Cà phê sữa nhé? Bên trái có ghế dành cho bạn.', 'coffee',[]],
  walk:['Đi dạo một vòng rồi ghé uống nước nhé!', 'water',[]]
};

function ThrowMeter({car,site,kind,close}){
  const results=car.sportRounds?.[kind]??[];
  const label=sports[kind].label;
  const challenge=sportChallenge(car);
  const meter=useRef();
  function attempt(){
    const x=meter.current.getBoundingClientRect();
    const rail=meter.current.parentElement.getBoundingClientRect();
    shoot(car,site,(x.left+x.width/2-rail.left)/rail.width,kind);
    close();
  }
  return <>
    <strong>{sports[kind].name} · {results.length===5?'Kết quả':'Lượt '+(results.length+1)+'/5'} · {results.filter(Boolean).length} điểm</strong>
    <div className="sport-score">{Array.from({length:5},(_,i)=><span key={i} data-hit={results[i]}>{i>=results.length?i+1:results[i]?'✓':'×'}</span>)}</div>
    <div className="sport-trio">
      <strong>{challenge.complete?'Đã chinh phục 3 môn!':'Thử thách 3 môn · Đạt 3/5 mỗi môn'}</strong>
      <div>{challenge.events.map(e=><span key={e.kind} data-won={e.won}>
        {e.won?'✓ ':''}{e.name} · {e.best??'–'}/5
      </span>)}</div>
      <small>Kỷ lục vòng đủ 5 lượt trong chuyến này. Mở bản đồ để tìm sân.</small>
    </div>
    <p>{results.length===5?'Bắt đầu vòng mới. ':''}Chọn “{label}” khi vạch trắng vào vùng xanh.</p>
    <div className="throw-rail"><i ref={meter}/></div>
    <button onClick={attempt}>{label}</button>
  </>;
}

function PairGame(){
  const [board,setBoard]=useState(()=>newBoard());
  const {cards,flipped,found,moves}=board;
  const done=found.length===cards.length;
  React.useEffect(()=>{
    if(flipped.length!==2)return;
    const timer=setTimeout(()=>setBoard(b=>({...b,flipped:[]})),850);
    return ()=>clearTimeout(timer);
  },[flipped]);
  return <>
    <p role="status">{done?'Đã tìm đủ 4 cặp!':'Lật hai ô có cùng hình · '+found.length/2+'/4 cặp'} · {moves} lượt</p>
    <div className="play-pairs">{cards.map((id,i)=>{
      const shown=flipped.includes(i)||found.includes(i);
      const [color,symbol,label]=tiles[id];
      return <button key={i} disabled={shown||flipped.length===2} aria-label={'Ô '+(i+1)+(shown?' · '+label:'')}
        style={shown?{background:color,color:'#16352c'}:undefined}
        onClick={()=>setBoard(b=>flip(b,i))}>{shown?symbol:'?'}</button>;
    })}</div>
    <button onClick={()=>setBoard(newBoard())}>{done?'Chơi tiếp':'Chia lại ô'}</button>
  </>;
}

export default function CityMenu({action,car,mission,close,refuel,home,navigate,taxi}){
  const {site,kind,seat}=action;
  const clock=useMallClock(car,kind==='mall');
  if(clock)action={...action,open:clock.open};
  const [shopping,browse]=useState(false);
  const [floors,explore]=useState(false);
  const [result,show]=useState('');
  const [order,serve]=useState(0);
  const phone=mission?.phone,p=phone?.profile;
  const lunch=kind==='cafe'&&datHour(car)>=11&&datHour(car)<13;
  const [line,key,jobs]=lunch?['Suất trưa · Bánh mì nóng, phục vụ từ 11–13h.','bread',['food','bread']]:counters[kind]??[];
  const menu=action.fair?['bread','milkTea','pho','water']:kind==='cafe'?['pho','bread','coffee','milkTea']:
    ['mall','walk','night'].includes(kind)?[key,'milkTea','pho']:[key];
  const item=supplies[key];
  const desk=mission?.free&&serviceDesk(kind,p);
  const quote=p&&kind==='energy'?stationQuote(recordWear(p,car),site.pump):null;
  const price=quote?.cost??0;
  const available=mission?.free&&p&&jobs?jobs.filter(k=>canDrive(p,k)):[];
  async function transact(op,id){
    const next=await phone.act(op,id);
    if(!next)return;
    if(op==='supply'){
      serve(n=>n+1);
      show('Đã cất '+supplies[id].label.toLowerCase()+' vào túi.');
    }
    else close();
  }
  const cost=kind==='garage'?mission?.repairCost?.(car):null;
  const hour=datHour(car);
  if(kind==='deck-duty')return <DeckDesk {...{site,mission,car,close}}/>;
  if(kind==='river-bus')return <RiverDesk {...{site,mission,car,close}} taxi={()=>taxi('cab')}/>;
  if(kind==='river-pier')return <PierDesk {...{site,mission,car,close}}/>;
  if(kind==='energy'&&tankSize(p?.vehicle??car.vehicle.id))return <FuelMeter {...{car,mission,site,refuel,close}}/>;
  return <section className="city-menu">
    <header>
      <small>{p?'Ví · '+money(p.balance):'Khám phá'}</small>
      <button className="leave" onClick={close}>Quay lại</button>
    </header>
    <h2>{kind==='pairs'?'Lật ô tìm cặp':action.fair?'Chợ cuối tuần · Hoa Nắng':kind==='cafe'?'Bánh mì & cà phê Vòm Lá':site.label}</h2>
    {kind==='mall'&&<>
      {p&&mission.free&&<MallOps {...{clock,p,car}} act={phone.act} busy={mission.busy}/>}
      {clock.closing&&<small>Sắp đóng cửa · 22h</small>}
      {p&&mission.free&&action.open&&<button onClick={()=>browse(true)}>Mua sắm và giải trí</button>}
      {shopping&&<React.Suspense fallback={<p>Đang mở gian hàng…</p>}>
        <Retail closed={!clock.open} p={p} act={phone.act} busy={mission.busy} name={site.label} look={car.onFoot?.look} close={()=>browse(false)}/>
      </React.Suspense>}
      <button onClick={()=>explore(true)}>Sơ đồ tầng · Gửi xe và giao hàng</button>
      {floors&&<React.Suspense fallback={<p>Đang mở sơ đồ…</p>}>
        <MallFloors first={p?.driver_life?.mallOps?.shift?.step} closed={!clock.open} shop={p&&mission.free&&action.open?()=>browse(true):null} car={car} site={site} name={site.label} leave={()=>explore(false)} services={()=>explore(false)}/>
      </React.Suspense>}
    </>}
    {kind==='mall'&&<MallDesk {...{action,mission,car,home,navigate,taxi,transact}}/>}
    {p&&['school','library','garage','market','cafe'].includes(kind)&&<details><summary>Học tập · {kind==='school'?'Ban Mai':kind==='library'?'Đại học Ánh Dương':'Xưởng nghề'}</summary>
      <Academy pickup={action.zone==='pickup'} entry={kind} profile={p} act={phone.act} busy={mission.busy}/>
    </details>}
    {kind==='pairs'&&<PairGame/>}
    {kind==='market'&&<small>Chợ phiên thứ Bảy và Chủ nhật · 6–12h</small>}
    {(kind==='energy'||kind==='garage'||kind==='flats'||action.open&&item&&!site.north)&&
      <React.Suspense fallback={<p>Đang mở cửa…</p>}><CounterRoom kind={kind} hour={hour} order={order}/></React.Suspense>}
    {kind==='garage'&&<>
      <p>Kiểm tra xe · Độ bền {Math.floor(100-car.damage)}%</p>
      <button disabled={!car.damage||mission&&(mission.busy||!cost||cost>mission.balance)}
        onClick={()=>{if(!mission)return refuel();mission.repair();close()}}>
        {!car.damage?'Xe còn tốt':!mission?'Sửa miễn phí':cost?'Sửa xe · '+money(cost):'Về gara để sửa xe'}</button>
    </>}
    {sports[kind]&&<ThrowMeter kind={kind} car={car} site={site} close={close}/>}
    {kind==='energy'&&<>
      {mission?.error&&<p role="alert">{mission.error} Mở lại trạm để cập nhật giá.</p>}
      {quote&&<p>{quote.label} · Giá hôm nay</p>}
      <p>{Math.floor(car.energy)}% còn lại · Xe đang dừng tại trạm</p>
      <button disabled={car.energy>=100||mission?.busy||p&&price>p.balance} onClick={()=>p?transact('fuel',quote.key):refuel()}>
        {car.energy>=100?'Xe đã đầy':action.label+' · '+(p?money(price):'Miễn phí')}</button>
    </>}
    {item&&!site.north&&(action.open?<><p>{site.lake&&kind==='mall'?'Quầy dịch vụ Hồ Sen Plaza':line}</p>
      {!p&&action.fair&&menu.slice(1).map(id=><button key={id} onClick={()=>{serve(n=>n+1);show(supplies[id].label+' · Đã phục vụ tại chỗ')}}>Gọi thử · {supplies[id].label} miễn phí</button>)}
      {!p&&<button onClick={()=>{serve(n=>n+1);show('Đã phục vụ tại chỗ · Không trừ tiền hoặc thêm vào túi.')}}>Gọi thử · {item.label} miễn phí</button>}
      {seat&&<button onClick={()=>{startActivity(car,{kind:'rest',seat});close()}}>Ngồi nghỉ</button>}
      {!p?<p>Vào Nghề nghiệp → Hành trình để mua đồ và nhận việc.</p>:<>
        {menu.map(id=>{
          const s=supplies[id],full=p.supplies?.[id]>=9;
          return <button key={id} disabled={mission.busy||p.balance<s.price||full} onClick={()=>transact('supply',id)}>
            {full?'Túi đầy':p.balance<s.price?'Thiếu tiền':'Mua'} · {s.label} · {money(s.price)}
            <small>{s.effect}</small>
          </button>;
        })}
        {Object.entries(supplies).map(([id,s])=>p.supplies?.[id]>0&&
          <button key={'use-'+id} disabled={mission.busy||effectSeconds(car,id)>0}
            onClick={()=>transact('consume',id)}>
            Dùng {s.label} × {p.supplies[id]}<small>{s.effect}</small>
          </button>)}
        {kind==='hospital'&&<Hospital entry={action.zone} profile={p} act={phone.act} busy={mission.busy}/>}
        {desk&&<div className="service-desk">
          <strong>Nhận ca · {desk.title}</strong>
          <small>{desk.requirements}</small>
          {desk.contract?<button disabled={mission.busy} onClick={()=>transact('accept',desk.kind)}>
            Nhận ca · {money(desk.contract.reward)}
            <small>{desk.contract.steps[0]} tại {desk.contract.from} → {desk.contract.to} · {desk.contract.metres} m</small>
          </button>:<small>Đổi xe hoặc tích lũy đủ XP để nhận ca.</small>}
        </div>}
        {available?.length>0&&<strong>Nhận việc · Theo GPS tới điểm lấy hàng</strong>}
        {available?.map(k=>{
          const j=offer(p,k);
          return <button key={k} disabled={mission.busy} onClick={()=>transact('accept',k)}>
            {j.title} · {money(j.quoted)}<small>{j.from} → {j.to} · {j.metres} m</small>
          </button>;
        })}
        {jobs.length>0&&mission.free&&!desk&&!available.length&&<p>Chưa có đơn phù hợp với xe và cấp hiện tại.</p>}
      </>}
    </>:<p>Đã đóng cửa · {kind==='walk'?'15–23h khi trời khô':site.hours??schedule(kind)}</p>)}
    {(result||mission?.error)&&<p role="status">{mission?.error||result}</p>}

  </section>;
}
