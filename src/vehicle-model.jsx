import {SportsCockpit,CabinMirrors} from './strada/cockpit.jsx';
import SportsCar from './strada/sports-car.jsx';
import {SpecialConsole,SpecialBody,BusDoors,TaxiLight} from './special-vehicle.jsx';
import {MedicalVan,FireBody,Stretcher} from './emergency.jsx';
import {BaggageRack} from './airport.jsx';
import {crops} from './game/agriculture.js';
import {ProduceBed} from './agriculture.jsx';
import {construction} from './game/construction.js';
import {ConstructionBody} from './construction.jsx';
import {WorkBody} from './municipal.jsx';
import {municipal} from './game/municipal.js';
import {TransitBody} from './transit-model.jsx';
import { stripeMaterial } from './vehicle-stripe.js';
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoundedPart } from './rounded-part.jsx';
import { SEDAN_VEHICLE } from './vehicles.js';
import { Box, Sign } from './yard.jsx';
import {Beacon} from './road-effects.jsx';
import { XforceExterior, reflections } from './xforce-exterior.jsx';
import { XforceCockpit } from './xforce-cockpit.jsx';
import { FleetBadge, FreightBody, GLCRear, PassengerFront, TaxiMark, VinFastFront, VinFastRear } from './fleet-exterior.jsx';
import { FleetCockpit } from './fleet-cockpit.jsx';
import { CabinGearSelector } from './cabin-gear-selector.jsx';

export { RoundedPart } from './rounded-part.jsx';

const TRIM = '#20282a';
const CHROME = '#a6b1b1';
const BODY_SECTIONS = [
  [-3.48, .67, .31, .62], [-3.39, .79, .27, .69], [-3.10, .86, .26, .75],
  [-2.52, .89, .27, .86], [-2.04, .90, .29, .89], [-1.05, .88, .29, .90],
  [-.28, .89, .27, .89], [.51, .86, .27, .83], [.92, .80, .29, .77], [1.05, .68, .34, .69],
];

const CABIN_SECTIONS = [
  [-2.47, .78, .79, .89], [-2.13, .77, .83, 1.15], [-1.77, .73, .86, 1.41],
  [-1.48, .72, .88, 1.47], [-.86, .70, .88, 1.45], [-.51, .69, .87, 1.30],
  [-.15, .74, .85, 1.02], [.10, .75, .82, .85],
];

const HATCH_BODY = [
  [-3.48, .66, .30, .65], [-3.36, .79, .27, .73], [-2.82, .87, .26, .88],
  [-2.20, .9, .29, .94], [-.55, .88, .29, .94], [.59, .86, .27, .93], [1.05, .75, .29, .88],
];
const HATCH_GLASS = [
  [-2.48, .73, .86, .90], [-2.18, .73, .89, 1.23], [-1.65, .72, .91, 1.56],
  [-.85, .73, .93, 1.59], [.12, .73, .93, 1.58], [.68, .75, .89, 1.38], [.97, .76, .89, .93],
];
const BMW_BODY = [
  [-3.48, .72, .32, .65], [-3.38, .81, .27, .70], [-2.98, .895, .26, .79],
  [-2.40, .90, .26, .88], [-1.80, .89, .26, .90], [-.68, .89, .27, .90],
  [-.04, .90, .28, .90], [.62, .87, .30, .85], [1.05, .77, .36, .80],
];
const GLC_BODY = [
  [-3.48, .70, .46, .92], [-3.40, .83, .39, .99], [-3.15, .889, .37, 1.01],
  [-2.74, .90, .37, 1.03], [-2.29, .89, .37, 1.095], [-1.54, .88, .365, 1.107],
  [-.88, .89, .36, 1.113], [-.14, .90, .37, 1.123], [.46, .895, .40, 1.112],
  [.88, .848, .43, 1.059], [1.05, .747, .50, 1.00],
];
const GLC_GLASS = [
  [-2.37, .806, 1.055, 1.10], [-2.15, .803, 1.073, 1.284], [-1.82, .798, 1.077, 1.536],
  [-1.53, .787, 1.079, 1.62], [-1.14, .785, 1.09, 1.642], [-.68, .786, 1.095, 1.642],
  [-.20, .782, 1.099, 1.625], [.19, .776, 1.103, 1.60], [.48, .760, 1.103, 1.553],
  [.75, .751, 1.081, 1.378], [.94, .717, 1.053, 1.092],
];
const VF5_BODY = [
  [-3.48, .70, .39, .74], [-3.37, .81, .32, .82], [-2.93, .885, .32, .89],
  [-2.29, .90, .32, .95], [-1.51, .90, .30, .97], [-.62, .90, .30, .99],
  [.24, .89, .32, 1.01], [.71, .87, .36, .99], [1.05, .78, .40, .92],
];
const VF5_GLASS = [
  [-2.39, .78, .92, .97], [-2.05, .77, .95, 1.29], [-1.53, .77, .96, 1.56],
  [-.86, .77, .96, 1.58], [-.30, .78, .97, 1.58], [.21, .77, .97, 1.54], [.75, .77, .97, 1.06],
];

const VF3_BODY = [
  [-3.48, .75, .37, .935], [-3.38, .84, .34, .989], [-3.1, .90, .34, .996],
  [-2.67, .90, .34, 1.026], [-2.10, .88, .345, 1.04], [-1.31, .87, .355, 1.048],
  [-.54, .90, .34, 1.056], [.28, .90, .34, 1.058], [.84, .86, .36, 1.054], [1.05, .76, .40, 1.010],
];
const VF3_GLASS = [
  [-2.12, .80, 1.015, 1.063], [-1.98, .80, 1.024, 1.37], [-1.78, .79, 1.026, 1.591],
  [-1.55, .79, 1.028, 1.642], [-1.08, .79, 1.034, 1.651], [-.44, .79, 1.038, 1.649],
  [.15, .79, 1.041, 1.644], [.65, .78, 1.041, 1.618], [.84, .76, 1.019, 1.529],
  [.99, .72, 1.010, 1.059],
];

function modelZ(vehicle, z) {
  const base = SEDAN_VEHICLE;
  if (z >= 0) return z * vehicle.body.rear / base.body.rear;
  if (z >= -base.wheelbase) return z * vehicle.wheelbase / base.wheelbase;
  const fraction = (z + base.wheelbase) / (base.body.front + base.wheelbase);
  return -vehicle.wheelbase + fraction * (vehicle.body.front + vehicle.wheelbase);
}

function bodySections(profile, vehicle) {
  return profile.map(([z, width, bottom, top]) =>
    [modelZ(vehicle, z), width * vehicle.body.halfWidth / SEDAN_VEHICLE.body.halfWidth, bottom, top]);
}

function Loft({ glazed, stripe, sections, color, roof = false, tallRoof = false, topPaint, rearPillar = false }) {
  const geo = useMemo(() => {
    const positions = [];
    const triangles = [];
    const roofTriangles = [];
    sections.forEach(([z, width, bottom, top], i) => {
      const mid = bottom + .57 * (top - bottom);
      const bevel = tallRoof ? .082 : roof ? .18 : .10;
      const crown = tallRoof ? .77 : .62;
      const ring = [
        [-width * .83, bottom], [width * .83, bottom], [width, mid],
        [width * (1 - bevel), top - .035], [width * crown, top],
        [-width * crown, top], [-width * (1 - bevel), top - .035], [-width, mid],
      ];
      for (const [x, y] of ring) positions.push(x, y, z);
      for (let corner = 0; i > 0 && corner < 8; corner++) {
        const a = (i - 1) * 8;
        const next = (corner + 1) % 8;
        const crownPanel = i >= 3 && i <= sections.length - (tallRoof ? 2 : 3) && corner >= 3 && corner <= 5;
        const pillarPanel = rearPillar && i === sections.length - 2 && (corner === 2 || corner === 6);
        const panel = topPaint && (crownPanel || pillarPanel) ? roofTriangles : triangles;
        panel.push(a + corner, a + next, a + corner + 8, a + next, a + next + 8, a + corner + 8);
      }
    });
    for (let i = 1; i < 7; i++) {
      const last = (sections.length - 1) * 8;
      triangles.push(0, i + 1, i, last, last + i, last + i + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex([...triangles, ...roofTriangles]);
    if (topPaint) {
      geometry.addGroup(0, triangles.length, 0);
      geometry.addGroup(triangles.length, roofTriangles.length, 1);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, [sections, roof, tallRoof, topPaint, rearPillar]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh key={stripe} name={roof ? 'glass-shell' : 'body-shell'} geometry={geo} castShadow receiveShadow>
    <meshPhysicalMaterial envMap={reflections} envMapIntensity={roof?1.08:.94} transparent={!!glazed} opacity={glazed ? .66:1} depthWrite={!glazed} {...stripeMaterial(stripe)} color={color} metalness={roof ? .12 : .39} roughness={roof ? .115 : .215}
      clearcoat={.88} clearcoatRoughness={.095} side={THREE.DoubleSide} {...(topPaint ? { attach: 'material-0' } : {})} />
    {topPaint && <meshPhysicalMaterial attach="material-1" color={topPaint} side={THREE.DoubleSide}
      envMap={reflections} metalness={.29} roughness={.29} clearcoat={.57} />}
  </mesh>;
}

function Plate({ z, front=false, y=.49, text='05', color, size=[.44,.12] }) {
  const map=useMemo(()=>{
    const canvas=document.createElement('canvas');
    // Keep decals inexpensive. Only registration plates need fine lettering.
    const label=!!color;
    const w=canvas.width=label?256:768;
    const h=canvas.height=label?72:196;
    const ctx=canvas.getContext('2d');
    if(label){
      ctx.fillStyle=color;
      ctx.fillRect(0,0,w,h);
      ctx.font='bold 38px sans-serif';
    }else{
      const rim=ctx.createLinearGradient(0,0,0,h);
      for(const [at,tint] of [[0,'#eef2f5'],[.2,'#798189'],[.76,'#32383f'],[1,'#b5bec4']])rim.addColorStop(at,tint);
      const panel=(inset,radius,fill)=>{
        ctx.fillStyle=fill;
        ctx.beginPath();
        ctx.roundRect(inset,inset,w-2*inset,h-2*inset,radius);
        ctx.fill();
      };
      panel(0,18,rim);
      panel(5,14,'#10151a');
      panel(13,8,'#f7f8f4');
      for(const x of [29,w-29]){
        const bolt=ctx.createRadialGradient(x-3,h/2-4,1,x,h/2,10);
        bolt.addColorStop(0,'#ffffff');
        bolt.addColorStop(1,'#47505a');
        ctx.fillStyle=bolt;
        ctx.beginPath();
        ctx.arc(x,h/2,10,0,Math.PI*2);
        ctx.fill();
      }
      ctx.font='bold 176px Arial, sans-serif';
    }
    ctx.fillStyle=label?'#25332e':'#080b10';
    ctx.textAlign='center';
    const m=ctx.measureText(text);
    ctx.fillText(text,w/2,h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,label?235:w-96);
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=label?1:4;
    return texture;
  },[text,color]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={[0,y,z]} rotation-y={front?Math.PI:0}>
    <planeGeometry args={size}/>
    <meshBasicMaterial map={map} toneMapped={!!color} alphaTest={color?0:.5}/>
  </mesh>;
}

function ContactShadow({ body }) {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 9, 32, 32, 31);
    gradient.addColorStop(0, 'rgba(18, 26, 24, 0.55)');
    gradient.addColorStop(.5, 'rgba(18, 26, 24, 0.34)');
    gradient.addColorStop(1, 'rgba(18, 26, 24, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return <mesh rotation-x={-Math.PI / 2} position={[0, 0.018, (body.front + body.rear) / 2]}>
    <planeGeometry args={[body.halfWidth * 2 + 0.8, body.rear - body.front + 0.97]} />
    <meshBasicMaterial map={map} transparent depthWrite={false} />
  </mesh>;
}

function Wheels({ vehicle, frontWheels, spinningWheels }) {
  const { wheelRadius } = vehicle;
  const tireWidth = vehicle.licence === 'C1' || vehicle.commercial ? .25 : .22;
  const tread=useMemo(()=>{
    const profile=[[.58,-.5],[.92,-.5],[.99,-.39],[1,-.33],[1,-.15],[.98,-.13],[1,-.11],
      [1,.11],[.98,.13],[1,.15],[1,.33],[.99,.39],[.92,.5],[.58,.5]];
    return new THREE.LatheGeometry(profile.map(([r,x])=>new THREE.Vector2(r*wheelRadius,x*tireWidth)),36);
  },[wheelRadius,tireWidth]);
  useEffect(()=>()=>tread.dispose(),[tread]);
  const spokeCount = vehicle.spokes||(vehicle.design === 'glc' ? 15 : 5);
  return <group>
    {vehicle.tires.map((tire, i) => <group key={i} position={[tire.x, wheelRadius-(vehicle.rideHeight??0), tire.z]}
      ref={tire.front ? node => { frontWheels.current[i] = node; } : undefined}>
      <group ref={node => { spinningWheels.current[i] = node; }}>
        <mesh geometry={tread} rotation-z={Math.PI / 2} castShadow>
          <meshStandardMaterial color="#202324" roughness={.95} />
        </mesh>
        <group scale={wheelRadius / .31} position={[Math.sign(tire.x) * (tireWidth / 2 + .004), 0, 0]} rotation-y={Math.sign(tire.x) * Math.PI / 2}>
          <mesh>
            <ringGeometry args={[.167, .202, 28]} />
            <meshStandardMaterial color={vehicle.rim??'#a9b1b5'} envMap={reflections} envMapIntensity={.84} metalness={.62} roughness={.29} />
          </mesh>
          <mesh position-z={-.005}>
            <circleGeometry args={[.175, 24]} />
            <meshStandardMaterial color="#333b3f" />
          </mesh>
          {vehicle.commercial ? <mesh position-z={.006}><circleGeometry args={[.15, 23]} />
            <meshStandardMaterial color="#8a979c" metalness={.36} roughness={.43} />
          </mesh> : Array.from({ length: spokeCount }, (_, n) => <group key={n} rotation-z={n * Math.PI * 2 / spokeCount}>
            <Box position={[0, .103, .006]} size={[vehicle.design === 'glc' ? .014 : .041, .158, .015]} color={vehicle.rim??CHROME} metalness={.53} />
          </group>)}
          {vehicle.commercial && Array.from({ length: 8 }, (_, n) => <group key={n} rotation-z={n * Math.PI / 4}>
            <mesh position={[0, .109, .009]}><circleGeometry args={[.022, 12]} />
              <meshBasicMaterial color="#3d464a" />
            </mesh>
          </group>)}
          <mesh position-z={.016}><circleGeometry args={[.055, 16]} /><meshStandardMaterial color="#b6bfbe" /></mesh>
        </group>
      </group>
    </group>)}
  </group>;
}

function BrakeLamps({ signals, x, y, z, width, height, angle = 0 }) {
  return <group name="brake-lamps" visible={false} ref={node => { signals.current.brake = node; }}>
    {[-1, 1].map(side => <mesh key={side} position={[side * x, y, z]} rotation-y={side * angle}>
      <boxGeometry args={[width, height, .009]} />
      <meshBasicMaterial color="#ff2028" toneMapped={false} />
    </mesh>)}
  </group>;
}

function TruckExterior({ session, service, completed, vehicle, frontWheels, spinningWheels, signals, decal, plate }) {
  const { body, paint, mirror } = vehicle;
  const rear = body.rear;
  const front = body.front;
  const container=service==='container';
  return <group>
    <Box position={[0, .58, -1.36]} size={[1.46, .27, 5.62]} color="#3d4441" />
    {service==='fire'?<FireBody/>:crops[service]?<ProduceBed kind={service} session={session} completed={completed}/>:construction[service]?<ConstructionBody completed={completed} session={session} kind={service}/>:service==='baggage'?<BaggageRack/>:municipal[service]?<WorkBody kind={service} session={session}/>:container?<group>
      <RoundedPart position={[0,2.58,-3.46]} size={[1.92,.65,1.56]} radius={.17} color="#176874"/>
      <Box position={[0,1.88,-2.54]} size={[1.88,1.94,.28]} color="#176874"/>
      <Box position={[0,.97,.32]} size={[1.36,.19,1.12]} color="#252c32"/>
      {[-1,1].map(d=><RoundedPart key={d} position={[d*.85,.7,-1.6]} size={[.42,.59,1.25]} radius={.12} color="#8496a2"/>)}
    </group>:<>
    <RoundedPart position={[0, 2.00, -.50]} size={[2.05, 1.95, 4.07]} radius={.05} color={container?"#176874":"#a7aba6"} metalness={.23} />
    {vehicle.stripe && vehicle.stripe!=='stock' && [-1,1].map(side=><Box key={side}
      position={[side*1.045,1.69,-.50]} size={[.018,.19,4.02]} color={vehicle.stripe==='gold'?'#ffaa38':'#44dfff'}/>)}
    <Box position={[0, 1.07, -.49]} size={[2.08, .17, 4.04]} color="#4b574e" />
    {Array.from({ length: 11 }, (_, i) => [-1, 1].map(side => <Box key={side + ':' + i}
      position={[side * 1.028, 2.00, -2.34 + i * .35]} size={[.023, 1.74, .041]}
      color={container?'#235260':i % 3 ? '#b9bdb9' : '#8b938e'} metalness={.25} />))}
    <Box position={[0, 1.99, rear + .001]} size={[1.94, 1.81, .05]} color="#89918b" />
    {[-.47, .47].map(x => <group key={x} position={[x, 1.99, rear + .03]}>
      <Box position={[0, 0, 0]} size={[.91, 1.66, .04]} color={container?"#176874":"#b6bbb4"} metalness={.18} />
      <Box position={[x < 0 ? .22 : -.22, 0, .036]} size={[.042, 1.53, .035]} color="#626e68" />
      <Box position={[0, -.36, .046]} size={[.31, .055, .04]} color="#58635b" />
    </group>)}
    </>}
    <RoundedPart position={[0, 1.38, -3.51]} size={[1.98, 1.05, 1.68]} radius={.14} color={paint} />
    <RoundedPart position={[0, 2.14, -3.49]} size={[1.87, .82, 1.48]} radius={.16} color="#294452" metalness={.18} roughness={.25} />
    <RoundedPart position={[0, 2.54, -3.48]} size={[1.89, .19, 1.50]} radius={.086} color={paint} />
    <RoundedPart position={[0, .76, front + .04]} size={[2.02, .26, .18]} radius={.06} color={TRIM} />
    <RoundedPart position={[0, 1.26, front + .01]} size={[.98, .35, .090]} radius={.04} color="#232c2e" />
    {[1.17, 1.24, 1.31, 1.38].map(y => <Box key={y} position={[0, y, front - .044]} size={[.85, .019, .019]}
      color={CHROME} metalness={.32} />)}
    <Box position={[0, .72, rear]} size={[2.02, .16, .12]} color="#48514a" />
    <BrakeLamps signals={signals} x={.755} y={.92} z={rear + .1} width={.21} height={.082} />
    {!plate && <Plate z={rear + .067} y={.83} />}
    {decal && <Plate z={rear + .065} y={2.59} text={decal} color="#efce72" size={[.73, .15]} />}
    {[-1, 1].map(side => <group key={side}>
      <Box position={[side * .86, 1.95, -2.85]} size={[.13, .85, .11]} color={paint} />
      <Box position={[side * .975, 1.75, -3.48]} size={[.04, .18, .88]} color={paint} />
      <Box position={[side * .998, 1.47, -3.06]} size={[.04, .035, .19]} color={TRIM} />
      <RoundedPart position={[side * .95, .62, -3.00]} size={[.23, .15, .52]} radius={.036} color="#526059" />
      <RoundedPart position={[side * .75, 1.03, front + .018]} size={[.34, .22, .12]} radius={.04} color="#dcebee" />
      <RoundedPart position={[side * .79, .91, rear + .035]} size={[.32, .15, .12]} radius={.028} color="#9d333b" />
      <Box position={[side * 1.14, mirror.height + .13, mirror.z]} size={[.32, .035, .038]} color={TRIM} />
      <RoundedPart position={[side * 1.34, mirror.height, mirror.z]} size={[.24, .39, .14]} radius={.045} color={TRIM} />
      <RoundedPart position={[side * 1.34, mirror.height, mirror.z + .076]} size={[.192, .31, .022]}
        radius={.038} color="#899da8" metalness={.38} />
      <group ref={node => { signals.current[side === -1 ? 'left' : 'right'] = node; }}>
        {[front - .035, rear + .10].map((z, i) => <mesh key={z} position={[side * .86, i ? .91 : 1.04, z]}>
          <boxGeometry args={[.12, .082, .018]} /><meshBasicMaterial color="#ffad29" toneMapped={false} />
        </mesh>)}
      </group>
    </group>)}
    <Wheels vehicle={vehicle} frontWheels={frontWheels} spinningWheels={spinningWheels} />
  </group>;
}

function ServiceKit({kind,vehicle}){
  const truck=vehicle.licence==='C1',repair=kind==='mechanic',fire=kind==='fire';
  const height=kind==='ambulance'?2.26:truck?2.67:vehicle.id==='xforce'?1.71:vehicle.id==='vf3'?1.69:1.54;
  const z=truck?-3.5:-vehicle.wheelbase*.44;
  const label=repair?'SỬA XE':fire?'CỨU HỎA':'CỨU THƯƠNG';
  const paint=repair?'#f5ad22':'#c82926';
  return <>
    <Beacon height={height} z={z} amber={repair} flashing={!repair}/>
    <Box position={[0,height-.085,z]} size={[.85,.13,.22]} color="#222931"/>
    {kind!=='ambulance'&&[-1,1].map(side=><group key={side} position={[side*(truck?1.06:vehicle.body.halfWidth+.02),truck?2:.83,truck?-.5:z]} rotation-y={side*Math.PI/2}>
      <Box size={[truck?4:1.45,truck?.62:.29,.025]} color={paint}/>
      <Sign text={label} post={false} position={[0,0,.024]} width={truck?2:1.18} height={truck?.45:.24} color="#fffaf1" ink={repair?'#243243':paint} fontSize={96}/>
    </group>)}
    {truck&&<Sign text={label} position={[0,2.34,vehicle.body.rear+.11]} width={1.75} height={.4} post={false} ink="#fff" color={paint} fontSize={92}/>}
    {fire&&<group position={[0,3.06,-.5]}>
      {[-1,1].map(i=><Box key={i} position={[i*.39,0,0]} size={[.07,.11,3.9]} color="#e9eff1"/>)}
      {Array.from({length:11},(_,i)=><Box key={i} position={[0,0,i*.35-1.75]} size={[.75,.07,.06]} color="#c5d3d6"/>)}
    </group>}
  </>;
}

// Mount on the boot of a saloon or the roof rail of a hatchback.
function AeroKit({vehicle:v}){
  const {rear,halfWidth:w}=v.body;
  const [y,z]=({
    xforce:[1.62,.32],vf5:[1.52,.34],vf3:[1.53,.26],
    'mercedes-glc':[1.56,.49],'bmw-330i':[.91,.82]
  })[v.id]??[.93,rear-.2];
  return <>
    {v.wing&&<group position={[0,y,z]}>
      {[-1,1].map(side=><RoundedPart key={side} position={[side*w*.52,.018,0]}
        size={[.052,.27,.14]} radius={.018} color="#22262c"/>)}
      <RoundedPart position={[0,.151,.022]} rotation={[-.13,0,0]} size={[w*1.68,.058,.27]}
        radius={.024} color={v.wing} metalness={.38} roughness={.31}/>
    </group>}
    {v.skirts&&[-1,1].map(side=><RoundedPart key={side}
      position={[side*(w-.045),.246,-v.wheelbase/2]} size={[.15,.124,v.wheelbase-2*v.wheelRadius-.13]}
      radius={.038} color={v.skirts} metalness={.33} roughness={.38}/>)}
  </>;
}

export function Exterior(props) {
  const {vehicle}=props;
  const service=!vehicle.special&&['ambulance','mechanic','fire'].includes(props.service)?props.service:null;
  const shell=useMemo(()=>service?{...vehicle,paint:service==='fire'?'#c82926':service==='mechanic'?'#f5ad22':'#fafafa'}:vehicle,[vehicle,service]);
  const plate=props.plate === undefined ? '' : props.plate || 'VNL';
  const {front,rear}=vehicle.body;
  const truck=vehicle.commercial||vehicle.licence==='C1';
  const xforce=vehicle.id==='xforce';
  return <>
    <ContactShadow body={vehicle.body}/>
    <group position-y={vehicle.rideHeight??0}>
    <VehicleShell {...props} vehicle={shell} plate={plate}/>
    {vehicle.special==='ambulance'&&props.service==='ambulance'&&props.exchange&&
      <Stretcher vehicle={vehicle} exchange={props.exchange} pickup={props.pickup}/>}
    {!truck&&service!=='ambulance'&&(vehicle.wing||vehicle.skirts)&&<AeroKit vehicle={vehicle}/> }
    {vehicle.special==='taxi'&&<TaxiLight {...props}/>}
    {vehicle.special==='citybus'&&<BusDoors {...props}/>}
    {service&&<ServiceKit kind={service} vehicle={vehicle}/>}
    {plate && <>
      {!['digger','roller','harvest','tractor'].includes(vehicle.special)&&<Plate front z={front-(truck ? .145 : .11)} y={vehicle.transitId ? .5 : truck ? .74 : .446} text={plate} size={[.53,.135]}/>}
      <Plate z={rear+(xforce ? .044 : truck ? .093 : .108)} y={vehicle.transitId ? .5 : xforce ? .508 : truck ? .82 : .44} text={plate} size={[.53,.135]}/>
    </>}
    </group>
  </>;
}

function VehicleShell(props) {
  if(props.vehicle.sports!=null)return <SportsCar {...props}><CarExterior {...props}/></SportsCar>;
  if(props.service==='ambulance'&&!props.vehicle.special)return <>
    <MedicalVan {...props}/>
    <Wheels {...props}/>
    <BrakeLamps signals={props.signals} x={props.vehicle.body.halfWidth*.85} y={.58} z={props.vehicle.body.rear+.06} width={.16} height={.1}/>
  </>;
  if(props.vehicle.transitId)return <>

    <TransitBody movingBed={props.service==='tipper'} bulk={props.bulk} vehicle={props.vehicle} wheelRefs={props.spinningWheels} signals={props.signals} frontWheels={props.frontWheels}/>
    {props.service==='tipper'&&<group scale={[1.07,1,1.06]}><ConstructionBody kind="tipper" completed={props.completed} session={props.session}/></group>}
  </>;
  if(props.vehicle.special&&props.vehicle.commercial)return <SpecialBody {...props}/>;
  if (props.vehicle.id === 'xforce') return <group>

    <XforceExterior {...props} />
    {props.decal && <Plate z={props.vehicle.body.rear + .016} y={.78} text={props.decal}
      color="#efce72" size={[.46, .10]} />}
  </group>;
  if (props.vehicle.commercial) return <group>

    <FreightBody {...props} />
    <BrakeLamps signals={props.signals} x={props.vehicle.body.halfWidth * .6} y={.77}
      z={props.vehicle.body.rear + .07} width={.38} height={.069} />
    <Wheels {...props} />
  </group>;
  return props.vehicle.licence === 'C1' ? <TruckExterior {...props} /> : <CarExterior {...props} />;
}

const CarExterior = React.memo(function CarExterior({ glazed, frontWheels, spinningWheels, signals, vehicle, plate, decal = null }) {
  const { paint, roof, body, mirror, wheelRadius } = vehicle;
  const hatch = vehicle.id === 'hatchback';
  const electric = vehicle.motor === 'electric';
  const { design } = vehicle;
  const glc = design === 'glc';
  const bmw = design === 'bmw';
  const vf5 = design === 'vf5';
  const vf3 = design === 'vf3';
  const skin = glc ? GLC_BODY : bmw ? BMW_BODY : vf3 ? VF3_BODY : vf5 ? VF5_BODY : hatch ? HATCH_BODY : BODY_SECTIONS;
  const glass = glc ? GLC_GLASS : vf3 ? VF3_GLASS : vf5 ? VF5_GLASS : hatch ? HATCH_GLASS : CABIN_SECTIONS;
  const lampY = glc ? 1.01 : hatch ? .895 : vf3 ? .92 : vf5 ? .82 : bmw ? .73 : .60;
  const handleY = glc || vf3 ? .98 : vf5 ? .89 : .739;
  const panels = useMemo(() => bodySections(skin, vehicle), [skin, vehicle]);
  const windows = useMemo(() => bodySections(glass, vehicle), [glass, vehicle]);
  const width = body.halfWidth / SEDAN_VEHICLE.body.halfWidth;
  const z = at => modelZ(vehicle, at);
  const nose = z(-3.48);
  const tail = z(1.05);
  return <group>

    <Loft stripe={vehicle.stripe} sections={panels} color={paint} />
    <Loft glazed={glazed} sections={windows} color={electric ? '#243745' : '#263d48'} roof tallRoof={glc || vf3} rearPillar={glc} topPaint={design||glazed ? roof : undefined} />
    {!design && <RoundedPart position={[0, hatch ? 1.565 : electric ? 1.60 : 1.441, z(hatch ? -.78 : -1.22)]}
      size={[1.12 * width, .056, hatch ? 1.36 : electric ? .86 : 1.05]}
      radius={.026} rotation={[.012, 0, 0]} color={roof} metalness={.28} />}
    {design&&[-1,1].map(side=><group key={side}>
      <RoundedPart position={[side*width*.89,.39,z(-1.19)]} size={[.052,.108,Math.abs(z(-.16)-z(-2.22))]} radius={.022} color="#222a31"/>
      <RoundedPart position={[side*width*.916,.43,z(-1.19)]} size={[.012,.015,Math.abs(z(-.23)-z(-2.15))]} radius={.005} metalness={.68} color="#aebbc2"/>
    </group>)}
    {electric ? <VinFastFront vf3={vf3} nose={nose} paint={paint} /> : design ? <PassengerFront design={design} nose={nose} paint={paint} /> : <>
    <RoundedPart position={[0, .45, nose]} size={[electric ? 1.28 : 1.02, electric ? .08 : .14, .09]}
      radius={.035} color={TRIM} />
    {electric ? <RoundedPart position={[0, .62, nose - .025]} size={[1.32, .034, .046]}
      radius={.016} color="#c8e9ee" /> : <Box position={[0, .47, nose - .051]} size={[.91, .018, .008]} color={CHROME} />}
    </>}
    {glc && <GLCRear tail={tail} width={width} />}
    {electric && <VinFastRear vf3={vf3} tail={tail} width={width} />}
    <BrakeLamps signals={signals} x={(glc ? .57 : electric ? .611 : .664) * width}
      y={glc ? 1.013 : vf3 ? .899 : vf5 ? .548 : lampY + (hatch ? .045 : .022)}
      z={tail + (glc || electric ? .098 : .022)} width={glc || electric ? .15 : hatch ? .095 : .25}
      height={hatch ? .15 : .044} angle={electric ? .21 : glc ? 0 : .28} />
    {!glc && !electric && <RoundedPart position={[0, vf3 ? .52 : .38, tail - .078]} size={[(design ? 1.29 : 1.52) * width, .10, .14]} radius={.039} color={TRIM} />}
    {!electric && !glc && <Box position={[0, .59, tail - .015]} size={[.39, .024, .033]} color={CHROME} metalness={.4} />}
    {design && !electric && <group position={[0, glc ? 1.068 : .738, tail + .023]}><FleetBadge design={design} scale={.78} back /></group>}
    {glc && <RoundedPart position={[0, 1.562, z(.485)]} size={[1.22, .041, .25]} radius={.02} color={roof} />}
    {vf5 && <RoundedPart position={[0, 1.515, z(.34)]} size={[1.249, .053, .305]}
      radius={.026} color={roof} />}
    {hatch && <RoundedPart position={[0, 1.425, z(.59)]} size={[1.24, .071, .25]}
      radius={.034} color={roof} />}
    {!plate && <Plate z={tail + .014} />}
    {decal && <Plate z={tail + .036} y={hatch ? .83 : electric ? .58 : .69} text={decal} color="#efce72" size={[.58, .12]} />}
    {[-1, 1].map(side => <group key={side}>
      {!design && <RoundedPart position={[side * .64 * width, .568, nose + .083]}
        size={[electric ? .33 : .39, electric ? .065 : .11, .20]} radius={.05} rotation={[.02, side * .20, 0]}
        color="#dcebef" metalness={.18} />}
      {!glc && !electric && <><RoundedPart position={[side * .65 * width, lampY, tail - (hatch ? .11 : .047)]}
        size={vf3 ? [.255, .175, .084] : hatch ? [.18, .34, .17] : [.38, glc ? .079 : .12, .12]} radius={.045} rotation={[0, side * .28, 0]} color="#7e252d" />
      <Box position={[side * .664 * width, lampY + (hatch ? .045 : .022), tail + .009]}
        size={vf3 ? [.165, .041, .021] : hatch ? [.095, .17, .021] : [.25, .026, .021]} rotation={[0, side * .28, 0]} color="#e56958" /></>}
      <RoundedPart position={[side * (body.halfWidth + .052), mirror.height - .02, mirror.z - .16]} size={[.245, .125, .235]}
        radius={vf3 ? .025 : .058} rotation={[0, side * .12, 0]} color={vf3 ? TRIM : paint} />
      <RoundedPart position={[side * (body.halfWidth + .048), mirror.height - .014, mirror.z - .041]}
        size={[.17, .077, .022]} radius={.01} color="#687d82" metalness={.55} />
      <Box position={[side * (glc || vf3 ? .795 : .686) * width, glc || vf3 ? 1.34 : hatch || electric ? 1.23 : 1.125, z(-1.04)]}
        size={[.035, glc || vf3 ? .49 : hatch || electric ? .53 : .48, .078]} rotation={[0, 0, side * .26]} color={TRIM} />
      {(vf3 ? [-.96] : [-1.34, -.46]).map(at => <RoundedPart key={at} position={[side * .879 * width, handleY, z(at)]}
        size={[.045, .043, .19]} radius={.015} color={vf3 ? TRIM : electric ? paint : CHROME} />)}
      {vf5 && <TaxiMark side={side} z={z(-1.32)} height={vf5 ? .683 : .655} width={body.halfWidth + .012} />}
      {design && !electric && <Box position={[side * .89 * width, glc ? .95 : .818, z(-1.24)]}
        size={[.012, .016, glc ? 1.77 : 1.62]} color={glc ? '#8d9ba8' : '#24384c'} />}
      <Box position={[side * (vf3 ? .90 : .885) * width, glc || vf3 ? .452 : .41, z(-1.33)]}
        size={[vf3 ? .080 : .042, vf3 ? .15 : .060, vf3 ? 1.31 : 1.78]} color={TRIM} />
      {glc && <>
        <RoundedPart position={[side * .63 * width, 1.657, z(-.69)]} size={[.043, .032, 1.66]} radius={.013} color={CHROME} metalness={.45} />
        <RoundedPart position={[side * .90 * width, .453, z(-1.32)]} size={[.07, .036, 1.83]} radius={.011} color={CHROME} metalness={.33} />
        <Box position={[side * .807 * width, 1.113, z(-.71)]} size={[.014, .022, 2.46]} color={CHROME} metalness={.42} />
      </>}
      {(!bmw ? [0, -vehicle.wheelbase] : []).map(at => <mesh key={at} position={[side * (vehicle.tireOffset + .068), wheelRadius + .015, at]}
        rotation-y={side * Math.PI / 2}>
        <ringGeometry args={[wheelRadius - .002, wheelRadius + (vf3 ? .095 : vf5 ? .056 : .039), 28, 1, 0, Math.PI]} />
        <meshStandardMaterial color={TRIM} side={THREE.DoubleSide} />
      </mesh>)}
      <group ref={node => { signals.current[side === -1 ? 'left' : 'right'] = node; }} visible={false}>
        {[[side * .76 * width, glc ? .79 : bmw ? .695 : vf3 ? .87 : electric ? .715 : .57, electric ? nose - .063 : design ? nose - .117 : nose + .007], [side * .75 * width, vf5 ? .548 : lampY, tail + (electric ? .086 : .004)],
          [side * (body.halfWidth + .14), mirror.height - .028, mirror.z - .226]].map(position =>
          <mesh key={position[2]} position={position}>
            <boxGeometry args={[.098, .034, .065]} />
            <meshBasicMaterial color="#ffad29" toneMapped={false} />
          </mesh>)}
      </group>
    </group>)}
    <Wheels vehicle={vehicle} frontWheels={frontWheels} spinningWheels={spinningWheels} />
  </group>;
});

function Pillar({ from, to }) {
  const { center, angle, length } = useMemo(() => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const direction = end.clone().sub(start);
    return {
      center: start.lerp(end, .5), length: direction.length(),
      angle: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()),
    };
  }, [from, to]);
  return <mesh position={center} quaternion={angle}>
    <boxGeometry args={[.101, length, .09]} />
    <meshStandardMaterial color="#595c55" roughness={.9} />
  </mesh>;
}

function Dial({ needle, accent, position = [-.38, 1.101, -1.989], unit = 'km/h', increment = 15 }) {
  const face = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.translate(128, 128);
    ctx.fillStyle = '#151f24'; ctx.beginPath(); ctx.arc(0, 0, 127, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 114, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i <= 12; i++) {
      const a = (150 + i * 20) * Math.PI / 180;
      const long = i % 2 === 0;
      ctx.strokeStyle = long ? '#e3ede8' : '#8eaaa8'; ctx.fillStyle = '#dee9e6'; ctx.lineWidth = long ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 101, Math.sin(a) * 101);
      ctx.lineTo(Math.cos(a) * (long ? 86 : 94), Math.sin(a) * (long ? 86 : 94)); ctx.stroke();
      if (long) ctx.fillText(String(i * increment), Math.cos(a) * 69, Math.sin(a) * 69);
    }
    ctx.font = '16px sans-serif'; ctx.fillText(unit, 0, 57);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [accent, increment, unit]);
  useEffect(() => () => face.dispose(), [face]);
  return <group position={position} rotation-x={-.16}>
    <mesh><circleGeometry args={[.114, 48]} /><meshBasicMaterial map={face} /></mesh>
    <group ref={needle} position-z={.006}>
      <mesh position-x={.044}><boxGeometry args={[.09, .004, .003]} /><meshBasicMaterial color="#f39e64" /></mesh>
    </group>
    <mesh position-z={.009}><circleGeometry args={[.012, 20]} /><meshBasicMaterial color="#adbeb6" /></mesh>
  </group>;
}

function TruckCockpit({ vehicle, wheel, needle, session, automatic=false }) {
  return <group>
    <RoundedPart position={[0, 1.62, -3.98]} size={[2.01, .45, .47]} radius={.105} color="#414849" />
    <RoundedPart position={[0, 1.81, -4.00]} size={[1.89, .16, .42]} radius={.051} color="#4b5558" />
    <RoundedPart position={[-.43, 1.90, -3.91]} size={[.43, .25, .21]} radius={.06} color="#272f33" />
    <Dial needle={needle} accent="#70969d" position={[-.43, 1.91, -3.79]} />
    <RoundedPart position={[.35, 1.71, -3.69]} size={[.43, .40, .11]} radius={.048} color="#282e31" />
    {vehicle.special&&<SpecialConsole vehicle={vehicle} session={session}/>}
    <Box position={[.35, 1.79, -3.622]} size={[.34, .14, .02]} color="#36545e" />
    {[-.84, -.14, .73, .88].map(x => <group key={x} position={[x, 1.80, -3.747]}>
      <Box position={[0, 0, 0]} size={[.106, .083, .018]} color="#23282b" />
      {[-.025, 0, .025].map(y => <Box key={y} position={[0, y, .011]} size={[.08, .006, .008]} color="#7b8280" />)}
    </group>)}
    <Box position={[.19, 1.32, -3.26]} size={[.27, .11, .35]} color="#252c31" />
    <CabinGearSelector kind={automatic?"automatic":"manual"} position={[.21, 1.38, -3.28]} session={session} />
    <Box position={[0, 2.61, -3.43]} size={[1.92, .105, 1.53]} color="#727975" />
    {[-1, 1].map(side => <React.Fragment key={side}>
      <Pillar from={[side * .965, 1.74, -4.15]} to={[side * .87, 2.61, -3.96]} />
      <RoundedPart position={[side * .972, 1.50, -3.25]} size={[.125, .55, 1.75]} radius={.052} color="#475154" />
    </React.Fragment>)}
    <group position={[-.43, 1.73, -3.55]} rotation-x={-.41}>
      <group ref={wheel}>
        <mesh><torusGeometry args={[.246, .027, 14, 56]} /><meshStandardMaterial color="#222a2a" /></mesh>
        {[-.12, Math.PI + .12, Math.PI * 1.5].map(angle => <group key={angle} rotation-z={angle}>
          <Box position={[.128, 0, .005]} size={[.23, .049, .032]} color="#535c5e" />
        </group>)}
        <RoundedPart position={[0, 0, .025]} size={[.22, .13, .063]} radius={.032} color="#384447" />
      </group>
    </group>
  </group>;
}

export function Cockpit(props) {
  const {eye,cabinLight}=props.vehicle;
  return <>
    <CabinModel {...props}/>
    {props.feeds&&<CabinMirrors vehicle={props.vehicle} feeds={props.feeds}/>}
    {cabinLight&&<pointLight color={cabinLight} position={[eye[0]+.24,eye[1]-.15,eye[2]-.32]} distance={1.65} intensity={1.45}/>}
  </>;
}

function CabinModel(props) {
  if(props.vehicle.sports!=null)return <SportsCockpit {...props} Pillar={Pillar}/>;
  if(props.vehicle.transitId||props.vehicle.special&&props.vehicle.commercial)return <group position={[0,props.vehicle.eye[1]-2.29,props.vehicle.body.front+4.35]}>
    <TruckCockpit {...props} automatic/>
  </group>;
  if (props.vehicle.id === 'xforce') return <XforceCockpit {...props} />;
  if (props.vehicle.design) return <FleetCockpit {...props} Dial={Dial} Pillar={Pillar} />;
  return props.vehicle.licence === 'C1' ? <TruckCockpit {...props} /> : <CarCockpit {...props} />;
}

const CarCockpit = React.memo(function CarCockpit({ wheel, needle, vehicle, session }) {
  const { paint } = vehicle;
  const electric = vehicle.motor === 'electric';
  const hatch = vehicle.id === 'hatchback';
  const width = vehicle.body.halfWidth / SEDAN_VEHICLE.body.halfWidth;
  const lift = hatch ? .060 : electric ? .076 : 0;
  const accent = electric ? '#6fa6bb' : hatch ? '#bb7959' : '#617577';
  return <group position-y={lift} scale={[width, 1, vehicle.wheelbase / SEDAN_VEHICLE.wheelbase]}>
    <RoundedPart position={[0, .812, -2.26]} size={[1.77, .29, .66]} radius={.12} color="#303331" roughness={.88} />
    <RoundedPart position={[0, .962, -2.36]} size={[1.74, .16, .61]} radius={.071} color={electric ? "#354651" : hatch ? "#423837" : "#3b433e"} roughness={.87} />
    <RoundedPart position={[0, .878, -1.996]} size={[1.67, .10, .08]} radius={.039} color="#494039" />
    <Box position={[0, .909, -1.952]} size={[1.60, .015, .013]} color={accent} metalness={.22} />
    <RoundedPart position={[-.38, 1.088, -2.12]} size={[.32, .28, .24]} radius={.087} color="#202727" />
    <Dial needle={needle} accent={accent} />
    <RoundedPart position={[.26, 1.018, -2.105]} size={[electric ? .48 : .30, electric ? .25 : .184, .06]} radius={.022} color="#10191b" />
    <RoundedPart position={[.26, 1.019, -2.071]} size={[electric ? .438 : .26, electric ? .21 : .146, .014]} radius={.012} color={electric ? "#345d75" : "#31565a"} />
    {[.18, .26, .34].map(x => <Box key={x} position={[x, 1.01, -2.062]} size={[.034, .030, .004]} color="#87a29a" />)}
    {[-.67, -.10, .51, .68].map(x => <group key={x} position={[x, .964, -2.024]}>
      <RoundedPart position={[0, 0, 0]} size={[.116, .056, .028]} radius={.013} color="#121b1c" />
      {[-.012, 0, .012].map(y => <Box key={y} position={[0, y, .017]} size={[.089, .004, .005]} color="#6e7e77" />)}
    </group>)}
    <RoundedPart position={[.27, .82, -1.985]} size={[.28, .105, .073]} radius={.035} color="#232b28" />
    {[.186, .271, .354].map(x => <mesh key={x} position={[x, .825, -1.942]}>
      <circleGeometry args={[.025, 20]} /><meshStandardMaterial color="#9aa39b" metalness={.25} />
    </mesh>)}
    <RoundedPart position={[.19, .535, -1.38]} size={[.31, .19, .67]} radius={.054} color="#323a39" />
    <CabinGearSelector kind={vehicle.transmission === 'manual' ? 'manual' : 'automatic'}
      position={[.19, .64, -1.46]} session={session} />
    <RoundedPart position={[0, .773, -3.01]} size={[1.65, .10, .96]} radius={.046} color={paint} metalness={.22} rotation={[-.025, 0, 0]} />
    <RoundedPart position={[0, 1.59, -1.13]} size={[1.56, .101, .96]} radius={.046} color="#5b5a50" />
    {[1, -1].map(side => <group key={side}>
      <Pillar from={[side * .85, .95, -2.58]} to={[side * .74, 1.6, -1.58]} />
      <RoundedPart position={[side * .867, .761, -1.0]} size={[.125, .43, 2.45]} radius={.052} color="#444743" />
      <RoundedPart position={[side * .865, .972, -.97]} size={[.122, .087, 2.36]} radius={.039} color="#57534a" />
    </group>)}
    <group position={[-.39, .957, -1.83]} rotation-x={-.30}>
      <group ref={wheel}>
        <mesh><torusGeometry args={[.202, .025, 14, 56]} /><meshStandardMaterial color="#1b2321" roughness={.86} /></mesh>
        {[.15, Math.PI - .15, Math.PI * 1.5].map(rotation => <group key={rotation} rotation-z={rotation}>
          <RoundedPart position={[.104, 0, 0]} size={[.172, .046, .033]} radius={.013} color="#444a46" />
          <Box position={[.132, 0, .019]} size={[.065, .012, .004]} color="#a4a997" />
        </group>)}
        <RoundedPart position={[0, 0, .028]} size={[.18, .115, .058]} radius={.026} color="#303834" />
        <RoundedPart position={[0, .009, .059]} size={[.045, .022, .008]} radius={.003} color="#c8ccbc" metalness={.42} />
      </group>
    </group>
  </group>;
});
