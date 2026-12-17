import {useEffect,useMemo,useState,useRef} from 'react';
import {resolveGraphics} from './game/device-profile.js';

export function useGraphics(preferences){
  const telemetry=useRef(null);
  const [device,set]=useState(()=>({
    memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,
    touch:matchMedia('(pointer: coarse)').matches,saveData:navigator.connection?.saveData
  }));
  useEffect(()=>{
    let closed=false,battery;
    function refresh(){
      set(prev=>({...prev,saveData:navigator.connection?.saveData,
        battery:battery&&{charging:battery.charging,level:battery.level}}));
    }
    navigator.connection?.addEventListener?.('change',refresh);
    navigator.getBattery?.().then(value=>{
      if(closed)return;
      battery=value;
      refresh();
      battery.addEventListener('levelchange',refresh);
      battery.addEventListener('chargingchange',refresh);
    }).catch(()=>{});
    return ()=>{
      closed=true;
      navigator.connection?.removeEventListener?.('change',refresh);
      battery?.removeEventListener('levelchange',refresh);
      battery?.removeEventListener('chargingchange',refresh);
    };
  },[]);
  const onGpu=useMemo(()=>maxTexture=>set(prev=>({...prev,maxTexture})),[]);
  return useMemo(()=>({...resolveGraphics(preferences,device),device,onGpu,telemetry}),[preferences,device,onGpu]);
}
