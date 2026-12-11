import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedPart } from './vehicle-model.jsx';

const SKIN = ['#d1a27f', '#96664d', '#c08965', '#b7815e'];
const HAIR = ['#2e251f', '#23262b', '#4b352c'];
const TROUSERS = ['#3c4a58', '#293338', '#615449', '#454959'];
const UP = new THREE.Vector3(0, 1, 0);

export function useLimbPose() {
  return useMemo(() => {
    const vector = new THREE.Vector3();
    return (limb, a, b) => {
      if (!limb) return;
      limb.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      vector.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      limb.scale.y = vector.length();
      limb.quaternion.setFromUnitVectors(UP, vector.normalize());
    };
  }, []);
}

export function DatLimb({ partRef, width, color }) {
  return <mesh ref={partRef} castShadow>
    <cylinderGeometry args={[width * .82, width, 1, 8]} />
    <meshStandardMaterial color={color} roughness={.88} />
  </mesh>;
}

function Oval({ position, scale, color }) {
  return <mesh position={position} scale={scale} castShadow>
    <sphereGeometry args={[1, 12, 8]} />
    <meshStandardMaterial color={color} roughness={.85} />
  </mesh>;
}

export function DatHead({ position, index, helmet }) {
  const skin = SKIN[index % SKIN.length];
  const hair = HAIR[index % HAIR.length];
  return <group position={position}>
    <Oval position={[0, -.012, 0]} scale={[.114, .143, .122]} color={skin} />
    <Oval position={[0, -.012, -.119]} scale={[.026, .030, .031]} color={skin} />
    {[-1, 1].map(side => <React.Fragment key={side}>
      <Oval position={[side * .045, .015, -.109]} scale={[.016, .010, .012]} color="#28211f" />
      <Oval position={[side * .113, -.016, .003]} scale={[.018, .037, .028]} color={skin} />
      {helmet && <RoundedPart position={[side * .099, -.037, -.025]} size={[.017, .12, .025]}
        radius={.006} rotation={[.34, 0, 0]} color="#292b30" />}
    </React.Fragment>)}
    <Oval position={[0, helmet ? .071 : .065, helmet ? .008 : .037]}
      scale={helmet ? [.136, .111, .149] : [.118, .097, .115]} color={helmet || hair} />
    {helmet && <RoundedPart position={[0, .049, -.118]} size={[.205, .029, .112]} radius={.009} color="#3b4346" />}
  </group>;
}

export function WalkerModel({ color, index, state }) {
  const hips = useRef(null);
  const thighs = useRef([]);
  const shins = useRef([]);
  const shoes = useRef([]);
  const arms = useRef([]);
  const pose = useLimbPose();
  const skin = SKIN[index % SKIN.length];
  const trousers = TROUSERS[index % TROUSERS.length];
  const stature = .92 + index % 4 * .038;
  useFrame(() => {
    if (!hips.current) return;
    const distance = state()?.distance ?? 0;
    const walking = Boolean(state()?.moving);
    const angle = distance * 9.6;
    hips.current.position.y = walking ? Math.abs(Math.sin(angle)) * .025 : 0;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const swing = walking ? Math.sin(angle) * side : 0;
      const lift = walking ? Math.max(0, Math.cos(angle) * side) * .17 : 0;
      const x = side * .105;
      const foot = [x, .085 + lift, swing * .24];
      const knee = [x, .45 + lift * .4, swing * .13 - .075];
      pose(thighs.current[i], [x, .80, 0], knee);
      pose(shins.current[i], knee, foot);
      if (shoes.current[i]) shoes.current[i].position.set(x, foot[1] - .035, foot[2] - .04);
      if (arms.current[i]) arms.current[i].rotation.x = swing * .56;
    }
  });
  return <group scale={stature}>
    <group ref={hips}>
      <RoundedPart position={[0, .88, 0]} size={[.31, .22, .235]} radius={.053} color={trousers} />
      <RoundedPart position={[0, 1.17, -.012]} size={[.36, .45, .242]} radius={.08} color={color} />
      <Oval position={[0, 1.421, -.01]} scale={[.062, .099, .063]} color={skin} />
      <DatHead position={[0, 1.555, -.02]} index={index} />
      {index % 3 === 1 && <RoundedPart position={[0, 1.17, .155]} size={[.27, .35, .125]} radius={.04} color="#566373" />}
      {[-1, 1].map((side, i) => <group key={side} position={[side * .181, 1.322, 0]} ref={value => { arms.current[i] = value; }}>
        <RoundedPart position={[side * .041, -.084, 0]} size={[.126, .215, .126]} radius={.053} color={color} />
        <Oval position={[side * .051, -.252, -.023]} scale={[.045, .133, .044]} color={skin} />
        <Oval position={[side * .051, -.376, -.029]} scale={[.040, .064, .036]} color={skin} />
      </group>)}
    </group>
    {[-1, 1].map((side, i) => <React.Fragment key={side}>
      <DatLimb partRef={value => { thighs.current[i] = value; }} width={.076} color={trousers} />
      <DatLimb partRef={value => { shins.current[i] = value; }} width={.067} color={trousers} />
      <group ref={value => { shoes.current[i] = value; }}>
        <RoundedPart position={[0, 0, 0]} size={[.125, .088, .232]} radius={.028} color="#2e3339" />
      </group>
    </React.Fragment>)}
  </group>;
}
