import React,{useCallback,useEffect,useRef} from 'react';

export function useVehicleSounds(vehicle,settings,period,muted){
  const enabled=settings.hornEnabled&&!muted;
  const volume=settings.roadVolume;
  const ticking=settings.signalSound&&!muted&&volume>0;
  const audio=useRef(null),active=useRef(null);
  const unlock=useCallback(()=>{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    const ctx=audio.current??=new Audio();
    if(ctx.state!=='running')void ctx.resume().catch(()=>{});
    return ctx;
  },[]);
  const enableSignal=useCallback(()=>{if(ticking)unlock()},[ticking,unlock]);
  useEffect(()=>{
    if(!ticking||period==null)return;
    let timer;
    function tick(){
      const elapsed=Math.max(0,performance.now()-period);
      const phase=Math.floor(elapsed/380);
      const ctx=audio.current;
      if(ctx&&!document.hidden&&document.hasFocus()&&!document.querySelector('dialog[open]')){
        const tone=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
        tone.type='triangle';
        tone.frequency.setValueAtTime(phase%2?810:1190,now).exponentialRampToValueAtTime(315,now+.034);
        gain.gain.setValueAtTime(0,now).linearRampToValueAtTime(.15*volume/100,now+.002)
          .exponentialRampToValueAtTime(.0001,now+.06);
        tone.connect(gain).connect(ctx.destination);
        tone.start(now);
        tone.stop(now+.065);
      }
      timer=setTimeout(tick,Math.ceil(380-elapsed%380));
    }
    tick();
    return ()=>clearTimeout(timer);
  },[period,ticking,volume]);
  const honk=useCallback(down=>{
    if(!down){
      active.current?.();
      active.current=null;
      return;
    }
    if(!enabled||!volume||active.current)return;
    const ctx=unlock();
    if(!ctx)return;
    const gain=ctx.createGain(),start=ctx.currentTime;
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0,start).linearRampToValueAtTime(.11*volume/100,start+.012);
    const heavy=vehicle.commercial||vehicle.licence==='C1'||vehicle.serviceBus;
    const tones=(heavy?[285,355]:vehicle.motor==='electric'?[465,585]:[405,505]).map(hz=>{
      const tone=ctx.createOscillator();
      tone.type='triangle';
      tone.frequency.value=hz;
      tone.connect(gain);
      tone.start(start);
      return tone;
    });
    active.current=()=>{
      // Keep a quick tap audible even while the audio context is starting.
      const end=Math.max(start+.11,ctx.currentTime);
      gain.gain.setTargetAtTime(0,end,.012);
      tones.forEach(tone=>tone.stop(end+.08));
    };
  },[vehicle,enabled,volume,unlock]);
  useEffect(()=>{
    const stop=()=>honk(false);
    window.addEventListener('blur',stop);
    document.addEventListener('visibilitychange',stop);
    return ()=>{
      stop();
      window.removeEventListener('blur',stop);
      document.removeEventListener('visibilitychange',stop);
    };
  },[honk]);
  useEffect(()=>()=>{void audio.current?.close();audio.current=null},[]);
  const hornButton=enabled&&volume>0&&<button className="road-horn" title="Giữ để bấm còi (K)" aria-label="Còi" aria-keyshortcuts="K"
    onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);honk(true)}}
    onLostPointerCapture={()=>honk(false)}
    onClick={e=>{if(!e.detail){honk(true);honk(false)}}}>Còi<kbd>K</kbd></button>;
  return {honk,hornButton,enableSignal};
}
