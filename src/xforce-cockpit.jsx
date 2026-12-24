import {dashboard} from './game/instruments.js';
import {engineRpm} from './game/engine-sound.js';
import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MitsubishiEmblem } from './mitsubishi-emblem.jsx';
import { RoundedPart } from './rounded-part.jsx';
import { Box } from './yard.jsx';
import { CENTER_SIZE, CLUSTER_SIZE, drawXforceCenterScreen, drawXforceCluster } from './xforce-displays.js';

const BLACK = '#16191c';
const FRAME = '#746f68';
const SATIN = '#9a9993';

function displayTexture(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { context: canvas.getContext('2d'), texture };
}

function XforceDisplays({ gps,turn,session, inputs, rpm, autoGear, signal, hazards, handbrake, belt, exam, danger }) {
  const clusterScreen=React.useRef(),mapScreen=React.useRef();
  const cluster = useMemo(() => displayTexture(...CLUSTER_SIZE), []);
  const center = useMemo(() => displayTexture(...CENTER_SIZE), []);
  const trip = useMemo(() => ({ car: null, travel: 0, distance: 0, clusterKey: '', centerKey: '' }), []);
  useEffect(() => () => {
    cluster.texture.dispose();
    center.texture.dispose();
  }, [cluster, center]);
  useFrame((_,dt) => {
    const car = session.current;
    const dim=1-.26*Math.min(1,Math.max(0,car.roads?.shade??0));
    for(const screen of [clusterScreen.current,mapScreen.current]){
      if(screen)screen.color.setScalar(THREE.MathUtils.damp(screen.color.r,dim,5,dt));
    }
    if (trip.car !== car) Object.assign(trip, { car, travel: car.travel, distance: 0 });
    trip.distance += Math.abs(car.travel - trip.travel);
    trip.travel = car.travel;
    const speed = Math.round(Math.abs(car.speed) * 3.6);
    const { engineOn, gear } = car;
    const runningRpm=engineRpm(car,inputs.current,rpm);
    const blinkStart = hazards ?? signal?.since;
    const lit = blinkStart != null && (performance.now() - blinkStart) % 760 < 380;
    const data = {
      speed, gear, engineOn, autoGear: car.driveGear ?? autoGear ?? car.autoGear,
      rpm: engineOn ? Math.round(runningRpm / 50) * 50 : 0,
      left: lit && (hazards != null || signal?.direction === 'left'),
      right: lit && (hazards != null || signal?.direction === 'right'),
      hazards: hazards != null, handbrake: Boolean(handbrake), belt: Boolean(belt), exam, danger,
      throttle: Number(inputs.current.throttle && !inputs.current.brake), brake: Number(inputs.current.brake),
      distance: Math.floor(trip.distance / 10) * 10,
    };
    const clusterKey = JSON.stringify(data);
    if (clusterKey !== trip.clusterKey) {
      trip.clusterKey = clusterKey;
      drawXforceCluster(cluster.context, data);
      cluster.texture.needsUpdate = true;
    }
    const info=dashboard(car,gps,turn);
    const centerKey = [info.heading,car.gear==="R"?Math.round(car.steer*35):0,info.status,info.route,speed,data.distance,engineOn,data.handbrake,data.belt,exam,danger,data.hazards].join('/');
    if (centerKey !== trip.centerKey||trip.gps!==gps) {
      trip.centerKey = centerKey;
      trip.gps=gps;
      drawXforceCenterScreen(center.context, { ...data,...info,gps,car });
      center.texture.needsUpdate = true;
    }
  });
  return <group position={[0, 1.232, -2.195]}>
    <RoundedPart position={[-.075, .008, 0]} size={[1.30, .340, .082]} radius={.037} color="#181b20" roughness={.23} />
    <RoundedPart position={[-.389, .038, .036]} size={[.621, .297, .047]} radius={.051} color="#070b0d" roughness={.36} />
    <RoundedPart position={[.245, 0, .040]} size={[.633, .287, .036]} radius={.024} color="#090b10" roughness={.26} />
    <mesh position={[-.389, .039, .060]}>
      <planeGeometry args={[.563, .234]} />
      <meshBasicMaterial ref={clusterScreen} map={cluster.texture} toneMapped={false} />
    </mesh>
    <mesh position={[.245, .004, .060]}>
      <planeGeometry args={[.597, .240]} />
      <meshBasicMaterial ref={mapScreen} map={center.texture} toneMapped={false} />
    </mesh>
    <Inlay position={[.245, -.132, .060]} size={[.43, .024]} lines={['⏻            ♪            ◇            ◁            ▷']}
      resolution={[512, 40]} color="#718899" />
  </group>;
}

function Inlay({ position, rotation, size, lines, resolution = [300, 120], color = '#e5eef0' }) {
  const content = lines.join('\n');
  const [width, height] = resolution;
  const texture = useMemo(() => {
    const { context, texture } = displayTexture(width, height);
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const rows = content.split('\n');
    const step = height / rows.length;
    context.font = `700 ${step * .68}px system-ui, sans-serif`;
    rows.forEach((row, index) => context.fillText(row, width / 2, step * (index + .5), width * .98));
    texture.needsUpdate = true;
    return texture;
  }, [color, content, height, width]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={position} rotation={rotation}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
  </mesh>;
}

function cabinBump(kind, repeats) {
  const { context, texture } = displayTexture(256, 256);
  texture.colorSpace = THREE.NoColorSpace;
  context.fillStyle = '#8e8e8e';
  context.fillRect(0, 0, 256, 256);
  if (kind === 'cloth') {
    for (let y = 0; y < 256; y += 4) {
      for (let x = 0; x < 256; x += 4) {
        context.fillStyle = (x + y) % 8 === 0 ? '#c7c7c7' : '#595959';
        context.fillRect(x, y, 3, 2);
        context.fillStyle = '#adadad';
        context.fillRect(x + 1, y + 2, 1, 2);
      }
    }
  } else {
    for (let y = 2; y < 256; y += 4) {
      for (let x = 2; x < 256; x += 4) {
        const light = 104 + (x * 17 + y * 41) % 90;
        context.fillStyle = `rgb(${light}, ${light}, ${light})`;
        context.fillRect(x, y, 2, 2);
      }
    }
    if (kind === 'perforated') {
      for (let y = 4; y < 256; y += 8) {
        for (let x = 4; x < 256; x += 8) {
          context.fillStyle = '#292929';
          context.beginPath();
          context.arc(x + (y % 16 ? 0 : 4), y, 1.9, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  }
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repeats);
  texture.needsUpdate = true;
  return texture;
}

function clothColor() {
  const { context, texture } = displayTexture(128, 128);
  context.fillStyle = '#ded7cc';
  context.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      context.fillStyle = (x + y) % 8 === 0 ? '#eee9e0' : '#bfb5a9';
      context.fillRect(x, y, 3, 2);
      context.fillStyle = '#c9bfb2';
      context.fillRect(x + 1, y + 2, 1, 2);
    }
  }
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 1);
  texture.needsUpdate = true;
  return texture;
}

function buildWheelGeometry() {
  const vertices = Array.from({ length: 96 }, (_, i) => {
    const angle = i / 96 * Math.PI * 2;
    const grip = Math.abs(Math.sin(angle)) < .58;
    return new THREE.Vector3(Math.cos(angle) * (grip ? .213 : .208), Math.max(-.187, Math.sin(angle) * .208), 0);
  });
  const outline = new THREE.CatmullRomCurve3(vertices, true, 'centripetal');
  const rim = new THREE.TubeGeometry(outline, 128, .026, 14, true);
  const index = rim.index.array;
  const rowSize = 14 * 6;
  for (let segment = 0; segment < 128; segment++) {
    const spot = outline.getPointAt((segment + .5) / 128);
    const perforated = Math.abs(spot.x) > .175 && Math.abs(spot.y) < .122;
    rim.addGroup(segment * rowSize, Math.min(rowSize, index.length - segment * rowSize), perforated ? 1 : 0);
  }
  // Combine adjacent spans of the same leather into a single draw group.
  const groups = rim.groups.reduce((combined, span) => {
    const previous = combined.at(-1);
    if (previous?.materialIndex === span.materialIndex) previous.count += span.count;
    else combined.push({ ...span });
    return combined;
  }, []);
  rim.groups = groups;
  const stitches = [];
  for (let i = 0; i < 104; i++) {
    for (const t of [i / 104, (i + .48) / 104]) {
      const p = outline.getPointAt(t);
      stitches.push(new THREE.Vector3(p.x * .932, p.y * .924, .021));
    }
  }
  const seam = new THREE.BufferGeometry().setFromPoints(stitches);
  const profile = [[0, .067], [.049, .067], [.066, .064], [.076, .052], [.085, .046],
    [.091, .038], [.089, .026], [.08, .017], [0, .017]];
  const hub = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 72);
  return { rim, seam, hub };
}

function WheelKeys({ side }) {
  const left = side === -1;
  return <group position={[side * .135, .012, 0]} rotation-z={side * .09}>
    <RoundedPart position={[0, 0, 0]} size={[.153, .080, .050]} radius={.012} color="#363c40" />
    <RoundedPart position={[0, -.025, .021]} size={[.148, .014, .015]} radius={.004} color={SATIN} metalness={.52} />
    <RoundedPart position={[0, .008, .026]} size={[.126, .055, .015]} radius={.009} color="#080b0d" roughness={.23} />
    {[-.043, 0, .043].map(x => <RoundedPart key={x} position={[x, .012, .034]} size={[.036, .036, .005]} radius={.004}
      color="#202529" roughness={.45} />)}
    <Inlay position={[0, .012, .038]} size={[.111, .039]} resolution={[352, 136]}
      lines={left ? ['＋    ▲    ◁', '−    OK    ▷', '◀     ♪     ▶'] : ['RES     ▤', 'SET    LIMIT', '◉        ⌁']} />
  </group>;
}

function SteeringStalk({ side, labels }) {
  return <group position={[-.409 + side * .102, 1.205, -1.859]} rotation-z={side * .24}>
    <mesh position={[side * .060, 0, 0]} rotation-z={Math.PI / 2}>
      <cylinderGeometry args={[.012, .009, .131, 14]} />
      <meshStandardMaterial color="#22262a" roughness={.67} />
    </mesh>
    <RoundedPart position={[side * .142, 0, 0]} size={[.098, .031, .033]} radius={.014} color="#24272b" />
    <Inlay position={[side * .135, 0, .017]} size={[.075, .024]} resolution={[240, 85]} lines={labels} />
  </group>;
}

// Wheel coordinates. Slip the grip on large lock so the forearms never cross.
function DriverHands({wheel}){
  const wrists=useRef([]),arms=useRef([]);
  const up=useMemo(()=>new THREE.Vector3(0,1,0),[]);
  const delta=useMemo(()=>new THREE.Vector3(),[]);
  useFrame(()=>{
    if(!wheel.current?.parent?.visible)return;
    const angle=.9*Math.tanh(wheel.current.rotation.z/.9);
    for(let i=0;i<2;i++){
      const side=i?1:-1,hand=wrists.current[i],arm=arms.current[i];
      hand.position.set(side*.211*Math.cos(angle),side*.211*Math.sin(angle),.014);
      hand.rotation.z=angle;
      delta.set(-side*.309,.59,-.44).add(hand.position);
      arm.position.copy(hand.position).addScaledVector(delta,-.5);
      arm.scale.y=delta.length();
      arm.quaternion.setFromUnitVectors(up,delta.normalize());
    }
  });
  return [-1,1].map((side,i)=><group key={side}>
    <mesh ref={o=>arms.current[i]=o}>
      <cylinderGeometry args={[.034,.062,1,16]}/>
      <meshStandardMaterial color="#bc835d" roughness={.77}/>
      <mesh position={[0,-.3,0]}>
        <cylinderGeometry args={[.059,.074,.44,16]}/>
        <meshStandardMaterial color="#21395a" roughness={.9}/>
      </mesh>
    </mesh>
    <group ref={o=>wrists.current[i]=o}>
      <RoundedPart position={[side*.003,0,.026]} size={[.078,.106,.063]} radius={.029} color="#cd926c"/>
      {[-.035,-.011,.013,.036].map(y=><RoundedPart key={y} position={[side*.033,y,-.006]}
        size={[.024,.023,.072]} radius={.011} color="#c98b65"/>)}
      <RoundedPart position={[-side*.032,.022,.026]} rotation={[0,0,side*.58]} size={[.031,.073,.037]} radius={.015} color="#d49a75"/>
    </group>
  </group>);
}

function SteeringWheel({ wheel, leather, grip }) {
  const { rim, seam, hub } = useMemo(buildWheelGeometry, []);
  useEffect(() => () => {
    rim.dispose();
    seam.dispose();
    hub.dispose();
  }, [rim, seam, hub]);
  return <group position={[-.409, 1.158, -1.816]} rotation-x={-.27}>
    <DriverHands wheel={wheel}/>
    <group ref={wheel}>
      <RoundedPart position={[0,.208,.001]} size={[.017,.055,.054]} radius={.008} color="#f3bc56"/>
      <mesh geometry={rim}>
        <meshPhysicalMaterial attach="material-0" color="#2b2a29" roughness={.62} bumpMap={leather} bumpScale={.007} clearcoat={.14} />
        <meshPhysicalMaterial attach="material-1" color="#292828" roughness={.72} bumpMap={grip} bumpScale={.011} clearcoat={.09} />
      </mesh>
      <lineSegments geometry={seam}><lineBasicMaterial color="#9b9080" transparent opacity={.62} /></lineSegments>
      <WheelKeys side={-1} /><WheelKeys side={1} />
      <RoundedPart position={[0, -.133, .012]} size={[.090, .122, .031]} radius={.011} color="#282b2d" />
      {[-1, 1].map(side => <RoundedPart key={side} position={[side * .035, -.137, .023]} size={[.026, .117, .020]}
        radius={.006} rotation={[0, 0, side * -.13]} color={SATIN} metalness={.48} roughness={.31} />)}
      <RoundedPart position={[0, -.173, .024]} size={[.048, .036, .013]} radius={.005} color={SATIN} metalness={.46} />
      <RoundedPart position={[0, -.139, .030]} size={[.041, .054, .013]} radius={.006} color="#1d2224" bumpMap={grip} bumpScale={.012} />
      <mesh geometry={hub} rotation-x={Math.PI / 2}>
        <meshStandardMaterial color="#333330" roughness={.76} bumpMap={leather} bumpScale={.006} />
      </mesh>
      <MitsubishiEmblem />
      <Inlay position={[0, -.045, .066]} size={[.072, .019]} resolution={[256, 65]} lines={['SRS AIRBAG']} color="#91877b" />
    </group>
  </group>;
}

function AirVent({ position, width }) {
  return <group position={position}>
    <RoundedPart position={[0, 0, 0]} size={[width, .065, .054]} radius={.020} color={FRAME} metalness={.35} roughness={.35} />
    <RoundedPart position={[0, .002, .023]} size={[width - .022, .046, .023]} radius={.010} color="#0c0f13" />
    {[-.014, 0, .014].map(y => <RoundedPart key={y} position={[0, y, .036]} size={[width - .036, .0045, .009]}
      radius={.002} color="#888989" metalness={.39} />)}
    <RoundedPart position={[0, 0, .044]} size={[.037, .013, .013]} radius={.003} color="#3b3e3f" />
    <Inlay position={[0, 0, .051]} size={[.026, .008]} resolution={[180, 44]} lines={['·······']} />
  </group>;
}

const CONSOLE_GEARS = ['P', 'R', 'N', 'D'];
const gearSlot = index => -.064 + Math.max(0, index) * .047;

function GearSelector({ session, leather }) {
  const lever = useRef(null);
  const indicator = useRef(null);
  const initialSlot = useRef(gearSlot(CONSOLE_GEARS.indexOf(session.current.gear)));
  useFrame((_, dt) => {
    const target = gearSlot(CONSOLE_GEARS.indexOf(session.current.gear));
    const { position } = lever.current;
    position.z = THREE.MathUtils.damp(position.z, target, 19, dt);
    if (Math.abs(position.z - target) < .0005) position.z = target;
    indicator.current.position.z = target;
  });
  return <>
    <RoundedPart position={[.015, .091, .006]} size={[.100, .019, .225]} radius={.009} color="#202125" />
    <group ref={lever} name="Xforce gear lever" position={[.015, .102, initialSlot.current]}>
      <RoundedPart position={[0, .004, .011]} size={[.078, .030, .072]} radius={.014} color="#303033"
        bumpMap={leather} bumpScale={.012} />
      <RoundedPart position={[0, .031, 0]} size={[.064, .087, .073]} radius={.021} color="#272729"
        bumpMap={leather} bumpScale={.008} />
      <RoundedPart position={[0, .075, 0]} size={[.091, .114, .128]} radius={.036} color="#363634"
        bumpMap={leather} bumpScale={.008} />
      <RoundedPart position={[0, .042, .069]} size={[.071, .038, .016]} radius={.007} color={SATIN} metalness={.47} />
    </group>
    {CONSOLE_GEARS.map((gear, index) => <Inlay key={gear} position={[-.076, .091, gearSlot(index)]}
      rotation={[-Math.PI / 2, 0, 0]} size={[.023, .022]} resolution={[72, 72]} lines={[gear]} />)}
    <mesh ref={indicator} position={[-.103, .091, initialSlot.current]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[.008, .016]} /><meshBasicMaterial color="#ffc66d" toneMapped={false} />
    </mesh>
  </>;
}

function CenterStack({ session, hazards, leather }) {
  const engineLamp = useRef(null);
  const parkingLamp = useRef(null);
  useFrame(() => {
    engineLamp.current.visible = session.current.engineOn;
    parkingLamp.current.visible = Boolean(session.current.handbrake);
  });
  return <>
    <AirVent position={[.120, .953, -1.982]} width={.285} />
    <AirVent position={[.428, .953, -1.982]} width={.285} />
    <RoundedPart position={[.274, .954, -1.931]} size={[.048, .046, .015]} radius={.005} color={hazards != null ? '#6f282a' : '#282020'} />
    <mesh position={[.274, .954, -1.922]}>
      <ringGeometry args={[.007, .011, 3, 1, Math.PI / 2]} />
      <meshBasicMaterial color="#ff6970" toneMapped={false} />
    </mesh>
    <group position={[.272, .861, -1.958]} rotation-x={-.30}>
      <RoundedPart position={[0, 0, 0]} size={[.534, .103, .040]} radius={.016} color={BLACK} roughness={.22} />
      <Inlay position={[0, .025, .022]} size={[.407, .018]} resolution={[620, 44]}
        lines={['∧      DRY       FRONT       REAR       MAX COOL      ∧']} color="#9acbff" />
      {['AUTO', '↻', '−', '+', 'MODE', 'SYNC', 'A/C', 'OFF'].map((name, index) => {
        const x = (index - 3.5) * .062;
        return <group key={name} position={[x, -.023, .026]}>
          <RoundedPart position={[0, 0, 0]} size={[.056, .036, .019]} radius={.004} color={SATIN} metalness={.43} />
          <RoundedPart position={[0, 0, .013]} size={[.050, .027, .010]} radius={.003} color="#30363a" />
          <Inlay position={[0, 0, .019]} size={[.044, .014]} resolution={[140, 44]} lines={[name]} />
        </group>;
      })}
    </group>
    <RoundedPart position={[.267, .715, -1.881]} size={[.400, .235, .288]} radius={.046} color="#25282c"
      rotation={[-.25, 0, 0]} />
    <group position={[.269, .730, -1.544]} rotation-x={-.09}>
      <RoundedPart position={[0, 0, 0]} size={[.477, .153, .76]} radius={.066} color="#282b2d" roughness={.78} />
      <RoundedPart position={[0, .079, -.015]} size={[.269, .020, .625]} radius={.033} color="#101316" roughness={.18} />
      {[-1, 1].map(side => <RoundedPart key={side} position={[side * .155, .075, -.010]} size={[.024, .024, .590]}
        radius={.009} color={SATIN} metalness={.44} rotation-y={side * .035} />)}
      <GearSelector session={session} leather={leather} />
      <group position={[-.172, .083, -.105]} rotation-x={-Math.PI / 2}>
        <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[.034, .034, .007, 32]} /><meshStandardMaterial color={SATIN} metalness={.55} /></mesh>
        <mesh position={[0, 0, .006]}><circleGeometry args={[.030, 32]} /><meshStandardMaterial color="#14181c" roughness={.32} /></mesh>
        <Inlay position={[0, -.004, .007]} size={[.049, .037]} resolution={[144, 112]} lines={['START', 'STOP']} />
        <mesh ref={engineLamp} position={[0, .021, .008]}><planeGeometry args={[.013, .004]} /><meshBasicMaterial color="#71ff9a" toneMapped={false} /></mesh>
      </group>
      <group position={[.194, .084, .073]} rotation-x={-Math.PI / 2}>
        <RoundedPart position={[0, 0, 0]} size={[.068, .115, .021]} radius={.010} color="#17191c" />
        <RoundedPart position={[0, .023, .015]} size={[.051, .034, .012]} radius={.005} color="#35383c" />
        <Inlay position={[0, .021, .023]} size={[.026, .019]} resolution={[92, 65]} lines={['Ⓟ']} />
        <mesh ref={parkingLamp} position={[0, .040, .023]}><planeGeometry args={[.020, .004]} /><meshBasicMaterial color="#ff565e" toneMapped={false} /></mesh>
        <Inlay position={[0, -.027, .014]} size={[.056, .016]} resolution={[176, 52]} lines={['AUTO HOLD']} />
      </group>
    </group>
  </>;
}

function CabinPillar({ side }) {
  const { center, angle, length } = useMemo(() => {
    const base = new THREE.Vector3(side * .887, 1.06, -2.52);
    const upper = new THREE.Vector3(side * .755, 1.76, -1.53);
    const direction = upper.clone().sub(base);
    return {
      center: base.lerp(upper, .5), length: direction.length(),
      angle: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()),
    };
  }, [side]);
  return <group position={center} quaternion={angle}>
    <RoundedPart position={[0, 0, 0]} size={[.082, length, .11]} radius={.024} color="#343437" roughness={.82} />
    <RoundedPart position={[-side * .043, 0, 0]} size={[.014, length - .065, .071]} radius={.006} color="#606164" roughness={.71} />
  </group>;
}

export function XforceCockpit({ wheel, vehicle, ...displayProps }) {
  const textures = useMemo(() => ({
    cloth: cabinBump('cloth', [4, 1]),
    clothColor: clothColor(),
    leather: cabinBump('leather', [3, 2]),
    grip: cabinBump('perforated', [11, 2]),
  }), []);
  useEffect(() => () => Object.values(textures).forEach(texture => texture.dispose()), [textures]);

  return <>
    <Box position={[0,.455,-1.344]} size={[1.81,.084,1.73]} color="#181d22"/>
    <Box position={[0,.694,-2.042]} size={[1.75,.51,.099]} color="#212528"/>
    {[-1,1].map(s=><group key={s}>
      <Box position={[s*.871,.64,-1.33]} size={[.098,.4,1.67]} color="#22292d"/>
      <RoundedPart position={[s*.465,.516,-1.68]} size={[.594,.035,.62]} radius={.014} color="#292d31"/>
      <RoundedPart position={[s*.784,.914,-1.42]} size={[.019,.014,.74]} radius={.005} color="#9baeb2" metalness={.55}/>
    </group>)}
    {[-.51,-.312].map((x,i)=><group key={x} position={[x,.621,-1.897]} rotation-x={-.37}>
      <RoundedPart size={[i?.067:.115,.136,.029]} radius={.012} color={SATIN} metalness={.6}/>
      {[-2,-1,0,1,2].map(j=><Box key={j} position={[0,j*.024,.016]} size={[i?.052:.093,.012,.004]} color="#171d22"/>)}
    </group>)}
    <RoundedPart position={[0, .949, -2.255]} size={[1.78, .318, .615]} radius={.082} color="#272a2d" roughness={.82} />
    <RoundedPart position={[0, .427, -1.377]} size={[1.69, .115, 1.94]} radius={.049} color="#22262a"
      roughness={.96} bumpMap={textures.cloth} bumpScale={.019} />
    <RoundedPart position={[.280, .604, -1.540]} size={[.403, .223, .759]} radius={.052} color="#25282c"
      roughness={.77} bumpMap={textures.leather} bumpScale={.012} />
    <RoundedPart position={[.545, .762, -2.016]} size={[.515, .196, .150]} radius={.037} color="#303236" />
    <RoundedPart position={[.568, .791, -1.934]} size={[.133, .027, .017]} radius={.006}
      color="#5b5c5f" metalness={.34} />
    <RoundedPart position={[.023, 1.075, -1.997]} size={[1.707, .149, .118]} radius={.027}
      color={vehicle.cabinTrim??"#b28864"} roughness={.94} map={textures.clothColor} bumpMap={textures.cloth} bumpScale={.012} />
    <RoundedPart position={[.02,1.142,-1.939]} size={[1.663,.009,.012]} radius={.004} color="#dbc2a3" metalness={.49}/>
    {vehicle.cabinLight?<mesh position={[.021,1.003,-1.931]}>
      <boxGeometry args={[1.61,.011,.016]}/><meshBasicMaterial color={vehicle.cabinLight} toneMapped={false}/>
    </mesh>:<Box position={[.021, 1.003, -1.934]} size={[1.61, .009, .015]} color="#7f766d" metalness={.35} />}
    <RoundedPart position={[.625, .976, -1.925]} size={[.348, .040, .099]} radius={.018} color="#181d23" />
    <mesh position={[.633, .987, -1.876]}><planeGeometry args={[.270, .004]} /><meshBasicMaterial color="#428dd2" toneMapped={false} /></mesh>
    <XforceDisplays {...displayProps} />
    <AirVent position={[-.750, .961, -1.982]} width={.205} />
    <CenterStack session={displayProps.session} hazards={displayProps.hazards} leather={textures.leather} />
    <RoundedPart position={[0, .851, -3.05]} size={[1.70, .11, .88]} radius={.046} color={vehicle.paint} metalness={.22} />
    <RoundedPart position={[0, 1.76, -1.04]} size={[1.56, .07, .96]} radius={.033} color="#414349" />
    {[-1, 1].map(side => <group key={side}>
      <CabinPillar side={side} />
      <RoundedPart position={[side * .875, .891, -.968]} size={[.134, .401, 2.25]} radius={.048} color="#313438" />
      <RoundedPart position={[side * .856, 1.021, -1.090]} size={[.094, .073, 1.68]} radius={.025} color="#555052"
        bumpMap={textures.leather} bumpScale={.015} />
      <RoundedPart position={[side * .805, 1.014, -1.488]} size={[.036, .021, .212]} radius={.009} color={SATIN} metalness={.53} />
      <RoundedPart position={[side * .826, .826, -1.264]} size={[.157, .089, .516]} radius={.037}
        color="#3d4044" roughness={.81} bumpMap={textures.leather} bumpScale={.014} />
      <RoundedPart position={[side * .752, .847, -1.365]} size={[.021, .019, .247]} radius={.006}
        color="#8d9194" metalness={.46} />
      <RoundedPart position={[side * .807, .665, -1.667]} size={[.027, .181, .209]} radius={.050}
        color="#25282a" bumpMap={textures.grip} bumpScale={.021} />
      <RoundedPart position={[side * .497, .565, -.615]} size={[.503, .213, .594]} radius={.072}
        color={vehicle.cabinTrim??"#36373c"} roughness={.88} bumpMap={textures.leather} bumpScale={.016} />
    </group>)}
    <SteeringStalk side={-1} labels={['◀  ▶', 'AUTO  OFF']} />
    <SteeringStalk side={1} labels={['MIST  AUTO', 'OFF  LO  HI']} />
    <SteeringWheel wheel={wheel} leather={textures.leather} grip={textures.grip} />
  </>;
}
