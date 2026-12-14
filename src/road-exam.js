import { advance, carFootprint, newSession, overlapsFootprint, worldPoint } from './driving.js';
import { isManual, manualRpm, updateClutch } from './manual-driving.js';
import {
  DEFAULT_ROAD_LAYOUT, generateRoadLayout, ROAD_ACCELERATE, ROAD_DECELERATE, ROAD_EDGE, ROAD_LANE, ROAD_LIMIT,
  ROAD_PATH, ROAD_START, ROAD_STOP, rightEdge,
} from './road-layout.js';

export const ROAD_SECONDS = 180;
export const ROAD_PASS_SCORE = 80;
export const ROAD_PASS = 'Bạn đã hoàn thành bài thi thử lái xe trên đường.';
export const ROAD_FAIL = 'Bạn chưa đạt bài thi thử lái xe trên đường.';
const DEPART_AT = 2.2;
const SPEED_CHANGE = 5;
const SPEED_HOLD = 0.35;
const STOP_HOLD = 0.65;

const STAGES = [
  { id: 'depart', title: 'Khởi hành', message: 'Bật xi nhan trái và khởi hành.', audio: 'depart' },
  { id: 'accelerate', title: 'Tăng tốc', message: 'Tăng tốc độ xe.', audio: 'accelerate' },
  { id: 'decelerate', title: 'Giảm tốc', message: 'Giảm tốc độ xe.', audio: 'decelerate' },
  { id: 'stop', title: 'Dừng xe', message: 'Bật xi nhan phải. Tấp vào ô bên phải và dừng xe.', audio: 'stop' },
];
const PROFILE = { id: 'road', duration: ROAD_SECONDS, courses: STAGES };
const READY = { title: 'Chờ hiệu lệnh', message: 'Thắt dây an toàn và giữ xe đứng yên.', audio: 'silent' };
const SECURE = { title: 'Cố định xe', message: 'Cố định xe và kéo phanh tay.', audio: 'secure' };

export function newRoadExam(vehicle, seed) {
  const layout = seed === undefined ? DEFAULT_ROAD_LAYOUT : generateRoadLayout(seed);
  const start = layout.point(ROAD_START, ROAD_LANE);
  const car = newSession({
    id: 'duong-truong', title: 'Đường trường hạng B', lines: [], driveSpeed: 12.25,
    focus: layout.point(ROAD_START + 15, ROAD_LANE), start: { ...start, yaw: -start.angle - Math.PI / 2 },
  }, layout.bounds, vehicle);
  return {
    car, layout, status: 'ready', stageIndex: 0, stageStartedAt: null, startedAt: null, elapsed: 0,
    progress: ROAD_START, score: 100, journal: [], events: [], cue: READY, received: false,
    baselineSpeed: 0, held: 0, securedAt: null, departed: false, signalChecked: false, parkingSignal: false,
    speedingFor: 0, speedingCharged: false, overCenter: false, recordedStalls: 0, rpm: null,
  };
}

function announce(run, cue) {
  run.cue = cue;
  run.events.push({ kind: 'cue', audio: cue.audio, message: cue.message });
}

export function startRoadExam(run) {
  if (run.status !== 'ready') return;
  run.status = 'running';
  announce(run, READY);
}

function finish(run, passed) {
  run.status = passed ? 'passed' : 'failed';
  run.car.done = true;
  run.car.speed = 0;
  run.events.push({ kind: run.status, audio: run.status, message: passed ? ROAD_PASS : ROAD_FAIL });
}

function fault(run, label, points, audio) {
  if (run.status !== 'running') return;
  run.journal.push({ label, points, audio, stage: run.stageIndex, time: run.elapsed, course: run.cue.title });
  run.score -= points;
  run.events.push({ kind: 'fault', audio, message: label + (points ? ' · Trừ ' + points + ' điểm.' : '.') });
  if (!points || run.score < ROAD_PASS_SCORE) finish(run, false);
}

function beginStage(run, index, speed) {
  run.stageIndex = index;
  run.stageStartedAt = run.elapsed;
  run.startedAt ??= run.elapsed;
  run.received = false;
  run.baselineSpeed = speed;
  run.held = 0;
  announce(run, STAGES[index]);
}

function vehiclePosition(car, layout) {
  const { front, rear, halfWidth } = car.vehicle.body;
  const frontAndRear = [front, rear];
  const corners = frontAndRear.flatMap(z => [-halfWidth, halfWidth].map(x => layout.position(worldPoint(car, x, z))));
  return {
    corners,
    outside: corners.some(point => point.offset < -ROAD_EDGE - 0.18 || point.offset > rightEdge(point.at) + 0.18
      || point.distance > rightEdge(point.at) + 0.18),
    overCenter: corners.some(point => point.offset < -0.14),
    inBay: corners.every(point => point.at >= ROAD_STOP.start && point.at <= ROAD_STOP.end
      && point.offset >= ROAD_STOP.left && point.offset <= ROAD_STOP.right),
  };
}

function checkGeneral(run, position, speed, dt, hitBoundary) {
  if (hitBoundary || position.outside) {
    run.car.impact = { kind: hitBoundary ? 'collision' : 'kerb' };
    fault(run, 'Xe ra khỏi mặt đường', 0, 'outside');
  }
  if (position.overCenter && !run.overCenter) fault(run, 'Lấn làn ngược chiều', 10, 'lane');
  run.overCenter = position.overCenter;

  if (run.car.stalls > run.recordedStalls) {
    run.recordedStalls = run.car.stalls;
    fault(run, 'Xe bị chết máy', 5, 'stall');
  }

  if (speed > ROAD_LIMIT + 0.15) {
    run.speedingFor += dt;
    if (!run.speedingCharged && run.speedingFor >= 3) {
      run.speedingCharged = true;
      fault(run, 'Chạy quá 40 km/h', 10, 'speeding');
    }
  } else {
    run.speedingFor = 0;
    if (speed < ROAD_LIMIT - 0.4) run.speedingCharged = false;
  }
}

function checkDeparture(run, input, speed) {
  if (!run.departed && run.progress >= ROAD_START + 3) {
    run.departed = true;
    if (!input.belt) fault(run, 'Chưa thắt dây an toàn', 5, 'belt');
    if (input.signal !== 'left') fault(run, 'Chưa bật xi nhan trái khi khởi hành', 5, 'signal-left');
  }
  if (!run.departed && run.elapsed - run.startedAt > 20) {
    fault(run, 'Chưa khởi hành sau hiệu lệnh', 0, 'missed-departure');
  }
  if (!run.signalChecked && run.progress >= ROAD_START + 15) {
    run.signalChecked = true;
    if (input.signal === 'left') fault(run, 'Chưa tắt xi nhan trái sau khi nhập làn', 5, 'signal-cancel');
    run.received = true;
  }
  if (run.status === 'running' && run.progress >= ROAD_ACCELERATE.from) beginStage(run, 1, speed);
}

function checkSpeedChange(run, speed, dt) {
  const accelerating = run.stageIndex === 1;
  const range = accelerating ? ROAD_ACCELERATE : ROAD_DECELERATE;
  const manual = isManual(run.car.vehicle);
  const gearCorrect = !manual || (run.car.clutch < 0.35 && run.car.gear === (accelerating ? '2' : '1'));
  run.baselineSpeed = accelerating ? Math.min(run.baselineSpeed, speed) : Math.max(run.baselineSpeed, speed);
  const changed = accelerating ? speed - run.baselineSpeed : run.baselineSpeed - speed;
  if (!run.received) {
    if (speed >= range.min && speed <= range.max && changed >= SPEED_CHANGE && gearCorrect) {
      run.held += dt;
      if (run.held >= SPEED_HOLD) run.received = true;
    } else run.held = 0;
  }
  if (run.progress > range.to && !run.received) {
    fault(run, accelerating ? 'Chưa tăng tốc đúng hiệu lệnh' : 'Chưa giảm tốc đúng hiệu lệnh', 5, accelerating ? 'missed-accelerate' : 'missed-decelerate');
    run.received = true;
  }
  const nextAt = accelerating ? ROAD_DECELERATE.from : ROAD_STOP.cue;
  if (run.status === 'running' && run.progress >= nextAt) beginStage(run, run.stageIndex + 1, speed);
}

function checkStop(run, input, position, dt) {
  const speed = Math.abs(run.car.speed);
  const neutralGear = isManual(run.car.vehicle) ? 'N' : 'P';
  if (input.signal === 'right' && run.progress <= ROAD_STOP.end) run.parkingSignal = true;
  if (run.progress > ROAD_STOP.exit + 10) {
    fault(run, 'Đi qua khu dừng mà không dừng xe', 0, 'missed-stop');
    return;
  }
  const settled = speed < 0.075 && (position.inBay || (run.progress >= ROAD_STOP.entry && input.handbrake));
  if (!settled) {
    run.held = 0;
    if (run.securedAt !== null && speed > 0.15) {
      run.securedAt = null;
      run.cue = STAGES[3];
    }
    return;
  }
  run.held += dt;
  if (run.held < STOP_HOLD) return;
  if (run.securedAt === null) {
    run.securedAt = run.elapsed;
    announce(run, SECURE);
  }
  const parked = run.car.gear === neutralGear && input.handbrake;
  if (!parked && run.elapsed - run.securedAt < 8) return;
  if (!run.parkingSignal) fault(run, 'Chưa bật xi nhan phải khi tấp lề', 5, 'signal-right');
  if (!position.inBay) fault(run, 'Dừng xe ngoài ô quy định', 5, 'wrong-stop');
  if (run.car.gear !== neutralGear) fault(run, 'Chưa về số ' + neutralGear + ' sau khi dừng', 5, 'parking-gear');
  if (!input.handbrake) fault(run, 'Chưa kéo phanh tay', 5, 'parking-brake');
  if (run.status === 'running') {
    run.received = true;
    finish(run, true);
  }
}

export function advanceRoadExam(run, input, dt) {
  if (run.status !== 'running') return;
  run.elapsed += dt;
  if (run.elapsed >= ROAD_SECONDS) {
    fault(run, 'Quá thời gian luyện tập', 0, 'timeout');
    return;
  }

  const { car, layout } = run;
  const manual = isManual(car.vehicle);
  if (run.startedAt === null && run.elapsed < DEPART_AT) {
    // The clutch can be prepared at the line. Creep alone does not count as an attempt to depart.
    if (manual) updateClutch(car, input, dt);
    if (input.throttle && car.engineOn && (car.gear === 'D' || (manual && car.gear === '1' && car.clutch < 0.74))
      && !input.brake && !input.handbrake) fault(run, 'Khởi hành trước hiệu lệnh', 0, 'early');
    return;
  }
  if (run.startedAt === null) beginStage(run, 0, 0);

  const previous = { x: car.x, z: car.z, yaw: car.yaw, travel: car.travel, reversed: car.reversed };
  const hitBoundary = advance(car, input, dt, run.elapsed);
  if (car.travel !== previous.travel) {
    const footprint = carFootprint(car);
    const hitObject = layout.signFootprints.some(object => overlapsFootprint(footprint, object))
      || layout.trees.some(object => overlapsFootprint(footprint, object.footprint))
      || (input.scenery !== 'highlands' && layout.buildings.some(object => overlapsFootprint(footprint, object.footprint)));
    if (hitObject) {
      Object.assign(car, previous, { impact: { kind: 'collision' } });
      fault(run, 'Va chạm với vật cản ven đường', 0, 'outside');
      return;
    }
    const touching = car.vehicle.tires.some(tire => {
      const { at, offset } = layout.position(worldPoint(car, tire.x, tire.z));
      return offset <= -ROAD_EDGE + .08 || offset >= rightEdge(at) - .08;
    });
    if (touching && !run.touchingKerb) {
      car.impact = { kind: 'kerb' };
      car.speed *= .78;
    }
    run.touchingKerb = touching;
  }
  const speed = Math.abs(car.speed) * 3.6;
  if (manual) run.rpm = Math.round(manualRpm(car, input) / 50) * 50;
  run.progress = Math.max(run.progress, layout.position(car).at);
  const position = vehiclePosition(car, layout);
  checkGeneral(run, position, speed, dt, hitBoundary);
  if (run.status !== 'running') return;

  if (run.stageIndex === 0) checkDeparture(run, input, speed);
  else if (run.stageIndex < 3) checkSpeedChange(run, speed, dt);
  else checkStop(run, input, position, dt);
}

export function roadSnapshot(run) {
  const manual = isManual(run.car.vehicle);
  let note = null;
  if (run.startedAt !== null && run.stageIndex === 1) note = (manual ? 'Lên số 2. ' : '') + 'Tăng ít nhất 5 km/h, đạt 25–38 km/h.';
  if (run.stageIndex === 2) note = (manual ? 'Về số 1. ' : '') + 'Giảm ít nhất 5 km/h, đạt 13–22 km/h.';
  if (run.cue === SECURE) note = 'Về ' + (manual ? 'N' : 'P') + ' và kéo phanh tay (F).';
  return {
    profile: PROFILE, roadLayout: run.layout, status: run.status, stageIndex: run.stageIndex, stageStartedAt: run.stageStartedAt,
    elapsed: run.elapsed, score: run.score, received: run.received, rpm: run.rpm, progress: run.progress,
    cue: run.cue, note, journal: run.journal.slice(), lastEvent: run.events.at(-1),
  };
}

export const ROAD_DISTANCE = Math.round(ROAD_PATH.length);
