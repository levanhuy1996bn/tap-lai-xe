import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { Box } from './yard.jsx';
import { RoundedPart } from './rounded-part.jsx';
import { cabinGearPose, gearMotionDuration } from './cabin-gear-motion.js';

const BLACK = '#20272d';
const SATIN = '#9eaeb7';
const AUTO_GEARS = ['P', 'R', 'N', 'D'];
const ROTARY_GEARS = ['R', 'N', 'D', 'P'];
const MANUAL_GEARS = ['1', '2', '3', '4', '5', 'R', 'N'];
const VOLVO_GEARS = ['R', 'N', 'D', 'M'];

function GearLights({ lamps, gears }) {
  const spacing = gears.length > 4 ? .022 : .034;
  const legend = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = gears.length * 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#d9e7ed';
    ctx.font = '700 45px system-ui';
    ctx.textAlign = 'center';
    gears.forEach((gear, index) => ctx.fillText(gear, (index + .5) * 64, 48));
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [gears]);
  useEffect(() => () => legend.dispose(), [legend]);
  return <group position={[0, .025, -.086]} rotation-x={-Math.PI / 2}>
    <mesh position-y={.018}><planeGeometry args={[gears.length * spacing, spacing]} />
      <meshBasicMaterial map={legend} transparent depthWrite={false} />
    </mesh>
    {gears.map((gear, index) => <group key={gear} position={[(index - (gears.length - 1) / 2) * spacing, 0, 0]}>
      <mesh><planeGeometry args={[.014, .005]} /><meshBasicMaterial color="#4d606a" /></mesh>
      <mesh ref={mesh => { lamps.current[gear] = mesh; }} visible={false} position-z={.002}>
        <planeGeometry args={[.017, .006]} /><meshBasicMaterial color="#ffd191" toneMapped={false} />
      </mesh>
    </group>)}
  </group>;
}

export function CabinGearSelector({ kind, session, position }) {
  const isStalk = kind === 'glc' || kind === 'vf3';
  const fallback = kind === 'manual' || kind === 'volvo' ? 'N' : 'P';
  const lever = useRef(null);
  const parkButton = useRef(null);
  const lamps = useRef({});
  const motion = useRef({ driver: null, oldGear: fallback, gear: fallback, elapsed: 1 });
  useFrame((_, dt) => {
    const driver = session?.current;
    const gear = driver?.gear ?? fallback;
    const current = motion.current;
    if (current.driver !== driver) Object.assign(current, { driver, oldGear: gear, gear, elapsed: 1 });
    if (gear !== current.gear) Object.assign(current, { oldGear: current.gear, gear, elapsed: 0 });
    const duration = gearMotionDuration[kind];
    current.elapsed = Math.min(duration, current.elapsed + dt);
    const pose = cabinGearPose(kind, current.oldGear, gear, current.elapsed / duration);
    if (isStalk) lever.current.rotation.z = pose.tilt;
    else if (kind === 'vf5') lever.current.rotation.y = pose.tilt;
    else if (kind === 'automatic') lever.current.position.z = pose.tilt;
    else lever.current.rotation.set(kind === 'bmw' ? -pose.tilt : pose.tilt, 0, -pose.lateral);
    if (parkButton.current) {
      if (isStalk) parkButton.current.position.x = .214 - .012 * pose.press;
      else parkButton.current.position.y = .077 - .012 * pose.press;
    }
    for (const [label, lamp] of Object.entries(lamps.current)) {
      if (lamp) lamp.visible = label === gear;
    }
  });

  if (isStalk) return <group position={position}>
    <RoundedPart position={[.011, 0, 0]} size={[.043, .055, .052]} radius={.013} color={BLACK} />
    <group ref={lever} name={kind === 'vf3' ? 'VF 3 gear stalk' : 'GLC DIRECT SELECT'}>
      <RoundedPart position={[.103, 0, 0]} size={[.205, .038, .036]} radius={.011} color={BLACK} />
      <RoundedPart position={[.182, 0, 0]} size={[.063, .043, .044]} radius={.010} color="#313c46" />
      <Box position={[.177, .021, 0]} size={[.044, .006, .017]} color={SATIN} />
      <group ref={parkButton} position-x={.214}>
        <RoundedPart position={[0, 0, 0]} size={[.016, .033, .034]} radius={.006} color="#899ba8" />
      </group>
    </group>
  </group>;

  if (kind === 'vf5') return <group position={position}>
    <RoundedPart position={[0, 0, -.024]} size={[.194, .044, .190]} radius={.023} color={BLACK} />
    <GearLights lamps={lamps} gears={ROTARY_GEARS} />
    <group ref={lever} name={kind + ' gear dial'}>
      <mesh position-y={.045}><cylinderGeometry args={[.046, .051, .047, 40]} />
        <meshStandardMaterial color="#2d3740" metalness={.45} roughness={.4} />
      </mesh>
      <mesh position-y={.071}><cylinderGeometry args={[.043, .044, .008, 40]} />
        <meshStandardMaterial color="#192328" roughness={.41} />
      </mesh>
      <Box position={[0, .077, -.033]} size={[.011, .006, .013]} color="#80dcdb" />
    </group>
  </group>;

  const manual = kind === 'manual';
  const volvo = kind === 'volvo';
  const automatic = kind === 'automatic';
  const tall = manual || volvo || automatic;
  return <group position={position}>
    <RoundedPart position={[0, 0, -.017]} size={[.167, .046, .207]} radius={.02} color={BLACK} />
    <GearLights lamps={lamps} gears={manual ? MANUAL_GEARS : volvo ? VOLVO_GEARS : AUTO_GEARS} />
    <group ref={lever} name={kind + ' gear lever'} position-y={.027}>
      <RoundedPart position={[0, manual ? .085 : tall ? .069 : .020, 0]}
        size={tall ? [.043, manual ? .17 : .138, .049] : [.082, .041, .088]}
        radius={.017} color={BLACK} />
      <RoundedPart position={[0, manual ? .174 : tall ? .136 : .035, 0]}
        size={manual ? [.069, .053, .067] : tall ? [.079, .052, .063] : [.077, .021, .072]}
        radius={.018} color={tall ? '#343e46' : SATIN} metalness={manual ? .10 : .4} />
    </group>
    {kind === 'bmw' && <group ref={parkButton} position={[.055, .077, .051]}>
      <RoundedPart position={[0, 0, 0]} size={[.033, .019, .032]} radius={.006} color="#555f69" />
    </group>}
  </group>;
}
