import { blockingFootprintContact, carFootprint, moveTowards, rectangleFootprint } from './driving.js';

const COLLISION_MESSAGES = {
  car: 'Xe chạm ô tô. Giữ khoảng cách với xe khác.',
  bicycle: 'Xe chạm xe đạp. Dừng lại và giữ khoảng cách.',
  motorcycle: 'Xe chạm xe máy. Dừng lại và giữ khoảng cách.',
};

export const trafficImpactNotice = vehicle => COLLISION_MESSAGES[vehicle.kind] ?? COLLISION_MESSAGES.car;

export function trafficImpactSpeed(bot, normal, velocityX, velocityZ) {
  const otherSpeed = bot.crash ? 0 : bot.speed;
  const relativeX = velocityX + Math.sin(bot.yaw) * otherSpeed;
  const relativeZ = velocityZ + Math.cos(bot.yaw) * otherSpeed;
  return Math.max(0, relativeX * normal.x + relativeZ * normal.z);
}

function slidePose(bot, normal, speed, lateral, side) {
  const x = normal.x + Math.cos(bot.yaw) * side * lateral;
  const z = normal.z - Math.sin(bot.yaw) * side * lateral;
  const length = Math.hypot(x, z);
  return { x: bot.x, z: bot.z, yaw: bot.yaw, vx: x * speed / length, vz: z * speed / length, roll: 0 };
}

export function bumpDatTraffic(bot, normal, closing) {
  if (bot.crash) return;
  const { kind } = bot.vehicle;
  const right = Math.cos(bot.yaw) * normal.x - Math.sin(bot.yaw) * normal.z;
  const side = Math.abs(right) < .18 ? 1 : Math.sign(right);
  bot.bump = { remaining: .65, strength: Math.min(1, closing / 7), side };
  if ((kind !== 'bicycle' && kind !== 'motorcycle') || closing < 1.25) {
    bot.speed = 0;
    if (closing >= 1.25) bot.recoil = slidePose(bot, normal, Math.min(3.1, closing * .34), .14, side);
    return;
  }

  const bikeSpeed = Math.min(5.2, closing * (kind === 'bicycle' ? .66 : .44));
  const bike = slidePose(bot, normal, bikeSpeed, .58, side);
  const rider = slidePose(bot, normal, Math.min(5.9, bikeSpeed * 1.27), 1.05, side);
  // The two slide independently. The small lift is a stylized animation, in game units.
  bot.crash = { age: 0, side, bike, rider, lift: 0, liftSpeed: Math.min(1.9, closing * .18), riderFootprint: null };
  bot.speed = 0;
}

function advanceSlide(pose, dt, drag, makeFootprint, route, blockers) {
  const before = makeFootprint(pose);
  if (pose.vx === 0 && pose.vz === 0) return before;
  const next = { ...pose, x: pose.x + pose.vx * dt, z: pose.z + pose.vz * dt };
  const footprint = makeFootprint(next);
  const padding = footprint.halfLength + footprint.halfWidth;
  const { left, right, top, bottom } = route.bounds;
  const outside = next.x < left + padding || next.x > right - padding
    || next.z < top + padding || next.z > bottom - padding;
  const ridge = route.ridges.some(mountain => ((next.x - mountain.x) / mountain.radiusX) ** 2
    + ((next.z - mountain.z) / mountain.radiusZ) ** 2 < .94 ** 2);
  if (outside || ridge || blockers.some(blocker => blockingFootprintContact(before, footprint, blocker))) {
    pose.vx = 0;
    pose.vz = 0;
    return before;
  }
  const speed = Math.hypot(pose.vx, pose.vz);
  const scale = speed ? moveTowards(speed, 0, drag * dt) / speed : 0;
  Object.assign(pose, { x: next.x, z: next.z, vx: pose.vx * scale, vz: pose.vz * scale });
  return footprint;
}

function riderFootprint(pose) {
  const lean = -Math.sin(pose.roll);
  const offset = lean * .58;
  return rectangleFootprint(pose.x + Math.cos(pose.yaw) * offset, pose.z - Math.sin(pose.yaw) * offset,
    -pose.yaw - Math.PI / 2, .90, .56 + Math.abs(lean) * 1.15);
}

export function advanceTrafficRecoil(route, bot, car, dt) {
  const pose = bot.recoil;
  const nearby = other => Math.abs(other.x - pose.x) < 9 && Math.abs(other.z - pose.z) < 9;
  const blockers = [carFootprint(car), ...route.objects.filter(nearby).map(object => object.footprint)];
  for (const other of car.datTraffic) {
    if (other !== bot && other.footprint && nearby(other)) blockers.push(other.footprint);
    if (other.crash?.riderFootprint && nearby(other.crash.riderFootprint)) blockers.push(other.crash.riderFootprint);
  }
  bot.footprint = advanceSlide(pose, dt, 5.3, value => carFootprint({ ...value, vehicle: bot.vehicle }), route, blockers);
  bot.x = pose.x;
  bot.z = pose.z;
  return pose.vx !== 0 || pose.vz !== 0;
}

export function advanceCrashedTraffic(route, bot, car, dt) {
  const crash = bot.crash;
  crash.age += dt;
  const { bike, rider, side } = crash;
  bike.roll = moveTowards(bike.roll, -side * 1.44, 3.8 * dt);
  rider.roll = moveTowards(rider.roll, -side * 1.49, 4.6 * dt);
  if (crash.liftSpeed > 0 || crash.lift > 0) {
    crash.liftSpeed -= 9.8 * dt;
    crash.lift = Math.max(0, crash.lift + crash.liftSpeed * dt);
  }

  const blockers = [carFootprint(car), ...route.objects.map(object => object.footprint)];
  for (const other of car.datTraffic) {
    if (other === bot) continue;
    if (other.footprint) blockers.push(other.footprint);
    if (other.crash?.riderFootprint) blockers.push(other.crash.riderFootprint);
  }
  bot.footprint = advanceSlide(bike, dt, 5.4, pose => carFootprint({ ...pose, vehicle: bot.vehicle }), route, blockers);
  crash.riderFootprint = advanceSlide(rider, dt, 6.1, riderFootprint, route, blockers);
  bot.x = bike.x;
  bot.z = bike.z;
  if (crash.age > 10 && Math.hypot(bot.x - car.x, bot.z - car.z) > 16
    && Math.hypot(rider.x - car.x, rider.z - car.z) > 16) {
    bot.crash = null;
    bot.active = false;
    bot.visible = false;
    bot.footprint = null;
  }
}
