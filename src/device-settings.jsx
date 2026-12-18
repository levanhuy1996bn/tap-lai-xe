import React,{useEffect,useState} from 'react';
import {deviceState as state,devices,selectedPad,stopTilt,orientation,sample,profile,save,defaults} from './device-input.js';

export default function DeviceSettings({dialog}){
  const [,refresh]=useState(0);
  const [error,setError]=useState('');
  const render=()=>refresh(n=>n+1);
  useEffect(()=>{
    const timer=setInterval(()=>{if(dialog.current?.open)render()},200);
    return ()=>clearInterval(timer);
  },[dialog]);
  const pads=devices(), pad=selectedPad(pads), mode=state.mode;
  const id=pad?'pad:'+pad.id:mode;
  const cfg=profile(id,pad);
  const update=patch=>{save(id,{...cfg,...patch});render()};
  const data=sample();
  async function choose(next){
    setError('');
    stopTilt();
    state.mode=next;
    save('mode',next==='tilt'?'off':next);
    render();
    if(next!=='tilt')return;
    try {
      const sensor=window.DeviceOrientationEvent;
      if(!sensor || (sensor.requestPermission && await sensor.requestPermission()!=='granted'))throw Error();
      if(state.mode==='tilt')window.addEventListener('deviceorientation',orientation);
    }catch{
      if(state.mode==='tilt'){state.mode='off';setError('Không đọc được cảm biến. Hãy kiểm tra HTTPS và quyền chuyển động.');}
    }
    render();
  }
  const slider=(key,label,min,max)=><label>{label} · {cfg[key]}%
    <input type="range" min={min} max={max} value={cfg[key]} onChange={e=>update({[key]:+e.target.value})}/></label>;
  return <details className="device-summary device-controls">
    <summary>Thiết bị lái · {pad?'Đã kết nối':mode==='tilt'?'Nghiêng máy':'Tùy chỉnh'}</summary>
    <div className="setting-options">
      <label>Nguồn điều khiển<select value={mode} onChange={e=>choose(e.target.value)}>
        <option value="auto">Tự nhận tay cầm Xbox / PlayStation</option>
        <option value="off">Chỉ bàn phím và cảm ứng</option>
        <option value="tilt">Nghiêng điện thoại</option>
        {pads.map(p=><option key={p.index} value={'pad:'+p.id}>{p.id}</option>)}
        {!pad&&mode.startsWith('pad:')&&<option value={mode}>Đã ngắt kết nối</option>}
      </select></label>
      {error&&<span role="alert">{error}</span>}
      {mode==='tilt'?<>
        <small>{data?'Giữ máy ở tư thế lái thẳng rồi cân chỉnh.':'Đang chờ cảm biến. Giữ điện thoại ở tư thế lái thẳng.'}</small>
        <button type="button" className="button button-light" disabled={!data} onClick={()=>{state.center=state.tilt;render()}}>Đặt lại tâm lái</button>
      </>:<small>Bấm một nút để trình duyệt nhận thiết bị. Cần trái để lái, RT/R2 để ga, LT/L2 để phanh. Với vô lăng, chọn thiết bị và kiểm tra trục khi xe đang đỗ.</small>}
      {data&&<>
        <b>Lái {Math.round(data.steer*100)}% · Ga {Math.round(data.gas*100)}% · Phanh {Math.round(data.brake*100)}%</b>
        {pad&&<>
          <label>Trục lái<select value={cfg.axis} onChange={e=>update({axis:+e.target.value})}>
            {pad.axes.map((v,i)=><option key={i} value={i}>Trục {i+1} · {v.toFixed(2)}</option>)}
          </select></label>
          {['gas','brake'].map(key=><label key={key}>{key==='gas'?'Ga':'Phanh'}<select value={cfg[key]} onChange={e=>update({[key]:e.target.value})}>
            <option value="none">Không dùng</option>
            {pad.buttons.map((b,i)=><option key={i} value={'b'+i}>Nút {i+1}</option>)}
            {pad.axes.flatMap((v,i)=>['+','-'].map(sign=><option key={sign+i} value={sign+i}>Trục {i+1} ({sign}) · {v.toFixed(2)}</option>))}
          </select></label>)}
        </>}
        {slider('dead','Vùng chết',0,45)}
        {slider('gain','Độ nhạy',40,200)}
        <label className="setting-check"><input type="checkbox" checked={cfg.invert} onChange={()=>update({invert:!cfg.invert})}/> Đảo chiều lái</label>
        <button type="button" className="button button-light" onClick={()=>update(pad && pad.mapping!=='standard'?{...defaults,gas:'none',brake:'none'}:defaults)}>Khôi phục mặc định</button>
        <small>Thông số lưu riêng trên trình duyệt này. Bật lại cảm biến khi vào chuyến mới.</small>
      </>}
    </div>
  </details>;
}
