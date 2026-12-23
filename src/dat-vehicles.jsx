import {builds,expression,neckLimit} from './game/avatar-expression.js';
import {tyre,hub} from './game/model-parts.js';
import {transitStyles} from './transit-body.js';
import {TransitBody,Light} from './transit-model.jsx';
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box, Sign } from './yard.jsx';
import { RoundedPart } from './vehicle-model.jsx';
import { animateFace, SKIN, DatHead, DatLimb, TROUSERS, useLimbPose } from './dat-people.jsx';
import { datPedalPosition } from './dat-vehicle-types.js';

const GLASS = '#29414d';
const RUBBER = '#232529';

function Spokes({radius}){
  const vertices=React.useMemo(()=>{
    const points=[];
    for(let i=0;i<28;i++){
      const a=i*Math.PI/14,side=i%2?1:-1;
      points.push(.029*side,.025*Math.sin(a+side*.5),.025*Math.cos(a+side*.5),
        0,radius*Math.sin(a),radius*Math.cos(a));
    }
    return new Float32Array(points);
  },[radius]);
  return <>
    <lineSegments>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[vertices,3]}/></bufferGeometry>
      <lineBasicMaterial color="#bac7c8"/>
    </lineSegments>
    <mesh rotation-z={Math.PI/2}><cylinderGeometry args={[.025,.025,.085,12]}/><meshStandardMaterial color="#838f95" metalness={.68}/></mesh>
    <Box position={[0,radius*.73,0]} size={[.019,.08,.028]} color="#ffb139"/>
  </>;
}

function Wheel({ position, radius, width, spinRef, narrow = false, detailed=false }) {
  return <group position={position} ref={spinRef}>
    <mesh geometry={narrow?undefined:tyre} scale={narrow?1:[radius,width,radius]} rotation={narrow ? [0, Math.PI / 2, 0] : [0, 0, Math.PI / 2]} castShadow>
      {narrow ? <torusGeometry args={[radius - width / 2, width / 2, 8, detailed?48:26]} />
        : null}
      <meshStandardMaterial color={RUBBER} roughness={.91} />
    </mesh>
    <mesh geometry={narrow?undefined:hub} scale={narrow?1:[radius,width+.012,radius]} rotation={narrow ? [0, Math.PI / 2, 0] : [0, 0, Math.PI / 2]}>
      {narrow ? <torusGeometry args={[detailed?radius-width:radius*.85, radius * .028, 6, detailed?44:23]} />
        : null}
      <meshStandardMaterial color="#a1a9ac" metalness={.35} roughness={.44} />
    </mesh>
    {detailed?<Spokes radius={radius-width}/>:narrow && Array.from({ length: 6 }, (_, i) =>
      <Box key={i} size={[.012, radius * 1.62, .012]} position={[width / 2 + .002, 0, 0]}
        rotation={[i * Math.PI / 6, 0, 0]} color="#899297" />)}
  </group>;
}

const BODY_STYLE = {
  'dat-mpv': { hood: .82, floor: .56, cabin: 1.1, roof: 1.76, windows: 3 },
  'dat-pickup': { hood: 1.02, floor: .61, cabin: .9, roof: 1.85, windows: 2 },
  'dat-van': { hood: .48, floor: .55, cabin: 1.16, roof: 2.05, windows: 1 },
  'dat-truck': { hood: .13, floor: .79, cabin: 1.48, roof: 2.6, windows: 1 },
};

export function RoadTrafficBody({ vehicle, wheelRefs, signals, frontWheels }) {
  if(transitStyles[vehicle.id])return <TransitBody vehicle={vehicle} wheelRefs={wheelRefs} signals={signals} frontWheels={frontWheels}/>;
  const { paint, body, wheelRadius, wheelbase } = vehicle;
  const { halfWidth, front, rear } = body;
  const { hood, floor, cabin, roof, windows } = BODY_STYLE[vehicle.id];
  const pickup = vehicle.id === 'dat-pickup';
  const truck = vehicle.id === 'dat-truck';
  const width = halfWidth * 2;
  const length = rear - front;
  const bulkStart = front + hood;
  const bulkEnd = pickup ? -.86 : truck ? front + 1.66 : rear - .06;
  const bulkDepth = bulkEnd - bulkStart;
  const bulkMid = (bulkStart + bulkEnd) / 2;
  const lowerHeight = floor + .24;
  return <>
    {vehicle.emergency&&<>
      <Box position={[0,roof+.06,-1.85]} size={[1.25,.12,.32]} color="#314757"/>
      {[-1,1].map(side=><group key={side}>
        <mesh ref={node=>{signals.current[side<0?'beaconA':'beaconB']=node}} position={[side*.31,roof+.2,-1.85]}>
          <boxGeometry args={[.59,.16,.3]}/><meshBasicMaterial color={side<0?'#ff3828':'#328cff'} toneMapped={false}/>
        </mesh>
        <Box position={[side*(halfWidth+.01),.85,bulkMid]} size={[.035,.16,bulkDepth]} color="#df332d"/>
        <Box position={[side*(halfWidth+.02),1.48,.08]} size={[.04,.62,.19]} color="#df332d"/>
        <Box position={[side*(halfWidth+.02),1.48,.08]} size={[.04,.19,.62]} color="#df332d"/>
      </group>)}
      <Sign text="115" post={false} position={[0,1.45,rear+.02]} width={1} height={.53} color="#cf3029" ink="#ffffff"/>
    </>}
    {vehicle.id === 'dat-mpv' && <group position={[0,roof+.12,bulkMid]}>
      <Box position={[0,0,0]} size={[.65,.24,.25]} color="#ffd146"/>
      {[0,Math.PI].map(turn=><Sign key={turn} text="TAXI" post={false} rotation={turn}
        position={[0,0,turn ? -.13 : .13]} width={.62} height={.21} color="#ffd146" ink="#1a3028"/>)}
    </group>}
    <RoundedPart position={[0, floor, (front + rear) / 2]} size={[width, lowerHeight, length]}
      radius={.13} color={paint} />
    <RoundedPart position={[0, roof - cabin / 2, bulkMid]} size={[width - .095, cabin, bulkDepth]}
      radius={truck ? .10 : .17} color={paint} />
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
      {signals&&<group visible={false} ref={node=>{signals.current[side<0?'left':'right']=node}}>
        {[front-.045,rear+.045].map(z=><Light key={z} position={[side*(halfWidth-.09),floor+.23,z]} size={[.14,.09,.06]} color="#ffae28"/>)}
      </group>}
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
  'pro-courier': [.81, -.26, .08],
  'dat-scooter': [.81, -.26, .08],
  'dat-sport': [.86, -.30, .35],
  'dat-electric-moto': [.80, -.25, .14],
};

function BikeRider({ bot, appearance, shirtColor, seat, handleY, crankY, crankZ }) {
  const upperCrank = useRef([]);
  const lowerCrank = useRef([]);
  const head=useRef(), arms=useRef([]);
  const eyes=useRef([]),mouth=useRef(),mood=useRef({});
  const build=builds[appearance?.build]??builds[0];
  const shoes = useRef([]);
  const pose = useLimbPose();
  const bike = bot.vehicle.kind === 'bicycle';
  const [saddleY, saddleZ, lean] = seat;
  const index = bot.outfit ?? Math.round(bot.cruising * 77) % 9;
  const shirt = shirtColor ?? bot.shirt ?? ['#cc5f45', '#748f9f', '#e2bd7c', '#667c54', '#7e566a'][index % 5];
  useFrame(({clock},dt) => {
    if (bot.crash) return;
    const push=bot.push??0;
    const face=expression(mood.current,clock.elapsedTime,index,dt);
    head.current.rotation.y=Math.min(neckLimit,push*.8+face.yaw);
    animateFace(eyes,mouth,face);
    const steer=bike?(bot.steer??0):0;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const grip=side*.24;
      pose(arms.current[i],[side*.235,saddleY+.29,saddleZ-lean-.19],
        [grip*Math.cos(steer)-.06*Math.sin(steer),handleY,
          -bot.vehicle.wheelbase+.22-.06*Math.cos(steer)-grip*Math.sin(steer)]);
      const angle = (bot.crank ?? bot.travel / (bot.vehicle.wheelRadius * 2.55)) + i * Math.PI;
      const support=bot.vehicle.motor && side===1 && Math.abs(bot.speed)<.18;
      const foot = support ? [.235,.045,crankZ+.17] : bike ? datPedalPosition(angle, side, crankY, crankZ)
        : [side * .15, Math.abs(bot.speed) < .15 && side === 1 ? .08 : crankY, crankZ];
      if(push){
        const phase=bot.pushPhase+i*Math.PI;
        const ground=[side*.215,.025+.115*Math.max(0,Math.cos(phase)),saddleZ+.18*Math.sin(phase)];
        for(let axis=0;axis<3;axis++)foot[axis]+=(ground[axis]-foot[axis])*push;
      }
      const hip = [side * .105, saddleY + .11, saddleZ + .02];
      const dy = foot[1] - hip[1], dz = foot[2] - hip[2];
      const span = Math.max(.05, Math.hypot(dy, dz));
      const bend = Math.sqrt(Math.max(0, .41 ** 2 - span ** 2 / 4));
      const knee = [side * .145, (hip[1] + foot[1]) / 2 - dz / span * bend,
        (hip[2] + foot[2]) / 2 + dy / span * bend];
      pose(upperCrank.current[i], hip, knee);
      pose(lowerCrank.current[i], knee, foot);
      if (shoes.current[i]) shoes.current[i].position.set(foot[0], foot[1] + .036, foot[2] - .035);
    }
  });
  return <>
    <RoundedPart position={[0, saddleY + .335, saddleZ - lean * .55]} size={[.32*build[0], .46*build[1], .223*build[2]]}
      rotation={[-lean, 0, 0]} radius={.073} color={shirt} />
    <group ref={head} position={[0, saddleY + .63, saddleZ - lean]}>
      <DatHead position={[0,0,0]} index={index} look={appearance} eyes={eyes} mouth={mouth} helmet={['#e4e0d2', '#383c47', '#bf6248'][index % 3]} />
    </group>
    {[-1, 1].map((side, i) => {
      const shoulder = [side * .17, saddleY + .49, saddleZ - lean];
      const elbow = [side * .235, saddleY + .29, saddleZ - lean - .19];
      return <React.Fragment key={side}>
        <Tube a={shoulder} b={elbow} color={shirt} radius={.065} />
        <DatLimb partRef={ref=>{arms.current[i]=ref;}} color={SKIN[appearance?.skin]??"#bc9073"} width={.044} />
        <DatLimb partRef={ref => { upperCrank.current[i] = ref; }} width={.069} color={TROUSERS[appearance?.pants]??'#3a4955'} />
        <DatLimb partRef={ref => { lowerCrank.current[i] = ref; }} width={.055} color={TROUSERS[appearance?.pants]??'#35444e'} />
        <group ref={ref => { shoes.current[i] = ref; }}>
          <RoundedPart position={[0, 0, 0]} radius={.028} size={[.105, .073, .19]} color="#293036" />
        </group>
      </React.Fragment>;
    })}
  </>;
}

function RoadBikeEquipment({bot,base,seatY}){
  const lamp=useRef(),tail=useRef(),left=useRef(),right=useRef();
  const cargo=useRef(),passenger=useRef();
  useFrame(({clock})=>{
    const blink=clock.elapsedTime% .8<.4;
    left.current.visible=bot.signal===-1 && blink;
    right.current.visible=bot.signal===1 && blink;
    lamp.current.visible=!!bot.lights;
    tail.current.visible=!!(bot.braking||bot.lights);
    cargo.current.visible=bot.vehicle?.special!=='courier'&&bot.load>0&&!bot.passenger;
    passenger.current.visible=!!bot.passenger;
  });
  return <>
    <group ref={lamp} position={[0,.93,-base-.12]}>
      <Light position={[0,0,0]} size={[.19,.105,.08]} color="#fff9d4"/>
      <pointLight position={[0,.17,-2.1]} color="#fff1ca" intensity={12} distance={7}/>
    </group>
    <group ref={tail}><Light position={[0,.7,.27]} size={[.21,.078,.055]} color="#ff251f"/></group>
    {[-1,1].map(side=><group key={side} ref={side<0?left:right}>
      {[-base-.06,.24].map(z=><Light key={z} position={[side*.21,.74,z]} size={[.102,.078,.072]} color="#ffaf00"/>)}
    </group>)}
    <group ref={cargo} position={[0,seatY+.18,.115]}>
      <RoundedPart size={[.51,.36,.43]} radius={.04} color="#db8d34"/>
      <Box position={[0,0,.001]} size={[.06,.365,.44]} color="#473735"/>
    </group>
    <group ref={passenger} position={[0,seatY,.08]}>
      <RoundedPart position={[0,.31,0]} size={[.34,.48,.235]} radius={.08} color="#397c80"/>
      <DatHead position={[0,.63,-.03]} index={2} helmet="#ffca52"/>
      {[-1,1].map(side=><group key={side}>
        <Tube a={[side*.17,.48,0]} b={[side*.24,.22,-.33]} radius={.06} color="#397c80"/>
        <Tube a={[side*.1,.1,0]} b={[side*.2,-.08,-.29]} radius={.084} color="#24344c"/>
        <Tube a={[side*.2,-.08,-.29]} b={[side*.2,-.45,-.16]} radius={.064} color="#24344c"/>
        <RoundedPart position={[side*.2,-.46,-.21]} size={[.11,.09,.21]} radius={.03} color="#302e29"/>
      </group>)}
    </group>
  </>;
}

// Keep fine components off the traffic fleet and cull them away from the rider.
function CycleKit({bot,r,seatY,seatZ,crankY:y,crankZ:z,parked}){
  const root=useRef(),chain=useRef();
  const length=Math.hypot(z,y-r);
  useFrame(({camera})=>{
    const kit=root.current;
    kit.visible=camera.position.distanceToSquared(kit.getWorldPosition(kit.userData.point??=new THREE.Vector3()))<225;
    if(!kit.visible)return;
    const u=((bot.crank??0)*.115)%(length*2);
    const t=Math.min(u,2*length-u)/length;
    chain.current.position.set(.079,r+(y-r)*t+(u<length?1:-1)*(.052+.063*t),z*t);
  });
  return <group ref={root}>
    {[[y,z,.115],[r,0,.052]].map(([h,d,radius])=><mesh key={d} position={[.079,h,d]} rotation-y={Math.PI/2}>
      <ringGeometry args={[radius*.55,radius,32]}/><meshStandardMaterial side={THREE.DoubleSide} color="#a7b0ae" metalness={.78} roughness={.32}/>
    </mesh>)}
    {[-1,1].map(k=><React.Fragment key={k}>
      <Tube a={[.079,r+.052*k,0]} b={[.079,y+.115*k,z]} radius={.008} color="#353d41"/>
      <Tube a={[.052*k,r,0]} b={[.052*k,y,z]} radius={.013} color={bot.vehicle.paint}/>
      <Tube a={[.052*k,r,0]} b={[.018*k,seatY-.08,seatZ]} radius={.012} color={bot.vehicle.paint}/>
    </React.Fragment>)}
    <group ref={chain}><Box size={[.023,.018,.033]} color="#d6aa53"/></group>
    <RoundedPart position={[0,seatY-.096,seatZ+.09]} size={[.092,.048,.04]} radius={.012} color="#ff4135"/>
    <Tube a={[-.04,y,z]} b={parked?[-.23,.01,z+.16]:[-.075,y-.06,z+.32]} radius={.012} color="#343c43"/>
  </group>;
}

export function TwoWheelerBody({ bot, appearance=bot.appearance, shirt, bodyRef, riderRef, wheelRefs, parked=false }) {
  const { vehicle } = bot;
  const bike = vehicle.kind === 'bicycle';
  const scooter = ['dat-scooter', 'dat-electric-moto','pro-courier'].includes(vehicle.id);
  const sports = ['dat-sport', 'dat-road-bike'].includes(vehicle.id);
  const urban = ['dat-city-bike', 'dat-ebike'].includes(vehicle.id);
  const { wheelbase: base, wheelRadius: r, paint } = vehicle;
  const seat = (bike ? BIKE_SADDLE : MOTO_SADDLE)[vehicle.id];
  const [seatY, seatZ] = seat;
  const handleY = bike ? sports ? .89 : 1.03 : .98;
  const crankY = bike ? r + .09 : r + .12;
  const crankZ = -base * .47;
  const pedalRefs = useRef([]);
  const detailed=bike&&bot.stamina!=null;
  const crankRefs = useRef([]);
  const pose = useLimbPose();
  const rear = [0, r, 0];
  const front = [0, r, -base];
  const steering=useRef();
  const fork = [0, handleY - .10, -base + .22];
  const bottom = [0, crankY, crankZ];
  const top = [0, seatY - .07, seatZ];
  useFrame(() => {
    if (!bike || bot.crash) return;
    steering.current.rotation.y=bot.steer??0;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const angle = (bot.crank ?? bot.travel / (vehicle.wheelRadius * 2.55)) + i * Math.PI;
      const foot = datPedalPosition(angle, side, crankY, crankZ);
      pose(crankRefs.current[i], [side * .10, crankY, crankZ], foot);
      if(pedalRefs.current[i]) pedalRefs.current[i].position.set(...foot);
    }
  });
  const model = <>
    <Wheel position={rear} radius={r} width={bike ? vehicle.id === 'dat-mtb' ? .061 : .032 : .12} narrow={bike} detailed={detailed}
      spinRef={el => { wheelRefs.current[0] = el; }} />
    <group ref={steering} position={fork}>
      <group position={fork.map(value=>-value)}>
        <Wheel position={front} radius={r} width={bike ? vehicle.id === 'dat-mtb' ? .061 : .032 : .105} narrow={bike} detailed={detailed}
          spinRef={el => { wheelRefs.current[1] = el; }} />
        <Tube a={front} b={fork} radius={bike ? .023 : .037} color="#9facad" />
        <Tube a={fork} b={[0, handleY, -base + .16]} radius={.025} color="#77898a" />
        <Tube a={[-.244, handleY, -base + .16]} b={[.244, handleY, -base + .16]} radius={.024} color="#323837" />
          {detailed&&[-1,1].map(k=><React.Fragment key={k}>
            <Tube a={[k*.048,r,-base]} b={[k*.026,handleY-.19,-base+.2]} radius={.016} color={paint}/>
            <Tube a={[k*.13,handleY,-base+.16]} b={[k*.24,handleY-.046,-base+.11]} radius={.009} color="#c5ced1"/>
            <Tube a={[k*.13,handleY,-base+.16]} b={[k*.085,handleY-.13,-base+.04]} radius={.005} color="#202933"/>
            <Tube a={[k*.085,handleY-.13,-base+.04]} b={[k*.036,r+.24,-base+.09]} radius={.005} color="#202933"/>
          </React.Fragment>)}
          {urban && <RoundedPart position={[0, .82, -base - .10]} size={[.38, .245, .30]} radius={.035} color="#697a65" />}
          {bike && sports && [-1, 1].map(side => <Tube key={side} a={[side * .23, handleY, -base + .16]}
            b={[side * .225, handleY - .12, -base + .22]} color="#323837" radius={.025} />)}
      </group>
    </group>
    <Tube a={fork} b={top} radius={bike ? .025 : .045} color={paint} />
    <Tube a={rear} b={bottom} radius={bike ? .023 : .043} color={paint} />
    <Tube a={rear} b={top} radius={bike ? .020 : .045} color={paint} />
    <Tube a={bottom} b={fork} radius={bike ? .023 : .046} color={paint} />
    <Tube a={bottom} b={top} radius={bike ? .023 : .046} color={paint} />
    <RoundedPart position={[0, seatY, seatZ + .015]} size={[bike ? .15 : .29, .085, bike ? .29 : .48]} radius={.038} color="#313436" />
    {bike ? <>
      {detailed&&<CycleKit {...{bot,r,seatY,seatZ,crankY,crankZ,parked}}/>}
      {vehicle.id === 'dat-ebike' && <RoundedPart position={[0, .62, -.30]} size={[.13, .37, .11]} radius={.025} color="#444a4c" />}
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
    <group ref={bodyRef}>{model}
      {vehicle.special==='courier'&&<group position={[0,.88,.28]}>
        <Box position={[0,-.117,0]} size={[.48,.065,.54]} color="#242c31"/>
        <RoundedPart position={[0,.17,0]} size={[.57,.52,.54]} radius={.045} color={paint}/>
        <Box position={[0,.135,0]} size={[.575,.07,.545]} color="#fff1bd"/>
        <RoundedPart position={[0,.42,0]} size={[.59,.082,.56]} radius={.026} color="#242d35"/>
        <Box position={[0,.33,.275]} size={[.095,.12,.024]} color="#333e44"/>
      </group>}
      {vehicle.motor && !parked && <RoadBikeEquipment bot={bot} base={base} seatY={seatY}/>}
    </group>
    {!parked && <group ref={riderRef}>
      <BikeRider appearance={appearance} shirtColor={shirt} bot={bot} seat={seat} handleY={handleY} crankY={crankY} crankZ={crankZ} />
    </group>}
  </>;
}
