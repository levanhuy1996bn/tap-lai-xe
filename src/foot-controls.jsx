import {cycleAngles,changeCycleView} from './game/camera-views.js';
import {tankLabel} from './game/fuel.js';
import {bicycles,bikeControl} from './game/bicycle.js';
import React from 'react';
import {ArrowUp,ArrowDown,ArrowLeft,ArrowRight,RotateCcw,RotateCw,Camera,ScanLine,Eye,Footprints,ChevronsUp} from 'lucide-react';
import {outfits} from './game/on-foot.js';
import {TouchStick} from './touch-stick.jsx';
import './touch-stick.css';

export default function FootControls({entry,compact,input,trigger,car,focusDriving,choose,update,canBorrow,borrow,openRoom,shop,onStick,onJump,arrowPad}) {
  const drag = React.useRef(null);
  const p = car.onFoot;
  const b=p.bike;
  const motor=b?.vehicle.motor;
  const stick=compact&&!arrowPad;
  const [hint,showHint]=React.useState('');
  React.useEffect(()=>{
    if(!compact||!b||b.side||b.speed>.1)return;
    try{
      const key='vdo:touch-hint:'+(motor?'motor':'cycle');
      if(sessionStorage.getItem(key))return;
      sessionStorage.setItem(key,'1');
      const go=stick?'Đẩy cần về hướng muốn đi':motor?'Giữ ↑ để tăng ga':'Giữ ↑ để đạp';
      showHint(go+' · Vuốt để nhìn quanh');
      const timer=setTimeout(()=>showHint(''),4800);
      return ()=>{clearTimeout(timer);showHint('')};
    }catch{}
  },[compact,!!b,b?.side,motor]);
  const [,refresh]=React.useReducer(n=>n+1,0);
  const toggle=(key,label,text,pressed)=><button type="button" title={label} aria-label={label} aria-pressed={pressed}
    onClick={()=>{bikeControl(b,key);refresh()}}>{text}</button>;
  const dx = car.x-p.x, dz = car.z-p.z;
  const bearing = Math.atan2(dx,-dz)+p.yaw;
  const hold = (action,label,icon) => {
    const release = event => update('foot'+event.pointerId,action,false);
    return <button type="button" data-pressed={!!input[action]} aria-label={label} title={label}
      onContextMenu={event=>event.preventDefault()}
      onPointerDown={event=>{
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        update('foot'+event.pointerId,action,true);
      }} onLostPointerCapture={release} onPointerUp={release} onPointerCancel={release}>{icon}</button>;
  };
  return <>
    <div aria-hidden="true" className="foot-look"
      onPointerDown={e=>{
        if(drag.current)return;
        drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
        p.looking=true;
        if(b)b.dragging=true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        if (drag.current?.id!==e.pointerId || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const delta=(e.clientX-drag.current.x)*.008;
        if(b){
          b.look-=delta;
          b.pitch=Math.max(-.28,Math.min(.54,(b.pitch??0)+(e.clientY-drag.current.y)*.004));
        }
        else p.yaw-=delta;
        drag.current.x=e.clientX;drag.current.y=e.clientY;
      }}
      onLostPointerCapture={()=>{drag.current=null;p.looking=false;if(b)b.dragging=false}}/>
    <div className="foot-info" data-cycle={!!b&&!b.side}>
      {trigger}
      {car.boostUntil>car.datClock&&<span>Tăng sức · {Math.ceil(car.boostUntil-car.datClock)} s</span>}
      {!car.careerCycle && <span><ArrowUp size={16} style={{transform:'rotate('+bearing+'rad)'}}/> Xe · {Math.round(Math.hypot(dx,dz))} m</span>}
      {(!b||b.side!==0)&&<button onClick={()=>openRoom(null)}>Tủ đồ</button>}
      {shop&&<button onClick={()=>openRoom(shop)}>Vào {shop.label}</button>}
      {b ? <>
        {!b.side&&<>
          <button aria-label="Đổi góc xe hai bánh" onClick={()=>{changeCycleView(b);refresh();focusDriving()}} title={cycleAngles[b.view]}>{compact?<Camera size={19}/>:cycleAngles[b.view]}</button>
          <button aria-label={b.view==='rear'?'Quay lại':'Nhìn sau'} onClick={()=>{changeCycleView(b,b.view==='rear'?b.previousView??'chase':'rear');refresh();focusDriving()}} aria-pressed={b.view==='rear'}>{compact?<Eye size={19}/>:b.view==='rear'?'Quay lại':'Nhìn sau'}</button>
          <button onClick={()=>{b.look=b.pitch=0;focusDriving()}} aria-label="Căn góc">{compact?<ScanLine size={19}/>:"Căn góc"}</button>
        </>}
        <strong>{b.speed<0?(b.side?'Dắt lùi ':'Lùi '):''}{Math.round(Math.abs(b.speed)*3.6)} km/h</strong>
        {motor?<><span>{motor==='electric'?'Pin':'Xăng'} {motor==='electric'?Math.floor(b.energy*10)/10+'%':tankLabel(b.vehicle.id,b.energy)}{b.load?' · '+b.load+' kg':''}</span>
          {b.vehicle.ratios && <span>{toggle('KeyC','Giảm số (C)','−')} Số {b.gear} {toggle('KeyV','Tăng số (V)','+')}</span>}
          <span>{toggle('KeyZ','Xi nhan trái (Z)','◀',b.signal===-1)}
          {toggle('KeyL','Đèn xe (L)','Đèn',b.lights)}
          {toggle('KeyX','Xi nhan phải (X)','▶',b.signal===1)}</span>
          {!b.energy && <span>{car.careerCycle?'Về gara để nạp năng lượng':'Dừng xe để nạp'}</span>}
        </>:<label title={'Sức bền '+Math.ceil(b.stamina)+'%'}>{!compact&&'Sức bền '}<progress aria-label="Sức bền" value={b.stamina} max={100}/>{!compact&&' '+Math.ceil(b.stamina)+'%'}</label>}
        {motor && !car.careerCycle && b.energy<100 && <button disabled={Math.abs(b.speed)>.08}
          onClick={()=>{b.energy=100;refresh()}}>{motor==='electric'?'Sạc':'Đổ xăng'}</button>}
        {!car.careerCycle && <button onClick={()=>borrow(null)}>Trả xe</button>}
      </> : <>
      <button onClick={()=>{p.waveUntil=performance.now()+2400;focusDriving()}}>Vẫy tay</button>
      <select aria-label="Ngoại hình nhân vật"  value={p.outfit} onChange={e=>{choose(Number(e.target.value));focusDriving()}}>
        {outfits.map(([label],i)=><option key={i} value={i}>{label}</option>)}
      </select>
      {canBorrow && <select aria-label="Mượn xe đạp" value="" onChange={e=>borrow(bicycles.find(v=>v.id===e.target.value))}>
        <option value="" disabled>Mượn xe đạp</option>
        {bicycles.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}
      </select>}
      </>}
    </div>
    {hint&&b&&!b.side&&Math.abs(b.speed)<.1&&<div role="status" className="pedal-hint">{hint}</div>}
    {stick?<TouchStick onMove={onStick} label={b&&!b.side?'Cần lái: đẩy lên để đi, nghiêng để rẽ, kéo xuống để phanh':'Cần di chuyển: đẩy nhẹ để đi, đẩy hết để chạy'}/>:<div className="foot-pad">
      {hold('lookLeft','Xoay trái (Q)',<RotateCcw/>)}
      {hold('throttle',motor&&!b.side?'Tăng ga (W)':b&&!b.side?'Đạp (W)':p.water?'Bơi tới (W)':'Đi tới (W)',<ArrowUp/>)}
      {hold('lookRight','Xoay phải (R)',<RotateCw/>)}
      {hold('left','Sang trái (A)',<ArrowLeft/>)}
      {b&&!b.side?hold('pushBack','Phanh rồi lùi bằng chân (↓)',b.push>0?'Lùi':<ArrowDown/>):hold('brake','Đi lùi (S)',<ArrowDown/>)}
      {hold('right','Sang phải (D)',<ArrowRight/>)}
    </div>}
    {(!b || !b.side) && <div className="foot-run" data-stick={stick||undefined}>
      {b && !stick && hold('frontBrake','Phanh trước (F)','Trước')}
      {b && hold('bothBrakes','Phanh cả hai (Space)','Phanh')}
      {!b && !p.water && onJump && <button type="button" aria-label="Nhảy (dấu cách)" title="Nhảy (dấu cách)" onContextMenu={e=>e.preventDefault()}
        onPointerDown={e=>{e.preventDefault();onJump()}}><ChevronsUp size={20}/> Nhảy</button>}
      {!motor && hold('sprint','Giữ Shift khi tiến',b?'Tăng sức':p.water?'Bơi nhanh':<><Footprints size={18}/> Chạy</>)}
    </div>}
    <div className="foot-tip">{b&&!b.side&&'Giữ ↓ phanh rồi lùi · '}{b ? b.side?'W/S dắt xe · A/D xoay · Enter lên xe':motor?'W ga · A/D rẽ · S/F phanh · L đèn · Z/X xi nhan':'W đạp · A/D rẽ · F/S phanh trước/sau · Shift tăng sức' : entry ? 'WASD di chuyển · Q/R xoay'+(entry.label?' · Enter '+entry.label.toLowerCase():'') : 'WASD di chuyển · Giữ hoặc bấm Shift để chạy · Dấu cách nhảy · Q/R xoay · Enter lên xe'}</div>
  </>;
}
