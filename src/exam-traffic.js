import { INTERSECTION_CENTER, intersectionStopDistance, locationOnPath, pathPoint, pointDistance, SPEED_TEST_THRESHOLD, toLocal, toLocalYaw, toWorld } from './exam-layout.js';
import { advanceExam, advanceExamClock, examSignal, newExam, startExam } from './driving-exam.js';
import { courseForVehicle } from './courses.js';
import { shift, worldPoint } from './driving.js';
import { DEFAULT_VEHICLE, VEHICLES } from './vehicles.js';
import { CLUTCH_SHIFT_POINT, isManual } from './manual-driving.js';

const CAR_BOTS = [
  { ...DEFAULT_VEHICLE, id: 'bot-copper', label: 'Xe 01', paint: '#ae6340', roof: '#ae6340' },
  { ...DEFAULT_VEHICLE, id: 'bot-cream', label: 'Xe 02', paint: '#e5d5af', roof: '#e5d5af' },
];

const truck = VEHICLES.find(vehicle => vehicle.licence === 'C1');
const TRUCK_BOTS = [
  { ...truck, id: 'bot-truck-copper', label: 'Xe tải 01', paint: '#b97042', roof: '#9c5d38' },
  { ...truck, id: 'bot-truck-teal', label: 'Xe tải 02', paint: '#497d79', roof: '#386660' },
];

export function botVehicles(profile) {
  return profile?.id === 'C1' ? TRUCK_BOTS : CAR_BOTS;
}

const START_INTERVAL = 20;
const MIN_LESSON_GAP = 2;
const MAX_FOLLOW_WAIT = 45;
const MAX_SECTION_WAIT = 90;
const WAIT_FOR_LESSON = 'Chờ xe trước cách 2 bài';
const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
const stopAt = (speed, distance) => distance <= Math.max(0.035, speed * speed / 15.6 + 0.015);
const parkedCourse = stage => stage.course?.parkYaw != null;

export function newExamTraffic(intersection, profile) {
  return botVehicles(profile).map((vehicle, index) => {
    const exam = newExam({ vehicle, intersection, parkingBay: index + 2, bot: true });
    exam.hazardAt = -1;
    return { exam, index, time: 0, routeIndex: 0, parkingStep: 'approach', wait: 0,
      signal: null, visible: false, holding: null, finishedAt: null, releasedAt: null };
  });
}

function steerTo(car, target, reverse = false) {
  const dx = target.x - car.x;
  const dz = target.z - car.z;
  const heading = Math.atan2(-dx, -dz);
  const error = wrap(heading - car.yaw - (reverse ? Math.PI : 0));
  const steering = (reverse ? 1 : -1) * Math.atan(2 * car.vehicle.wheelbase * Math.sin(error) / Math.max(0.7, Math.hypot(dx, dz)));
  return { right: Math.min(1, Math.max(0, steering / car.vehicle.steerLimit)), left: Math.min(1, Math.max(0, -steering / car.vehicle.steerLimit)) };
}

function selectGear(car, gear, input) {
  if (car.gear === gear) return true;
  if (isManual(car.vehicle)) {
    input.clutch = 1;
    if (car.clutch < CLUTCH_SHIFT_POINT) return false;
  }
  shift(car, gear);
  return car.gear === gear;
}

function manualInput(exam, stage, input) {
  const { car, profile, stage: state } = exam;
  // Use the clutch at a stop or hold it in the bite range while reversing slowly.
  input.clutch ??= input.brake ? 1 : input.throttle ? 0 : 0.28;
  if (parkedCourse(stage)) return;
  if (stage.kind === 'speed') {
    const at = state.progress;
    const gear = at >= 9 && at < 25 && state.usedLowGear ? profile.upperGear : profile.lowerGear;
    if (car.gear !== gear) {
      input.throttle = false;
      if (at >= 25 && car.speed * 3.6 >= SPEED_TEST_THRESHOLD) {
        input.clutch = 1;
        input.brake = true;
      } else selectGear(car, gear, input);
    }
  } else if (car.gear !== '1') {
    input.throttle = false;
    selectGear(car, '1', input);
  }
}

function parkingInput(bot, stage, local, input) {
  const { car } = bot.exam;
  const { frame } = stage;
  const { course } = car;
  const approachZ = course.staging.z;
  const returnThroughEntry = stage.returnThroughEntry;
  const yaw = wrap(toLocalYaw(frame, car.yaw));
  const aligned = Math.abs(car.speed) < 0.025;
  const steer = (x, z, reverse) => Object.assign(input, steerTo({ ...car, ...local, yaw }, { x, z }, reverse));
  const turn = (direction, target, next) => {
    input[direction] = true;
    const turningTowardLargerYaw = direction === (car.gear === 'R' ? 'right' : 'left');
    input.brake = turningTowardLargerYaw ? yaw > target : yaw < target;
    if (input.brake && aligned) bot.parkingStep = next;
  };
  input.throttle = false;
  switch (bot.parkingStep) {
    case 'approach': {
      const target = course.staging.x + (course.turn ? 0 : 0.02);
      const lookAhead = local.x + (returnThroughEntry && local.x < stage.entry + 6 ? 4 : 2);
      const fraction = Math.min(1, Math.max(0, (lookAhead - (target - 14)) / 8));
      const blend = fraction * fraction * (3 - 2 * fraction);
      steer(lookAhead, -5.1 + (approachZ + 5.1) * blend);
      input.throttle = !returnThroughEntry && local.x < target - 15;
      input.brake = stopAt(car.speed, target - local.x);
      if (input.brake && aligned && selectGear(car, 'R', input)) bot.parkingStep = 'reverse-in';
      break;
    }
    case 'reverse-in':
      turn('right', course.turn ? course.turnYaw - .05 : -.012, course.turn ? 'reverse-align' : 'reverse-straight');
      break;
    case 'reverse-align':
      turn('left', -Math.PI / 2 + 0.01, 'depart');
      break;
    case 'reverse-straight': {
      steer(course.focus.x, course.zone.bottom - 0.75, true);
      const parkAt = Math.max(course.zone.bottom - 2.65, course.zone.top - car.vehicle.body.front + .30);
      input.brake = stopAt(car.speed, parkAt - local.z);
      if (input.brake && aligned) bot.parkingStep = 'depart';
      break;
    }
    case 'depart':
      input.brake = true;
      if (selectGear(car, isManual(car.vehicle) ? '1' : 'D', input)) {
        bot.parkingStep = course.turn ? 'depart-turn' : 'depart-straight';
      }
      break;
    case 'depart-turn':
      turn('left', course.turnYaw - 0.011, 'depart-align');
      break;
    case 'depart-straight': {
      const turningRadius = car.vehicle.wheelbase / Math.tan(car.vehicle.steerLimit);
      const frontWheelSweep = Math.hypot(turningRadius + car.vehicle.tireOffset, car.vehicle.wheelbase);
      const turnAt = returnThroughEntry
        ? Math.max(-5.1 + turningRadius, stage.apron.top + frontWheelSweep + .36 * bot.exam.profile.scale)
        : -5.1 + turningRadius;
      steer(course.focus.x, turnAt - 1);
      input.brake = stopAt(car.speed, local.z - turnAt);
      if (input.brake && aligned) bot.parkingStep = 'depart-align';
      break;
    }
    case 'depart-align':
      if (returnThroughEntry) turn('left', Math.PI / 2 - 0.014, 'leave');
      else turn('right', -Math.PI / 2 + 0.014, 'leave');
      break;
    case 'leave':
      steer(local.x + (returnThroughEntry ? -5 : 5), -5.1);
      input.throttle = Math.abs(local.z + 5.1) < 1.2;
      break;
  }
}

export function botInput(bot, stage) {
  const { exam } = bot;
  const { car } = exam;
  const input = { belt: true, throttle: true };
  if (stage.course) {
    const local = toLocal(stage.frame, car.x, car.z);
    if (parkedCourse(stage)) {
      parkingInput(bot, stage, local, input);
      if (stage.frame.mirrored) [input.left, input.right] = [input.right, input.left];
    } else {
      Object.assign(input, steerTo(car, toWorld(stage.frame, local.x + 6, car.course.axis ?? -5.1)));
      if (stage.course.stop && !car.stopAssessment.resolved) {
        const front = worldPoint(car, 0, car.vehicle.body.front);
        const gap = stage.course.stop.x - toLocal(stage.frame, front.x, front.z).x;
        input.throttle = stage.course.stop.type === 'hill' || gap > 3;
        input.brake = stopAt(car.speed, gap - 0.28);
      }
    }
    if (isManual(car.vehicle)) manualInput(exam, stage, input);
    return input;
  }
  const location = locationOnPath(stage, car, exam.stage.progress);
  const next = exam.profile.route[exam.routeIndex + 1];
  const target = pathPoint(stage, Math.min(stage.length + 4, location.at + 2.9));
  if (stage.kind === 'start') target.z += 1.7 * exam.profile.scale * Math.max(0, Math.min(1, (stage.length - location.at) / 8));
  if (next?.course?.finish) {
    const track = courseForVehicle(next.course, car.vehicle);
    const axleLine = toWorld(next.frame, next.entry, track.axis);
    const align = Math.max(0, Math.min(1, 1 - (stage.length - location.at - 3) / 12));
    target.z += (axleLine.z - next.points[0].z) * align;
  }
  Object.assign(input, steerTo(car, target));
  if (next?.apron && stage.length - location.at < 12) {
    input.throttle = false;
    input.brake = car.speed > 2.7;
  }
  if (stage.kind === 'start' && exam.stage.progress < stage.entryAt + 4.8) input.signal = 'left';
  if (stage.pass) input.signal = stage.direction;
  const crossing = stage.pass ? stage : next?.pass ? next : null;
  if (crossing && !(stage.pass && exam.stage.crossedStop) && examSignal(exam, crossing.pass).color !== 'green') {
    const front = worldPoint(car, 0, car.vehicle.body.front);
    const gap = intersectionStopDistance(crossing, front);
    if (gap < 10 && (examSignal(exam, crossing.pass).color === 'red' || gap > car.speed ** 2 / 8 + .5)) {
      input.throttle = gap > 2;
      input.brake = stopAt(car.speed, gap - .26);
    }
  }
  if (stage.kind === 'speed' && exam.stage.progress >= 25.5) {
    input.throttle = false;
    if (!isManual(car.vehicle)) input.brake = car.speed * 3.6 > SPEED_TEST_THRESHOLD - 3;
  }
  if (stage.kind === 'finish') {
    input.signal = 'right';
    const stop = stage.finishAt + car.vehicle.body.rear + (exam.profile.id === 'C1' ? 2 : 2.45);
    input.brake = stopAt(car.speed, stop - exam.stage.progress);
  }
  if (isManual(car.vehicle)) manualInput(exam, stage, input);
  return input;
}

function sectionBefore(exam, predicate) {
  const stage = exam.profile.route[exam.routeIndex];
  const next = exam.profile.route[exam.routeIndex + 1];
  if (predicate(stage)) return stage;
  const distance = Math.max(0, exam.car.speed ** 2 / 15.6) + 8;
  if (next && predicate(next) && pointDistance(exam.car, stage.points.at(-1)) < distance) return next;
  return null;
}

function lessonAt(exam) {
  const { routeIndex, profile: { route } } = exam;
  const stage = route[routeIndex];
  return stage.kind === 'link' ? route[routeIndex - 1].lesson : stage.lesson;
}

function canEnter(lesson, predecessors) {
  return predecessors.every(exam => exam.status === 'running' && lessonAt(exam) >= lesson + MIN_LESSON_GAP);
}

function waitingAtEntry(bot, predecessors) {
  const { exam } = bot;
  const next = exam.profile.route[exam.routeIndex + 1];
  if (!next || next.lesson <= lessonAt(exam) || next.kind === 'link' || canEnter(next.lesson, predecessors)) return false;
  if (bot.holding === WAIT_FOR_LESSON) return true;
  const stage = exam.profile.route[exam.routeIndex];
  const { x, z, angle } = pathPoint(stage, stage.length);
  const front = worldPoint(exam.car, 0, exam.car.vehicle.body.front);
  const gap = (x - front.x) * Math.cos(angle) + (z - front.z) * Math.sin(angle);
  const traveled = locationOnPath(stage, exam.car, exam.stage.progress).at;
  return stage.length - traveled < 12 && stopAt(exam.car.speed, gap - 0.5);
}

function holdReason(bot, others) {
  const { exam } = bot;
  const { car } = exam;
  const stage = exam.profile.route[exam.routeIndex];
  const parking = sectionBefore(exam, parkedCourse);
  const crossing = sectionBefore(exam, item => item.pass);
  const { scale } = exam.profile;
  const crossingCenter = { x: INTERSECTION_CENTER.x * scale, z: INTERSECTION_CENTER.z * scale };
  for (const other of others) {
    const otherStage = other.profile.route[other.routeIndex];
    const otherCar = other.car;
    // A driver already inside a reserved area may clear it before the next vehicle enters.
    if (parking && parking !== stage && otherStage === parking && (parking.site || other.parkingBay === exam.parkingBay)) return 'Chờ ô ghép';
    const crossingOccupied = pointDistance(otherCar, crossingCenter) < 6.5 * scale
      || (otherStage.pass && other.stageStartedAt !== null && other.routeIndex > exam.routeIndex);
    if (crossing && !exam.stage.crossedStop
      && (crossing !== stage || exam.stage.progress < 2)
      && crossingOccupied) return 'Chờ ngã tư';

    const relativeX = otherCar.x - car.x;
    const relativeZ = otherCar.z - car.z;
    const forward = relativeX * -Math.sin(car.yaw) + relativeZ * -Math.cos(car.yaw);
    const sideways = relativeX * Math.cos(car.yaw) - relativeZ * Math.sin(car.yaw);
    const direction = car.gear === 'R' ? -1 : 1;
    const stoppingDistance = car.speed ** 2 / 15.6;
    if (forward * direction > -0.8 && forward * direction < 6.4 * scale + stoppingDistance && Math.abs(sideways) < 2.65 * scale) {
      return 'Giữ khoảng cách';
    }
  }
  return null;
}

export function advanceExamTraffic(traffic, player, dt) {
  if (player.startedAt === null || !['running', 'passed'].includes(player.status)) return;
  const onCourse = player.status === 'running' ? [player] : [];
  const now = onCourse.length ? player.elapsed : player.intersection.now + dt;
  player.intersection.now = now;
  for (const bot of traffic) {
    const { exam } = bot;
    exam.intersection = player.intersection;
    if (exam.status === 'passed' || exam.status === 'failed') {
      bot.finishedAt ??= now;
      if (now - bot.finishedAt > 2) bot.visible = false;
    }
    const others = [...onCourse, ...traffic.filter(other => other !== bot && other.visible).map(other => other.exam)];
    const nearbyCars = others.map(other => other.car);
    const predecessors = [...onCourse, ...traffic.slice(0, bot.index).map(other => other.exam)]
      .filter(ahead => ahead.status === 'ready' || ahead.status === 'running');
    const previousRelease = bot.index === 0 ? 0 : traffic[bot.index - 1].releasedAt;
    if (exam.status === 'ready' && previousRelease !== null && now >= previousRelease + START_INTERVAL
      && canEnter(1, predecessors)
      && others.every(other => pointDistance(other.car, exam.car) > 20)) {
      startExam(exam);
      advanceExamClock(exam, 0, 'left', false);
      if (!isManual(exam.car.vehicle)) shift(exam.car, 'D');
      bot.visible = true;
      bot.releasedAt = now;
    }
    if (exam.status !== 'running') continue;
    const stage = exam.profile.route[exam.routeIndex];
    if (bot.routeIndex !== exam.routeIndex) {
      bot.routeIndex = exam.routeIndex;
      bot.parkingStep = 'approach';
    }
    const queueing = waitingAtEntry(bot, predecessors);
    bot.holding = queueing ? WAIT_FOR_LESSON : holdReason(bot, others);
    if (bot.holding) {
      bot.wait = queueing ? 0 : bot.wait + dt;
      advanceExam(exam, { belt: true, brake: true, clutch: 1, signal: bot.signal }, dt, nearbyCars);
      const timeout = bot.holding === 'Giữ khoảng cách' ? MAX_FOLLOW_WAIT : MAX_SECTION_WAIT;
      if (exam.profile.id === 'B' && bot.wait >= timeout) {
        exam.status = 'withdrawn';
        bot.visible = false;
      }
    } else {
      bot.wait = 0;
      bot.time += dt;
      advanceExamClock(exam, bot.time * 1000, undefined, false);
      const input = botInput(bot, stage);
      bot.signal = input.signal;
      // Parking scripted traffic uses walking pace while reversing without throttle.
      advanceExam(exam, { ...input, reverseSpeed: input.throttle ? 2.35 : .65 }, dt, nearbyCars);
    }
  }
}

export function trafficSnapshot(traffic) {
  return traffic.map(bot => ({
    id: bot.exam.car.vehicle.id, label: bot.exam.car.vehicle.label, paint: bot.exam.car.vehicle.paint,
    x: bot.exam.car.x, z: bot.exam.car.z, visible: bot.visible, status: bot.exam.status,
    score: bot.exam.score,
    failure: bot.exam.status === 'failed' ? bot.exam.journal.at(-1)?.label : null,
    holding: bot.holding, lesson: lessonAt(bot.exam), bay: bot.exam.parkingBay,
  }));
}

