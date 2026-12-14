const SURFACES = {
  paved: { clear: .96, rain: .66, snow: .34, roughness: .008 },
  trail: { clear: .68, rain: .48, snow: .31, roughness: .032 },
  grass: { clear: .60, rain: .41, snow: .27, roughness: .052 },
};

export function datGrip(surface, weather, vehicle) {
  const ground = SURFACES[surface];
  const truck = Boolean(vehicle.commercial || vehicle.licence === 'C1');
  return { friction: (ground[weather] ?? ground.clear) * (truck ? .90 : 1),
    roughness: ground.roughness, truck };
}

export function updateDatBody(car, grip, previousSpeed, dt) {
  const body = car.datBody ??= { pitch: 0, roll: 0, heave: 0 };
  const longitudinal = Math.min(7, Math.max(-7, (car.speed - previousSpeed) / dt));
  const lateral = car.lateralAcceleration ?? 0;
  const motion = Math.min(1, Math.abs(car.speed) / 5);
  const phase = car.travel * 4.4;
  const shake = motion * grip.roughness;
  const blend = 1 - Math.exp(-dt * (grip.truck ? 5.5 : 8));
  const pitch = longitudinal * (grip.truck ? .009 : .0065) + Math.sin(phase) * shake * .28;
  const roll = lateral * (grip.truck ? .010 : .0075) + Math.cos(phase * .67) * shake * .33;
  body.pitch += (pitch - body.pitch) * blend;
  body.roll += (roll - body.roll) * blend;
  body.heave += (Math.sin(phase * .91) * shake - body.heave) * blend;
}

export function datGlancingMotion(previous, car, normal) {
  const dx = car.x - previous.x, dz = car.z - previous.z;
  const movement = Math.hypot(dx, dz);
  const into = dx * normal.x + dz * normal.z;
  if (!movement || into <= 0 || into > movement * .58) return null;
  const slideX = (dx - into * normal.x) * .72, slideZ = (dz - into * normal.z) * .72;
  const distance = Math.hypot(slideX, slideZ);
  return { x: previous.x + slideX - normal.x * .002, z: previous.z + slideZ - normal.z * .002,
    yaw: previous.yaw, speed: car.speed * distance / movement,
    travel: previous.travel + Math.sign(car.speed) * distance };
}
