import React,{useEffect,useRef,useState} from 'react';
import {createExamAudio} from '../exam-audio.js';
import {engineFrame} from '../game/engine-sound.js';
import {loadDrivingSettings} from '../driving-settings.js';

export default function Listen({vehicle}){
  const [playing,setPlaying]=useState(false);
  const current=useRef(null);
  useEffect(()=>()=>{
    current.current?.();
  },[]);
  function toggle(){
    if(current.current){current.current();setPlaying(false);return}
    const player=createExamAudio(),settings=loadDrivingSettings();
    player.enable();
    player.mix(settings.roadVolume*settings.engineVolume/100,false);
    const started=performance.now();
    const car={vehicle,gear:'D',driveGear:1,engineOn:true,speed:0};
    const peak=vehicle.redline??(vehicle.id==='bmw-330i'?6600:6200);
    function tick(){
      const t=(performance.now()-started)/1000;
      if(t>6.5||document.hidden){toggle();return}
      const gas=t>.65&&t<4.4;
      const rpm=t<.65?850:t<2.9?850+(peak-900)*(t-.65)/2.25:
        t<4.4?peak*(.61+.24*(t-2.9)):850+(peak-850)*Math.exp(-2*(t-4.4));
      car.driveGear=t<2.9?1:2;
      car.speed=Math.min(30,Math.max(0,t-.65)*8);
      car.shiftTime=Math.max(0,.12-Math.abs(t-2.9));
      const f=engineFrame(car,{throttle:gas});
      player.engine({...f,rpm,hz:rpm*f.voice.order/60},settings.batterySaver);
    }
    const timer=setInterval(tick,45);
    current.current=()=>{
      clearInterval(timer);
      player.engine(null);
      setTimeout(()=>player.close(),160);
      current.current=null;
    };
    setPlaying(true);
    tick();
  }
  return <button type="button" className="button button-light" aria-pressed={playing} onClick={toggle}>
    {playing?'Dừng nghe':'Nghe tiếng máy'}
  </button>;
}
