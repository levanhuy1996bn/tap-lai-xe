import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DAT_WEATHER, datHour, quietDatTraffic } from './dat-clock.js';
import { datRandom } from './dat-geometry.js';

const LIGHT = [
  [0, '#122237', '#182638', '#b2c5fa', .66, .15],
  [5, '#152339', '#1b2a37', '#a0b4ec', .70, .2],
  [6.6, '#f0b7a1', '#c4b9ab', '#ffc18a', 1.38, 1.25],
  [9, '#c4dae4', '#c9d7d8', '#fff0d8', 1.98, 1.8],
  [13, '#b9d5e5', '#c7d7d9', '#fff4dc', 2.06, 1.92],
  [16.2, '#cad8e3', '#c7d1d0', '#fff0cc', 1.85, 1.65],
  [18.1, '#edab8f', '#c1988b', '#ffb473', 1.24, 1.48],
  [19.6, '#1d304c', '#233249', '#9dbeff', .77, .32],
  [24, '#122237', '#182638', '#b2c5fa', .66, .15],
].map(([hour, sky, fog, sun, ambient, intensity]) => ({
  hour, sky: new THREE.Color(sky), fog: new THREE.Color(fog), sun: new THREE.Color(sun), ambient, intensity,
}));
const CLOUD = new THREE.Color('#8d9da9');
const BLIZZARD = new THREE.Color('#c7d4de');
const NIGHT_PRECIPITATION = new THREE.Color('#536478');

function DatPrecipitation({ weather, session, route }) {
  const snow = weather === 'snow';
  const drops = useMemo(() => {
    const random = datRandom('dat-air');
    return Array.from({ length: snow ? 420 : 680 }, () => ({
      x: (random() - .5) * 60, z: (random() - .5) * 60,
      y: random() * 18, speed: snow ? 1.05 + random() * 1.8 : 12 + random() * 11, phase: random() * 6.28,
    }));
  }, [snow]);
  const buffer = useMemo(() => new Float32Array(drops.length * (snow ? 3 : 6)), [drops, snow]);
  const mesh = useRef(null);
  useFrame(() => {
    if (!mesh.current) return;
    const car = session.current;
    mesh.current.position.set(car.x, route.heightAt(car.x, car.z), car.z);
    const t = car.datClock;
    drops.forEach((drop, index) => {
      const i = index * (snow ? 3 : 6);
      const x = drop.x + (snow ? Math.sin(t * .67 + drop.phase) * 1.45 : 0);
      const y = ((drop.y - t * drop.speed) % 18 + 18) % 18;
      const z = drop.z;
      buffer[i] = x;
      buffer[i + 1] = y;
      buffer[i + 2] = z;
      if (!snow) {
        buffer[i + 3] = x + .14;
        buffer[i + 4] = y + .54;
        buffer[i + 5] = z - .04;
      }
    });
    mesh.current.geometry.attributes.position.needsUpdate = true;
  });
  const vertices = <bufferGeometry><bufferAttribute attach="attributes-position" args={[buffer, 3]} /></bufferGeometry>;
  return snow
    ? <points ref={mesh} frustumCulled={false}>{vertices}<pointsMaterial color="#f2f9ff" size={.09} transparent opacity={.83} depthWrite={false} /></points>
    : <lineSegments ref={mesh} frustumCulled={false}>{vertices}<lineBasicMaterial color="#adcbdd" transparent opacity={.6} depthWrite={false} /></lineSegments>;
}

export function DatEnvironment({ weather, session, route }) {
  const sky = useRef(null);
  const fog = useRef(null);
  const ambient = useRef(null);
  const sun = useRef(null);
  const beam = useRef(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const lampSlots = useRef([]);
  const lamps = useMemo(() => route.objects.filter(object => ['pole', 'traffic'].includes(object.kind)), [route]);
  useFrame(() => {
    if (!sky.current || !sun.current || !beam.current) return;
    const car = session.current;
    const hour = datHour(car);
    const next = LIGHT.findIndex(light => hour < light.hour);
    const a = LIGHT[next - 1];
    const b = LIGHT[next];
    const t = (hour - a.hour) / (b.hour - a.hour);
    const mist = DAT_WEATHER[weather].mist;
    const night = quietDatTraffic(hour);
    const shade = night ? NIGHT_PRECIPITATION : weather === 'snow' ? BLIZZARD : CLOUD;
    sky.current.copy(a.sky).lerp(b.sky, t).lerp(shade, mist * .75);
    fog.current.color.copy(a.fog).lerp(b.fog, t).lerp(shade, mist * .72);
    fog.current.near = 74 - 65 * mist;
    fog.current.far = 180 - 132 * mist;
    ambient.current.intensity = THREE.MathUtils.lerp(a.ambient, b.ambient, t) * (1 - mist * .28);
    sun.current.intensity = THREE.MathUtils.lerp(a.intensity, b.intensity, t) * (1 - mist * .77);
    sun.current.color.copy(a.sun).lerp(b.sun, t);
    sun.current.position.set(Math.cos(hour / 24 * Math.PI * 2) * 65, Math.max(13, 72 * Math.sin((hour - 5) / 15 * Math.PI)), -33);

    const ground = route.heightAt(car.x, car.z);
    const x = -Math.sin(car.yaw), z = -Math.cos(car.yaw);
    beam.current.intensity = night && car.engineOn ? 470 : 0;
    beam.current.position.set(car.x + x * 3.25, ground + .77, car.z + z * 3.25);
    target.position.set(car.x + x * 24, route.heightAt(car.x + x * 24, car.z + z * 24), car.z + z * 24);
    target.updateMatrixWorld();

    const nearest = night ? lamps.map(lamp => ({ lamp, distance: Math.hypot(lamp.x - car.x, lamp.z - car.z) }))
      .filter(item => item.distance < 37).sort((a, b) => a.distance - b.distance).slice(0, 2) : [];
    lampSlots.current.forEach((light, i) => {
      const lamp = nearest[i]?.lamp;
      light.intensity = lamp ? 68 : 0;
      if (lamp) light.position.set(lamp.x, route.heightAt(lamp.x, lamp.z) + 4.3, lamp.z);
    });
  });
  return <>
    <color ref={sky} attach="background" args={['#bfd5df']} />
    <fog ref={fog} attach="fog" args={['#c4d3ce', 74, 180]} />
    <hemisphereLight ref={ambient} args={['#f2f5f1', '#77755a', 1.8]} />
    <directionalLight ref={sun} position={[-42, 72, -33]} intensity={1.5} />
    <primitive object={target} />
    <spotLight ref={beam} target={target} intensity={0} color="#fff1ca" distance={42} angle={.38} penumbra={.73} />
    {[0, 1].map(i => <pointLight key={i} ref={light => { if (light) lampSlots.current[i] = light; }}
      color="#ffe5b0" intensity={0} distance={21} decay={2} />)}
    {weather !== 'clear' && <DatPrecipitation key={weather} weather={weather} session={session} route={route} />}
  </>;
}
