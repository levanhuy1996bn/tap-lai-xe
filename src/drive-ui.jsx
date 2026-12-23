import {navigateToPage} from './game/routes.js';
import React, { useRef, useState } from 'react';
import { Camera, ArrowLeft, ArrowRight, ArrowUp, House, ChevronUp, CircleParking, TriangleAlert } from 'lucide-react';
import { isManual } from './manual-driving.js';
import { moveTouchSteering } from './drive-controls.js';
import { steeringWheelRange } from './driving-settings.js';

export const TOUCH_LAYOUT = '(any-pointer: coarse), (max-width: 760px), (max-width: 960px) and (max-height: 540px)';
const PEDAL_SHORTCUTS = { left: 'ArrowLeft', right: 'ArrowRight', brake: 'S Space', throttle: 'ArrowUp W', clutch: 'C' };
const GEARS = [
  { name: 'P', label: 'Đỗ', key: 'P' }, { name: 'R', label: 'Lùi', key: 'R' },
  { name: 'N', label: 'Mo', key: 'N' }, { name: 'D', label: 'Tiến', key: 'D' },
];

const MANUAL_GEARS = ['1', '3', '5', 'N', '2', '4', 'R'].map(name => ({
  name, label: name === 'N' ? 'Mo' : name === 'R' ? 'Lùi' : 'Tiến', key: /^[12]$/.test(name) ? 'Shift+' + name : name,
}));
import {nextView} from './game/camera-views.js';
export {viewsFor} from './game/camera-views.js';

export function CycleView({vehicle,view,setView}){
  return <button type="button" aria-label="Góc nhìn tiếp theo (X)" title="Góc nhìn tiếp theo (X)"
    data-camera={view} onClick={()=>setView(current=>nextView(vehicle,current))}>X</button>;
}

export function MobileHome({onLeave,disabled=false,world,cycle,view}) {
  const ref=useRef(null);
  const pending=useRef(false);
  React.useLayoutEffect(()=>{
    const viewport=window.visualViewport;
    const frame=ref.current.closest('.compact-sim');
    if(!viewport||!frame)return;
    let raf;
    function fit(){
      // Keep browser zoom usable. The CSS dynamic viewport remains the fallback.
      if(viewport.scale!==1||!viewport.height){
        frame.style.removeProperty('--visible-height');
        frame.style.removeProperty('--visible-top');
        return;
      }
      frame.style.setProperty('--visible-height',viewport.height+'px');
      frame.style.setProperty('--visible-top',viewport.offsetTop+'px');
    }
    function schedule(){
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(fit);
    }
    fit();
    viewport.addEventListener('resize',schedule);
    viewport.addEventListener('scroll',schedule);
    return ()=>{
      cancelAnimationFrame(raf);
      viewport.removeEventListener('resize',schedule);
      viewport.removeEventListener('scroll',schedule);
      frame.style.removeProperty('--visible-height');
      frame.style.removeProperty('--visible-top');
    };
  },[]);
  async function home(){
    if(pending.current)return;
    pending.current=true;
    try{
      if(await onLeave())navigateToPage('');
    }finally{pending.current=false}
  }
  if(world)return <button type="button" ref={ref} className="drive-home" hidden={!cycle}
    data-camera={cycle?view:undefined} aria-label="Đổi góc nhìn ô tô" disabled={disabled} onClick={cycle}><Camera size={20}/></button>;
  return <button type="button" ref={ref} className="drive-home" aria-label="Về sảnh" title="Về sảnh"
    disabled={disabled} onClick={home}><House size={21} aria-hidden="true"/></button>;
}

export function DriveViews({ views, view, setView }) {
  return <>
    <div className="view-choices" role="group" aria-label="Góc nhìn xe">
      {views.map(item => <button key={item.id} type="button" aria-pressed={view === item.id}
        title={item.label}
        onClick={() => setView(item.id)}>{item.label}</button>)}
    </div>
    <select className="touch-view" aria-label="Chọn góc nhìn xe" value={view} onChange={event => setView(event.target.value)}>
      {views.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
    </select>
  </>;
}

export function DriveMirrors({ view, settings, truck, xforce, mirrorRefs }) {
  const feeds = [
    ...((view === 'driver' && settings.mirrors) ? ['Gương trái', truck ? null : 'Gương giữa', 'Gương phải'] : [null, null, null]),
    ...(settings.shoulders ? ['Qua vai trái', 'Qua vai phải'] : [null, null]),
    settings.secondView ? 'Góc nhìn phụ' : null,
  ];
  return feeds.map((label, i) => label &&
    <div className={'mirror mirror-' + i + (xforce && (i === 0 || i === 2) ? ' xforce-side-mirror' : '')} key={label}>
      <div className="mirror-glass" aria-hidden="true" ref={el => { mirrorRefs.current[i] = el; }} />
      <span>{label}</span>
    </div>);
}

const preventControlMenu = event => event.preventDefault();

export function DriveHud({ assist,car, autoGear, rpm, signal, hazards, onSignal, onHazards }) {
  return <div className="sensor" data-blind-left={assist?.left} data-blind-right={assist?.right} onContextMenu={preventControlMenu}>
    <HoldCompatibleButton className="signal-btn" aria-label="Xi nhan trái" aria-keyshortcuts="1"
      aria-pressed={signal?.direction === 'left'} title="Xi nhan trái (1)" onActivate={() => onSignal('left')}><ArrowLeft size={17} /></HoldCompatibleButton>
    <span className="hud-gear">{car.gear === 'D' && autoGear ? 'D' + autoGear : car.gear}</span>
    <span className="hud-speed" style={{'--arc':Math.min(250,Math.abs(car.speed)*5)+'deg'}}>{Math.round(Math.abs(car.speed) * 3.6)} {car.absActive?<small style={{color:'#ffda73'}} title="Chống bó cứng phanh">ABS</small>:<small>km/h</small>}</span>
    {rpm != null && <span className="hud-rpm">{rpm} <small>v/ph</small></span>}
    <HoldCompatibleButton className="signal-btn" aria-label="Xi nhan phải" aria-keyshortcuts="2"
      aria-pressed={signal?.direction === 'right'} title="Xi nhan phải (2)" onActivate={() => onSignal('right')}><ArrowRight size={17} /></HoldCompatibleButton>
    <HoldCompatibleButton className="signal-btn touch-hazard" aria-label="Đèn cảnh báo nguy hiểm"
      aria-pressed={hazards !== null} onActivate={onHazards}><TriangleAlert size={17} /></HoldCompatibleButton>
  </div>;
}

function DriveButton({ keys, label, caption = label, action, onInput, pressure, active, disabled, children }) {
  const pointer = useRef(null);
  const [pressed, setPressed] = useState(false);
  const isFootPedal = action === 'throttle' || action === 'brake';
  const fill = disabled ? 0 : pressure ?? Number(pressed || active);
  function release(event) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    setPressed(false);
    onInput(action, false);
  }
  return <button type="button" className={isFootPedal ? 'drive-key foot-pedal' : 'drive-key'}
    aria-label={label} aria-keyshortcuts={PEDAL_SHORTCUTS[action]}
    data-pedal={action} data-pressed={pressed} disabled={disabled}
    onPointerDown={event => {
      if (pointer.current !== null || event.button !== 0) return;
      event.preventDefault();
      pointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      setPressed(true);
      onInput(action, true);
    }}
    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
    onKeyDown={event => { if (event.code === 'Enter') onInput(action, true); }}
    onKeyUp={event => { if (event.code === 'Enter') onInput(action, false); }}
    onBlur={() => { if (pointer.current === null) onInput(action, false); }}>
    <kbd>{children}{keys}</kbd><span className="drive-key-label">{caption}</span>
    {isFootPedal ? <span className="foot-pedal-track" data-measured={pressure != null} aria-hidden="true">
      <span style={{ transform: `scaleY(${fill})` }} />
    </span> : pressure != null && <span className="drive-pedal-force" aria-hidden="true">
      <span style={{ width: Math.round(fill * 100) + '%' }} />
    </span>}
  </button>;
}

function TouchWheel({ onSteer, steer, steerLimit, wheelDegrees }) {
  const drag = useRef(null);
  const rim = useRef(null);
  function move(event) {
    const current = drag.current;
    if (current?.id !== event.pointerId) return;
    const points = event.nativeEvent.getCoalescedEvents?.();
    if (points?.length) {
      for (const point of points) moveTouchSteering(current, point.clientX, point.clientY);
    } else moveTouchSteering(current, event.clientX, event.clientY);
    onSteer(current.value);
  }
  function release(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    onSteer(null);
  }
  return <div className="touch-wheel" role="group" aria-label="Vô lăng, kéo quanh vành để đánh lái"
    onPointerDown={event => {
      if (drag.current || event.button !== 0) return;
      event.preventDefault();
      const handle = event.currentTarget;
      const { left, top, width, height } = rim.current.getBoundingClientRect();
      drag.current = { id: event.pointerId, x: left + width / 2, y: top + height / 2, deadZone: rim.current.offsetWidth * .16,
        value: steer / steerLimit, halfRange: wheelDegrees * Math.PI / 360, previous: null };
      handle.setPointerCapture(event.pointerId);
      onSteer(moveTouchSteering(drag.current, event.clientX, event.clientY));
    }} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <div className="touch-wheel-rim" ref={rim} style={{ transform: 'rotate(' + (steer / steerLimit * (wheelDegrees / 2)) + 'deg)' }} aria-hidden="true">
      <i className="wheel-marker"/><i className="wheel-spokes"/><i className="wheel-hub"/>
    </div>
    <span>Xoay vành để lái</span>
  </div>;
}

function HoldCompatibleButton({ onActivate, ...props }) {
  const touch = useRef(null);
  function markEnd(event) {
    if (touch.current?.id === event.pointerId) touch.current.at = performance.now();
  }
  return <button {...props} type="button"
    onPointerDown={event => {
      if (event.currentTarget.disabled) return;
      const finger = event.pointerType === 'touch';
      if (!finger && (event.pointerType !== 'pen' || event.button !== 0)) {
        touch.current = null;
        return;
      }
      event.preventDefault();
      touch.current = { id: event.pointerId, at: performance.now() };
      onActivate();
    }}
    onPointerUp={markEnd}
    onPointerCancel={markEnd}
    onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') touch.current = null;
    }}
    onClick={() => {
      // A compatibility click may identify itself as a mouse click after touch.
      if (touch.current && performance.now() - touch.current.at < 900) return;
      onActivate();
    }} />;
}

export function DriveControls({
  car, settings, touchLayout, compact, showMobileBelt, hidden, onInput, onSteer, clutchPosition, clutchHeld, onClutchPosition,
  onGear, onEngine, onHandbrake, signal, onSignal, belt, onBelt, hazards, onHazards, pedalPressure,
}) {
  const manual = isManual(car.vehicle);
  const [gearsOpen, setGearsOpen] = useState(false);
  const wheel = <TouchWheel onSteer={onSteer} steer={car.steer} steerLimit={car.vehicle.steerLimit}
    wheelDegrees={steeringWheelRange(car.vehicle, settings)} />;
  const directionButtons = <div className="pedals steer-keys" role="group" aria-label="Đánh lái">
    <DriveButton label="Trái" action="left" disabled={car.done} onInput={onInput}><ArrowLeft size={12} /></DriveButton>
    <DriveButton label="Phải" action="right" disabled={car.done} onInput={onInput}><ArrowRight size={12} /></DriveButton>
  </div>;
  const pedals = <div data-swap={compact&&settings.swapPedals} className="pedals drive-pedals" role="group" aria-label="Ga và phanh">
    <DriveButton label="Phanh" keys="Space" action="brake" disabled={car.done} onInput={onInput} pressure={pedalPressure?.brake} active={car.pedalInputs?.brake} />
    <DriveButton label="Ga" action="throttle" disabled={car.done} onInput={onInput} pressure={pedalPressure?.throttle} active={car.pedalInputs?.throttle}><ArrowUp size={12} /></DriveButton>
  </div>;
  const engine = <HoldCompatibleButton className="drive-key engine-control" aria-label="Bật tắt động cơ" aria-keyshortcuts="I"
    title="Bật tắt động cơ (I)" aria-pressed={car.engineOn} disabled={car.done} onActivate={onEngine}>
    <span className="engine-indicator" aria-hidden="true" />
    <span className="engine-control-label" aria-hidden="true">START<br />STOP</span>
  </HoldCompatibleButton>;
  const gears = <div className={'gears' + (manual ? ' manual-gears' : '')} hidden={compact && !gearsOpen}
    role="group" aria-label={manual ? 'Cần số sàn' : 'Cần số tự động'}>
    {(manual ? MANUAL_GEARS : GEARS).map(gear => <HoldCompatibleButton key={gear.name}
      title={gear.label + ' (' + gear.key + ')'} aria-label={'Số ' + gear.name + ' · ' + gear.label}
      aria-keyshortcuts={gear.key} aria-pressed={car.gear === gear.name}
      disabled={car.done} onActivate={() => { onGear(gear.name); setGearsOpen(false); }}>
      <strong>{gear.name}</strong>{gear.key !== gear.name && <kbd aria-hidden="true">{gear.key}</kbd>}
    </HoldCompatibleButton>)}
  </div>;
  const clutchLevel = Math.round(car.clutch * 100);
  const clutch = manual && <div className="clutch-controls">
    <output className="touch-clutch-level" aria-label="Mức bàn đạp côn">{clutchLevel}%</output>
    <DriveButton keys="C" label="Đạp côn" caption={touchLayout ? 'Côn' : 'Đạp côn'} action="clutch"
      disabled={car.done} onInput={onInput} pressure={compact ? car.clutch : undefined} />
    {!compact && <label><span>Hành trình côn <output>{clutchLevel}%</output></span>
      <input type="range" min="0" max="100" step="5" value={clutchHeld ? 100 : clutchPosition}
        style={{ '--clutch-level': clutchLevel + '%' }} disabled={car.done}
        aria-label="Giữ vị trí bàn đạp côn" onChange={event => onClutchPosition(Number(event.target.value))} />
    </label>}
  </div>;

  if (compact && !hidden) return <div className="compact-drive" data-layout={settings.controlLayout} data-control-size={settings.controlSize} aria-label="Điều khiển cảm ứng" onContextMenu={preventControlMenu}>
    <div className="compact-shift">
      <div className="compact-shift-controls">
        <HoldCompatibleButton className="compact-key compact-gear-toggle" aria-label={'Chọn số · ' + car.gear}
          aria-expanded={gearsOpen} disabled={car.done}
          onActivate={() => setGearsOpen(open => !open)}><strong>{car.gear}</strong><ChevronUp size={14} /></HoldCompatibleButton>
        {engine}
        {showMobileBelt && <HoldCompatibleButton className="compact-key" aria-pressed={belt} aria-label="Dây an toàn"
          disabled={car.done} onActivate={onBelt}>Dây</HoldCompatibleButton>}
        <HoldCompatibleButton className="compact-key compact-parking" aria-label={car.handbrake ? 'Hạ phanh tay' : 'Kéo phanh tay'}
          aria-pressed={car.handbrake} disabled={car.done} onActivate={onHandbrake}>
          <CircleParking size={15} aria-hidden="true" />{car.handbrake ? 'Hạ' : 'Kéo'}
        </HoldCompatibleButton>
      </div>
      {gears}
    </div>
    <div className="compact-steering">
      <div className="compact-signals" aria-label="Đèn tín hiệu" role="group">
        <HoldCompatibleButton className="signal-btn" aria-label="Xi nhan trái" aria-pressed={signal?.direction === 'left'}
          onActivate={() => onSignal('left')} disabled={car.done}><ArrowLeft size={19} /></HoldCompatibleButton>
        <HoldCompatibleButton className="signal-btn compact-hazards" aria-label="Đèn cảnh báo nguy hiểm"
          aria-pressed={hazards !== null} onActivate={onHazards} disabled={car.done}><TriangleAlert size={19} /></HoldCompatibleButton>
        <HoldCompatibleButton className="signal-btn" aria-label="Xi nhan phải" aria-pressed={signal?.direction === 'right'}
          onActivate={() => onSignal('right')} disabled={car.done}><ArrowRight size={19} /></HoldCompatibleButton>
      </div>
      {wheel}{directionButtons}
    </div>
    <div className="compact-pedals">
      {clutch}{pedals}
    </div>
  </div>;

  return <>
    <div className={'control-strip' + (manual ? ' manual-controls' : '')} onContextMenu={preventControlMenu} hidden={hidden}>
      {wheel}{directionButtons}{pedals}{engine}{gears}{clutch}
    </div>
    <div className="exam-controls drive-utilities" onContextMenu={preventControlMenu} hidden={hidden}>
      <div className="signal-shortcuts" role="group" aria-label="Phím xi nhan">
        <HoldCompatibleButton aria-keyshortcuts="1" aria-pressed={signal?.direction === 'left'} disabled={car.done}
          onActivate={() => onSignal('left')}>Xi nhan trái <kbd>1</kbd></HoldCompatibleButton>
        <HoldCompatibleButton aria-keyshortcuts="2" aria-pressed={signal?.direction === 'right'} disabled={car.done}
          onActivate={() => onSignal('right')}>Xi nhan phải <kbd>2</kbd></HoldCompatibleButton>
      </div>
      <HoldCompatibleButton aria-keyshortcuts="F" aria-pressed={car.handbrake} disabled={car.done} onActivate={onHandbrake}>
        {car.handbrake ? 'Phanh tay đang kéo' : 'Phanh tay đã hạ'} <kbd>F</kbd>
      </HoldCompatibleButton>
      <button type="button" aria-keyshortcuts="B" aria-pressed={belt} disabled={car.done} onClick={onBelt}>Dây an toàn <kbd>B</kbd></button>
      <HoldCompatibleButton className="drive-hazards" aria-keyshortcuts="H" aria-pressed={hazards !== null}
        disabled={car.done} onActivate={onHazards}>Đèn cảnh báo <kbd>H</kbd></HoldCompatibleButton>
    </div>
  </>;
}
