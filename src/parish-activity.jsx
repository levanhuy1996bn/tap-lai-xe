import React from 'react';
import {roomAction,notes,phrase} from './game/parish-activities.js';

export function ParishActivity({car,refresh}){
  const v=car.roomVisit;
  if(!v)return <div className="mass-cue room-cue"><span>{car.roomActivity}</span></div>;
  const {plan,phase,index,room}=v;
  function button(label,value){
    return <button key={value} type="button" onClick={()=>{if(roomAction(car,v,value))refresh()}}>{label}</button>;
  }
  const ready=phase==='ready',done=phase==='done';
  return <section className="mass-cue room-cue parish-activity" aria-label={room.name}>
    <div aria-live="polite">
      {ready?car.roomActivity:done?plan.done:<>
        <strong>{room.name} · {plan.title}</strong>
        {plan.question&&<div>{plan.question}</div>}
        {room.type==='choir'&&<div>Chơi lại {phrase.map((n,i)=>
          <span key={i} className={i===index?'current-note':''}>{notes[n]} </span>)}</div>}
        {plan.steps&&<div>Bước {index+1}/{plan.steps.length} · {plan.steps[index]}{phase==='working'?'…':''}</div>}
        {v.hint&&<div>{v.hint}</div>}
      </>}
    </div>
    <div className="room-actions">
      {ready?button(plan.title,'join'):done?button('Làm lại','join'):plan.steps?
        phase==='working'?<progress max="1.6" value={Math.max(0,1.6-v.until+car.datClock)}/>:button(plan.steps[index],'work'):
        plan.choices.map(button)}
      {!ready&&button(done?'Xong':'Rời hoạt động','leave')}
    </div>
  </section>;
}
