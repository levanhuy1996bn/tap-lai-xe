import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedPart } from './rounded-part.jsx';
import { Box } from './yard.jsx';

const BLACK = '#20262c';
const CHROME = '#bac6ce';
const GLASS = '#283e51';
const sides = [-1, 1];

function RepeatedBoxes({ count, size, first, spacing, color }) {
  const instance = useRef(null);
  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      matrix.makeTranslation(...first.map((value, axis) => value + i * spacing[axis]));
      instance.current.setMatrixAt(i, matrix);
    }
    instance.current.instanceMatrix.needsUpdate = true;
    instance.current.computeBoundingSphere();
  }, [count, first, spacing]);
  return <instancedMesh ref={instance} args={[undefined, undefined, count]} castShadow receiveShadow>
    <boxGeometry args={size} /><meshStandardMaterial color={color} roughness={.68} metalness={.18} />
  </instancedMesh>;
}

function LampBlade({ position, side, front = false }) {
  const shell = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-.208, -.022);
    shape.bezierCurveTo(-.208, .014, -.169, .040, -.098, .041);
    shape.bezierCurveTo(.065, .045, .173, .038, .222, .014);
    shape.bezierCurveTo(.158, -.017, .082, -.040, -.033, -.048);
    shape.bezierCurveTo(-.138, -.050, -.192, -.045, -.208, -.022);
    return new THREE.ExtrudeGeometry(shape, { depth: .025, bevelEnabled: true, bevelSegments: 2,
      bevelThickness: .007, bevelSize: .006, curveSegments: 10 });
  }, []);
  useEffect(() => () => shell.dispose(), [shell]);
  return <group position={position} rotation-y={front ? Math.PI + side * .30 : side * .30}
    scale={[(front ? 1 : -1) * side, 1, 1]}>
    <mesh geometry={shell}><meshPhysicalMaterial color={front ? '#182737' : '#691d2b'} roughness={.29} clearcoat={.35} /></mesh>
    <RoundedPart position={[.026, front ? .022 : -.015, .031]} size={[.267, .014, .011]} radius={.006}
      rotation={[0, 0, -.057]} color={front ? '#dff5ff' : '#fa4f54'} />
    <RoundedPart position={[-.137, front ? -.008 : -.002, .032]} size={[.094, .014, .010]} radius={.005}
      rotation={[0, 0, front ? .25 : -.15]} color={front ? '#abc2db' : '#f4887c'} />
  </group>;
}

export function GLCRear({ tail, width }) {
  return <group position-z={tail}>
    <RoundedPart position={[0, 1.01, .014]} size={[1.48 * width, .035, .055]} radius={.013} color="#272f36" />
    <RoundedPart position={[0, .480, -.009]} size={[1.64 * width, .151, .163]} radius={.059} color="#20282e" />
    <RoundedPart position={[0, .438, .081]} size={[1.32 * width, .057, .047]} radius={.018} color={CHROME} metalness={.58} />
    {sides.map(side => <group key={side}>
      <LampBlade side={side} position={[side * .565 * width, 1.013, .024]} />
      <RoundedPart position={[side * .569 * width, .451, .106]} size={[.24, .084, .030]} radius={.035} color={CHROME} metalness={.64} />
      <RoundedPart position={[side * .569 * width, .453, .126]} size={[.204, .054, .024]} radius={.025} color="#131a21" />
      <RoundedPart position={[side * .64 * width, .54, .084]} size={[.20, .025, .023]} radius={.011} color="#9d3238" />
    </group>)}
  </group>;
}

export function PassengerFront({ design, nose, paint }) {
  const bmw = design === 'bmw';
  return <group position-z={nose}>
    <RoundedPart position={[0, bmw ? .506 : .675, .041]} size={[bmw ? 1.64 : 1.74, bmw ? .29 : .44, .154]}
      radius={.078} color={paint} metalness={.27} />
    <RoundedPart position={[0, bmw ? .405 : .492, -.025]} size={[bmw ? 1.43 : 1.59, .118, .098]} radius={.044} color={BLACK} />
    {sides.map(side => <RoundedPart key={side} position={[side * .635, bmw ? .448 : .584, -.042]}
      size={[.250, .108, .062]} radius={.026} rotation={[0, side * .20, 0]} color="#27343b" />)}
    {bmw ? sides.map(side => <group key={side} position={[side * .192, .633, -.039]} rotation-z={side * .055}>
      <RoundedPart position={[0, 0, 0]} size={[.347, .168, .083]} radius={.061} color={CHROME} metalness={.65} />
      <RoundedPart position={[0, 0, -.052]} size={[.323, .139, .043]} radius={.045} color={BLACK} />
      {[-.11, -.073, -.036, 0, .036, .073, .11].map(x => <Box key={x} position={[x, 0, -.075]}
        size={[.009, .128, .013]} color="#56616a" />)}
    </group>) : <>
      <RoundedPart position={[0, .776, -.018]} size={[1.11, .312, .14]} radius={.099} color={CHROME} metalness={.5} />
      <RoundedPart position={[0, .778, -.094]} size={[1.045, .259, .053]} radius={.084} color={BLACK} />
      <RepeatedBoxes count={15} first={[-.45, .834, -.126]} size={[.014, .013, .008]} spacing={[.064, 0, 0]} color="#6d7a83" />
      <RepeatedBoxes count={15} first={[-.45, .728, -.126]} size={[.014, .013, .008]} spacing={[.064, 0, 0]} color="#6d7a83" />
      {[-.041, .029].map(y => <RepeatedBoxes key={y} count={13}
        first={[-.422, .780 + y, -.124]} size={[.010, .010, .010]} spacing={[.066, 0, 0]} color="#88969e" />)}
      <Box position={[0, .781, -.135]} size={[.95, .036, .026]} color={CHROME} metalness={.61} />
      <group position={[0, .781, -.152]}><FleetBadge design={design} scale={1.45} /></group>
    </>}
    {bmw && <group position={[0, .707, -.010]} rotation-x={-.9}><FleetBadge design={design} /></group>}
    {!bmw && sides.map(side => <group key={side}>
      <LampBlade side={side} front position={[side * .668, .908, .019]} />
      <RoundedPart position={[side * .64, .517, -.071]} size={[.205, .035, .026]} radius={.012}
        rotation={[0, side * .30, side * .38]} color={CHROME} metalness={.56} />
    </group>)}
    {bmw && sides.map(side => <group key={side} position={[side * .62, .659, .017]} rotation-y={side * .26}>
      <RoundedPart position={[0, 0, 0]} size={[bmw ? .373 : .345, .091, .112]} radius={.043} color="#1b2936" />
      {[0, .13].map((offset, index) => <group key={offset} position={[side * (offset - .065), .009, -.055]}>
        <Box position={[0, .018, 0]} size={[.111, .017, .009]} color="#e1f4fa" />
        <Box position={[side * .041, -.007, 0]} size={[.016, index ? .046 : .044, .008]} rotation-z={side * -.30}
          color="#b9e6ff" />
      </group>)}
    </group>)}
  </group>;
}

function VinFastWing({ vf3, rear = false }) {
  const sideLength = vf3 ? .448 : .449;
  const wings = rear ? '#afbfc9' : '#d2e5ec';
  const frontSweep = !vf3 && !rear ? .19 : .005;
  return <group>
    {sides.map(side => <group key={side}>
      <RoundedPart position={[side * .344, frontSweep * .39, 0]} size={[sideLength, .026, .019]} radius={.010}
        rotation={[0, 0, frontSweep * side]} color={wings} metalness={.41} />
      <Box position={[side * .090, -.022, 0]} size={[.112, .023, .018]} rotation-z={side * .71} color={wings} />
    </group>)}
    <group position={[0, -.038, .006]}><FleetBadge design={vf3 ? 'vf3' : 'vf5'} scale={.92} back={rear} /></group>
  </group>;
}

export function VinFastFront({ vf3, nose, paint }) {
  const lampY = vf3 ? .884 : .663;
  return <group position-z={nose}>
    <RoundedPart position={[0, vf3 ? .598 : .509, .031]} size={[vf3 ? 1.52 : 1.55, vf3 ? .278 : .201, .147]}
      radius={.049} color={BLACK} />
    {vf3 ? <>
      <RoundedPart position={[0, .875, .021]} size={[1.426, .189, .135]} radius={.039} color="#283238" />
      {[-.039, .040].map(y => <RepeatedBoxes key={y} count={13} first={[-.32, .865 + y, -.047]}
        size={[.024, .013, .009]} spacing={[.053, 0, 0]} color="#374046" />)}
    </> : <>
      <RoundedPart position={[0, .736, .056]} size={[1.45, .250, .203]} radius={.072} color={paint} />
      <RoundedPart position={[0, .786, -.056]} size={[.31, .102, .042]} radius={.033} color="#162129" />
    </>}
    {sides.map(side => <group key={side}>
      <RoundedPart position={[side * (vf3 ? .550 : .576), lampY, vf3 ? -.039 : .022]}
        size={vf3 ? [.251, .132, .055] : [.268, .165, .121]} radius={.030}
        rotation={[0, side * (vf3 ? .048 : .24), 0]} color={vf3 ? '#182938' : '#17232b'} />
      <RoundedPart position={[side * (vf3 ? .550 : .568), lampY + .004, vf3 ? -.071 : -.047]}
        size={[vf3 ? .202 : .173, vf3 ? .070 : .089, .018]}
        radius={.024} rotation={[0, side * (vf3 ? .045 : .23), 0]} color="#a8bfc9" />
      <Box position={[side * (vf3 ? .550 : .554), lampY + .010, vf3 ? -.082 : -.059]}
        size={[.067, .039, .010]} color="#e3f0f4" />
    </group>)}
    <group position={[0, vf3 ? .903 : .827, -.077]} rotation-y={Math.PI}><VinFastWing vf3={vf3} /></group>
  </group>;
}

export function VinFastRear({ vf3, tail, width }) {
  return <group position-z={tail}>
    <RoundedPart position={[0, vf3 ? .539 : .504, .014]} size={[1.55 * width, vf3 ? .246 : .195, .132]} radius={.055} color={BLACK} />
    <RoundedPart position={[0, vf3 ? .927 : .880, .018]} size={[1.40 * width, vf3 ? .144 : .051, .063]}
      radius={.019} color="#1e282e" />
    <group position={[0, vf3 ? .946 : .889, .059]} scale={[width, 1, 1]}><VinFastWing vf3={vf3} rear /></group>
    {sides.map(side => <group key={side}>
      <RoundedPart position={[side * .608 * width, vf3 ? .910 : .544, .067]}
        size={[.235, vf3 ? .120 : .070, .035]} radius={.022} rotation={[0, side * .21, 0]} color="#5d1c25" />
      <RoundedPart position={[side * .611 * width, vf3 ? .899 : .548, .088]}
        size={[.155, vf3 ? .034 : .025, .010]} radius={.009} rotation={[0, side * .21, 0]} color="#df4850" />
    </group>)}
  </group>;
}

export function FleetBadge({ design, scale = 1, back = false }) {
  const sign = back ? 1 : -1;
  if (design === 'vf5' || design === 'vf3') return <group scale={scale}>
    {sides.map(side => <Box key={side} position={[side * .021, 0, .003 * sign]}
      size={[.011, .078, .007]} rotation={[0, 0, -side * .56]} color={CHROME} metalness={.63} />)}
  </group>;
  return <group scale={scale}>
    {design === 'bmw' ? <>
      <mesh><circleGeometry args={[.047, 24]} /><meshStandardMaterial color="#141c23" side={THREE.DoubleSide} /></mesh>
      <mesh position-z={.002 * sign}><ringGeometry args={[.040, .046, 26]} /><meshStandardMaterial color={CHROME} side={THREE.DoubleSide} /></mesh>
      {[0, 1, 2, 3].map(n => <mesh key={n} position-z={.004 * sign} rotation-z={n * Math.PI / 2}>
        <circleGeometry args={[.030, 12, 0, Math.PI / 2]} />
        <meshBasicMaterial color={n % 2 ? '#e9eef1' : '#2588c7'} side={THREE.DoubleSide} />
      </mesh>)}
    </> : <>
      <mesh><ringGeometry args={[.048, .055, 28]} /><meshStandardMaterial color={CHROME} side={THREE.DoubleSide} /></mesh>
      {[0, 1, 2].map(n => <group key={n} rotation-z={n * Math.PI * 2 / 3}>
        <Box position={[0, .021, .003 * sign]} size={[.010, .052, .007]} color={CHROME} metalness={.52} />
      </group>)}
    </>}
  </group>;
}

function FreightBox({ body, long }) {
  const length = long ? 12.19 : body.rear + 3.28;
  const width = long ? 2.44 : 2.13;
  const height = long ? 2.65 : 2.06;
  const floor = long ? 1.24 : 1.07;
  const rear = body.rear - .06;
  const z = rear - length / 2;
  const color = long ? '#284659' : '#aebac2';
  const rail = long ? '#416476' : '#d5dde2';
  const ribCount = long ? 39 : 18;
  return <group>
    <RoundedPart position={[0, floor + height / 2, z]} size={[width, height, length]} radius={.024}
      color={color} metalness={.23} />
    {sides.map(side => <group key={side}>
      <RepeatedBoxes count={ribCount} first={[side * width / 2, floor + height / 2, z - length / 2 + .24]}
        spacing={[0, 0, (length - .48) / (ribCount - 1)]} size={[.043, height - .19, long ? .066 : .042]} color={rail} />
      {[floor + .075, floor + height - .075].map(y => <Box key={y} position={[side * width / 2, y, z]}
        size={[.052, .085, length]} color={rail} />)}
      <Box position={[side * width * .25, floor + height / 2, rear + .03]} size={[width / 2 - .07, height - .18, .042]} color={color} />
      {[.28, .64].map(x => <Box key={x} position={[side * width * x / 2, floor + height / 2, rear + .064]}
        size={[.039, height - .29, .042]} color={rail} metalness={.38} />)}
      <Box position={[side * width * .3, .77, rear + .01]} size={[.46, .103, .11]} color="#c63630" />
    </group>)}
    <Box position={[0, .68, rear]} size={[width, .135, .18]} color={BLACK} />
    {long && <Box position={[0, .97, z]} size={[1.15, .27, length]} color={BLACK} />}
  </group>;
}

function VehicleMark({ text, position, rotation, width }) {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 100;
    const ctx = canvas.getContext('2d');
    ctx.font = '700 70px system-ui';
    ctx.fillStyle = '#dce5eb';
    ctx.textAlign = 'center';
    ctx.fillText(text, 256, 74);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [text]);
  useEffect(() => () => map.dispose(), [map]);
  return <mesh position={position} rotation={rotation}>
    <planeGeometry args={[width, width * .195]} />
    <meshBasicMaterial map={map} transparent depthWrite={false} />
  </mesh>;
}

export function FreightBody({ vehicle, signals }) {
  const { body, paint, mirror } = vehicle;
  const long = vehicle.design === 'volvo';
  const [w, f] = [body.halfWidth * 2, body.front];
  const height = long ? 3.72 : 2.65;
  const frontGlass = long ? 2.94 : 2.20;
  const depth = long ? 2.39 : 1.92;
  const grilleHeight = long ? 1.42 : .48;
  return <group>
    <FreightBox body={body} long={long} />
    <Box position={[0, .73, (f + (long ? 1.55 : body.rear)) / 2]} size={[w * .66, .30, (long ? 1.55 : body.rear) - f]} color={BLACK} />
    <RoundedPart position={[0, (height + .69) / 2, f + depth / 2 + .045]} size={[w, height - .69, depth]}
      radius={long ? .22 : .14} color={paint} metalness={.20} />
    <RoundedPart position={[0, frontGlass, f + .043]} size={[w * .87, long ? .70 : .67, .17]} radius={.085}
      rotation={[-.08, 0, 0]} color={GLASS} roughness={.21} metalness={.25} />
    {long && <RoundedPart position={[0, 3.45, f + .083]} size={[w * .81, .22, .09]} radius={.04} color={BLACK} />}
    <VehicleMark text={long ? 'VOLVO' : 'ISUZU'} position={[0, long ? 3.45 : 1.72, long ? f + .032 : f - .041]}
      rotation={[0, Math.PI, 0]} width={long ? 1.20 : .82} />
    <RoundedPart position={[0, long ? 1.66 : 1.35, f + .011]} size={[w * (long ? .74 : .59), grilleHeight, .123]}
      radius={.075} color={BLACK} />
    <RepeatedBoxes count={long ? 8 : 3} first={[0, long ? 1.07 : 1.22, f - .063]} size={[w * (long ? .66 : .52), .020, .019]}
      spacing={[0, long ? .16 : .117, 0]} color={CHROME} />
    {long && <Box position={[0, 1.68, f - .077]} size={[w * .68, .047, .018]} rotation-z={.416} color={CHROME} metalness={.6} />}
    <RoundedPart position={[0, .76, f + .035]} size={[w * .997, .18, .19]} radius={.054} color={BLACK} />
    {sides.map(side => <group key={side}>
      <RoundedPart position={[side * w * .48, frontGlass - .06, f + .83]} size={[.105, .58, 1.27]}
        radius={.066} color={GLASS} roughness={.22} />
      <Box position={[side * w * .50, frontGlass - .47, f + 1.25]} size={[.036, .043, .21]} color={BLACK} />
      <RoundedPart position={[side * w * .48, .70, f + 1.37]} size={[.20, .125, .44]} radius={.038} color={CHROME} />
      <RoundedPart position={[side * w * .462, .79, f + .23]} size={[.18, .22, .44]} radius={.059} color={BLACK} />
      <Box position={[side * (w / 2 + .13), mirror.height + .13, mirror.z]} size={[.33, .054, .048]} color={BLACK} />
      <RoundedPart position={[side * (w / 2 + .27), mirror.height, mirror.z]} size={[.21, .43, .17]} radius={.045} color={BLACK} />
      <RoundedPart position={[side * (w / 2 + .27), mirror.height, mirror.z + .092]} size={[.16, .35, .018]}
        radius={.021} color="#8298aa" metalness={.49} />
      <RoundedPart position={[side * w * .414, long ? 1.185 : 1.16, f + .006]} size={[.28, long ? .30 : .45, .129]}
        radius={.067} color={BLACK} />
      {[-.092, 0, .092].map(y => <Box key={y} position={[side * w * .418, (long ? 1.185 : 1.16) + y, f - .068]}
        size={[.18, .046, .019]} rotation-z={long ? side * .31 : 0} color="#e2f2fa" />)}
      <group ref={node => { signals.current[side < 0 ? 'left' : 'right'] = node; }} visible={false}>
        {[f - .077, body.rear + .02].map(z => <mesh key={z} position={[side * w * .409, z < 0 ? 1.02 : .77, z]}>
          <boxGeometry args={[.14, .073, .026]} /><meshBasicMaterial color="#ffad29" />
        </mesh>)}
      </group>
    </group>)}
  </group>;
}

export function TaxiMark({ side, z, width, height }) {
  return <VehicleMark text="XANH SM" position={[side * width, height, z]}
    rotation={[0, side * Math.PI / 2, 0]} width={.36} />;
}
