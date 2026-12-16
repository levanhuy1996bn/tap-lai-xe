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

// Approximate operating masses in kg for the arcade contact response.
function mass(v){
  if(v.kind==='bicycle')return 95;
  if(v.kind==='motorcycle')return 210;
  if(v.serviceBus||v.id==='coach'||v.id==='dat-bus')return 9500;
  if(v.commercial||v.licence==='C1'||v.wheelbase>3.4)return 4500;
  return v.id==='vf3'?900:1500;
}

export function contactResponse(vehicle,other,closing){
  const a=mass(vehicle),b=mass(other),speed=Math.max(0,closing);
  const kick=speed*b/(a+b);
  return {recoil:Math.min(1.65,kick*.4),push:Math.min(3.1,speed*a/(a+b)*.68),
    strength:Math.min(1,kick/5),damageSpeed:Math.min(speed*1.25,kick*2)};
}

export function bumpDatTraffic(bot, normal, closing, push=closing*.34) {
  if (bot.crash) return;
  const { kind } = bot.vehicle;
  const right = Math.cos(bot.yaw) * normal.x - Math.sin(bot.yaw) * normal.z;
  const side = Math.abs(right) < .18 ? 1 : Math.sign(right);
  bot.bump = { remaining: .65, strength: Math.min(1, closing / 7), side };
  if ((kind !== 'bicycle' && kind !== 'motorcycle') || closing < 1.25) {
    bot.speed = 0;
    if (closing >= 1.25) bot.recoil = slidePose(bot, normal, Math.min(3.1, push), .14, side);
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
  for(const place of route.places??[])for(const item of place.obstacles??[]){
    if(item.footprint&&nearby(item.footprint))blockers.push(item.footprint);
  }
  for(const item of route.branchRails??[])if(item.footprint&&nearby(item.footprint))blockers.push(item.footprint);
  for (const other of [...car.datTraffic,...(car.blockCars??[])]) {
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

// Game response in metres and seconds. Only the closing component transfers
// motion. A grazing contact should not launch a walker at the car's speed.
export const walkerFootprint = p => rectangleFootprint(p.x, p.z, p.angle, .48, .48);

export function bumpWalker(walker, normal, closing) {
  if (walker.reaction) return;
  const speed = Math.min(3.6, .18 + closing * .5);
  walker.reaction = {
    origin: {...walker.pose}, age: 0, normal, lean: 0,
    severity: Math.min(1, closing / 7), pause: .45 + Math.min(1.8, closing * .19),
  };
  walker.pose = {...walker.pose, vx: normal.x * speed, vz: normal.z * speed};
  walker.moving = false;
}

export function advanceWalkerReaction(route, car, walker, vehicles, dt, nextPoint) {
  const {pose, reaction: hit} = walker;
  hit.age += dt;
  const rise = Math.min(.68, hit.pause * .46);
  const unwind = Math.max(0, Math.min(1, (hit.pause - hit.age) / rise));
  const fall = Math.min(1, hit.age / (.16 + .23 * hit.severity));
  const tilt = Math.min(1.32, .14 + hit.severity * 1.39);
  hit.lean = tilt * Math.sin(fall * Math.PI / 2) * unwind * unwind * (3 - 2 * unwind);
  hit.brace = Math.min(1, hit.lean) * (1 - .52 * fall ** 3);
  if (hit.age < hit.pause && !pose.vx && !pose.vz) return;

  const blockers = [carFootprint(car)];
  const add = box => {
    if (box && Math.abs(box.x-pose.x) < 12 && Math.abs(box.z-pose.z) < 12) blockers.push(box);
  };
  for (const o of route.objects) add(o.footprint);
  for (const rail of route.branchRails) add(rail.footprint);
  for (const place of route.places ?? []) place.obstacles?.forEach(item=>add(item.footprint??item));
  for (const bot of vehicles) {
    add(bot.footprint);
    add(bot.crash?.riderFootprint);
  }
  for (const other of car.datWalkers.values()) {
    if (other !== walker && other.pose) add(walkerFootprint(other.pose));
  }
  if (hit.age < hit.pause) {
    advanceSlide(pose, dt, 5.8, walkerFootprint, route, blockers);
    return;
  }

  // Rejoin the frozen path gradually. If a vehicle occupies the original
  // point, try a later point on the same crossing instead of teleporting.
  const {person} = walker;
  const before = walkerFootprint(pose);
  for (const ahead of [0, .8, 1.6, 2.4, 3.2, 4]) {
    const target = ahead ? nextPoint(ahead) : hit.origin;
    if (!target) continue;
    const destination = walkerFootprint(target);
    if (blockers.some(box => blockingFootprintContact(before, destination, box))) continue;
    const dx = target.x-pose.x, dz = target.z-pose.z;
    const distance = Math.hypot(dx,dz);
    const step = Math.min(distance, dt * 1.1);
    const scale = distance ? step / distance : 0;
    const next = {...pose, x:pose.x+dx*scale, z:pose.z+dz*scale,
      angle: distance > step ? Math.atan2(dz,dx) : target.angle};
    const after = walkerFootprint(next);
    if (blockers.some(box => blockingFootprintContact(before, after, box))) {
      // Follow the edge of the stopped car until the direct route clears.
      next.x = pose.x + Math.cos(target.angle)*step;
      next.z = pose.z + Math.sin(target.angle)*step;
      next.angle = target.angle;
      if (distance <= step || blockers.some(box => blockingFootprintContact(before, walkerFootprint(next), box))) continue;
    }
    if (Math.hypot(next.x-hit.origin.x, next.z-hit.origin.z) > 4.5) continue;
    walker.pose = next;
    walker.distance += step;
    walker.moving = step > 0;
    if (distance <= step) {
      if (person.cross) walker.crossing += ahead/1.55;
      else walker.clock += ahead/1.13;
      walker.reaction = null;
      walker.pose = target;
    }
    return;
  }
}
