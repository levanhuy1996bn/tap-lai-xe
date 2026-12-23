import {deformPanel} from './game/body-damage.js';
import {beadOpacity,wipeAngle,wipePass} from './game/storm.js';
import {engineFrame} from './game/engine-sound.js';
import React, { useId, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Object3D, Mesh, Raycaster, Vector3, BufferGeometry, LineSegments, LineBasicMaterial } from 'three';
import { createExamAudio } from './exam-audio.js';
import { datHour } from './dat-clock.js';

export function useRoadEquipment(car, weather, frozen, inputs, biome, view, volume=75,hornButton,belt,settings,route,warning,net) {
  const surroundings = useRef(null);
  surroundings.current = { climate:car.climate,frozen, volume, belt,settings,route,warning,net, cabin: !car.onFoot && (view==="driver"||view==="cabin"), biome, weather, hour:datHour(car), time:car.datClock };
  const [lights, setLights] = useState(null);
  const [wipe, setWipe] = useState(null);
  const wet = weather === 'rain' || weather === 'snow';
  const hour = datHour(car);
  const lit = lights ?? (wet || weather === 'fog' || hour < 6 || hour >= 18);
  const wiping = wipe ?? wet;
  surroundings.current.equipment={lit,wiping};

  useEffect(() => {

    const player = createExamAudio();
    const mix=()=>player.mix(surroundings.current.volume,surroundings.current.cabin);
    let muted=false;
    const unlock = () => { muted=false;player.enable();mix() };
    const mute = () => {
      if(muted)return;
      muted=true;
      player.streetMix(null);
      player.engine(null);
      player.driving(null);
      player.ambient(null);
    };
    let impact = car.impact, last = -Infinity;
    const timer = setInterval(() => {
      if (surroundings.current.frozen || document.hidden || !document.hasFocus()) return mute();
      const dialog=document.querySelector('dialog[open]');
      if(dialog){
        if(!dialog.classList.contains('car-music'))return mute();
        muted=false;mix();
        player.engine(null);
        player.driving(null);
        player.ambient(null);
        player.streetMix({...surroundings.current,musicOnly:true},car);
        return;
      }
      muted=false;mix();
      player.streetMix(surroundings.current,car);
      player.ambient({...surroundings.current,listener:car.onFoot??car,hour:datHour(car),time:car.datClock,yaw:car.soundYaw??car.yaw});
      const input = inputs.current;
      player.engine(surroundings.current.settings.engineSound?engineFrame(car,input):null,surroundings.current.settings.batterySaver);
      const hit = impact !== car.impact && car.impact && car.datClock - last > .25;
      if (hit) last = car.datClock;
      impact = car.impact;
      player.driving(car,surroundings.current.belt,surroundings.current.weather==='rain',
        hit ? car.impact.strength ?? .65 : 0,surroundings.current.equipment);
    }, 65);
    if(navigator.userActivation?.hasBeenActive)unlock();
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
  }, [car, inputs]);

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

export function Windshield({ speed=0,wiping, damage, cabin, wet,film=false }) {
  const dropId=useId().replaceAll(':','');
  const glass=useRef();
  const velocity=useRef(0);
  velocity.current=speed;
  const drops=useMemo(()=>Array.from({length:film?118:60},(_,i)=>{
    const x=film?24+(i*137+i*i*3)%957:100+i*137%800;
    const y=film?25+(i*73+i*i*7)%440:85+i*73%355;
    return {x,y,pass:wipePass(x,y)};
  }),[film]);
  useEffect(()=>{
    if(!wiping||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const blades=glass.current.querySelectorAll('.road-blade');
    const beads=Array.from(glass.current.querySelectorAll('.road-drop'));
    let frame,last=performance.now(),phase=0;
    function sweep(now){
      frame=requestAnimationFrame(sweep);
      if(now-last<32||document.querySelector('dialog[open]'))return;
      phase=(phase+Math.min(100,now-last)/(1650-Math.min(620,velocity.current*24)))%1;
      last=now;
      for(const blade of blades)blade.setAttribute('transform','rotate('+wipeAngle(phase)+')');
      beads.forEach((bead,i)=>{
        const pass=drops[i].pass;
        if(pass!=null)bead.style.opacity=beadOpacity(phase,pass).toFixed(2);
      });
    }
    frame=requestAnimationFrame(sweep);
    return ()=>cancelAnimationFrame(frame);
  },[wiping,wet,drops]);
  if (!wet && !wiping && damage < 40) return null;
  return <svg ref={glass} aria-hidden="true" className="road-glass" style={{height: cabin ? '42%' : '56%'}} viewBox="0 0 1000 500" preserveAspectRatio="none">
    {wet&&film&&<defs><radialGradient id={dropId} cx=".4" cy=".34" r=".68">
      <stop stopColor="#fff" stopOpacity=".97"/><stop offset=".32" stopColor="#b1d4e7" stopOpacity=".07"/>
      <stop offset=".75" stopColor="#092a41" stopOpacity=".54"/><stop offset="1" stopColor="#ecffff"/>
    </radialGradient></defs>}
    {wet && drops.map(({x,y}, i) => {
      const r=1.05+(i*97%31)*.086;
      return <ellipse key={String(wiping)+i} className={wiping?'road-drop':film?'glass-bead':''} opacity={film?.72:.4}
        cx={x} cy={y}
        rx={film?r:1.3} ry={film?1.45*r:4} fill={film?'url(#'+dropId+')':'#d4f2ff'}
        style={{animationDelay: -(i % 12) / 9 + 's',animationDuration:film&&!wiping?(2+i%6)+'s':undefined}}/>;
    })}
    {damage >= 40 && <g fill="none" stroke="#e7faff" opacity={Math.min(.85, damage / 100)}>
      {[0, 50, 95, 148, 191, 230, 289, 330].map(angle =>
        <path key={angle} transform={`translate(791 187) rotate(${angle})`}
          d="M0 0 L23 -6 38 3 60 0 84 10 125 6 M38 3 l8 15 24 10 M23 -6 l-2 -17"/>)}
    </g>}
    {wiping && [340,785].map(x => <g key={x} transform={`translate(${x} 480)`}>
      <g transform="rotate(-84)" className="road-blade" stroke="#161d22" strokeLinecap="round">
        <path d="M0 0 L-26 -160 0 -240" fill="none" strokeWidth="6"/>
        <path d="M0 -98 L0 -371" strokeWidth="10"/>
      </g>
    </g>)}
  </svg>;
}

// Trace paint chips on the deformed shell once per damage band, in local space.
function paintScuffs(shell,geometry,x,z,side,level){
  const surface=new Mesh(geometry,shell.material);
  const ray=new Raycaster(),points=[];
  const outward=side?new Vector3(Math.sign(x),0,0):new Vector3(0,0,Math.sign(z));
  ray.ray.direction.copy(outward).negate();
  for(let row=0;row<Math.min(level+1,5);row++){
    let last;
    for(let i=0;i<=16;i++){
      const t=(i/16-.5)*(.24+.05*level)*(.75+.25*Math.cos(row*3))+.038*Math.sin(row*5);
      if((i*13+row*7)%19===2){last=null;continue}
      ray.ray.origin.set(x+(side?0:t),.56+row*.029+t*(.12+.035*Math.sin(row))+.002*Math.sin(i*4+row),z+(side?t:0)).add(outward);
      const point=ray.intersectObject(surface,false)[0]?.point.addScaledVector(outward,.006);
      if(last&&point&&last.distanceTo(point)<.13)points.push(last,point);
      last=point;
    }
  }
  const lines=new LineSegments(new BufferGeometry().setFromPoints(points),new LineBasicMaterial({color:'#b3aca0'}));
  shell.add(lines);
  return ()=>{shell.remove(lines);lines.geometry.dispose();lines.material.dispose()};
}

export function VehicleLights({ vehicle, lit, reverse, exterior, damage, dents, hit='front' }) {
  const aim = useMemo(() => new Object3D(), []);
  const { front, rear, halfWidth } = vehicle.body;
  const level = Math.floor(damage / 10);
  useLayoutEffect(() => {
    const shell = exterior.current?.getObjectByName('body-shell');
    if (!shell || !damage || !dents?.length) return;
    const original=shell.geometry;
    const dent=original.clone();
    for(const mark of dents)deformPanel(dent.attributes.position,mark);
    dent.computeVertexNormals();
    dent.computeBoundingSphere();
    shell.geometry=dent;
    const cleanups=dents.map(({x,z,side,severity})=>
      paintScuffs(shell,dent,x,z,side,Math.ceil(severity/10)));
    return ()=>{
      cleanups.forEach(clear=>clear());
      shell.geometry=original;
      dent.dispose();
    };
  }, [dents, exterior, vehicle, !!damage]);
  const lampSide=(dents?.at(-1)?.x??1)<0?-1:1;
  return <>
    <primitive object={aim} position={[0, -.25, front - 13]}/>
    <spotLight position={[0, .81, front - .22]} target={aim} intensity={lit ? hit==='front'&&level>=3?170:340 : 0}
      angle={.52} penumbra={.72} distance={38} color="#fff6df"/>
    {[-1,1].map(side => <group key={side}>
      {level>=3&&side===lampSide&&(hit==='front'||hit==='rear')&&
        <group position={[side*halfWidth*.68,hit==='front' ? .73:.76,hit==='front'?front-.055:rear+.065]}>
          <mesh><boxGeometry args={[.24,.08,.065]}/><meshStandardMaterial color="#282726"/></mesh>
          {[-1,1].map(k=><mesh key={k} rotation-z={k*.53}>
            <boxGeometry args={[.13,.009,.069]}/><meshBasicMaterial color="#a79e90"/>
          </mesh>)}
        </group>}
      {lit && !(level>=3&&side===lampSide&&hit==='front') && <mesh position={[side * halfWidth * .68, .73, front - .04]}>
        <boxGeometry args={[.23,.066,.05]}/><meshBasicMaterial color="#fff9db" toneMapped={false}/>
      </mesh>}
      {lit && !(level>=3&&side===lampSide&&hit==='rear') && <mesh position={[side * halfWidth * .68, .76, rear + .055]}>
        <boxGeometry args={[.23,.048,.035]}/><meshBasicMaterial color="#cc1824" toneMapped={false}/>
      </mesh>}
      {reverse && <mesh position={[side * halfWidth * .51, .665, rear + .075]}>
        <boxGeometry args={[.142,.06,.035]}/><meshBasicMaterial color="white" toneMapped={false}/>
      </mesh>}
    </group>)}
  </>;
}
