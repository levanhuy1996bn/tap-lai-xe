import React from 'react';
import {courtyardAction} from './game/parish-events.js';

export function Courtyard({car,refresh}){
  const v=car.courtyard;
  const {site,event,actor,target,person:p,joined}=v;
  const host=event?.host;
  const atHost=event&&actor===host;
  function button(action,label){
    return <button type="button" onClick={()=>{if(courtyardAction(car,v,action))refresh()}}>{label}</button>;
  }
  function guide(x,z){
    const dx=site.x+x-p.x,dz=site.z+z-p.z,yaw=car.soundYaw??p.yaw??0;
    const angle=Math.atan2(dx,-dz)+yaw;
    const arrow='↑↗→↘↓↙←↖'[(Math.round(angle*4/Math.PI)+8)%8];
    return arrow+' '+Math.ceil(Math.hypot(dx,dz))+' m';
  }
  const close=target&&Math.hypot(site.x+target[0]-p.x,site.z+target[1]-p.z)<=1.85;
  return <section className="mass-cue room-cue parish-activity" aria-label="Sân giáo xứ">
    {event&&<div><strong>{event.title}</strong> · {event.hours}<br/>
      {event.done?'Đã tham gia hôm nay':target?
        [event.action,' · ',v.index+1,'/',event.points.length,' · ',guide(...target)]:
        (joined?'Báo hoàn thành với ':'Gặp ')+host.name+(atHost?'':' · '+guide(host.x,host.z))}
    </div>}
    {actor&&<div aria-live="polite">{actor.name}{v.reply?' · '+v.reply:''}</div>}
    <div className="room-actions">
      {close&&button('work',event.action)}
      {atHost&&!event.done&&!joined&&button('join','Nhận việc')}
      {atHost&&joined&&!target&&button('finish','Báo hoàn thành')}
      {!joined&&actor&&<>
        {button('wave','Chào hỏi')}
        {button('time','Hỏi lịch lễ')}
        {button('directions',actor.role==='priest'?'Hỏi đường đến hang đá':actor.role==='sister'?'Hỏi lớp giáo lý':'Hỏi chỗ đỗ xe')}
      </>}
      {joined&&button('cancel','Hủy việc')}
    </div>
  </section>;
}
