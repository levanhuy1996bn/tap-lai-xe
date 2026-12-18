import {payloadRatio} from './game/special-career.js';
import {inertiaFactor} from './game/ride.js';
import {brakeDemand,manualTop,roadBrakes,roadGear} from './game/drivetrain.js';
import {cornerForce, roadDrag, roadSteering, updateDatBody} from './dat-physics.js';
import { courseForVehicle, DEFAULT_COURSE, LINE_WIDTH, roadHeight } from './courses.js';
import { parkingVolumesFor } from './course-sensors.js';
import { assessStop, newStopAssessment } from './stop-assessment.js';
import { DEFAULT_VEHICLE } from './vehicles.js';
import { ROAD_REVERSE_SPEED, CLUTCH_SHIFT_POINT, isManual, isManualGear, manualPower } from './manual-driving.js';

export const BODY = DEFAULT_VEHICLE.body;
export const TIRES = DEFAULT_VEHICLE.tires;
export const PENALTY = 5;
export const BOUNDS = { left: -16, right: 19, top: -13.8, bottom: 13.8 };

export function automaticGear(speedKmh, current = 1, upshiftAt = 24, downshiftAt = upshiftAt - 2) {
  if (speedKmh > upshiftAt) return 2;
  if (speedKmh < downshiftAt) return 1;
  return current;
}

export function newSession(course = DEFAULT_COURSE, examBounds, vehicle = DEFAULT_VEHICLE) {
  course = courseForVehicle(course, vehicle);
  return {
    ...course.start, course, vehicle, speed: 0, steer: 0, steerRate: 0, travel: 0, gear: isManual(vehicle) ? 'N' : 'P',
    engineOn: true, handbrake: false, clutch: 0, stallLoad: 0, stalls: 0, started: false, elapsed: 0,
    faults: [], overlap: new Map(), trackPasses: ['ready', 'ready'],
    reversed: false, turned: false, reverseStage: 0, done: false, notice: '', examBounds,
    stopAssessment: newStopAssessment(course),
  };
}

export function worldPoint(pose, localX, localZ) {
  const cosine = Math.cos(pose.yaw);
  const sine = Math.sin(pose.yaw);
  return {
    x: pose.x + localX * cosine + localZ * sine,
    z: pose.z - localX * sine + localZ * cosine,
  };
}

export function carFootprint(car, scale = 1) {
  const { front, rear, halfWidth } = (car.vehicle ?? DEFAULT_VEHICLE).body;
  const { x, z } = worldPoint(car, 0, (front + rear) / 2);
  return { x: x / scale, z: z / scale, cos: Math.sin(car.yaw), sin: Math.cos(car.yaw),
    halfLength: (rear - front) / (2 * scale), halfWidth: halfWidth / scale };
}

export function rectangleFootprint(x, z, angle, length, width) {
  return { x, z, cos: Math.cos(angle), sin: Math.sin(angle), halfLength: length / 2, halfWidth: width / 2 };
}

function intersectFootprints(a, b, contact = false) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const reach = a.halfLength + b.halfLength + a.halfWidth + b.halfWidth;
  if (Math.abs(dx) > reach || Math.abs(dz) > reach) return false;
  const dot = Math.abs(a.cos * b.cos + a.sin * b.sin);
  const cross = Math.abs(a.cos * b.sin - a.sin * b.cos);
  const alongA = a.halfLength + b.halfLength * dot + b.halfWidth * cross - Math.abs(dx * a.cos + dz * a.sin);
  if (alongA <= 0) return false;
  const sideA = a.halfWidth + b.halfLength * cross + b.halfWidth * dot - Math.abs(-dx * a.sin + dz * a.cos);
  if (sideA <= 0) return false;
  const alongB = b.halfLength + a.halfLength * dot + a.halfWidth * cross - Math.abs(dx * b.cos + dz * b.sin);
  if (alongB <= 0) return false;
  const sideB = b.halfWidth + a.halfLength * cross + a.halfWidth * dot - Math.abs(-dx * b.sin + dz * b.cos);
  if (sideB <= 0) return false;
  if (!contact) return true;

  const depth = Math.min(alongA, sideA, alongB, sideB);
  const [x, z] = depth === alongA ? [a.cos, a.sin] : depth === sideA ? [-a.sin, a.cos]
    : depth === alongB ? [b.cos, b.sin] : [-b.sin, b.cos];
  const direction = dx * x + dz * z < 0 ? -1 : 1;
  return { depth, x: x * direction, z: z * direction };
}

export function overlapsFootprint(a, b) {
  return intersectFootprints(a, b);
}

/** The normal points from the moving footprint toward the contacted footprint. */
export function blockingFootprintContact(previous, candidate, obstacle) {
  const contact = intersectFootprints(candidate, obstacle, true);
  if (!contact) return null;
  const before = intersectFootprints(previous, obstacle, true);
  if (before) {
    const epsilon = 1e-7;
    const increasedDistance = (candidate.x - obstacle.x) ** 2 + (candidate.z - obstacle.z) ** 2
      > (previous.x - obstacle.x) ** 2 + (previous.z - obstacle.z) ** 2 + epsilon;
    if (contact.depth < before.depth - epsilon || (contact.depth <= before.depth + epsilon && increasedDistance)) return null;
  }
  return contact;
}

function bodyCorners(pose, body = pose.vehicle.body) {
  return [-body.halfWidth, body.halfWidth].flatMap(x =>
    [body.front, body.rear].map(z => worldPoint(pose, x, z)));
}

export function parkingPosition(car) {
  if (!car.reversed) return 'outside';
  const { bay, inset } = parkingVolumesFor(car.course);
  const corners = bodyCorners(car).map(point => ({ ...point, y: 0 }));
  if (!corners.every(point => bay.containsPoint(point))) return 'outside';
  // Keep contact exactly on the painted margin distinct from a clean park.
  return Math.cos(car.yaw - car.course.parkYaw) > Math.cos(8 * Math.PI / 180)
    && corners.every(point => inset.containsPoint(point)
      && point.x > inset.min.x && point.x < inset.max.x && point.z < inset.max.z)
    ? 'correct' : 'inside';
}

function trackFinishReady(car) {
  const { finish } = car.course;
  const rear = worldPoint(car, 0, car.vehicle.body.rear);
  return car.trackPasses.every(pass => pass === 'passed')
    && rear.x >= finish.left && rear.x < finish.right
    && rear.z >= finish.top && rear.z <= finish.bottom
    && Math.cos(car.yaw - car.course.start.yaw) > Math.cos(12 * Math.PI / 180);
}

function readyToFinish(car) {
  return car.course.finish ? trackFinishReady(car) : parkingPosition(car) === 'correct';
}

export function shift(car, gear) {
  if (car.done || car.gear === gear) return;
  if (isManual(car.vehicle)) {
    if (!isManualGear(gear)) return;
    if (car.clutch < CLUTCH_SHIFT_POINT) {
      car.notice = 'Đạp hết côn trước khi chuyển số.';
      return;
    }
    if ((gear === 'R' || (car.gear === 'R' && gear !== 'N')) && Math.abs(car.speed) > 0.12) {
      car.notice = 'Dừng hẳn xe trước khi chuyển hướng tiến hoặc lùi.';
      return;
    }
    car.notice = '';
    car.gear = gear;
    if (gear !== 'N') car.started = true;
    return;
  }
  if (gear !== 'N' && Math.abs(car.speed) > 0.12) {
    car.notice = 'Đạp phanh và dừng hẳn trước khi chuyển số.';
    return;
  }
  car.notice = '';
  car.gear = gear;
  if (gear === 'D' || gear === 'R') car.started = true;
  if (gear === 'P') {
    car.speed = 0;
    if (car.examBounds || car.course.stop) return;
    car.done = readyToFinish(car);
    if (!car.done && car.started) {
      if (!car.course.finish) car.notice = 'Hãy đưa cả xe vào ô, thẳng với vạch rồi về P.';
      else if (car.trackPasses.every(pass => pass === 'passed')) car.notice = 'Dừng xe trong vùng đích rồi về P.';
      else car.notice = 'Cần đưa cả hai bánh phải qua vệt. Có thể lùi về trước vệt để căn lại.';
    }
  }
}

export function toggleEngine(car) {
  if(!car.engineOn&&car.failure&&car.failure.kind!=='puncture'){
    car.notice='Xử lý sự cố trước khi khởi động.';
    return;
  }
  if (car.done) return;
  if (!car.engineOn && isManual(car.vehicle) && car.gear !== 'N' && car.clutch < CLUTCH_SHIFT_POINT) {
    car.notice = 'Đạp hết côn hoặc về N để nổ máy.';
    return;
  }
  car.engineOn = !car.engineOn;
  car.stallLoad = 0;
  car.notice = '';
}

function touchesLine(car, tire, line) {
  const center = worldPoint(car, tire.x, tire.z);
  const yaw = car.yaw - (tire.front ? car.steer : 0);
  const cosine = Math.cos(yaw);
  const sine = Math.sin(yaw);
  const dx = center.x - line.x;
  const dz = center.z - line.z;
  const halfWidth = line.width / 2;
  const halfLength = line.length / 2;
  const tireWidth = 0.105;
  const tireLength = 0.16;
  const c = Math.abs(cosine);
  const s = Math.abs(sine);

  // Test both world axes and both axes of the steered tire footprint.
  return Math.abs(dx) <= halfWidth + tireWidth * c + tireLength * s
    && Math.abs(dz) <= halfLength + tireWidth * s + tireLength * c
    && Math.abs(dx * cosine - dz * sine) <= tireWidth + halfWidth * c + halfLength * s
    && Math.abs(dx * sine + dz * cosine) <= tireLength + halfWidth * s + halfLength * c;
}

function scoreContacts(car) {
  for (const line of car.course.lines) {
    const tire = car.vehicle.tires.find(wheel => touchesLine(car, wheel, line));
    const contact = car.overlap.get(line.id);
    if (!tire) {
      if (contact && car.elapsed - contact.lastSeen > 0.2) car.overlap.delete(line.id);
      if (contact) contact.since = null;
      continue;
    }

    const since = contact?.since ?? car.elapsed;
    const heldOnLine = car.examBounds && contact && car.elapsed - since >= 5;
    if (!contact || heldOnLine) {
      car.faults.push({
        label: line.label, heldOnLine: Boolean(heldOnLine), time: car.elapsed,
        ...worldPoint(car, tire.x, tire.z),
      });
    }
    car.overlap.set(line.id, { lastSeen: car.elapsed, since: heldOnLine ? since + 5 : since });
  }
}

export function moveTowards(value, target, distance) {
  return value + Math.sign(target - value) * Math.min(Math.abs(target - value), distance);
}

const AUTOMATIC_CREEP_SPEED = 9 / 3.6;

function speedWithPedalPressure(car, input, dt, grade, direction, manual) {
  const ratio=input.openRoad&&!manual?roadGear(car,input.pedalPressure.throttle,dt):1;
  if (car.gear === 'P') return 0;
  if (input.handbrake) return moveTowards(car.speed, 0, Math.min(9, input.longitudinalGrip ?? Infinity) * dt);
  const { throttle, brake } = input.pedalPressure;
  const driven = car.engineOn && direction !== 0;
  const coupling = driven ? manual?.coupling ?? 1 : 0;
  const gearTop=input.openRoad&&manual?manualTop(car.gear,manual.gearSpeed):manual?.gearSpeed;
  const speedLimit = Math.min(input.driveSpeed ?? car.course.driveSpeed ?? 4.2, gearTop ?? Infinity,
    direction < 0 ? (input.openRoad ? ROAD_REVERSE_SPEED : manual ? 2.35 : AUTOMATIC_CREEP_SPEED) : Infinity);
  const speedInGear = car.speed * direction;

  const rpmPull = manual?.gearSpeed && input.datGrip
    ? Math.max(.55, 1 - Math.max(0, speedInGear / gearTop - .64)) : 1;
  const electric = input.datGrip && car.vehicle.motor === 'electric';
  const resistance = .26 + (input.datGrip ? roadDrag(car.speed, input.datGrip) : 0) + coupling * (1 - throttle) * (.14 + .016 * Math.abs(car.speed))
    * (electric ? 2.4 : manual && input.datGrip ? 1.6 : 1);
  // At cruising speed the limiter must still supply rolling and drag losses.
  const headroom=speedLimit-speedInGear;
  const governor=input.openRoad&&direction!==0
    ? headroom*2+throttle*Math.max(0,resistance+direction*9.81*grade) : headroom;
  // Preserve full throttle while allowing finer low-speed parking inputs.
  const gas=input.openRoad&&direction<0?throttle*(.7+.3*throttle):throttle;
  const power=input.brake?0:Math.max(0,Math.min(gas*car.vehicle.acceleration/(1+(payloadRatio(car)||(car.semi?.attached?car.freight?.kg??0:0)/6000))*rpmPull*ratio*inertiaFactor(car.vehicle),
    governor,input.longitudinalGrip??Infinity));
  const coast = moveTowards(car.speed, 0, resistance * dt);
  const creepForce = Math.max(.58, 1.15 + resistance - 9 * Math.max(0, grade * direction));
  const creep = !driven || manual || input.brake || (input.throttle && !input.openRoad) || brake > .08 ? 0
    : Math.min(Math.max(0, AUTOMATIC_CREEP_SPEED - coast * direction), creepForce * dt);
  const driveDelta = direction * coupling * Math.max(power * dt, creep);
  return moveTowards(coast + driveDelta - 9.81 * grade * dt, 0,
    Math.min(brakeDemand(car,brake,input.datGrip?.truck), input.longitudinalGrip ?? Infinity) * dt);
}

function updateSteering(car, input, dt) {
  const steering = Number(input.right ?? false) - Number(input.left ?? false);
  if (!steering && !input.touchSteering && input.steeringReturn === false) {
    car.steerRate = 0;
    return;
  }
  const grip=input.datGrip??input.yardGrip;
  const tuning=input.progressiveSteering&&grip?roadSteering(car,grip,input):input;
  const target = steering * car.vehicle.steerLimit * (tuning.steeringAngleScale ?? 1);
  const response = tuning.steeringResponse ?? 1;
  if (!input.progressiveSteering || input.analogSteering) {
    car.steerRate = 0;
    car.steer = moveTowards(car.steer, target, dt * 2.65 * response);
    return;
  }
  const gap = target - car.steer;
  const gentle = input.touchSteering || (!steering && input.mobileControls);
  const acceleration = (steering ? (gentle ? 1.15 : 1.55) : gentle ? 1.65 : 2.75) * response;
  const maxRate = (steering ? (gentle ? .44 : .57) : gentle ? .60 : 1.10) * response;
  const goalRate = Math.sign(gap) * Math.min(maxRate, Math.sqrt(2 * acceleration * Math.abs(gap)));
  // A high-speed direction change returns to neutral before the new input
  // ramps up. Do not carry the return velocity through the centre.
  if (car.steerRate * gap <= 0 || (grip && car.steer===0)) car.steerRate = 0;
  car.steerRate = moveTowards(car.steerRate, goalRate, dt * acceleration);
  car.steer = moveTowards(car.steer, target, Math.abs(car.steerRate) * dt);
}

function moveVehicle(car, input, dt) {
  if (car.done) return;
  if (car.started) car.elapsed += dt;
  const { wheelbase } = car.vehicle;
  updateSteering(car, input, dt);
  const driveDirection = Number(car.gear === 'D') - Number(car.gear === 'R');
  const frontAxle = worldPoint(car, 0, -wheelbase);
  const heightAt = car.course.heightAt ?? ((x, z) => roadHeight(car.course, x, z));
  const grade = (heightAt(frontAxle.x, frontAxle.z) - heightAt(car.x, car.z)) / wheelbase;
  const coastingSpeed = moveTowards(car.speed, 0, 0.65 * dt) - grade * 9.81 * dt;
  const manual = isManual(car.vehicle) ? manualPower(car, input, dt, grade, coastingSpeed) : null;
  const targetSpeed = input.brake || input.handbrake || car.gear === 'P' ? 0
    : manual ? manual.speed : (car.gear === 'N' || !car.engineOn) ? coastingSpeed
    : driveDirection * (driveDirection < 0 ? input.reverseSpeed ?? (input.openRoad && input.throttle ? ROAD_REVERSE_SPEED : AUTOMATIC_CREEP_SPEED)
      : input.throttle ? input.driveSpeed ?? car.course.driveSpeed ?? 4.2 : AUTOMATIC_CREEP_SPEED)
        - grade * (input.throttle ? 5 : 11);
  const acceleration = input.brake || input.handbrake ? 7.8 : manual?.acceleration
    ?? (input.throttle && driveDirection > 0 ? car.vehicle.acceleration : 2.65);
  const gearDirection = driveDirection || Number(Boolean(manual) && car.gear !== 'N');
  const curvature = Math.tan(car.steer) / wheelbase;
  const contact=input.datGrip??input.yardGrip;
  const grip=contact&&contact.friction*9.81;
  if (grip) {
    const lateralDemand = car.speed ** 2 * Math.abs(curvature);
    const demand = input.handbrake ? 9 : brakeDemand(car,input.pedalPressure?.brake??Number(!!input.brake),contact.truck);
    car.slip = Math.min(1, Math.abs(car.speed) / 4)
      * Math.max(0, Math.min(1, (Math.hypot(lateralDemand, demand) / grip - .95) * 2));
    // Leave some grip for a driver who presses the brake while already in a bend.
    const lateralLoad = Math.min(grip * .86, lateralDemand);
    const longitudinalGrip=roadBrakes(car,demand,grip,lateralLoad,dt,input.handbrake);
    input={...input,longitudinalGrip};
    const slipTarget=car.absActive?Math.min(.18,.08+.16*(1-car.absPressure)):0;
    car.brakingSlip=slipTarget+((car.brakingSlip??0)-slipTarget)*Math.exp(-dt*24);
  }
  const speedBefore = car.speed;
  car.speed = input.pedalPressure
    ? speedWithPedalPressure(car, input, dt, grade, gearDirection, manual)
    : moveTowards(car.speed, targetSpeed, dt * Math.min(acceleration*(input.throttle&&!input.brake&&!input.handbrake?inertiaFactor(car.vehicle):1),input.longitudinalGrip??Infinity));

  const previousForce = car.lateralAcceleration ?? 0;
  if (grip) car.lateralAcceleration = 0;
  const distance = car.speed * dt;
  if (!distance) {
    if(input.yardGrip&&!input.datGrip)updateDatBody(car,contact,speedBefore,dt);
    if (car.examBounds && car.started) scoreContacts(car);
    return;
  }
  const longitudinal = grip ? Math.min(grip, Math.abs(car.speed - speedBefore) / dt) : 0;
  const tyreLoad=grip&&car.absActive?Math.min(input.longitudinalGrip,longitudinal):longitudinal;
  const lateralLimit = grip ? Math.sqrt(Math.max(0,grip ** 2 - tyreLoad ** 2)) : Infinity;
  if (grip) car.lateralAcceleration = cornerForce(previousForce, car.speed ** 2 * curvature,
    lateralLimit, car.speed, contact, dt);
  if(input.yardGrip&&!input.datGrip)updateDatBody(car,contact,speedBefore,dt);
  const curved = grip ? car.lateralAcceleration / car.speed ** 2 : curvature;
  const turn = -distance * curved;
  const next = {
    x: car.x - Math.sin(car.yaw + turn / 2) * distance,
    z: car.z - Math.cos(car.yaw + turn / 2) * distance,
    yaw: Math.atan2(Math.sin(car.yaw + turn), Math.cos(car.yaw + turn)),
  };
  const bounds = car.examBounds || BOUNDS;
  const hitsFence = bodyCorners(next, car.vehicle.body).some(({ x, z }) =>
    x < bounds.left || x > bounds.right || z < bounds.top || z > bounds.bottom);

  if (hitsFence) {
    car.speed = 0;
    car.notice = 'Đã tới mép sân. Dừng và đổi hướng.';
    return true;
  }

  if (car.course.finish) recordTrackProgress(car, next);
  Object.assign(car, next);
  car.travel += distance;
  if (distance < 0) car.reversed = true;
  if (car.reversed && car.course.id === 'ghep-doc' && Math.abs(car.x - car.course.focus.x) < 0.7
    && Math.abs(car.yaw) < 0.04 && car.z > -3) car.turned = true;
  if (car.reversed && car.course.turn && car.yaw >= car.course.turnYaw - 0.014) car.reverseStage = 1;
  if (car.notice.startsWith('Đã tới')) car.notice = '';
  scoreContacts(car);
}

export function advance(car, input, dt, clockTime) {
  if (car.done) return;
  const hitBoundary = moveVehicle(car, input, dt);
  if (!car.examBounds && !car.course.stop && isManual(car.vehicle) && car.started
    && car.gear === 'N' && input.handbrake && Math.abs(car.speed) <= 0.025 && readyToFinish(car)) {
    car.done = true;
    car.speed = 0;
  }
  if (!car.stopAssessment || !car.started) return hitBoundary;

  const front = worldPoint(car, 0, car.vehicle.body.front);
  front.x += Math.abs(Math.cos(car.yaw)) * car.vehicle.body.halfWidth;
  assessStop(car.stopAssessment, car.course, {
    front,
    rear: worldPoint(car, 0, car.vehicle.body.rear),
    axleX: car.x,
    stopped: Math.abs(car.speed) <= 0.025 && (input.brake || car.speed === 0),
    time: clockTime ?? car.elapsed,
  });
  if (!car.examBounds && (car.stopAssessment.complete || car.stopAssessment.failed)) {
    car.done = true;
    car.speed = 0;
  }
  return hitBoundary;
}

function recordTrackProgress(car, next) {
  const { zone } = car.course;
  car.vehicle.rightTires.forEach((tire, i) => {
    const before = worldPoint(car, tire.x, tire.z);
    const after = worldPoint(next, tire.x, tire.z);
    const inStrip = after.z >= zone.top && after.z <= zone.bottom;
    const pass = car.trackPasses[i];

    if (after.x < zone.left) car.trackPasses[i] = 'ready';
    else if (before.x < zone.left) car.trackPasses[i] = inStrip ? 'tracking' : 'missed';
    else if (pass === 'tracking' && !inStrip) car.trackPasses[i] = 'missed';
    else if (pass === 'tracking' && after.x >= zone.right) car.trackPasses[i] = 'passed';
    else if (pass === 'passed' && after.x < zone.right) car.trackPasses[i] = inStrip ? 'tracking' : 'missed';
  });
}

export function lessonStep(car) {
  if (car.examBounds) return 0;
  if (car.stopAssessment) {
    if (car.stopAssessment.complete) return 3;
    if (car.stopAssessment.resolved) return 2;
    return Number(worldPoint(car, 0, car.vehicle.body.front).x >= car.course.stop.judgeFrom);
  }
  if (car.done || readyToFinish(car)) return 3;
  if (car.course.finish) {
    if (car.trackPasses[1] === 'passed') return 2;
    return Number(car.trackPasses.some(pass => pass === 'tracking' || pass === 'passed'));
  }
  if (car.turned || car.reverseStage) return 2;
  if (car.x >= car.course.staging.x - 0.45 || car.reversed) return 1;
  return 0;
}

export function score(car) {
  if (car.stopAssessment) {
    return Math.max(0, 100 - car.stalls * PENALTY - car.stopAssessment.events.reduce((sum, event) => sum + (event.points ?? 0), 0));
  }
  return Math.max(0, 100 - PENALTY * (car.faults.length + car.stalls));
}
