import {roadRpm} from './game/drivetrain.js';
import { automaticSoundRpm } from './dat-physics.js';
import React, { useId, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Object3D } from 'three';
import { createExamAudio } from './exam-audio.js';
import { isManual, manualRpm } from './manual-driving.js';
import { datHour } from './dat-clock.js';

export function useRoadEquipment(car, weather, sound, frozen, inputs, biome, view, volume=75,hornButton) {
  const surroundings = useRef(null);
  surroundings.current = { volume, cabin: !car.onFoot && (view==="driver"||view==="cabin"), biome, weather, hour:datHour(car), time:car.datClock };
  const [lights, setLights] = useState(null);
  const [wipe, setWipe] = useState(null);
  const wet = weather === 'rain' || weather === 'snow';
  const hour = datHour(car);
  const lit = lights ?? (wet || weather === 'fog' || hour < 6 || hour >= 18);
  const wiping = wipe ?? wet;

  useEffect(() => {
    if (!sound || frozen) return;
    const player = createExamAudio('sa-hinh',car.vehicle);
    const mix=()=>player.mix(surroundings.current.volume,surroundings.current.cabin);
    const unlock = () => { if (sound) {player.enable();mix()} };
    const mute = () => {
      player.engine(false, 0, false);
      player.road(0, 0);
      player.ambient(null);
    };
    let impact = car.impact, last = -Infinity;
    const timer = setInterval(() => {
      if (document.hidden || !document.hasFocus() || document.querySelector('dialog[open]')) return mute();
      mix();
      player.ambient(surroundings.current);
      const input = inputs.current;
      const electric = car.vehicle.motor === 'electric';
      const load = input.throttle && !input.brake && !car.handbrake ? 1 : 0;
      const rpm = isManual(car.vehicle) ? manualRpm(car, input)
        : car.gear==='D'&&car.driveGear ? roadRpm(car,load)
        : automaticSoundRpm(car.speed, car.gear, load, electric);
      player.engine(car.engineOn, rpm, electric, load);
      const hit = impact !== car.impact && car.impact && car.datClock - last > .25;
      if (hit) last = car.datClock;
      impact = car.impact;
      const rough = car.roadSurface === 'grass' || car.roadSurface === 'trail';
      const wetRoad = surroundings.current.weather === 'rain';
      const rolling = Math.min(1,Math.abs(car.speed)/20) * (rough ? .095 : wetRoad ? .075 : .035);
      player.road(car.slip ?? 0, hit ? car.impact.strength ?? .65 : 0,
        rolling, rough ? 340 : wetRoad ? 2200 : 800);
    }, 65);
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    window.addEventListener('blur', mute);
    document.addEventListener('visibilitychange', mute);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('blur', mute);
      document.removeEventListener('visibilitychange', mute);
      player.close();
    };
  }, [car, sound, frozen, inputs]);

  const toggleLights = () => setLights(!lit);
  const toggleWipe = () => setWipe(!wiping);
  const options = [['Đèn xe',lights,setLights,lit],['Gạt mưa',wipe,setWipe,wiping]].map(([name,value,set,active])=>
    <label key={name}>{name}
      <select value={value===null?'auto':value?'on':'off'} onChange={e=>set(e.target.value==='auto'?null:e.target.value==='on')}>
        <option value="auto">Tự động · {active?'Đang bật':'Đang tắt'}</option>
        <option value="on">Luôn bật</option>
        <option value="off">Luôn tắt</option>
      </select>
    </label>);
  const buttons = <div className="sim-actions road-switches">
    <button aria-pressed={lit} onClick={toggleLights}>Đèn <kbd>L</kbd></button>
    <button aria-pressed={wiping} onClick={toggleWipe}>Gạt mưa <kbd>J</kbd></button>
    {(lights !== null || wipe !== null) && <button onClick={() => { setLights(null); setWipe(null); }}>Tự động</button>}
    {hornButton}
  </div>;
  return { lit, wiping, options, buttons, toggleLights, toggleWipe };
}

export function Windshield({ wiping, damage, cabin, wet,film=false }) {
  const dropId=useId().replaceAll(':','');
  if (!wet && !wiping && damage < 40) return null;
  return <svg aria-hidden="true" className="road-glass" style={{height: cabin ? '42%' : '56%'}} viewBox="0 0 1000 500" preserveAspectRatio="none">
    {wet&&film&&<defs><radialGradient id={dropId} cx=".4" cy=".34" r=".68">
      <stop stopColor="#fff" stopOpacity=".97"/><stop offset=".32" stopColor="#b1d4e7" stopOpacity=".07"/>
      <stop offset=".75" stopColor="#092a41" stopOpacity=".54"/><stop offset="1" stopColor="#ecffff"/>
    </radialGradient></defs>}
    {wet && Array.from({length:film?118:60}, (_, i) => {
      const r=1.05+(i*97%31)*.086;
      return <ellipse key={i} className={wiping?'road-drop':film?'glass-bead':''} opacity={film?.72:.4}
        cx={film?24+(i*137+i*i*3)%957:100+i*137%800} cy={film?25+(i*73+i*i*7)%440:85+i*73%355}
        rx={film?r:1.3} ry={film?1.45*r:4} fill={film?'url(#'+dropId+')':'#d4f2ff'}
        style={{animationDelay: -(i % 12) / 9 + 's',animationDuration:film&&!wiping?(2+i%6)+'s':undefined}}/>;
    })}
    {damage >= 40 && <g fill="none" stroke="#e7faff" opacity={Math.min(.85, damage / 100)}>
      {[0, 50, 95, 148, 191, 230, 289, 330].map(angle =>
        <path key={angle} transform={`translate(791 187) rotate(${angle})`}
          d="M0 0 L23 -6 38 3 60 0 84 10 125 6 M38 3 l8 15 24 10 M23 -6 l-2 -17"/>)}
    </g>}
    {wiping && [340,785].map(x => <g key={x} transform={`translate(${x} 480)`}>
      <g className="road-blade" stroke="#161d22" strokeLinecap="round">
        <path d="M0 0 L-26 -160 0 -240" fill="none" strokeWidth="6"/>
        <path d="M0 -98 L0 -371" strokeWidth="10"/>
      </g>
    </g>)}
  </svg>;
}

export function VehicleLights({ vehicle, lit, reverse, exterior, damage }) {
  const aim = useMemo(() => new Object3D(), []);
  const { front, rear, halfWidth } = vehicle.body;
  const level = Math.floor(damage / 10);
  useLayoutEffect(() => {
    const shell = exterior.current?.getObjectByName('body-shell');
    if (!shell || !level) return;
    const original = shell.geometry;
    const dent = original.clone();
    const p = dent.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const distance = Math.hypot(p.getX(i) - .4, p.getZ(i) - front, p.getY(i) - .75);
      p.setZ(i, p.getZ(i) + .032 * level * Math.max(0, 1 - distance / .85) ** 2);
    }
    dent.computeVertexNormals();
    shell.geometry = dent;
    return () => { shell.geometry = original; dent.dispose(); };
  }, [level, exterior, front]);
  return <>
    <primitive object={aim} position={[0, -.25, front - 13]}/>
    <spotLight position={[0, .81, front - .22]} target={aim} intensity={lit ? 340 : 0}
      angle={.52} penumbra={.72} distance={38} color="#fff6df"/>
    {[-1,1].map(side => <group key={side}>
      {lit && <mesh position={[side * halfWidth * .68, .73, front - .04]}>
        <boxGeometry args={[.23,.066,.05]}/><meshBasicMaterial color="#fff9db" toneMapped={false}/>
      </mesh>}
      {lit && <mesh position={[side * halfWidth * .68, .76, rear + .055]}>
        <boxGeometry args={[.23,.048,.035]}/><meshBasicMaterial color="#cc1824" toneMapped={false}/>
      </mesh>}
      {reverse && <mesh position={[side * halfWidth * .51, .665, rear + .075]}>
        <boxGeometry args={[.142,.06,.035]}/><meshBasicMaterial color="white" toneMapped={false}/>
      </mesh>}
    </group>)}
  </>;
}
