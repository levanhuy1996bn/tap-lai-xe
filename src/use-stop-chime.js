import {useEffect} from 'react';

// The stop name remains visible even when autoplay is blocked.
export function useStopChime(message,enabled){
  useEffect(()=>{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!enabled||!message||!Audio)return;
    let ctx;
    try{
      ctx=new Audio();
      const start=ctx.currentTime+.03;
      const tone=ctx.createOscillator(),volume=ctx.createGain();
      tone.frequency.value=880;
      volume.gain.setValueAtTime(0,start);
      volume.gain.linearRampToValueAtTime(.065,start+.012);
      volume.gain.exponentialRampToValueAtTime(.0001,start+.48);
      tone.connect(volume).connect(ctx.destination);
      tone.onended=()=>ctx.close().catch(()=>{});
      tone.start(start);
      tone.stop(start+.5);
      return ()=>{
        tone.onended=null;
        if(ctx.state!=='closed')ctx.close().catch(()=>{});
      };
    }catch{
      ctx?.close().catch(()=>{});
    }
  },[message,enabled]);
}
