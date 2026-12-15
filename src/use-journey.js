import {drivingMs} from './game/poll.js';
import {newId} from './uuid.js';
import {useCallback,useEffect,useRef,useState} from 'react';
import {supabase} from './account.jsx';
import {careerPosition} from './game/career.js';

// Sequence belongs to a mounted driver, not to an individual network request.
export function useJourney(run,profile,lock){
  const [client]=useState(()=>newId());
  const seq=useRef(0),pending=useRef(null),last=useRef('');
  const [status,show]=useState('');
  const revision=profile?.revision;
  const send=useCallback(async(force=false)=>{
    if(!run||!profile?.care)return;
    if(pending.current){
      if(!force)return;
      await pending.current;
    }
    const car=run.car,pos=careerPosition(car);
    const key=[revision,pos.x,pos.z,car.damage,car.energy].join('/');
    if(!force&&(lock.current||key===last.current))return;
    const request=(async()=>{
      try{
        const {data,error}=await supabase.rpc('vdo_checkpoint',{
          p_client:client,p_seq:++seq.current,p_revision:revision,
          p_x:pos.x,p_z:pos.z,p_speed:pos.speed,p_damage:car.damage??0,p_energy:car.energy??100
        }).abortSignal(AbortSignal.timeout(7000));
        if(error||!data)throw error;
        if(data.status==='ok'){
          last.current=key;
          if(data.energy!=null)car.energy=Math.min(car.energy??100,data.energy);
          if(data.damage!=null)car.damage=Math.max(car.damage??0,data.damage);
          show('');
          return true;
        }
        if(data.status==='wait')return true;
        if(data.status==='stale'&&force)return 'stale';
        show(({busy:'Chuyến đang mở ở thiết bị khác.',stale:'Hồ sơ đã thay đổi. Mở lại Nghề nghiệp để tải bản mới.',
          gap:'Đoạn vừa rồi chưa được xác nhận. Tiếp tục lái để ghi nhận quãng đường.'})[data.status]||'Đang chờ xác nhận hành trình.');
      }catch{show('Chưa kết nối được máy chủ. Sẽ thử lại khi có mạng.')}
      return false;
    })();
    pending.current=request;
    try{return await request}finally{if(pending.current===request)pending.current=null}
  },[run,profile,client,revision,lock]);
  useEffect(()=>{
    if(!run||!profile?.care){show('');return}
    last.current='';
    const retry=()=>{if(!document.hidden)void send()};
    const timer=setInterval(retry,drivingMs.checkpoint);
    window.addEventListener('online',retry);
    document.addEventListener('visibilitychange',retry);
    retry();
    return ()=>{clearInterval(timer);window.removeEventListener('online',retry);document.removeEventListener('visibilitychange',retry)};
  },[send,run,profile]);
  return {status,send};
}
