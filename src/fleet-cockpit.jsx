import {dashboard,drawNavigation} from './game/instruments.js';
import {engineRpm} from './game/engine-sound.js';
import React, { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box } from './yard.jsx';
import { CabinGearSelector } from './cabin-gear-selector.jsx';
import { FleetBadge } from './fleet-exterior.jsx';
import { RoundedPart } from './rounded-part.jsx';

const SIDES = [-1, 1];
const CABIN = {
  bmw: { dashY: .97, dashZ: -2.34, wheelY: .975, wheelZ: -1.88,
    trim: '#8194a0', shell: '#242b34', seat: '#303640', glow: '#7bbaff', name: 'BMW' },
  glc: { dashY: 1.08, dashZ: -2.39, wheelY: 1.09, wheelZ: -1.91,
    trim: '#aab5bc', shell: '#222b33', seat: '#956449', glow: '#82aafa', name: 'GLC' },
  vf3: { dashY: 1.04, dashZ: -1.87, wheelY: 1.075, wheelZ: -1.48,
    trim: '#758389', shell: '#242a30', seat: '#394248', glow: '#7ae3e3', name: 'VF 3' },
  vf5: { dashY: .97, dashZ: -2.15, wheelY: 1.00, wheelZ: -1.71,
    trim: '#8b9299', shell: '#292e34', seat: '#3e4146', glow: '#7ae3e3', name: 'VF 5' },
  isuzu: { dashY: 1.88, dashZ: -5.11, wheelY: 1.93, wheelZ: -4.56,
    trim: '#888a7d', shell: '#414745', seat: '#505a58', glow: '#c7d3c0', name: 'ISUZU' },
  volvo: { dashY: 2.50, dashZ: -4.57, wheelY: 2.53, wheelZ: -3.92,
    trim: '#96a6a5', shell: '#2e393f', seat: '#46545a', glow: '#7ddbe0', name: 'VOLVO' },
};

export function PanelScreen({ inputs,gps,turn,signal,hazards,belt,size, position, accent, session, mode, name, integrated = false }) {
  const display = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = Math.round(canvas.width * size[1] / size[0]);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { ctx: canvas.getContext('2d'), texture, last: null };
  }, [size[0], size[1]]);
  useEffect(() => () => display.texture.dispose(), [display]);
  useFrame(() => {
    const car = session?.current;
    const speed = Math.round(Math.abs(car?.speed ?? 0) * 3.6);
    const gear = car.gear==='D'&&car.driveGear?'D'+car.driveGear:car.gear;
    const info=dashboard(car,gps,turn);
    const since=hazards??signal?.since;
    const flash=since!=null&&(performance.now()-since)%760<380;
    const left=flash&&(hazards!=null||signal?.direction==='left');
    const right=flash&&(hazards!=null||signal?.direction==='right');
    const active = mode !== 'gauge' || car?.engineOn !== false;
    const rev=mode==='gauge'&&(name==='BMW'||name==='GLC')?Math.round(engineRpm(car,inputs.current)/50)*50:null;
    const state = [rev,speed, gear, active, car?.handbrake, mode,accent,name,info.status,info.route,info.heading,car.gear==="R"?Math.round(car.steer*35):0,left,right,belt].join('|');
    if (state === display.last&&gps===display.gps) return;
    display.gps=gps;
    display.last = state;
    const { ctx, texture } = display;
    const { width: w, height: h } = ctx.canvas;
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#192739'); gradient.addColorStop(1, '#0a101b');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 3;
    ctx.strokeStyle = accent;
    if (!integrated) ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = active ? '#edf6ff' : '#aebbc8';
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.min(39, h * .16)}px system-ui`;
    ctx.fillText(mode === 'gauge' ? name : info.route||'HÀNH TRÌNH', w / 2, h * .18);
    if (mode === 'gauge') {
      ctx.fillStyle='#6cf5aa';
      if(left)ctx.fillText('◀',w*.14,h*.18);
      if(right)ctx.fillText('▶',w*.86,h*.18);
      const radius = Math.min(h * .26, w * .11);
      for (const side of SIDES) {
        ctx.strokeStyle = accent;
        ctx.beginPath();
        if (integrated) {
          ctx.lineWidth = 4;
          for (const [x, y] of [[.35, .80], [.12, .74], [.09, .41], [.27, .26]]) {
            ctx.lineTo(w * (side === -1 ? x : 1 - x), h * y);
          }
          ctx.stroke();
          ctx.fillStyle = side === -1 ? '#aac9ea' : '#d99194';
          for (let tick = 0; tick < 5; tick++) {
            ctx.fillRect(w * (side === -1 ? .143 + tick * .017 : .857 - tick * .017), h * (.67 - tick * .069), 11, 2);
          }
        } else {
          const cx=w*(.5+side*.31),cy=h*.57;
          for(let tick=0;tick<=20;tick++){
            const a=Math.PI*(.8+1.4*tick/20),inner=radius*(tick%5?.89:.77);
            ctx.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);
            ctx.lineTo(cx+Math.cos(a)*radius,cy+Math.sin(a)*radius);
          }
          ctx.moveTo(cx+Math.cos(.8*Math.PI)*radius,cy+Math.sin(.8*Math.PI)*radius);
          ctx.arc(cx,cy,radius,Math.PI*.8,Math.PI*2.2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#f1f8ff';
      ctx.font = `750 ${h * .36}px system-ui`;
      ctx.fillText(speed, w * .5, h * .62);
      ctx.font = `650 ${h * .12}px system-ui`;
      ctx.fillText('km/h', w * .5, h * .77);
      ctx.fillStyle = accent;
      ctx.fillText(gear, w * .81, h * .66);
      if(rev!=null){
        ctx.fillStyle=accent;
        ctx.font='bold '+Math.round(h*.079)+'px system-ui';
        ctx.fillText(rev+' RPM',w*.81,h*.43);
      }
      if (car?.handbrake) {
        ctx.fillStyle = '#ff8274';
        ctx.fillText('Ⓟ', w * .19, h * .66);
      }
    } else {
      ctx.strokeStyle = '#30465b';
      for (let i = 1; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(w * i / 6, h * .30); ctx.lineTo(w * i / 6, h * .86); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w * .12, h * (.28 + i * .11)); ctx.lineTo(w * .88, h * (.28 + i * .11)); ctx.stroke();
      }
      if(info.route)drawNavigation(ctx,car,gps,{x:w*.1,y:h*.25,w:w*.8,h:h*.54},accent);
      else{
        ctx.fillStyle=accent;
        ctx.font='750 '+Math.min(h*.24,w*.15)+'px system-ui';
        ctx.fillText(speed+' km/h',w*.5,h*.55);
        ctx.font='650 '+Math.min(h*.11,w*.07)+'px system-ui';
        ctx.fillText(gear+'   ·   '+info.heading+'°',w*.5,h*.73);
      }
    }
    ctx.fillStyle=info.warning?'#ffae71':'#acd4e6';
    ctx.font='650 '+Math.min(h*.098,w*.056)+'px system-ui';
    ctx.fillText(info.status||(belt===false?'CÀI DÂY AN TOÀN':''),w*.5,h*.926,w*.86);
    texture.needsUpdate = true;
  });
  return <group position={position} rotation-x={-.10}>
    {!integrated && <RoundedPart position={[0, 0, -.011]} size={[size[0] + .036, size[1] + .036, .046]} radius={.020} color="#10202b" />}
    <mesh position-z={.016}><planeGeometry args={size} /><meshBasicMaterial map={display.texture} toneMapped={false} /></mesh>
  </group>;
}

function AirVent({ x, y, z, round = false, size = .17 }) {
  return <group position={[x, y, z]}>
    {round ? <>
      <mesh><circleGeometry args={[size * .45, 30]} /><meshStandardMaterial color="#101820" /></mesh>
      <mesh position-z={.007}><torusGeometry args={[size * .428, .008, 8, 36]} />
        <meshStandardMaterial color="#b3bdce" metalness={.58} roughness={.36} />
      </mesh>
      <mesh position-z={.011}><ringGeometry args={[size * .338, size * .366, 26]} /><meshBasicMaterial color="#6c8da7" /></mesh>
      <RoundedPart position={[0, 0, .011]} size={[size * .36, size * .21, .013]} radius={.009} color="#5d6d78" />
    </> : <RoundedPart position={[0, 0, -.012]} size={[size, .059, .042]} radius={.016} color="#11191f" />}
    {[-.016, 0, .016].map(at => <Box key={at} position={[0, at, .007]}
      size={[size * (round ? .55 : .76), .006, .019]} color="#8c9a9e" />)}
  </group>;
}

function CabinTrim({ wood, position, size }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = wood ? '#4a535b' : '#39434b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < canvas.height; row += wood ? 3 : 8) {
      ctx.strokeStyle = wood ? (row % 4 ? '#66737b' : '#313c44') : '#56616a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, row);
      for (let x = 0; x <= canvas.width; x += wood ? 14 : 8) {
        ctx.lineTo(x, row + (wood ? Math.sin(x * .027 + row * .096) * 1.7 : (x % 16 ? 3 : 0)));
      }
      ctx.stroke();
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [wood]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <RoundedPart position={position} size={size} radius={.025}
    map={texture} color="#d6dbe0" metalness={wood ? .12 : .36} roughness={wood ? .69 : .43} />;
}

function BMWVent({ position }) {
  const outline = useMemo(() => {
    const points = [[-.27, .034], [.263, .034], [.224, -.035], [-.218, -.035]];
    const outer = new THREE.Shape();
    const inner = new THREE.Path();
    outer.moveTo(...points[0]);
    inner.moveTo(points[0][0] * .95, points[0][1] * .70);
    for (const [x, y] of points.slice(1)) {
      outer.lineTo(x, y);
      inner.lineTo(x * .95, y * .70);
    }
    outer.closePath();
    inner.closePath();
    outer.holes.push(inner);
    return new THREE.ExtrudeGeometry(outer, { depth: .018, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 });
  }, []);
  useEffect(() => () => outline.dispose(), [outline]);
  return <group position={position} rotation-x={-.18}>
    <RoundedPart position={[0, 0, -.012]} size={[.548, .086, .039]} radius={.024} color="#121820" />
    <mesh geometry={outline}><meshStandardMaterial color="#a3adb3" metalness={.68} roughness={.33} /></mesh>
    {[-.016, 0, .016].map(y => <Box key={y} position={[0, y, .014]} size={[.452, .005, .020]} color="#626e77" metalness={.42} />)}
    {[-.091, .091].map(x => <RoundedPart key={x} position={[x, 0, .029]}
      size={[.041, .019, .018]} radius={.006} color="#b2bac1" metalness={.55} />)}
    <RoundedPart position={[0, -.069, -.002]} size={[.455, .042, .034]} radius={.016} color="#10161c" />
    {[-.186, -.130, -.064, .061, .124, .183].map(x => <Box key={x} position={[x, -.068, .021]}
      size={[.026, .008, .012]} color="#63727b" />)}
    <mesh position={[0, -.066, .023]}><ringGeometry args={[.007, .012, 3, 1, Math.PI / 2]} />
      <meshBasicMaterial color="#fb6464" /></mesh>
  </group>;
}

function BMWWheel({ wheel }) {
  const stitch = useMemo(() => {
    const points = [];
    const radius = .186;
    for (let i = 0; i < 84; i++) {
      const begin = i / 84 * Math.PI * 2;
      const end = begin + .032;
      points.push(new THREE.Vector3(radius * Math.cos(begin), radius * Math.sin(begin), .018),
        new THREE.Vector3(radius * Math.cos(end), radius * Math.sin(end), .018));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);
  useEffect(() => () => stitch.dispose(), [stitch]);
  return <group ref={wheel}>
    <mesh><torusGeometry args={[.206, .028, 17, 88]} />
      <meshPhysicalMaterial color="#262c32" roughness={.69} clearcoat={.18} /></mesh>
    <lineSegments geometry={stitch}><lineBasicMaterial color="#818b91" transparent opacity={.50} /></lineSegments>
    {SIDES.map(side => <group key={side} position={[side * .122, -.011, .016]} rotation-z={side * .137}>
      <RoundedPart position={[0, 0, 0]} size={[.138, .075, .042]} radius={.026} color="#9ba8b2" metalness={.54} />
      <RoundedPart position={[side * .003, .002, .026]} size={[.093, .049, .012]} radius={.014} color="#101820" />
      {[-.015, .001, .017].map(y => <Box key={y} position={[0, y, .034]} size={[.071, .002, .006]} color="#657483" />)}
      {[-.021, .019].map(x => <Box key={x} position={[x, .010, .037]} size={[.011, .007, .004]} color="#c0cbd3" />)}
    </group>)}
    <RoundedPart position={[0, -.135, .015]} size={[.067, .123, .045]} radius={.022} color="#afbbc3" metalness={.58} />
    <Box position={[0, -.174, .039]} size={[.043, .011, .004]} color="#242b31" />
    {['#8fd3f7', '#327fc7', '#d45f59'].map((color, i) => <Box key={color}
      position={[i * .010 - .010, -.174, .042]} size={[.009, .007, .004]} rotation-z={-.29} color={color} />)}
    <RoundedPart position={[0, -.007, .045]} size={[.181, .154, .071]} radius={.053} color="#323a42" />
    <group position={[0, .001, .084]}><FleetBadge design="bmw" scale={.78} back /></group>
  </group>;
}

function GLCWheel({ wheel }) {
  return <group ref={wheel}>
    <mesh><torusGeometry args={[.210, .032, 17, 84]} />
      <meshPhysicalMaterial color="#20272d" roughness={.72} clearcoat={.12} /></mesh>
    {SIDES.map(side => <group key={side} position-x={side * .118}>
      {[.024, -.041].map(y => <group key={y} position={[0, y, .021]} rotation-z={side * (y > 0 ? .089 : -.16)}>
        <RoundedPart position={[0, 0, 0]} size={[.166, .041, .027]} radius={.015} color="#a5b6bf" metalness={.62} />
        <RoundedPart position={[0, .002, .013]} size={[.133, .027, .010]} radius={.007} color="#131d25" />
        {[-.036, 0, .036].map(x => <Box key={x} position={[x, 0, .020]} size={[.017, .006, .003]} color="#d8e1e5" />)}
      </group>)}
    </group>)}
    <RoundedPart position={[0, -.140, .023]} size={[.075, .123, .040]} radius={.018} color="#a7bac3" metalness={.64} />
    <Box position={[0, -.144, .046]} size={[.016, .098, .008]} color="#172128" />
    <mesh position={[0, -.005, .048]} rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[.093, .102, .053, 48]} /><meshStandardMaterial color="#303a41" roughness={.80} />
    </mesh>
    <group position={[0, -.005, .077]}><FleetBadge design="glc" scale={1.06} back /></group>
  </group>;
}

function VF3Wheel({ wheel }) {
  return <group ref={wheel}>
    <mesh><torusGeometry args={[.201, .028, 15, 72]} /><meshStandardMaterial color="#22292d" roughness={.87} /></mesh>
    <RoundedPart position={[0, -.010, 0]} size={[.368, .068, .030]} radius={.020} color="#333c42" />
    <RoundedPart position={[0, -.004, .027]} size={[.211, .167, .059]} radius={.044} color="#303940" />
    {SIDES.map(side=><group key={side} position={[side*.143,-.009,.022]}>
      <RoundedPart size={[.067,.052,.021]} radius={.009} color="#121b21"/>
      {[-1,0,1].map(i=><Box key={i} position={[i*.017,0,.012]} size={[.009,i?.008:.021,.003]} color="#b9d6db"/>)}
    </group>)}
    <RoundedPart position={[0,-.125,0]} size={[.048,.131,.027]} radius={.012} color="#849096" metalness={.66}/>
    <group position={[0, .005, .060]}><FleetBadge design="vf3" scale={.92} back /></group>
  </group>;
}

function BMWDoor({ bodyWidth, y, z, side, trim }) {
  const x = side * bodyWidth;
  return <group>
    <RoundedPart position={[x * .96, y - .098, z + .73]} size={[.142, .244, 1.33]} radius={.043} color="#293540" />
    <RoundedPart position={[x * .94, y - .184, z + .814]} size={[.15, .122, .75]} radius={.044} color="#272e37" />
    <RoundedPart position={[x * .867, y - .137, z + .83]} size={[.026, .017, .55]}
      radius={.006} rotation-x={.12} color="#648fc8" metalness={.26} />
    <RoundedPart position={[x * .859, y - .049, z + .577]} size={[.053, .077, .191]}
      radius={.023} color={trim} metalness={.48} />
    <RoundedPart position={[x * .830, y - .048, z + .578]} size={[.015, .038, .12]}
      radius={.010} color="#172028" />
    <RoundedPart position={[x * .865, y - .182, z + .96]} size={[.114, .027, .219]} radius={.009} color="#141b24" />
    {[-.066, -.016, .034].map(offset => <Box key={offset} position={[x * .853, y - .163, z + .96 + offset]}
      size={[.050, .013, .032]} color="#6d7782" />)}
  </group>;
}

function Console({ design, x, y, z, trim, shell, session }) {
  const glc = design === 'glc';
  const bmw = design === 'bmw';
  const isuzu = design === 'isuzu';
  const volvo = design === 'volvo';
  return <group position={[x, y, z]}>
    <RoundedPart position={[0, 0, 0]} size={[glc ? .40 : .35, .18, .89]} radius={.072} color={shell} />
    {(bmw || glc) ? <CabinTrim position={[0, .081, -.025]} size={[.322, .034, .62]} wood={glc} /> :
      <RoundedPart position={[0, .078, -.034]} size={[.296, .032, .60]} radius={.023} color="#252c31" />}
    {SIDES.map(side => <RoundedPart key={side} position={[side * .159, .091, -.018]} size={[.014, .013, .64]}
      radius={.006} color={trim} metalness={.43} />)}
    {!isuzu && !volvo && <RoundedPart position={[0, .114, .30]} size={[.31, .084, .25]} radius={.033} color="#30373c" roughness={.86} />}
    {bmw && <>
      <RoundedPart position={[0, .135, -.365]} size={[.335, .108, .230]} radius={.032}
        rotation={[-.32, 0, 0]} color="#1e2831" />
      <CabinTrim position={[0, .191, -.368]} size={[.278, .028, .184]} />
      {SIDES.map(side => <RoundedPart key={side} position={[side * .108, .112, .016]} size={[.041, .011, .09]}
        radius={.005} color="#111921" />)}
    </>}
    {bmw && <mesh position={[.074, .110, .095]}>
      <cylinderGeometry args={[.039, .044, .027, 28]} /><meshStandardMaterial color={trim} metalness={.46} />
    </mesh>}
    {glc && <RoundedPart position={[0, .105, .052]} size={[.247, .049, .270]} radius={.039}
      color="#3d4953" metalness={.22} />}
    {glc && <RoundedPart position={[0, .147, .284]} size={[.304, .096, .240]} radius={.032} color="#9d6a50" roughness={.81} />}
    {design === 'vf3' && [-.027, .075].map(at => <mesh key={at} position={[0, .097, at]} rotation-x={-Math.PI / 2}>
      <circleGeometry args={[.037, 24]} /><meshStandardMaterial color="#161e23" />
    </mesh>)}
    {!glc && design !== 'vf3' && <CabinGearSelector kind={isuzu ? 'manual' : design} session={session}
      position={[bmw ? -.049 : 0, .092, bmw ? -.081 : -.040]} />}
  </group>;
}

export function FleetCockpit({ gps,turn,signal,hazards,belt,inputs,rpm,wheel, session, vehicle, needle, Dial, Pillar }) {
  const { design, commercial, body } = vehicle;
  const { dashY: y, dashZ: z, wheelY, wheelZ, shell, trim:baseTrim, glow, name, seat } = CABIN[design];
  const trim=vehicle.cabinTrim??baseTrim;
  const [eyeX] = vehicle.eye ?? [-.47];
  const extra = design === 'volvo' ? .15 : 0;
  const bmw = design === 'bmw';
  const glc = design === 'glc';
  const isuzu = design === 'isuzu';
  const tach=React.useRef(null);
  useFrame(()=>{
    if(tach.current){
      const rev=engineRpm(session.current,inputs.current,rpm);
      tach.current.rotation.z=-THREE.MathUtils.degToRad(150+240*Math.min(1,rev/3600));
    }
  });
  const vf3 = design === 'vf3';
  const vf5 = design === 'vf5';
  const portraitScreen = glc;
  const width = body.halfWidth;
  const lip = commercial ? .48 : .31;
  const wheelRadius = commercial ? .245 + extra * .15 : .205;
  const roof = y + (commercial ? 1.43 : .80);
  return <group>
    <RoundedPart position={[0, y - .04, z]} size={[width * 2 - .035, .29, .62 + extra]} radius={.08} color={shell} roughness={.88} />
    {(bmw || glc) ? <CabinTrim position={[0, y + .03, z + lip]} size={[width * 1.91, .13, .122]} wood={glc} /> :
      <RoundedPart position={[0, y + .03, z + lip]} size={[width * 1.91, .10, .104]} radius={.042} color={trim} metalness={.22} /> }
    {bmw ? <>
      <RoundedPart position={[0, y + .085, z + .014]} size={[width * 1.96, .145, .56]} radius={.064}
        color="#242d36" roughness={.81} />
      <Box position={[.458, y + .092, z + lip + .06]} size={[.71, .012, .022]} rotation-z={.065}
        color="#8296aa" metalness={.39} />
      <BMWVent position={[.171, y + .035, z + lip + .109]} />
    </> : <Box position={[0, y + .082, z + lip + .062]} size={[width * 1.81, .009, .011]} color={vehicle.cabinLight??(glc ? '#885adc' : glow)} />}
    <Box position={[0,y-.481,z+.025]} size={[width*1.9,.316,.34]} color="#222831"/>
    <RoundedPart position={[0, y - .72, z + .64]} size={[width * 1.88, .23, 1.88]}
      radius={.05} color="#242a2e" roughness={.91} />
    <RoundedPart position={[0, y - .20, z + .04]} size={[width * 1.88, .40, .44]}
      radius={.068} color={shell} roughness={.88} />
    <RoundedPart position={[0, roof, z + (commercial ? .65 : 1.27)]} size={[width * 1.79, .10, 1.20 + extra]}
      radius={.043} color={seat} />
    <RoundedPart position={[width * .51, y - .49, z + 1.05]} size={[.52, .19, .71]} radius={.079} color={seat} />
    <RoundedPart position={[width * .51, y - .38, z + .89]} size={[.37, .023, .37]} radius={.011} color={glc ? '#92715a' : '#424c56'} />
    <RoundedPart position={[width * .51, y - .20, z + 1.36]} size={[.49, .66, .20]} radius={.087}
      rotation={[.16, 0, 0]} color={seat} />
    {SIDES.map(side => <group key={side}>
      <Box position={[side*width*.922,y-.526,z+.72]} size={[.146,.323,1.58]} color="#20252e"/>
      <Pillar from={[side * width * .95, y, z - .36]} to={[side * width * .86, roof, z + (commercial ? -.22 : .63)]} />
      <RoundedPart position={[side * width * .96, y - .23, z + .70]} size={[.103, .49, 1.48]} radius={.046} color={shell} />
      <RoundedPart position={[side * width * .91, y - .10, z + .80]} size={[.10, .059, .51]} radius={.021} color={trim} />
      {bmw && <BMWDoor bodyWidth={width} y={y} z={z} side={side} trim={trim} />}
      {glc && <>
        <RoundedPart position={[side * width * .91, y - .131, z + .71]} size={[.121, .161, .76]}
          radius={.037} color={seat} roughness={.76} />
        <Box position={[side * width * .837, y - .035, z + .72]} size={[.008, .012, .63]}
          color="#759af7" />
        <RoundedPart position={[side * width * .839, y - .048, z + .63]}
          size={[.049, .060, .164]} radius={.019} color="#a1adb5" metalness={.48} />
      </>}
      <AirVent x={side * width * .82} y={y + (glc ? .079 : .04)} z={z + lip + .079} size={.143} round={glc} />
    </group>)}
    {isuzu ? <>
      <RoundedPart position={[eyeX, y + .12, z + .21]} size={[.55, .255, .14]} radius={.048} color="#212927" />
      <Dial position={[eyeX - .119, y + .12, z + .297]} accent={glow} needle={needle} />
      <Dial needle={tach} position={[eyeX + .119, y + .12, z + .297]} accent="#84988f" unit="×100 rpm" increment={3} />
    </> : <>
      {bmw && <RoundedPart position={[-.131, y + .222, z + .282]} size={[1.091, .248, .062]} radius={.022}
        rotation={[-.10, -.025, 0]} color="#101721" metalness={.21} roughness={.32} />}
      <PanelScreen inputs={inputs} gps={gps} turn={turn} signal={signal} hazards={hazards} belt={belt} name={name} session={session} integrated={bmw}
        size={[vf3 ? .48 : commercial ? .55 : vf5 ? .329 : bmw ? .45 : .44, vf5 ? .148 : bmw ? .205 : .191]}
        position={[vf3 ? .095 : eyeX, y + (bmw ? .223 : vf5 ? .139 : .19), z + (bmw ? .313 : .282)]} accent={glow} mode="gauge" />
    </>}
    {!vf3 && <PanelScreen inputs={inputs} gps={gps} turn={turn} signal={signal} hazards={hazards} belt={belt} name={name} session={session} integrated={bmw}
      size={portraitScreen ? [.354, .392] : [bmw ? .543 : vf5 ? .335 : .41, isuzu ? .108 : bmw ? .205 : vf5 ? .155 : .188]}
      position={[portraitScreen ? .17 : bmw ? .14 : .25, y + (portraitScreen ? -.137 : isuzu ? -.090 : bmw ? .223 : vf5 ? .132 : .19), z + (portraitScreen ? .455 : bmw ? .315 : .282)]}
      accent={glow} mode="route" />}
    {!bmw && (glc ? [.025, .175, .325] : vf3 ? [.04] : vf5 ? [.17, .62] : [.07, .31]).map(x => <AirVent key={x} x={x}
      y={y + (glc ? .177 : vf3 ? .004 : -.008)} z={z + lip + .08} size={glc ? .133 : vf3 ? .427 : vf5 ? .29 : .177} round={glc} />)}
    {glc && <Box position={[.54, y - .023, z + lip + .061]} size={[.54, .009, .014]}
      rotation-z={.041} color="#70adf0" /> }
    {glc && <RoundedPart position={[.17, y - .424, z + .50]} size={[.35, .17, .24]} radius={.040}
      color={shell} />}
    <Console design={design} trim={trim} shell={shell} session={session}
      x={design === 'volvo' ? eyeX + .32 : .17} y={y - (isuzu ? .55 : .41)} z={z + (glc ? .88 : .76)} />
    {(glc || vf3) && <CabinGearSelector kind={vf3 ? 'vf3' : 'glc'} session={session} position={[eyeX + .127, wheelY + .031, wheelZ - .107]} />}
    {!bmw && [0, 1, 2, 3, 4].map(i => <Box key={i} position={[.035 + i * .055, y - .21, z + lip + .115]}
      size={[.039, .024, .019]} color={i === 2 ? '#ba5c51' : '#7d8589'} />)}
    <group position={[eyeX, wheelY-((bmw||glc) ? .073 : 0), wheelZ]} rotation-x={commercial ? -.46 : -.25}>
      {bmw ? <BMWWheel wheel={wheel} /> : glc ? <GLCWheel wheel={wheel} /> : vf3 ? <VF3Wheel wheel={wheel} /> : <group ref={wheel}>
        <mesh><torusGeometry args={[wheelRadius, commercial ? .034 : .027, 16, 64]} />
          <meshPhysicalMaterial color="#191c21" roughness={.68} clearcoat={.12} /></mesh>
        {(isuzu ? [0, Math.PI] : design === 'volvo' ? [-.31, Math.PI + .31, Math.PI * 1.31, Math.PI * 1.69]
          : [0, Math.PI, Math.PI * 1.5]).map(angle => <group key={angle} rotation-z={angle}>
          <RoundedPart position={[wheelRadius * .59, 0, .009]} size={[.156 + extra * .20, .049, .042]}
            radius={.018} color={trim} metalness={.35} />
          {angle !== Math.PI * 1.5 && <Box position={[wheelRadius * .62, 0, .035]} size={[.065, .023, .010]} color="#242a2e" />}
        </group>)}
        <RoundedPart position={[0, 0, .029]} size={[.204, .139, .073]} radius={.039} color="#272e32" />
        {commercial ? <Box position={[0, .005, .073]} size={[.093, .020, .008]} color={trim} /> :
          <group position={[0, 0, .073]}><FleetBadge design={design} scale={.73} back /></group>}
      </group>}
    </group>
  </group>;
}
