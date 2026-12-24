import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {useLoader} from '@react-three/fiber';
import trimUrl from './xforce-trim.glb?url';
import {XforceMotion} from './xforce-motion.jsx';
import { stripeMaterial } from './vehicle-stripe.js';
import React, { memo, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoundedPart } from './rounded-part.jsx';
import { MitsubishiEmblem } from './mitsubishi-emblem.jsx';

const CHARCOAL = '#22252b';
const SATIN = '#abb3bc';
const GLASS = '#24343f';

// Studio light strips reflected across the shoulders and windscreen.
const envWidth = 512;
const envHeight = 256;
const pixels = new Uint8ClampedArray(envWidth * envHeight * 4);
for (let y = 0; y < envHeight; y++) {
  for (let x = 0; x < envWidth; x++) {
    const u=x/envWidth, v=y/envHeight;
    const sky=Math.max(0,(v-.5)*2);
    const strip=Math.exp(-((v-.59)**2)*1450);
    const panel=Math.exp(-((v-.72)**2)*100)*Math.pow(Math.sin(u*Math.PI*4),12);
    const horizon=Math.exp(-((v-.515)**2)*920);
    const ridge=.465+.014*Math.sin(38*u)+.009*Math.cos(88*u);
    const value=(v<ridge?29:48)+sky*132+strip*138+panel*149+horizon*93;
    pixels.set([value*(.82+.24*horizon),value*.95,value*(1.07-.22*horizon),255],(y*envWidth+x)*4);
  }
}
export const reflections = new THREE.DataTexture(new Uint8Array(pixels.buffer), envWidth, envHeight);
reflections.mapping = THREE.EquirectangularReflectionMapping;
reflections.colorSpace = THREE.SRGBColorSpace;
reflections.magFilter = THREE.LinearFilter;
reflections.minFilter = THREE.LinearFilter;
reflections.needsUpdate = true;

function Coachwork(){
  const {scene}=useLoader(GLTFLoader,trimUrl);
  const frame=useMemo(()=>scene.clone(),[scene]);
  return <primitive object={frame} dispose={null}/>;
}

function Finish({ color, stripe, glass = false, opacity=1, attach,wet=false }) {
  return <meshPhysicalMaterial attach={attach} transparent={opacity<1} opacity={opacity} depthWrite={opacity===1} {...stripeMaterial(stripe)} color={color} envMap={reflections} envMapIntensity={glass ? 1.15 : 1.35}
    metalness={glass ? .07 : .46} roughness={glass ? .085 : wet?.13:.25}
    ior={glass?1.52:1.48} clearcoat={glass?.34:1} clearcoatRoughness={glass?.045:.095}
    side={THREE.DoubleSide} />;
}

function skinGeometry(rings) {
  const geometry = new THREE.BufferGeometry();
  const size = rings[0].length;
  const indices = [];
  for (let i = 1; i < rings.length; i++) {
    for (let k = 0; k < size; k++) {
      const a = (i - 1) * size + k;
      const b = (i - 1) * size + (k + 1) % size;
      indices.push(a, b, a + size, b, b + size, a + size);
    }
  }
  for (let k = 1; k < size - 1; k++) {
    const tail = (rings.length - 1) * size;
    indices.push(0, k + 1, k, tail, tail + k, tail + k + 1);
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(rings.flat(2), 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const BODY_PROFILE = [
  [-3.49, .57, .36, .88], [-3.39, .75, .32, .94], [-3.20, .85, .30, .99],
  [-2.98, .888, .285, 1.013], [-2.68, .900, .28, 1.04], [-2.35, .894, .27, 1.067],
  [-2.08, .876, .266, 1.08], [-1.42, .851, .267, 1.088], [-.82, .862, .268, 1.067],
  [-.39, .897, .282, 1.081], [-.075, .904, .30, 1.097], [.30, .895, .325, 1.104],
  [.58, .858, .341, 1.089], [.79, .800, .37, 1.043], [.88, .676, .405, .998],
];

const CABIN_PROFILE = [
  [-2.30, .744, 1.046, 1.065], [-2.16, .746, 1.063, 1.133],
  [-1.87, .730, 1.072, 1.353], [-1.53, .705, 1.076, 1.548],
  [-1.28, .707, 1.078, 1.638], [-.79, .718, 1.071, 1.662],
  [-.18, .730, 1.073, 1.651], [.24, .737, 1.086, 1.625],
  [.53, .728, 1.077, 1.562], [.69, .714, 1.062, 1.445], [.816, .703, 1.040, 1.089],
];

function interpolateProfile(profile, z) {
  const upper = profile.findIndex(row => row[0] >= z);
  if (upper === 0) return profile[0];
  if (upper < 0) return profile.at(-1);
  const before = profile[upper - 1], after = profile[upper];
  const t = (z - before[0]) / (after[0] - before[0]);
  return before.map((attribute, i) => THREE.MathUtils.lerp(attribute, after[i], t));
}

function buildBody(vehicle) {
  const axles = [-vehicle.wheelbase, 0];
  const cutout = vehicle.wheelRadius + .046;
  const zs = new Set(BODY_PROFILE.map(row => row[0]));
  for (const axle of axles) {
    for (let i = 0; i <= 18; i++) zs.add(axle + cutout * Math.cos(Math.PI * i / 18));
  }
  const rings = [...zs].sort((a, b) => a - b).map(z => {
    const [, w, sill, top] = interpolateProfile(BODY_PROFILE, z);
    const near = Math.min(...axles.map(axle => Math.abs(z - axle)));
    const floor = near < cutout ? Math.max(sill, vehicle.wheelRadius + Math.sqrt(cutout * cutout - near * near)) : sill;
    const belt = top - .164;
    const half = [[w * .78, floor], [w * .943, floor], [w * .965, Math.max(floor + .014, top - .29)],
      [w, Math.max(floor + .023, belt)], [w * .977, top - .053], [w * .891, top - .012], [w * .644, top]];
    return [...half, ...half.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]);
  });
  return skinGeometry(rings);
}

function buildCabin(glazed) {
  const geometry=skinGeometry(CABIN_PROFILE.map(([z, w, sill, top]) => {
    const rise = top - sill;
    const half = [[w * .97, sill], [w, sill + rise * .10], [w * .925, sill + rise * .55],
      [w * .855, top - rise * .045], [w * .74, top]];
    return [...half, ...half.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]);
  }));
  if(glazed){
    // Keep crown and sill opaque, tint the faces beneath the glass panels.
    const indices=geometry.index.array,solid=[],glass=[];
    for(let k=0;k<indices.length;k+=6){
      const section=Math.floor(k/60),edge=(k/6)%10;
      const roof=section>=4&&section<=7&&edge>=3&&edge<=5;
      const opaque=roof||edge===9||section>=CABIN_PROFILE.length-1;
      (opaque?solid:glass).push(...indices.subarray(k,k+6));
    }
    geometry.setIndex([...solid,...glass]);
    geometry.addGroup(0,solid.length,0);
    geometry.addGroup(solid.length,glass.length,1);
  }
  return geometry;
}

function Panel({ points, axis = 'front', color, light = false, gloss = false, glazed=false }) {
  const key = points.flat().join(',');
  const geometry = useMemo(() => {
    const projected = points.map(([x, y, z]) => axis === 'side' ? new THREE.Vector2(z, y) : new THREE.Vector2(x, y));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    geo.setIndex(THREE.ShapeUtils.triangulateShape(projected, []).flat());
    geo.computeVertexNormals();
    return geo;
  }, [key, axis]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry}>
    {light ? <meshBasicMaterial color={color} side={THREE.DoubleSide} toneMapped={false} />
      : gloss ? <Finish color={color} glass opacity={glazed ? .57:1} />
        : <meshStandardMaterial color={color} roughness={.49} metalness={.28} side={THREE.DoubleSide} />}
  </mesh>;
}

function TrimLine({ points, color = '#131519' }) {
  const key = points.flat().join(',');
  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(
    points.map(point => new THREE.Vector3(...point))), [key]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <line geometry={geometry}><lineBasicMaterial color={color} /></line>;
}

function Grille({ nose }) {
  return <>
    <Panel color="#080a0e" points={[
      [-.475,.844,nose-.016],[.475,.844,nose-.016],[.634,.623,nose+.015],[-.634,.623,nose+.015],
    ]} />
    <Panel color="#444852" points={[
      [-.492,.852,nose-.020],[.491,.852,nose-.020],[.477,.834,nose-.026],[-.473,.834,nose-.026],
    ]} />
    {[0, 1, 2, 3].map(row => {
      const count = row % 2 ? 8 : 9;
      return Array.from({ length: count }, (_, column) => {
        const x = (column - (count - 1) / 2) * (.108 + row * .012);
        const y = .82 - row * .047;
        const z = nose - .041 + row * .004;
        return <Panel key={row + ':' + column} color="#454b51" points={[
          [x-.038,y,z],[x+.038,y,z],[x+.052,y-.010,z+.005],[x+.041,y-.019,z+.011],
          [x-.042,y-.019,z+.011],[x-.055,y-.010,z+.006],
        ]} />;
      });
    })}
    <group position={[0, .854, nose - .042]} rotation-y={Math.PI}><MitsubishiEmblem position={[0, 0, 0]} scale={1.08} /></group>
    <RoundedPart position={[0,.469,nose+.037]} size={[1.30,.237,.178]} radius={.058} color="#202329" />
    <RoundedPart position={[0,.484,nose-.057]} size={[.77,.11,.075]} radius={.028} color="#080a0c" />
    {[-.02,.019].map(y => <RoundedPart key={y} position={[0,.482+y,nose-.098]} size={[.708,.012,.026]} radius={.005} color="#41454c" />)}
    <RoundedPart position={[0,.374,nose+.048]} size={[.99,.048,.155]} radius={.023} color="#4a4d52" />
    <RoundedPart position={[0,.597,nose-.062]} size={[.43,.116,.035]} radius={.010} color="#1a1d23" />
  </>;
}

function FrontLights({ side, nose, signal }) {
  const mirrored = points => points.map(([x, y, depth]) => [x * side, y, nose + depth]);
  const led = [[.490,.885,-.032],[.670,.891,.012],[.752,.918,.103],[.817,.922,.174],
    [.811,.891,.182],[.766,.879,.109],[.687,.866,.021],[.516,.866,-.035]];
  if (signal) return <>
    <Panel points={mirrored(led.map(([x,y,z], index) => [x,y + (index < 4 ? .004 : -.004),z-.009]))} color="#ffc04d" light />
    {[0,1,2,3].map(index => {
      const x = .780 + index * .004, y = .810 - index * .034, z = .113 + index * .012;
      return <Panel key={index} points={mirrored([[x-.034,y+.010,z-.019],[x+.034,y+.010,z+.019],
        [x+.034,y-.010,z+.019],[x-.034,y-.010,z-.019]])} color="#ffba39" light />;
    })}
  </>;
  return <>
    <Panel points={mirrored([[.481,.873,-.013],[.750,.927,.104],[.829,.925,.207],[.823,.65,.266],
      [.665,.632,.120],[.550,.770,.005]])} color="#10141a" gloss />
    <Panel points={mirrored([[.519,.842,-.047],[.675,.835,-.026],[.709,.748,.004],[.801,.700,.097],
      [.815,.653,.140],[.663,.646,.040]])} color={SATIN} />
    <Panel points={mirrored(led)} color="#e6f6ff" light />
    {[0,1,2,3].map(index => <RoundedPart key={index} position={[side*(.782+index*.005), .805-index*.035, nose+.132+index*.014]}
      size={[.064,.012,.021]} radius={.003} rotation-y={-side * .42} color="#9da7b2" />)}
    <RoundedPart position={[side*.671,.417,nose+.093]} size={[.197,.108,.108]} radius={.025}
      rotation-y={-side*.28} color="#1a1c20" />
    <RoundedPart position={[side*.665,.420,nose+.034]} size={[.077,.029,.026]} radius={.009}
      rotation-y={-side*.28} color="#c4d1d8" />
  </>;
}

function RearLights({ side, tail, signal, brake }) {
  const mirror = points => points.map(([x,y,z]) => [x*side,y,tail+z + Math.max(0, (x - .5) * .28)]);
  if (signal) return <Panel points={mirror([[.747,.902,-.082],[.775,.925,-.095],[.778,.836,-.075],[.753,.808,-.068]])}
    color="#ffb833" light />;
  return <>
    {!brake && <Panel points={mirror([[.214,1.011,.012],[.603,1.038,-.029],[.739,1.081,-.109],[.815,1.064,-.191],
      [.795,.856,-.133],[.754,.799,-.093],[.715,.949,-.077],[.238,.969,.015]])} color="#511a22" gloss />}
    <Panel points={mirror([[.236,1.001,.017],[.592,1.027,-.025],[.742,1.066,-.109],[.783,1.046,-.163],
      [.772,.858,-.101],[.753,.837,-.085],[.749,1.014,-.102],[.605,1.000,-.019],[.248,.978,.019]])}
      color={brake ? '#ff2028' : '#eb5660'} light />
    {!brake && <RoundedPart position={[side*.581,.419,tail-.066]} size={[.180,.034,.037]} radius={.009}
      rotation-y={side*.32} color="#ae363a" />}
  </>;
}

function Arch({ x, z, radius, inner, side }) {
  return <mesh position={[x, radius, z]} rotation-y={side * Math.PI / 2}>
    <ringGeometry args={[radius+inner, radius+inner+.054, 32, 2, -.12, Math.PI+.24]} />
    <meshStandardMaterial color={CHARCOAL} roughness={.71} side={THREE.DoubleSide} />
  </mesh>;
}

const SIDE_WINDOWS = [
  [[-2.03,1.125],[-1.40,1.550],[-1.17,1.605],[-.995,1.605],[-1.051,1.134]],
  [[-.926,1.137],[-.855,1.607],[-.447,1.597],[-.264,1.507],[-.215,1.155]],
  [[-.144,1.164],[-.211,1.486],[.129,1.430],[.479,1.190],[.371,1.160]],
];

function sideGlassPoint(side, z, y) {
  const [, width, sill, top] = interpolateProfile(CABIN_PROFILE, z);
  const height = Math.max(0, Math.min(1, (y - sill) / (top - sill)));
  const [, ratio] = interpolateProfile([[0,.97],[.10,1],[.55,.925],[.955,.855],[1,.74]], height);
  return [side * (width * ratio + .012), y, z];
}

function SlopedGlass({ glazed, from, to, nearWidth, farWidth }) {
  const geometry = useMemo(() => {
    const lengths = [from, ...CABIN_PROFILE.map(([z]) => z).filter(z => z > from && z < to), to];
    const positions = [];
    const indices = [];
    const columns = 8;
    for (const [i, z] of lengths.entries()) {
      const [, width, sill, roof] = interpolateProfile(CABIN_PROFILE, z);
      const spread = THREE.MathUtils.lerp(nearWidth, farWidth, (z - from) / (to - from));
      for (let column = 0; column <= columns; column++) {
        const relative = (column / columns * 2 - 1) * spread;
        const bevel = Math.max(0, (Math.abs(relative) - .74) / (.855 - .74));
        positions.push(width * relative, roof + .014 - bevel * (roof - sill) * .045, z);
        if (i && column) {
          const a = (i - 1) * (columns + 1) + column - 1;
          const b = a + columns + 1;
          indices.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [farWidth, from, nearWidth, to]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry}><Finish color={GLASS} glass opacity={glazed ? .57:1} /></mesh>;
}

function Windows({glazed}) {
  return <>
    <SlopedGlass glazed={glazed} from={-2.225} to={-1.364} nearWidth={.89} farWidth={.80} />
    <SlopedGlass glazed={glazed} from={.551} to={.811} nearWidth={.78} farWidth={.88} />
    {[-1, 1].map(side => SIDE_WINDOWS.map((window, i) =>
      <Panel key={side + ':' + i} color={GLASS} glazed={glazed} gloss axis="side"
        points={window.map(([z, y]) => sideGlassPoint(side, z, y))} />))}
  </>;
}

function BodySide({ side, vehicle, signal = false }) {
  const { body, mirror, paint, wheelRadius } = vehicle;
  const sidePoints = points => points.map(([x,y,z]) => [side*x,y,z]);
  if (signal) return <mesh position={[side * (body.halfWidth + .071), mirror.height - .038, mirror.z - .265]}
    rotation-y={side * .13}>
    <boxGeometry args={[.157, .020, .017]} />
    <meshBasicMaterial color="#ffb833" toneMapped={false} />
  </mesh>;
  const panel = [
    [.805,.327,-2.228],[.854,.426,-1.998],[.865,.456,-1.555],[.867,.469,-.91],[.888,.451,-.46],[.860,.351,-.385],
  ];
  return <>
    <TrimLine points={sidePoints([[.748,1.070,-2.19],[.741,1.08,-1.50],[.730,1.081,-.64],
      [.747,1.094,.13],[.739,1.091,.41]])} color="#677177" />
    <TrimLine points={sidePoints([[.746,1.063,-2.19],[.852,.945,-2.03],[.874,.78,-2.046],
      [.864,.47,-1.98],[.811,.311,-1.98]])} />
    <TrimLine points={sidePoints([[.732,1.085,-.951],[.859,.92,-.94],[.869,.76,-.938],[.852,.52,-.965],[.805,.32,-.974]])} />
    <TrimLine points={sidePoints([[.739,1.091,.427],[.865,.993,.404],[.900,.87,.392],[.908,.745,.348]])} />
    <TrimLine points={sidePoints([[.822,.497,-1.99],[.855,.492,-1.57],[.856,.488,-1.05]])} color="#697278"/>
    <TrimLine points={sidePoints([[.746,1.069,-.958],[.793,1.025,-.953],[.855,.901,-.948]])} color="#20252b"/>
    <Panel points={sidePoints(panel)} axis="side" color="#353941" />
    <RoundedPart position={[side*.827,.316,-1.305]} size={[.135,.120,1.886]} radius={.029} color="#22252b" />
    {[-vehicle.wheelbase, 0].map(z => <Arch key={z} x={side * (body.halfWidth + .005)} z={z}
      radius={wheelRadius} inner={.037} side={side} />)}
    {[-1.17,-.27].map((z,index) => <group key={z} position={[side*(index ? .898 : .859),.968,z]}>
      <RoundedPart position={[0,0,0]} size={[.018,.064,.170]} radius={.016} color="#15181d" />
      <RoundedPart position={[side*.014,.008,0]} size={[.022,.022,.144]} radius={.009} color="#535b63" metalness={.48} />
    </group>)}
    <RoundedPart position={[side*.818,mirror.height-.052,mirror.z-.164]} size={[.17,.048,.099]} radius={.023} color="#1b1e23" />
    <RoundedPart position={[side*(body.halfWidth+.032),mirror.height-.016,mirror.z-.156]} size={[.249,.125,.242]}
      radius={.058} rotation-y={side*.13} color={paint} metalness={.25} />
    <RoundedPart position={[side*(body.halfWidth+.041),mirror.height-.013,mirror.z-.044]} size={[.179,.080,.014]}
      radius={.018} color="#6c8796" metalness={.32} />
  </>;
}

function XforceWheels({ vehicle, frontWheels, spinningWheels }) {
  const r = vehicle.wheelRadius;
  const tire = useMemo(() => new THREE.LatheGeometry(
    [[r*.70,-.116],[r*.85,-.119],[r*.943,-.111],[r*.99,-.089],[r,-.056],[r,.056],
      [r*.99,.089],[r*.946,.11],[r*.853,.118],[r*.70,.116]].map(([radius,x]) => new THREE.Vector2(radius,x)), 42), [r]);
  const spoke = useMemo(() => {
    const shape = new THREE.Shape([[-.029,.047],[-.047,.100],[-.068,.184],[-.045,.209],
      [.020,.209],[.037,.181],[.025,.158],[.012,.099],[.026,.058]]
      .map(([x,y]) => new THREE.Vector2(x,y)));
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: .013, bevelEnabled: true, bevelSize: .003, bevelThickness: .002, bevelSegments: 1, steps: 1 });
  }, []);
  useEffect(() => () => { tire.dispose(); spoke.dispose(); }, [tire, spoke]);
  return vehicle.tires.map((wheel, index) => {
    const side = Math.sign(wheel.x);
    return <group key={index} position={[wheel.x,r-(vehicle.rideHeight??0),wheel.z]} ref={wheel.front ? node => { frontWheels.current[index] = node; } : undefined}>
      <group ref={node => { spinningWheels.current[index] = node; }}>
        <mesh geometry={tire} rotation-z={Math.PI/2} castShadow><meshStandardMaterial color="#191b1e" roughness={.96} /></mesh>
        <group rotation-y={side*Math.PI/2} position={[side*.119,0,0]}>
          <mesh><circleGeometry args={[.231,36]} /><meshStandardMaterial color="#242a30" roughness={.59} /></mesh>
          <mesh position-z={.006}><ringGeometry args={[.215,.229,36]} /><meshStandardMaterial color={vehicle.rim??'#86919b'} metalness={.60} roughness={.28} /></mesh>
          {Array.from({length:vehicle.spokes||5},(_,index) => <mesh key={index} geometry={spoke} scale-x={vehicle.spokes===10?.58:1} position-z={.005} rotation-z={index*2*Math.PI/(vehicle.spokes||5)}>
            <meshStandardMaterial color={vehicle.rim??'#c3cdd4'} metalness={.60} roughness={.31} envMap={reflections} />
          </mesh>)}
          <mesh position-z={.020}><circleGeometry args={[.046,20]} /><meshStandardMaterial color="#555e66" metalness={.55} /></mesh>
          <MitsubishiEmblem position={[0,0,.022]} scale={.40} />
        </group>
      </group>
    </group>;
  });
}

export const XforceExterior = memo(function XforceExterior({ session,motion,lite,boarding,glazed, wet, vehicle, frontWheels, spinningWheels, signals }) {
  const { body, paint, roof } = vehicle;
  const nose = body.front, tail = body.rear;
  const root=React.useRef();
  const shell = useMemo(() => buildBody(vehicle), [vehicle]);
  const windows = useMemo(()=>buildCabin(glazed), [glazed]);
  useEffect(() => () => { shell.dispose(); windows.dispose(); }, [shell, windows]);
  return <group ref={root}>
    <XforceMotion {...{root,session,motion,vehicle,lite,boarding}}/>
    <mesh name="body-shell" geometry={shell} castShadow><Finish key={vehicle.stripe} wet={wet} stripe={vehicle.stripe} color={paint} /></mesh>
    <mesh geometry={windows} castShadow>
      <Finish color={roof} attach={glazed?'material-0':'material'} />
      {glazed&&<Finish color="#132331" glass opacity={.34} attach="material-1"/>}
    </mesh>
    <React.Suspense fallback={null}><Coachwork/></React.Suspense>
    <Windows glazed={glazed}/>
    <RoundedPart position={[0,1.553,.559]} size={[1.264,.059,.422]} radius={.027}
      rotation-x={.10} color={roof} metalness={.27} />
    <RoundedPart position={[0,1.527,.787]} size={[.341,.020,.027]} radius={.008} color="#aa3740" />
    <group name="brake-lamps" visible={false} ref={node => { signals.current.brake = node; }}>
      {[-1, 1].map(side => <RearLights key={side} side={side} tail={tail + .006} brake />)}
      <mesh position={[0, 1.527, .803]}>
        <boxGeometry args={[.341, .020, .01]} /><meshBasicMaterial color="#ff2028" toneMapped={false} />
      </mesh>
    </group>
    <RoundedPart position={[0,1.681,.067]} size={[.094,.061,.188]} radius={.026} rotation-x={-.11} color={roof} />
    <Grille nose={nose} />
    <RoundedPart position={[0,.451,tail-.104]} size={[1.50,.180,.219]} radius={.057} color="#272b31" />
    <RoundedPart position={[0,.508,tail+.015]} size={[.620,.127,.048]} radius={.028} color="#171a20" />
    <Panel color="#31363d" points={[
      [-.623,.659,tail+.002],[-.295,.673,tail+.008],[.295,.673,tail+.008],[.623,.659,tail+.002],
      [.492,.617,tail+.025],[-.492,.617,tail+.025],
    ]} />
    <RoundedPart position={[0,.403,tail-.002]} size={[.621,.043,.086]} radius={.016} color="#50555c" />
    <RoundedPart position={[.105,1.131,tail-.103]} size={[.298,.017,.034]} radius={.007}
      rotation-z={.07} color="#13171d" />
    <MitsubishiEmblem position={[0,.991,tail+.025]} scale={.82} />
    {[-1,1].map(side => <group key={side}>
      <FrontLights side={side} nose={nose} />
      <RearLights side={side} tail={tail} />
      <RoundedPart position={[side*.508,.476,tail+.003]} size={[.285,.136,.145]} radius={.039}
        rotation-y={side*.21} color="#30343a" />
      <BodySide side={side} vehicle={vehicle} />
      <TrimLine points={[[side*.647,.888,nose+.125],[side*.725,.984,nose+.419],
        [side*.709,1.036,nose+.846],[side*.645,1.065,nose+1.197]]} color="#3a424b" />
      <group visible={false} ref={node => { signals.current[side === -1 ? 'left' : 'right'] = node; }}>
        <FrontLights side={side} nose={nose} signal />
        <RearLights side={side} tail={tail} signal />
        <BodySide side={side} vehicle={vehicle} signal />
      </group>
    </group>)}
    <XforceWheels vehicle={vehicle} frontWheels={frontWheels} spinningWheels={spinningWheels} />
  </group>;
});
