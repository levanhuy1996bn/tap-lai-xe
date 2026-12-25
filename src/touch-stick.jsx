import React from 'react';
import {stickRadius,stickVector,trailOrigin} from './game/touch-stick.js';

export function TouchStick({label,onMove}) {
  const base=React.useRef(null),knob=React.useRef(null),grip=React.useRef(null),send=React.useRef(onMove);
  send.current=onMove;
  const release=()=>{
    if(!grip.current)return;
    grip.current=null;
    base.current?.removeAttribute('data-held');
    base.current?.removeAttribute('data-run');
    if(base.current)base.current.style.transform='';
    if(knob.current)knob.current.style.transform='';
    send.current(null);
  };
  React.useEffect(()=>{
    const hide=()=>release();
    window.addEventListener('blur',hide);
    document.addEventListener('visibilitychange',hide);
    return ()=>{
      window.removeEventListener('blur',hide);
      document.removeEventListener('visibilitychange',hide);
      release();
    };
  },[]);
  const move=event=>{
    const g=grip.current;
    if(g?.id!==event.pointerId)return;
    g.origin=trailOrigin(g.origin,event.clientX,event.clientY,g.radius);
    const dx=event.clientX-g.origin.x,dy=event.clientY-g.origin.y;
    const vector=stickVector(dx,dy,g.radius),scale=Math.min(1,g.radius/Math.max(1,Math.hypot(dx,dy)));
    base.current.style.transform=`translate(${g.origin.x-g.home.x}px,${g.origin.y-g.home.y}px)`;
    knob.current.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;
    base.current.toggleAttribute('data-run',vector?.force>.9);
    send.current(vector);
  };
  return <>
    <div className="stick-zone" aria-hidden="true" onContextMenu={e=>e.preventDefault()}
      onPointerDown={event=>{
        if(grip.current)return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const box=base.current.getBoundingClientRect(),home={x:box.x+box.width/2,y:box.y+box.height/2};
        const point={x:event.clientX,y:event.clientY},radius=Math.min(stickRadius,box.width*.42);
        const near=Math.hypot(point.x-home.x,point.y-home.y)<box.width/2;
        grip.current={id:event.pointerId,home,radius,origin:near?home:point};
        base.current.setAttribute('data-held','');
        move(event);
      }}
      onPointerMove={move}
      onPointerUp={e=>{if(e.pointerId===grip.current?.id)release()}}
      onPointerCancel={e=>{if(e.pointerId===grip.current?.id)release()}}
      onLostPointerCapture={e=>{if(e.pointerId===grip.current?.id)release()}}/>
    <div className="foot-pad stick-pad" role="img" aria-label={label}>
      <div ref={base} className="stick-base"><i ref={knob}/></div>
    </div>
  </>;
}
