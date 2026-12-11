import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box } from './yard.jsx';
import { RoundedPart } from './vehicle-model.jsx';
import { DatHead, DatLimb, useLimbPose } from './dat-people.jsx';
import { datPedalPosition } from './dat-vehicle-types.js';

const GLASS = '#29414d';
const RUBBER = '#232529';

function Light({ position, size, color }) {
  return <mesh position={position}>
    <boxGeometry args={size} />
    <meshBasicMaterial color={color} />
  </mesh>;
}

function Wheel({ position, radius, width, spinRef, narrow = false }) {
  return <group position={position} ref={spinRef}>
    <mesh rotation={narrow ? [0, Math.PI / 2, 0] : [0, 0, Math.PI / 2]} castShadow>
      {narrow ? <torusGeometry args={[radius - width / 2, width / 2, 8, 26]} />
        : <cylinderGeometry args={[radius, radius, width, 24]} />}
      <meshStandardMaterial color={RUBBER} roughness={.91} />
    </mesh>
    <mesh rotation={narrow ? [0, Math.PI / 2, 0] : [0, 0, Math.PI / 2]}>
      {narrow ? <torusGeometry args={[radius * .85, radius * .028, 6, 23]} />
        : <cylinderGeometry args={[radius * .69, radius * .69, width + .012, 14]} />}
      <meshStandardMaterial color="#a1a9ac" metalness={.35} roughness={.44} />
    </mesh>
    {narrow && Array.from({ length: 6 }, (_, i) =>
      <Box key={i} size={[.012, radius * 1.62, .012]} position={[width / 2 + .002, 0, 0]}
        rotation={[i * Math.PI / 6, 0, 0]} color="#899297" />)}
  </group>;
}

const BODY_STYLE = {
  'dat-mpv': { hood: .82, floor: .56, cabin: 1.1, roof: 1.76, windows: 3 },
  'dat-pickup': { hood: 1.02, floor: .61, cabin: .9, roof: 1.85, windows: 2 },
  'dat-van': { hood: .48, floor: .55, cabin: 1.16, roof: 2.05, windows: 1 },
  'dat-truck': { hood: .13, floor: .79, cabin: 1.48, roof: 2.6, windows: 1 },
  'dat-bus': { hood: .26, floor: .85, cabin: 1.23, roof: 2.93, windows: 5 },
};

export function RoadTrafficBody({ vehicle, wheelRefs }) {
  const { paint, body, wheelRadius, wheelbase } = vehicle;
  const { halfWidth, front, rear } = body;
  const { hood, floor, cabin, roof, windows } = BODY_STYLE[vehicle.id];
  const pickup = vehicle.id === 'dat-pickup';
  const truck = vehicle.id === 'dat-truck';
  const bus = vehicle.id === 'dat-bus';
  const width = halfWidth * 2;
  const length = rear - front;
  const bulkStart = front + hood;
  const bulkEnd = pickup ? -.86 : truck ? front + 1.66 : rear - .06;
  const bulkDepth = bulkEnd - bulkStart;
  const bulkMid = (bulkStart + bulkEnd) / 2;
  const lowerHeight = floor + (bus ? .38 : .24);
  return <>
    <RoundedPart position={[0, floor, (front + rear) / 2]} size={[width, lowerHeight, length]}
      radius={.13} color={paint} />
    <RoundedPart position={[0, roof - cabin / 2, bulkMid]} size={[width - .095, cabin, bulkDepth]}
      radius={bus || truck ? .10 : .17} color={paint} />
    <RoundedPart position={[0, roof - cabin * .36, bulkStart + .005]} size={[width - .26, cabin * .45, .064]}
      radius={.052} rotation={[-.07, 0, 0]} color={GLASS} />
    {!truck && !pickup && <RoundedPart position={[0, roof - cabin * .38, bulkEnd - .003]}
      size={[width - .30, cabin * .38, .045]} radius={.020} color={GLASS} />}
    {pickup && <>
      <Box position={[0, .94, (bulkEnd + rear) / 2]} size={[width - .20, .035, rear - bulkEnd - .15]} color="#343f41" />
      {[-1, 1].map(side => <RoundedPart key={side} position={[side * (halfWidth - .06), 1.014, (bulkEnd + rear) / 2]}
        size={[.12, .31, rear - bulkEnd]} radius={.045} color={paint} />)}
      <Box position={[0, 1.03, rear - .06]} size={[width - .09, .34, .08]} color={paint} />
    </>}
    {truck && <>
      <RoundedPart position={[0, 1.75, (bulkEnd + rear) / 2]} size={[width, 1.74, rear - bulkEnd - .14]}
        radius={.069} color="#d0d2ca" />
      {[-.43, .43].map(x => <Box key={x} position={[x, 1.75, rear - .065]} size={[.79, 1.59, .038]} color="#aeb8b9" />)}
    </>}
    {[-1, 1].map((side, sideIndex) => <React.Fragment key={side}>
      {Array.from({ length: windows }, (_, i) => {
        const usable = windows === 1 ? Math.min(1.0, bulkDepth - .22) : bulkDepth - .26;
        return <RoundedPart key={i} position={[side * (halfWidth - .037), roof - cabin * .37, bulkStart + .13 + (i + .5) * usable / windows]}
          size={[.026, cabin * .37, usable / windows - .075]} radius={.011} color={GLASS} />;
      })}
      {bus && <Box position={[side * halfWidth, 1.27, bulkMid]} size={[.024, .15, bulkDepth - .05]} color="#dcc984" />}
      <Light position={[side * (halfWidth - .22), floor + .12, front - .016]} size={[.31, .125, .038]} color="#fff4ce" />
      <Light position={[side * (halfWidth - .18), floor + .10, rear + .012]} size={[.23, .13, .038]} color="#d93f42" />
      {[0, -wheelbase].map((z, i) =>
        <Wheel key={z} position={[side * (halfWidth - .07), wheelRadius, z]} radius={wheelRadius} width={.19}
          spinRef={ref => { wheelRefs.current[sideIndex * 2 + i] = ref; }} />)}
    </React.Fragment>)}
    <RoundedPart position={[0, floor - .13, front - .018]} size={[width - .15, .19, .11]} radius={.052} color="#343c3f" />
    <Box position={[0, floor + .145, front - .02]} size={[width * .51, .21, .038]} color="#253037" />
    <Box position={[0, floor + .025, rear + .021]} size={[.31, .11, .029]} color="#edeeea" />
  </>;
}

function Tube({ a, b, radius, color, sides = 8 }) {
  const frame = React.useMemo(() => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = end.clone().sub(start);
    return { midpoint: start.lerp(end, .5), length: direction.length(),
      rotation: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()) };
  }, [...a, ...b]);
  return <mesh position={frame.midpoint} quaternion={frame.rotation} castShadow>
    <cylinderGeometry args={[radius, radius, frame.length, sides]} />
    <meshStandardMaterial color={color} metalness={.2} roughness={.63} />
  </mesh>;
}

const BIKE_SADDLE = {
  'dat-city-bike': [.99, -.22, .15],
  'dat-road-bike': [1.02, -.25, .33],
  'dat-mtb': [1.02, -.26, .26],
  'dat-ebike': [.92, -.24, .14],
};
const MOTO_SADDLE = {
  'dat-underbone': [.79, -.28, .19],
  'dat-scooter': [.81, -.26, .08],
  'dat-sport': [.86, -.30, .35],
  'dat-electric-moto': [.80, -.25, .14],
};

function BikeRider({ bot, seat, handleY, crankY, crankZ, pedalRefs }) {
  const upperCrank = useRef([]);
  const lowerCrank = useRef([]);
  const shoes = useRef([]);
  const pose = useLimbPose();
  const bike = bot.vehicle.kind === 'bicycle';
  const [saddleY, saddleZ, lean] = seat;
  const index = Math.round(bot.cruising * 77) % 9;
  const shirt = ['#cc5f45', '#748f9f', '#e2bd7c', '#667c54', '#7e566a'][index % 5];
  useFrame(() => {
    if (bot.crash) return;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const angle = bot.travel / (bot.vehicle.wheelRadius * 2.55) + i * Math.PI;
      const foot = bike ? datPedalPosition(angle, side, crankY, crankZ)
        : [side * .15, Math.abs(bot.speed) < .15 && side === 1 ? .08 : crankY, crankZ];
      const hip = [side * .105, saddleY + .11, saddleZ + .02];
      const dy = foot[1] - hip[1], dz = foot[2] - hip[2];
      const span = Math.max(.05, Math.hypot(dy, dz));
      const bend = Math.sqrt(Math.max(0, .41 ** 2 - span ** 2 / 4));
      const knee = [side * .145, (hip[1] + foot[1]) / 2 - dz / span * bend,
        (hip[2] + foot[2]) / 2 + dy / span * bend];
      pose(upperCrank.current[i], hip, knee);
      pose(lowerCrank.current[i], knee, foot);
      if (shoes.current[i]) shoes.current[i].position.set(foot[0], foot[1] + .036, foot[2] - .035);
      if (bike && pedalRefs.current[i]) pedalRefs.current[i].position.set(...foot);
    }
  });
  return <>
    <RoundedPart position={[0, saddleY + .335, saddleZ - lean * .55]} size={[.32, .46, .223]}
      rotation={[-lean, 0, 0]} radius={.073} color={shirt} />
    <DatHead position={[0, saddleY + .63, saddleZ - lean]} index={index} helmet={['#e4e0d2', '#383c47', '#bf6248'][index % 3]} />
    {[-1, 1].map((side, i) => {
      const shoulder = [side * .17, saddleY + .49, saddleZ - lean];
      const elbow = [side * .235, saddleY + .29, saddleZ - lean - .19];
      const hand = [side * .24, handleY, -bot.vehicle.wheelbase + .16];
      return <React.Fragment key={side}>
        <Tube a={shoulder} b={elbow} color={shirt} radius={.065} />
        <Tube a={elbow} b={hand} color="#bc9073" radius={.044} />
        <DatLimb partRef={ref => { upperCrank.current[i] = ref; }} width={.069} color="#3a4955" />
        <DatLimb partRef={ref => { lowerCrank.current[i] = ref; }} width={.055} color="#35444e" />
        <group ref={ref => { shoes.current[i] = ref; }}>
          <RoundedPart position={[0, 0, 0]} radius={.028} size={[.105, .073, .19]} color="#293036" />
        </group>
      </React.Fragment>;
    })}
  </>;
}

export function TwoWheelerBody({ bot, bodyRef, riderRef, wheelRefs }) {
  const { vehicle } = bot;
  const bike = vehicle.kind === 'bicycle';
  const scooter = ['dat-scooter', 'dat-electric-moto'].includes(vehicle.id);
  const sports = ['dat-sport', 'dat-road-bike'].includes(vehicle.id);
  const urban = ['dat-city-bike', 'dat-ebike'].includes(vehicle.id);
  const { wheelbase: base, wheelRadius: r, paint } = vehicle;
  const seat = (bike ? BIKE_SADDLE : MOTO_SADDLE)[vehicle.id];
  const [seatY, seatZ] = seat;
  const handleY = bike ? sports ? .89 : 1.03 : .98;
  const crankY = bike ? r + .09 : r + .12;
  const crankZ = -base * .47;
  const pedalRefs = useRef([]);
  const crankRefs = useRef([]);
  const pose = useLimbPose();
  const rear = [0, r, 0];
  const front = [0, r, -base];
  const fork = [0, handleY - .10, -base + .22];
  const bottom = [0, crankY, crankZ];
  const top = [0, seatY - .07, seatZ];
  useFrame(() => {
    if (!bike || bot.crash) return;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const angle = bot.travel / (vehicle.wheelRadius * 2.55) + i * Math.PI;
      pose(crankRefs.current[i], [side * .10, crankY, crankZ], datPedalPosition(angle, side, crankY, crankZ));
    }
  });
  const model = <>
    <Wheel position={rear} radius={r} width={bike ? vehicle.id === 'dat-mtb' ? .061 : .032 : .12} narrow={bike}
      spinRef={el => { wheelRefs.current[0] = el; }} />
    <Wheel position={front} radius={r} width={bike ? vehicle.id === 'dat-mtb' ? .061 : .032 : .105} narrow={bike}
      spinRef={el => { wheelRefs.current[1] = el; }} />
    <Tube a={front} b={fork} radius={bike ? .023 : .037} color="#9facad" />
    <Tube a={fork} b={top} radius={bike ? .025 : .045} color={paint} />
    <Tube a={rear} b={bottom} radius={bike ? .023 : .043} color={paint} />
    <Tube a={rear} b={top} radius={bike ? .020 : .045} color={paint} />
    <Tube a={bottom} b={fork} radius={bike ? .023 : .046} color={paint} />
    <Tube a={bottom} b={top} radius={bike ? .023 : .046} color={paint} />
    <Tube a={fork} b={[0, handleY, -base + .16]} radius={.025} color="#77898a" />
    <Tube a={[-.244, handleY, -base + .16]} b={[.244, handleY, -base + .16]} radius={.024} color="#323837" />
    <RoundedPart position={[0, seatY, seatZ + .015]} size={[bike ? .15 : .29, .085, bike ? .29 : .48]} radius={.038} color="#313436" />
    {bike ? <>
      {urban && <RoundedPart position={[0, .82, -base - .10]} size={[.38, .245, .30]} radius={.035} color="#697a65" />}
      {vehicle.id === 'dat-ebike' && <RoundedPart position={[0, .62, -.30]} size={[.13, .37, .11]} radius={.025} color="#444a4c" />}
      {sports && [-1, 1].map(side => <Tube key={side} a={[side * .23, handleY, -base + .16]}
        b={[side * .225, handleY - .12, -base + .22]} color="#323837" radius={.025} />)}
      {[-1, 1].map((side, i) => <React.Fragment key={side}>
        <DatLimb partRef={ref => { crankRefs.current[i] = ref; }} width={.014} color="#8a9193" />
        <group ref={el => { pedalRefs.current[i] = el; }}>
          <RoundedPart position={[0, 0, 0]} size={[.125, .031, .086]} radius={.009} color="#262e30" />
          <Light position={[0, 0, .045]} size={[.081, .018, .016]} color="#d0a048" />
        </group>
      </React.Fragment>)}
    </> : <>
      <RoundedPart position={[0, r + .19, -base * .44]} size={[.36, .30, .50]} radius={.081}
        color={vehicle.id === 'dat-electric-moto' ? '#53666a' : '#595c5a'} />
      <RoundedPart position={[0, seatY - .155, seatZ + .12]} size={[.41, .26, .58]} radius={.103} color={paint} />
      <RoundedPart position={[0, scooter ? .72 : sports ? .70 : .67, -base + .22]}
        size={scooter ? [.46, .51, .24] : [.36, .31, sports ? .45 : .35]} radius={.09} color={paint} />
      {scooter && <RoundedPart position={[0, r + .18, -base * .59]} size={[.47, .095, .49]} radius={.031} color="#3c4544" />}
      {vehicle.id !== 'dat-electric-moto' && <Tube a={[.17, r + .065, .20]} b={[.17, r + .048, -.48]} radius={.04} color="#a8afb0" />}
    </>}
    <Light position={[0, bike ? .79 : .80, -base - .085]} size={[bike ? .095 : .245, .065, .028]} color="#fff3d3" />
    <Light position={[0, bike ? .71 : .70, .385]} size={[bike ? .085 : .22, .07, .032]} color="#e24347" />
  </>;
  return <>
    <group ref={bodyRef}>{model}</group>
    <group ref={riderRef}>
      <BikeRider bot={bot} seat={seat} handleY={handleY} crankY={crankY} crankZ={crankZ} pedalRefs={pedalRefs} />
    </group>
  </>;
}
