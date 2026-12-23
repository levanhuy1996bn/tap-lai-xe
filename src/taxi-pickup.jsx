import {SeatedDriver} from './vehicle-detail.jsx';
import {taxiMotion} from './game/vehicle-pose.js';
import {DAT_MOTORCYCLES} from './dat-vehicle-types.js';
import {TwoWheelerBody} from './dat-vehicles.jsx';
import TaxiCabin from './taxi-cabin.jsx';
import {billKey} from './game/taxi-bill.js';
import {boardTaxi,alightTaxi,directTaxi,requestStop} from './game/taxi-pickup.js';
import React,{useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {DAT_EXPLORATION_VEHICLES} from './vehicles.js';
import {Parked} from './walk-garage.jsx';
import {Sign,Box} from './yard.jsx';
import {money} from './game/career.js';
import {cancelTaxi,requestTaxi,taxiPlaces} from './game/taxi-pickup.js';

const model={...DAT_EXPLORATION_VEHICLES.find(v=>v.id==='xforce'),paint:'#f1b92d'};
function MotorTaxi({session}){
  const body=useRef(),rider=useRef(),wheels=useRef([]);
  const bot=useRef({vehicle:DAT_MOTORCYCLES[0],travel:0,speed:0,outfit:1,shirt:'#157562'}).current;
  useFrame((_,dt)=>{
    bot.speed=session.current.taxiPickup?.speed??0;
    bot.travel+=bot.speed*dt;
    bot.passenger=!!session.current.onFoot?.ride;
    for(const wheel of wheels.current)if(wheel)wheel.rotation.x=-bot.travel/bot.vehicle.wheelRadius;
  });
  return <group rotation-y={Math.PI} position-z={-bot.vehicle.wheelbase/2}>
    <TwoWheelerBody bot={bot} bodyRef={body} riderRef={rider} wheelRefs={wheels}/>
  </group>;
}
export function PickupVehicle({session,route}){
  const hatch=useRef(),bag=useRef(),motion=useRef({}),driver=useRef({});
  const shell=useRef(),door=useRef(),interior=useRef(),root=useRef(),[plate,show]=useState('');
  useFrame((_,dt)=>{
    const taxi=session.current.taxiPickup,p=taxi?.pose;
    if((p?taxi.plate:'')!==plate)show(p?taxi.plate:'');
    if(!root.current)return;
    root.current.visible=!!p;
    const seated=session.current.onFoot?.ride?.id==='taxi';
    shell.current.visible=taxi?.seat==='bike'||!seated;
    interior.current.visible=seated&&taxi?.seat!=='bike';
    door.current.visible=taxi?.seat!=='bike'&&taxi?.door>0;
    door.current.rotation.y=(taxi?.door??0)*1.08;
    if(!p)return;
    const m=taxiMotion(motion.current,taxi,dt);
    m.right=(taxi.status==='arrived'||taxi.status==='stopped'||taxi.door>0)&&Math.sin(session.current.datClock*8)>0;
    m.door=taxi.door??0;
    if(hatch.current){
      const loading=['arrived','opening','stopped','leaving'].includes(taxi.status);
      m.hatch=(m.hatch??0)+((loading?1:0)-(m.hatch??0))*(1-Math.exp(-dt*6));
      hatch.current.visible=m.hatch>.01;
      hatch.current.rotation.x=1.64*m.hatch;
      bag.current.position.z=-1.69-.48*m.hatch;
      bag.current.position.y=.65+.1*m.hatch;
    }
    driver.current.steer=m.steer;driver.current.braking=m.brake;
    root.current.position.set(p.x,route.heightAt(p.x,p.z)+.025,p.z);
    shell.current.rotation.set(-m.pitch,0,m.roll);
    root.current.rotation.y=p.yaw;
  });
  if(!plate)return null;
  return <group ref={root} visible={false}>
    <group ref={interior}><TaxiCabin/></group>
    <group ref={door} position={[-.91,0,0]}>
      <Box position={[0,.73,-.53]} size={[.09,.6,1.06]} color="#efb526"/>
      <Box position={[0,1.25,-.53]} size={[.04,.45,1.05]} color="#263b49"/>
      <Box position={[-.062,.93,-.86]} size={[.04,.04,.2]} color="#ece6da"/>
    </group>
    <group ref={shell}>
    {session.current.taxiPickup?.seat==='bike'?<MotorTaxi session={session}/>:<>
    <Parked vehicle={model} motion={motion} plate={plate}/>
    <group rotation-y={Math.PI} position-z={(model.body.front+model.body.rear)/2}>
      <SeatedDriver vehicle={model} session={driver}/>
    </group>
    <Box position={[0,.44,-1.57]} size={[1.33,.115,.64]} color="#2f343b"/>
    <group ref={hatch} position={[0,1.48,-1.87]}>
      <Box position={[0,-.23,-.13]} size={[1.19,.48,.068]} color="#263b49"/>
      <Box position={[0,-.69,-.23]} size={[1.2,.46,.092]} color={model.paint}/>
      <Box position={[0,-.62,-.29]} size={[.32,.045,.04]} color="#212a36"/>
    </group>
    <group ref={bag} position={[-.26,.65,-1.69]}>
      <Box position={[0,0,0]} size={[.45,.26,.49]} color="#805b43"/>
      <Box position={[0,.15,0]} size={[.17,.045,.065]} color="#312b28"/>
    </group>
    <Box position={[0,1.81,0]} size={[.8,.29,.36]} color="#ffcd39"/>
    {[0,Math.PI].map(angle=><group rotation-y={angle} key={angle}>
      <Sign text="TAXI" position={[0,1.81,.19]} width={.74} height={.27} post={false} ink="#172c36" color="#ffdb44"/>
    </group>)}
    </>}
    </group>
  </group>;
}

export function TaxiStatus({car,cancel,navigate,run,phone,busy}){
  const [error,warn]=useState('');
  const [dest,choose]=useState(3);
  const [stars,rate]=useState(5);
  const t=car.taxiPickup;
  const p=car.onFoot??car;
  const gap=Math.ceil(Math.hypot(p.x-t.plan.curb.x,p.z-t.plan.curb.z));
  const profile=phone?.profile;
  const bill=profile?.driver_life?.taxi;
  if(t.status==='payment')return <div className="taxi-status">
    <b>Hóa đơn · {t.driver} · {t.plate}</b>
    <span>{t.to.name} · {money(t.fare)}</span>
    {bill?.trip===t.code?<><span>Đã thanh toán</span>
      <select aria-label="Đánh giá tài xế" value={stars} onChange={e=>rate(+e.target.value)}>
        {[5,4,3,2,1].map(s=><option key={s} value={s}>{s} sao</option>)}
      </select>
      <button disabled={busy} onClick={async()=>{if(await phone.act('taxi_rate',bill.id+':'+stars))cancel()}}>Gửi đánh giá</button>
      <button disabled={busy} onClick={cancel}>Bỏ qua</button></>:
      <button disabled={busy} onClick={()=>phone.act('taxi_pay',billKey(t))}>Thanh toán</button>}
  </div>;
  if(t.trip)return <div className="taxi-status">
    <b>{t.to.name} · {money(t.fare)}</b>
    {t.status==='opening'||t.status==='closing'||t.status==='leaving'?<span>{t.seat==='bike'?'Đang lên hoặc xuống xe…':'Đang mở hoặc đóng cửa…'}</span>:<>
      <span>Kéo để ngắm cảnh · {Math.ceil(t.line.length-t.progress)} m</span>
      <button onClick={()=>{t.look=t.look?0:-Math.PI/2;t.pitch=0}}>{t.look?'Nhìn trước':'Nhìn cửa sổ'}</button>
      {t.blocked>3&&<span>Đang kẹt xe · Có thể đổi điểm đến</span>}
      {t.status==='moving'&&!t.early&&<button onClick={()=>requestStop(run)}>Yêu cầu dừng</button>}
      {t.early&&t.status==='moving'&&<span>{t.noStop?'Chưa có lề trống · Tiếp tục tới đích':'Đang vào lề phải'}</span>}
      {t.status==='stopped'&&<button onClick={()=>warn(alightTaxi(run))}>Xuống xe bên phải</button>}
      <select aria-label="Điểm đến mới" value={dest} onChange={e=>choose(+e.target.value)}>
        {taxiPlaces.map((s,i)=><option key={i} value={i}>{s.name}</option>)}
      </select>
      <button onClick={()=>{
        const reason=directTaxi(run,taxiPlaces[dest],profile.balance);
        if(!reason)t.status='moving';
        warn(reason);
      }}>Đổi điểm đến</button>
    </>}
    {error&&<span role="alert">{error}</span>}
  </div>;
  return <div className="taxi-status" role="status">
    {t.status==='arrived'&&run&&<button onClick={()=>{
      const error=boardTaxi(run,profile.balance);
      if(!error&&t.seat!=='bike'&&window.matchMedia('(orientation: portrait)').matches)t.look=-Math.PI/2;
      warn(error);
    }}>{t.seat==='bike'?'Lên xe ôm':'Lên taxi'}</button>}
    {error&&<span role="alert">{error}</span>}
    <b>{t.driver} · {t.plate}</b>
    <span>Đến {t.to.name} · Dự kiến {money(t.fare)}</span>
    <span>{t.status==='arrived'?'Taxi đã đến':t.status==='failed'?'Lối vào bị chặn · Hãy gọi lại':t.status==='blocked'?'Đang chờ đường trống':'Xe đến sau khoảng '+t.eta+' giây'}</span>
    {t.pose&&gap<55&&<button onClick={()=>{t.preview=!t.preview}}>{t.preview?'Về nhân vật':'Xem taxi'}</button>}
    {t.status!=='failed'&&<button onClick={()=>navigate(t.plan.curb)}>GPS điểm đón · {gap} m</button>}
    <button onClick={cancel}>{t.status==='failed'?'Đóng yêu cầu':'Hủy taxi'}</button>
  </div>;
}

export function TaxiForm({run,profile,wave,close,directions,north,rail}){
  const [kind,vehicle]=useState('taxi');
  const [from,pick]=useState(rail?6:north?5:-1);
  const [to,end]=useState(north?0:1);
  const [error,warn]=useState('');
  const {car}=run;
  if(car.taxiPickup?.trip||car.taxiPickup?.status==='payment')return <p>Quay lại hành trình taxi.</p>;
  if(car.taxiPickup)return <TaxiStatus car={car} navigate={directions} cancel={()=>{cancelTaxi(car);directions(null)}}/>;
  if(profile.active||profile.driver_life?.ticket)return <p>Hoàn tất công việc hoặc xử lý vé hiện tại trước khi gọi taxi.</p>;
  if(!car.onFoot||car.onFoot.bike)return <p>Xuống xe hoặc dựng xe hai bánh trước khi gọi taxi.</p>;
  const options=taxiPlaces.map((s,i)=><option key={i} value={i}>{s.name}</option>);
  return <section className="trip-form">
    {profile.driver_life?.taxi&&<small>Hóa đơn gần nhất · {profile.driver_life.taxi.plate} · {money(profile.driver_life.taxi.amount)} · {profile.driver_life.taxi.stars??'—'} ★</small>}
    <h3>{wave?'Vẫy taxi bên đường':'Đặt taxi'}</h3>
    {!wave&&<label>Phương tiện<select aria-label="Loại xe đón" value={kind} onChange={e=>vehicle(e.target.value)}>
      <option value="taxi">Taxi</option><option value="bike">Xe ôm</option>
    </select></label>}
    <label>Đón tại<select aria-label="Điểm đón taxi" value={from} disabled={wave} onChange={e=>pick(+e.target.value)}>
      <option value={-1}>Vị trí của tôi</option>{options}
    </select></label>
    <label>Đến<select aria-label="Điểm đến taxi" value={to} onChange={e=>end(+e.target.value)}>{options}</select></label>
    <p>Tài xế sẽ chọn chỗ dừng gần lề đường và báo giá. Hủy miễn phí trước khi lên xe.</p>
    {error&&<p role="alert">{error}</p>}
    <button className="mobile-primary" onClick={()=>{
      const message=requestTaxi(run,from,to,wave,kind);
      if(message){warn(message);return}
      directions(car.taxiPickup.plan.curb);
    }}>{wave?'Giơ tay vẫy xe':'Tìm tài xế'}</button>
  </section>;
}
