import { advance, automaticGear, carFootprint, newSession, overlapsFootprint, parkingPosition, PENALTY, worldPoint } from './driving.js';
import { examProfile, examStartPose, EXAM_ROUTE, intersectionStopDistance, locationOnPath, pathPoint, ROAD_HALF_WIDTH, SPEED_TEST_THRESHOLD, toLocal, toLocalYaw, toWorld, toWorldYaw } from './exam-layout.js';
import { courseForVehicle } from './courses.js';
import { newStopAssessment, STOP_TOLERANCE } from './stop-assessment.js';
import { isOnEdgeLine, isOnKerb, yardObstacle } from './yard-obstacles.js';
import { isManual, manualRpm, updateClutch } from './manual-driving.js';

export { EXAM_BOUNDS, EXAM_COURSES } from './exam-layout.js';
export const EXAM_SECONDS = 18 * 60;
export const PASS_SCORE = 80;
export const PASS_MESSAGE = 'Bạn đã thi đạt nội dung sát hạch lái xe trong hình.';
export const FAIL_MESSAGE = 'Bạn đã thi trượt phần thi lái xe trong hình. Bạn cần luyện tập thêm nhé.';
const WRONG_ORDER = 'Bạn đã đi sai trình tự bài thi';
const LOCAL_BOUNDS = { left: -1000, right: 1000, top: -1000, bottom: 1000 };
const STAGE_SECONDS = 120;
const ENTRY_TOLERANCE = 0.15;
const TIMED_STAGES = new Set(['corners', 'curves', 'speed']);
const SIGNAL_SECONDS = 15;
const AMBER_SECONDS = 3;
const B_ACCELERATION_SPEED = 32 / 3.6;
const stageTitle = (exam, stage = exam.profile.route[exam.routeIndex]) =>
  stage.pass ? 'Ngã tư đèn tín hiệu · Lượt ' + stage.pass : exam.profile.courses[stage.lesson - 1].title;
const active = exam => exam.profile.route[exam.routeIndex];

function drivingCourse(exam, stage) {
  if (stage.course) return stage.bays?.[exam.parkingBay - 1] ?? stage.bays?.[0] ?? stage.course;
  return { id: exam.profile.courses[stage.lesson - 1].id, title: stageTitle(exam, stage), lines: [],
    driveSpeed: stage.kind === 'speed' ? (exam.profile.id === 'B' ? B_ACCELERATION_SPEED : 7.2) : 4.2,
    focus: stage.points.at(-1) };
}

export function newExam({ random = Math.random, vehicle, intersection = { now: 0 }, parkingBay = 1, bot = false } = {}) {
  const profile = examProfile(vehicle, parkingBay);
  const exam = { profile, parkingBay };
  const stage = profile.route[0];
  const car = newSession({ ...drivingCourse(exam, stage), start: examStartPose(profile) }, profile.bounds, vehicle);
  const hazardLinks = profile.route.flatMap((part, index) => part.hazard ? [index] : []);
  return {
    ...exam, car, intersection, bot, status: 'ready', startedAt: null, elapsed: 0, routeIndex: 0, stageStartedAt: null,
    score: 100, journal: [], events: [], nextTotalPenalty: profile.duration + 3, overtimeAnnounced: false,
    rpm: car.vehicle.motor === 'electric' ? null : 800, overRevving: false, speedingTime: 0, sustainedThrottle: 0, recordedStalls: 0,
    stage: stageState(), hazardAt: hazardLinks[Math.floor(random() * hazardLinks.length)], hazard: null,
  };
}

function stageState() {
  return { progress: 0, received: false, stoppedInside: false, lineCursor: 0, stopCursor: 0, wheelContact: null,
    nextPenalty: null, lightCheckedAt: null, greenTime: 0, delayed: false, positioned: false, crossedStop: false,
    signalChecked: false, signalCanceled: false, accelerated: false, slowed: false, usedLowGear: false, autoGear: 1 };
}

function announce(exam, kind, message, audio = kind) {
  exam.events.push({ kind, message, audio });
}

export function startExam(exam) {
  if (exam.status !== 'ready') return;
  exam.status = 'running';
}

function finishExam(exam, status) {
  exam.status = status;
  exam.car.done = true;
  exam.car.speed = 0;
  announce(exam, status, status === 'passed' ? PASS_MESSAGE : FAIL_MESSAGE);
}

function addFault(exam, label, points, audio, position, time = exam.elapsed) {
  if (exam.status !== 'running') return;
  exam.journal.push({ course: stageTitle(exam), label, points, time, position });
  exam.score -= points;
  announce(exam, 'fault', points ? label + '. Trừ ' + points + ' điểm.' : label + '.', audio);
  if (!points || exam.score < PASS_SCORE) {
    exam.elapsed = time;
    finishExam(exam, 'failed');
  }
}

function wrongOrder(exam) {
  addFault(exam, WRONG_ORDER, 0, 'wrong-order');
}

export function advanceExamClock(exam, now, signal, updateIntersection = true) {
  if (exam.status !== 'running') return;
  if (exam.startedAt === null) {
    if (signal !== 'left') return;
    exam.startedAt = now;
    announce(exam, 'start', 'Được phép xuất phát');
  }
  exam.elapsed = Math.max(exam.elapsed, (now - exam.startedAt) / 1000);
  if (updateIntersection) exam.intersection.now = exam.elapsed;
  if (exam.elapsed >= exam.profile.duration && !exam.overtimeAnnounced) {
    exam.overtimeAnnounced = true;
    announce(exam, 'warning', 'Đã quá thời gian toàn lượt.', 'overtime-start');
  }
  while (exam.status === 'running') {
    const stageDue = exam.stage.nextPenalty ?? Infinity;
    if (Math.min(stageDue, exam.nextTotalPenalty) > exam.elapsed) break;
    if (stageDue <= exam.nextTotalPenalty) {
      exam.stage.nextPenalty += STAGE_SECONDS;
      addFault(exam, 'Quá thời gian bài', 5, 'stage-time', undefined, stageDue);
    } else {
      const time = exam.nextTotalPenalty;
      exam.nextTotalPenalty += 3;
      addFault(exam, 'Quá thời gian toàn lượt', 1, 'exam-time', undefined, time);
    }
  }
}

function receive(exam) {
  if (exam.stage.received || exam.status !== 'running') return;
  exam.stage.received = true;
  announce(exam, 'received', 'Đã nhận bài');
}

function exitStage(exam) {
  if (exam.status !== 'running') return;
  if (exam.routeIndex === exam.profile.route.length - 1) {
    finishExam(exam, 'passed');
    return;
  }
  const previous = active(exam);
  exam.routeIndex++;
  const stage = active(exam);
  const course = courseForVehicle(drivingCourse(exam, stage), exam.car.vehicle);
  Object.assign(exam.car, { course, faults: [], reversed: false, turned: false, reverseStage: 0,
    trackPasses: ['ready', 'ready'], stopAssessment: newStopAssessment(course) });
  exam.car.overlap.clear();
  exam.stageStartedAt = null;
  exam.stage = stageState();
  if (stage.kind === 'link' && stage.lesson !== previous.lesson) {
    announce(exam, 'route', 'Đi theo đường nối đến bài ' + stage.lesson, 'silent');
  }
}

function enter(exam, stage) {
  exam.stageStartedAt = exam.elapsed;
  if (TIMED_STAGES.has(stage.kind) || (stage.kind === 'course' && !stage.course.stop && !stage.course.finish)) {
    exam.stage.nextPenalty = exam.elapsed + STAGE_SECONDS;
  }
  if (stage.kind === 'intersection') exam.stage.lightCheckedAt = exam.elapsed;
  if (stage.kind !== 'link' && stage.kind !== 'corners' && stage.kind !== 'start') {
    const id = stage.pass ? 'nga-tu' : exam.profile.courses[stage.lesson - 1].id;
    announce(exam, 'entry', 'Bài thi tiếp theo · ' + stageTitle(exam, stage), 'entry-' + id);
  }
}

function gatePosition(stage, at, position) {
  const gate = pathPoint(stage, at);
  const dx = position.x - gate.x;
  const dz = position.z - gate.z;
  return { along: dx * Math.cos(gate.angle) + dz * Math.sin(gate.angle),
    across: -dx * Math.sin(gate.angle) + dz * Math.cos(gate.angle) };
}

function touchesEntry(exam, stage, at) {
  const { car } = exam;
  return car.vehicle.tires.some(tire => {
    const wheel = worldPoint(car, tire.x, tire.z);
    const { along, across } = gatePosition(stage, at, wheel);
    if (along < -ENTRY_TOLERANCE) return false;
    if (!stage.apron) return Math.abs(across) <= ROAD_HALF_WIDTH * exam.profile.scale;
    const { z } = toLocal(stage.frame, wheel.x, wheel.z);
    return z >= stage.apron.top && z <= stage.apron.bottom;
  });
}

function advanceLocal(exam, stage, input, dt) {
  const { car } = exam;
  const { frame } = stage;
  const { course } = car;
  const side = frame.mirrored ? -1 : 1;
  const before = toLocal(frame, car.x, car.z);
  Object.assign(car, before, {
    yaw: toLocalYaw(frame, car.yaw), steer: car.steer * side, steerRate: car.steerRate * side,
    examBounds: LOCAL_BOUNDS,
  });
  const localInput = frame.mirrored ? { ...input, left: input.right, right: input.left } : input;
  const hitBoundary = advance(car, localInput, dt, exam.elapsed);
  const rear = worldPoint(car, 0, car.vehicle.body.rear);
  const front = stage.returnThroughEntry && worldPoint(car, 0, car.vehicle.body.front);
  const parking = !course.stop && !course.finish && Math.abs(car.speed) <= 0.04 ? parkingPosition(car) : null;
  const local = { x: car.x, z: car.z };
  Object.assign(car, toWorld(frame, car.x, car.z), {
    yaw: toWorldYaw(frame, car.yaw), steer: car.steer * side, steerRate: car.steerRate * side,
    examBounds: exam.profile.bounds,
  });
  return { rear, front, parking, local, before, hitBoundary };
}

function existingStage(exam, stage, input, dt, nearbyCars) {
  const { car, stage: state } = exam;
  const { frame } = stage;
  const { course } = car;
  const { rear, front, parking, local, before, hitBoundary } = advanceLocal(exam, stage, input, dt);
  if (!checkDrivingFaults(exam, stage, input, dt, nearbyCars, hitBoundary)) return;
  if (exam.stageStartedAt === null) {
    if (touchesEntry(exam, stage, 0)) enter(exam, stage);
    else if (local.x > stage.entry + 3) wrongOrder(exam);
    else return;
  }
  for (; state.lineCursor < car.faults.length && exam.status === 'running'; state.lineCursor++) {
    const contact = car.faults[state.lineCursor];
    addFault(exam, contact.heldOnLine ? 'Đè vạch quá 5 giây' : 'Bánh xe cán vạch · ' + contact.label,
      PENALTY, contact.heldOnLine ? 'held-line' : 'line', toWorld(frame, contact.x, contact.z));
  }
  if (course.stop) {
    const { events } = car.stopAssessment;
    for (; state.stopCursor < events.length && exam.status === 'running'; state.stopCursor++) {
      const event = events[state.stopCursor];
      if (event.kind === 'received') receive(exam);
      else addFault(exam, event.label, event.points, event.audio, toWorld(frame, event.x, event.z));
    }
  }
  if (parking === 'inside') state.stoppedInside = true;
  if (parking === 'correct') {
    state.stoppedInside = true;
    receive(exam);
  }
  if (exam.status !== 'running') return;
  const laneEdge = ROAD_HALF_WIDTH * exam.profile.scale;
  const top = Math.min(-5.1 - laneEdge, course.zone.top - 1.3);
  const bottom = Math.max(-5.1 + laneEdge, course.zone.bottom + 1.3);
  if (local.x < stage.entry - 5 || local.z < top || local.z > bottom) {
    wrongOrder(exam);
    return;
  }
  if (stage.returnThroughEntry) {
    if (local.x >= before.x || Math.max(front.x, rear.x) > stage.entry) return;
    if (rear.z < stage.apron.top || rear.z > stage.apron.bottom) {
      wrongOrder(exam);
      return;
    }
  } else {
    if (rear.x < stage.exit) return;
    if (rear.z < (course.stop ? course.zone.top : -5.1 - laneEdge)
      || rear.z > (course.stop ? course.zone.bottom : -5.1 + laneEdge)) {
      wrongOrder(exam);
      return;
    }
  }

  if (course.finish && !car.trackPasses.every(pass => pass === 'passed')) {
    addFault(exam, 'Chưa đưa cả hai bánh phải qua vệt', 0, 'missed-track');
  } else if (!course.stop && !course.finish && !state.received) {
    addFault(exam, state.stoppedInside ? 'Ghép xe chưa đúng vị trí' : 'Rời bài khi chưa ghép xe vào ô',
      state.stoppedInside ? 5 : 0, state.stoppedInside ? 'wrong-park' : 'missed-park');
  }
  exitStage(exam);
}

export function examSignal(exam, pass) {
  const elapsed = exam.intersection.now;
  const northSouth = EXAM_ROUTE.find(stage => stage.pass === pass)?.northSouth ?? true;
  const evenPhase = Math.floor(elapsed / SIGNAL_SECONDS) % 2 === 0;
  const remaining = SIGNAL_SECONDS - elapsed % SIGNAL_SECONDS;
  const red = northSouth === evenPhase;
  const color = red ? 'red' : remaining <= AMBER_SECONDS ? 'amber' : 'green';
  return { color, seconds: Math.ceil(color === 'green' ? remaining - AMBER_SECONDS : remaining) };
}

function checkIntersection(exam, stage, input) {
  const { car, stage: state, elapsed } = exam;
  const front = worldPoint(car, 0, car.vehicle.body.front);
  const along = -intersectionStopDistance(stage, front);
  const { color } = examSignal(exam, stage.pass);
  const interval = elapsed - state.lightCheckedAt;
  state.lightCheckedAt = elapsed;
  if (color === 'green' || state.crossedStop) state.greenTime += interval;
  if (color === 'red' && !state.crossedStop) {
    if (along > 0.6) {
      state.crossedStop = true;
      const points = exam.profile.redLightPenalty;
      addFault(exam, 'Vượt đèn đỏ', points, points ? 'red-light-c1' : 'red-light');
    }
    else if (!state.positioned && Math.abs(car.speed) <= 0.025 && along >= -3) {
      state.positioned = true;
      if (along < -STOP_TOLERANCE || along > 0.015) {
        addFault(exam, along > 0 ? 'Dừng xe quá vị trí' : 'Dừng xe chưa đúng vị trí', 5,
          along > 0 ? 'stop-overrun' : 'stop-early');
      }
    }
  }
  if (exam.status !== 'running') return;
  if (state.greenTime > 30) addFault(exam, 'Quá 30 giây chưa qua ngã tư', 0, 'intersection-time');
  else if (!state.delayed && state.greenTime > 20) {
    state.delayed = true;
    addFault(exam, 'Quá 20 giây chưa qua ngã tư', 5, 'intersection-delay');
  }
  if (color !== 'red' && along > 0) state.crossedStop = true;
  if (stage.direction && !state.signalChecked && state.crossedStop && state.progress >= stage.stopAt) {
    state.signalChecked = true;
    const direction = stage.direction === 'left' ? 'trái' : 'phải';
    if (input.signal !== stage.direction || input.hazards) {
      addFault(exam, 'Chưa bật xi nhan ' + direction + ' khi rẽ ' + direction + ' qua ngã tư', 5, 'wrong-signal');
    }
  }
}

function checkHazard(exam, state, input) {
  if (!exam.hazard && exam.routeIndex === exam.hazardAt && state.progress > 9) {
    exam.hazard = { at: exam.elapsed, stopped: false, activated: false, finished: false };
    announce(exam, 'hazard', 'Nguy hiểm · Phanh dừng và bật đèn cảnh báo (H)', 'hazard');
  }
  const hazard = exam.hazard;
  if (!hazard || hazard.finished) return;
  const time = exam.elapsed - hazard.at;
  const stopped = Math.abs(exam.car.speed) <= 0.025;
  if (!hazard.stopped && (stopped || time > 3)) {
    hazard.stopped = true;
    if (time > 3) addFault(exam, 'Không dừng xe trong 3 giây', 10, 'hazard-brake');
  }
  if (!hazard.activated && (input.hazards || time > 5)) {
    hazard.activated = true;
    if (time > 5) addFault(exam, 'Không bật đèn cảnh báo trong 5 giây', 10, 'hazard-on');
  }
  if (time >= 6 && !hazard.cleared) {
    hazard.cleared = true;
    announce(exam, 'hazard-clear', 'Hết nguy hiểm · Tắt đèn cảnh báo trước khi đi', 'hazard-clear');
  }
  if (hazard.cleared && !stopped) {
    hazard.finished = true;
    if (input.hazards) addFault(exam, 'Chưa tắt đèn cảnh báo khi đi tiếp', 10, 'hazard-off');
  }
}

function pathStage(exam, stage, input, dt, nearbyCars) {
  const { car, stage: state, elapsed, profile } = exam;
  const laneWidth = ROAD_HALF_WIDTH * profile.scale;
  const hitBoundary = advance(car, input, dt, elapsed);
  if (!checkDrivingFaults(exam, stage, input, dt, nearbyCars, hitBoundary)) return;
  const location = locationOnPath(stage, car, state.progress);
  if (location.distance < laneWidth + 2 && location.at <= state.progress + 6) {
    state.progress = Math.max(state.progress, location.at);
  }
  if (exam.stageStartedAt === null) {
    if (stage.kind === 'start' || stage.kind === 'link' || stage.kind === 'corners'
      || touchesEntry(exam, stage, stage.entryAt ?? 0)) enter(exam, stage);
    else if (state.progress > 7) wrongOrder(exam);
  }
  if (location.distance > laneWidth + 3 && state.progress < stage.length - 2) {
    if (location.distance > laneWidth + 5 || stage.kind === 'intersection') {
      wrongOrder(exam);
    }
  }
  checkHazard(exam, state, input);
  if (exam.status !== 'running' || exam.stageStartedAt === null) return;

  if (['curves', 'corners'].includes(stage.kind)) {
    const wheelOnEdge = car.vehicle.tires.some(tire => isOnEdgeLine(worldPoint(car, tire.x, tire.z)));
    if (wheelOnEdge && state.progress > 4 && state.progress < stage.length - 4) {
      if (state.wheelContact === null || elapsed - state.wheelContact >= 5) {
        const held = state.wheelContact !== null;
        state.wheelContact = elapsed;
        addFault(exam, held ? 'Đè vạch quá 5 giây' : 'Bánh xe cán vạch giới hạn', 5,
          held ? 'held-line' : 'line', { x: car.x, z: car.z });
      }
    } else state.wheelContact = null;
  }

  if (stage.kind === 'intersection') checkIntersection(exam, stage, input);
  if (stage.kind === 'start') {
    if (!state.signalChecked && touchesEntry(exam, stage, stage.entryAt)) {
      state.signalChecked = true;
      if (!input.belt) addFault(exam, 'Chưa thắt dây an toàn', 5, 'belt');
      if (input.signal !== 'left') addFault(exam, 'Chưa bật xi nhan trái khi xuất phát', 5, 'wrong-signal');
    }
    if (!state.signalChecked && elapsed > 30) addFault(exam, 'Quá 30 giây chưa xuất phát', 0, 'start-time');
    else if (!state.signalChecked && elapsed > 20 && !state.delayed) {
      state.delayed = true;
      addFault(exam, 'Quá 20 giây chưa xuất phát', 5, 'start-delay');
    }
    if (state.signalChecked && !state.signalCanceled && state.progress > stage.entryAt + 5) {
      state.signalCanceled = true;
      if (input.signal === 'left') addFault(exam, 'Chưa tắt xi nhan sau khi xuất phát', 5, 'signal-off');
    }
  }
  if (stage.kind === 'speed') {
    const speed = car.speed * 3.6;
    if (isManual(car.vehicle)) {
      const engaged = car.engineOn && car.clutch < 0.3;
      if (state.progress < 25 && engaged && car.gear === profile.lowerGear) state.usedLowGear = true;
      if (state.progress < 25 && state.usedLowGear && engaged && car.gear === profile.upperGear && speed > SPEED_TEST_THRESHOLD) state.accelerated = true;
      if (state.progress >= 25 && engaged && car.gear === profile.lowerGear && speed < SPEED_TEST_THRESHOLD) state.slowed = true;
    } else {
      state.autoGear = automaticGear(speed, state.autoGear, SPEED_TEST_THRESHOLD, SPEED_TEST_THRESHOLD);
      if (state.progress < 25 && state.autoGear === 2) state.accelerated = true;
      if (state.progress >= 25 && state.autoGear === 1) state.slowed = true;
    }
  }
  if (stage.kind === 'finish') {
    if (!state.crossedStop && gatePosition(stage, stage.finishAt, worldPoint(car, 0, car.vehicle.body.rear)).along >= 0) {
      state.crossedStop = true;
      if (input.signal !== 'right') addFault(exam, 'Chưa bật xi nhan phải khi kết thúc', 5, 'wrong-signal');
    }
    if (state.crossedStop && Math.abs(car.speed) < 0.025) {
      receive(exam);
      exitStage(exam);
    } else if (gatePosition(stage, stage.length, car).along > 1) {
      addFault(exam, 'Chưa dừng xe sau vạch kết thúc', 0, 'finish-missed');
    }
    return;
  }
  const handoff = stage.kind === 'link' || stage.kind === 'corners';
  if (state.progress < stage.length - (handoff ? 4.5 : 2)) return;
  const exit = gatePosition(stage, stage.length, worldPoint(car, 0, handoff ? -car.vehicle.wheelbase : car.vehicle.body.rear));
  if (exit.along < -0.08) return;
  if (Math.abs(exit.across) > laneWidth) wrongOrder(exam);
  if (stage.kind === 'intersection' && !state.crossedStop) wrongOrder(exam);
  if (stage.kind === 'speed' && (!state.accelerated || !state.slowed)) {
    addFault(exam, 'Chưa tăng rồi giảm tốc đúng đoạn', 5, 'speed-missed');
  }
  if (stage.kind !== 'link') receive(exam);
  exitStage(exam);
}

function checkDrivingFaults(exam, stage, input, dt, nearbyCars, hitBoundary) {
  const { car } = exam;
  if (car.stalls > exam.recordedStalls) {
    exam.recordedStalls = car.stalls;
    addFault(exam, 'Xe bị chết máy', PENALTY, 'stall', { x: car.x, z: car.z });
    if (exam.status !== 'running') return false;
  }
  for (const tire of car.vehicle.tires) {
    const wheel = worldPoint(car, tire.x, tire.z);
    if (!isOnKerb({ x: wheel.x / exam.profile.scale, z: wheel.z / exam.profile.scale })) continue;
    car.impact = { kind: 'kerb' };
    addFault(exam, 'Xe leo lên vỉa hè', 0, 'curb', wheel);
    return false;
  }

  const footprint = carFootprint(car);
  const reachX = Math.abs(footprint.cos) * footprint.halfLength + Math.abs(footprint.sin) * footprint.halfWidth;
  const reachZ = Math.abs(footprint.sin) * footprint.halfLength + Math.abs(footprint.cos) * footprint.halfWidth;
  const { bounds, scale, speedLimit } = exam.profile;
  const outside = footprint.x - reachX < bounds.left || footprint.x + reachX > bounds.right
    || footprint.z - reachZ < bounds.top || footprint.z + reachZ > bounds.bottom;
  if (hitBoundary || outside || yardObstacle(car, scale)
    || nearbyCars.some(other => overlapsFootprint(footprint, carFootprint(other)))) {
    car.impact = { kind: 'collision' };
    addFault(exam, 'Va chạm trong sân thi', 0, 'collision', { x: car.x, z: car.z });
    return false;
  }

  const speed = Math.abs(car.speed) * 3.6;
  if (stage.kind !== 'speed' && speed > speedLimit + 0.001) {
    exam.speedingTime += dt;
    if (exam.speedingTime >= 3 - 1e-8) {
      exam.speedingTime = Math.max(0, exam.speedingTime - 3);
      addFault(exam, 'Chạy quá tốc độ ' + speedLimit + ' km/h', 1, 'overspeed');
    }
  } else exam.speedingTime = 0;

  if (exam.rpm !== null) {
    const revvingInNeutral = input.throttle && !input.brake && (car.gear === 'P' || car.gear === 'N');
    const targetRpm = isManual(car.vehicle) ? manualRpm(car, input)
      : !car.engineOn ? 0 : revvingInNeutral ? 4800 : 800 + Math.min(speed * 110, 2800);
    exam.rpm += Math.sign(targetRpm - exam.rpm) * Math.min(Math.abs(targetRpm - exam.rpm), dt * 2650);
    if (exam.rpm > 4000 && !exam.overRevving) {
      exam.overRevving = true;
      addFault(exam, 'Vòng tua động cơ quá 4.000 vòng/phút', 5, 'overrev');
    } else if (exam.rpm <= 4000) exam.overRevving = false;
  }
  return exam.status === 'running';
}

export function advanceExam(exam, input, dt, nearbyCars = []) {
  if (exam.status !== 'running') return;
  if (exam.startedAt === null) {
    if (isManual(exam.car.vehicle)) updateClutch(exam.car, input, dt);
    return;
  }
  const stage = active(exam);
  const { car } = exam;
  const previous = { x: car.x, z: car.z, yaw: car.yaw, travel: car.travel };
  const highGear = car.gear === 'D' || (exam.profile.id === 'C1' && Number(car.gear) >= 2);
  const acceleratingOnLink = !exam.bot && stage.kind === 'link' && highGear && input.throttle && !input.brake && !input.handbrake;
  exam.sustainedThrottle = acceleratingOnLink ? exam.sustainedThrottle + dt : 0;
  if (exam.sustainedThrottle >= 4.5) input = { ...input, driveSpeed: exam.profile.id === 'B' ? B_ACCELERATION_SPEED : 7.5 };
  if (stage.course) existingStage(exam, stage, input, dt, nearbyCars);
  else pathStage(exam, stage, input, dt, nearbyCars);
  if (exam.status === 'failed' && exam.events.at(-2)?.audio === 'collision') Object.assign(car, previous);
}

export function examSnapshot(exam) {
  const stage = active(exam);
  const manual = isManual(exam.car.vehicle);
  const { profile } = exam;
  const turnInstruction = stage.direction === 'left' ? 'Bật xi nhan trái (1), rồi rẽ trái.'
    : stage.direction === 'right' ? 'Bật xi nhan phải (2), rồi rẽ phải.' : 'Đi thẳng.';
  return {
    profile, status: exam.status, elapsed: exam.elapsed, stageIndex: stage.lesson - 1, routeIndex: exam.routeIndex,
    stageStartedAt: exam.stageStartedAt, received: exam.stage.received, score: exam.score,
    autoGear: stage.kind === 'speed' && !manual ? exam.stage.autoGear : null,
    rpm: exam.rpm === null ? null : Math.round(exam.rpm / 50) * 50,
    parkingBay: exam.parkingBay,
    pass: stage.pass, signal: stage.pass ? examSignal(exam, stage.pass) : null,
    intersectionLights: [1, 2].map(pass => examSignal(exam, pass)),
    danger: Boolean(exam.hazard && !exam.hazard.cleared),
    note: stage.kind === 'finish' ? 'Bật xi nhan phải (2), lái qua vạch trắng rồi dừng xe.'
      : stage.kind === 'start' ? exam.startedAt === null
        ? 'Thắt dây an toàn (B), bật xi nhan trái (1) để được phép xuất phát.'
        : manual ? 'Đạp côn, vào số 1, phối hợp ga và côn rồi tắt xi nhan trái sau vạch.' : 'Vào D, tiến qua vạch rồi tắt xi nhan trái.'
      : stage.kind === 'speed' ? manual ? 'Lên từ số ' + profile.lowerGear + ' lên số ' + profile.upperGear + ' và vượt ' + SPEED_TEST_THRESHOLD
          + ' km/h trong 25 m đầu. Giảm tốc và về số ' + profile.lowerGear + ' trong 25 m sau.'
        : 'Tăng trên 20 km/h để xe tự lên D2 ở nửa đầu rồi giảm dưới 20 km/h để về D1 ở nửa sau.'
      : stage.bays ? stage.returnThroughEntry
        ? 'Ghép xe dọc hạng ' + stage.licence + ' rồi quay ra theo lối vừa vào.'
        : 'Ghép xe vào vị trí được chỉ định rồi lái ra khỏi khu ghép.'
      : stage.pass ? 'Ngã tư · Lượt ' + stage.pass + ' · ' + turnInstruction
      : stage.course?.stop?.type === 'pedestrian' ? 'Dừng trước vạch trắng, cản trước cách vạch tối đa 50 cm. Sau đó đi qua lối sang đường.'
      : stage.kind === 'link' ? 'Đi theo mũi tên và giữ tốc độ không quá ' + profile.speedLimit + ' km/h.' : null,
    journal: exam.journal.slice(), lastEvent: exam.events.at(-1),
  };
}
