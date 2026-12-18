import {tankLabel} from './game/fuel.js';
import {bicycles,bikeControl} from './game/bicycle.js';
import React from 'react';
import {ArrowUp,ArrowDown,ArrowLeft,ArrowRight,RotateCcw,RotateCw,Footprints} from 'lucide-react';
import {outfits} from './game/on-foot.js';

export default function FootControls({input,trigger,car,focusDriving,choose,update,canBorrow,borrow,openRoom,shop}) {
  const drag = React.useRef(null);
  const p = car.onFoot;
  const b=p.bike;
  const motor=b?.vehicle.motor;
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
        drag.current=e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        if (drag.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const delta=(e.clientX-drag.current)*.008;
        if(b)b.look-=delta;
        else p.yaw-=delta;
        drag.current=e.clientX;
      }}
      onLostPointerCapture={()=>{drag.current=null}}/>
    <div className="foot-info">
      {trigger}
      {car.boostUntil>car.datClock&&<span>Tăng sức · {Math.ceil(car.boostUntil-car.datClock)} s</span>}
      {!car.careerCycle && <span><ArrowUp size={16} style={{transform:'rotate('+bearing+'rad)'}}/> Xe · {Math.round(Math.hypot(dx,dz))} m</span>}
      {(!b||b.side!==0)&&<button onClick={()=>openRoom(null)}>Tủ đồ</button>}
      {shop&&<button onClick={()=>openRoom(shop)}>Vào {shop.label}</button>}
      {b ? <>
        <strong>{b.speed<0?(b.side?'Dắt lùi ':'Lùi '):''}{Math.round(Math.abs(b.speed)*3.6)} km/h</strong>
        {motor?<><span>{motor==='electric'?'Pin':'Xăng'} {motor==='electric'?Math.floor(b.energy*10)/10+'%':tankLabel(b.vehicle.id,b.energy)}{b.load?' · '+b.load+' kg':''}</span>
          {b.vehicle.ratios && <span>{toggle('KeyC','Giảm số (C)','−')} Số {b.gear} {toggle('KeyV','Tăng số (V)','+')}</span>}
          <span>{toggle('KeyZ','Xi nhan trái (Z)','◀',b.signal===-1)}
          {toggle('KeyL','Đèn xe (L)','Đèn',b.lights)}
          {toggle('KeyX','Xi nhan phải (X)','▶',b.signal===1)}</span>
          {!b.energy && <span>{car.careerCycle?'Về gara để nạp năng lượng':'Dừng xe để nạp'}</span>}
        </>:<label>Sức bền <progress value={b.stamina} max={100}/> {Math.ceil(b.stamina)}%</label>}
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
    <div className="foot-pad">
      {hold('lookLeft','Xoay trái (Q)',<RotateCcw/>)}
      {hold('throttle',motor&&!b.side?'Tăng ga (W)':b&&!b.side?'Đạp (W)':'Đi tới (W)',<ArrowUp/>)}
      {hold('lookRight','Xoay phải (R)',<RotateCw/>)}
      {hold('left','Sang trái (A)',<ArrowLeft/>)}
      {b&&!b.side?hold('pushBack','Phanh rồi lùi bằng chân (↓)',b.push>0?'Lùi':<ArrowDown/>):hold('brake','Đi lùi (S)',<ArrowDown/>)}
      {hold('right','Sang phải (D)',<ArrowRight/>)}
    </div>
    {(!b || !b.side) && <div className="foot-run">
      {b && hold('frontBrake','Phanh trước (F)','Trước')}
      {b && hold('bothBrakes','Phanh cả hai (Space)','Phanh')}
      {!motor && hold('sprint','Giữ Shift khi tiến',b?'Tăng sức':<><Footprints size={18}/> Chạy</>)}
    </div>}
    <div className="foot-tip">{b&&!b.side&&'Giữ ↓ phanh rồi lùi · '}{b ? b.side?'W/S dắt xe · A/D xoay · Enter lên xe':motor?'W ga · A/D rẽ · S/F phanh · L đèn · Z/X xi nhan':'W đạp · A/D rẽ · F/S phanh trước/sau · Shift tăng sức' : 'WASD di chuyển · Shift chạy · Q/R xoay · Enter lên xe'}</div>
  </>;
}
