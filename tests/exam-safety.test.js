import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceExam, advanceExamClock, newExam, startExam } from '../src/driving-exam.js';
import { C1_PROFILE, EXAM_BOUNDS, EXAM_COURSES, EXAM_ROUTE, INTERSECTION_CURBS, OTHER_CLASS_ROADS, ROAD_HALF_WIDTH,
  examProfile, examRoadHeight, intersectionStopDistance, intersectionStopPoint, locationOnPath, pathPoint,
  pedestrianCrossing, pointDistance, toLocal, toWorld } from '../src/exam-layout.js';
import { TIRES, newSession, shift, worldPoint } from '../src/driving.js';
import { newExamTraffic, trafficSnapshot } from '../src/exam-traffic.js';
import { VEHICLES } from '../src/vehicles.js';
import { advanceFreeDrive, isOnKerb, ROAD_KERBS, TRAINING_OFFICE, YARD_LIGHTS, YARD_PLANTING, yardObstacle } from '../src/yard-obstacles.js';
import { branchMarkings, isInWheelTrackJunction, JUNCTION_DIRECTION_SIGNS, LESSON_SIGNS, pointOnRoadEdge,
  WHEEL_TRACK_APPROACH, WHEEL_TRACK_SIGNS } from '../src/yard-markings.js';

const dt = 1 / 120;

function examAt(routeIndex = 0, vehicle) {
  const exam = newExam({ vehicle });
  startExam(exam);
  advanceExamClock(exam, 0, 'left');
  exam.routeIndex = routeIndex;
  exam.hazardAt = -1;
  return exam;
}

test('the two exam routes join continuously and the pedestrian crossing follows the stop line', () => {
  for (const route of [EXAM_ROUTE, C1_PROFILE.route]) {
    for (let i = 1; i < route.length; i++) {
      const previous = route[i - 1];
      assert.ok(pointDistance(pathPoint(previous, previous.length), pathPoint(route[i], 0)) < 0.001);
    }
    for (const intersection of route.filter(stage => stage.pass)) {
      const approach = pathPoint(intersection, 0);
      const stop = intersectionStopPoint(intersection);
      assert.equal(stop.angle, approach.angle);
      assert.ok(Math.abs(intersectionStopDistance(intersection, approach) - intersection.stopAt) < 0.001);
    }
  }
  const stage = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'pedestrian');
  const { x, depth, center, width } = pedestrianCrossing(stage);
  assert.equal(center, stage.course.start.z);
  assert.ok(x - depth / 2 > stage.course.stop.x);
  assert.ok(x + depth / 2 < stage.exit);
  assert.ok(width > 7);
  assert.ok(ROAD_KERBS.every(kerb => {
    const point = toLocal(stage.frame, kerb.x, kerb.z);
    return Math.abs(Math.abs(point.z - center) - 3.91) > 0.03 || Math.abs(point.x - x) >= depth / 2 + 0.5;
  }));
});

test('branch edge markings and class labels stay out of the main exam roadway', () => {
  for (const branch of OTHER_CLASS_ROADS) {
    const { edges, label } = branchMarkings(branch);
    const onMainRoad = point => EXAM_ROUTE.some(stage => locationOnPath(stage, point).distance < ROAD_HALF_WIDTH);
    if (label) assert.equal(onMainRoad(label), false);
    for (const { start, end, offset } of edges) {
      for (let at = start; at <= end; at += 0.1) {
        assert.equal(onMainRoad(pointOnRoadEdge(branch, at, offset)), false);
      }
    }
  }
  const branchC = OTHER_CLASS_ROADS.find(stage => stage.className === 'C' && stage.section === 'S');
  assert.ok(branchMarkings(branchC).edges.length > 0);
  assert.ok(branchMarkings(branchC).label);
});

test('after the wheel track and square bends both classes go straight before entering the S bend', () => {
  for (const route of [EXAM_ROUTE, C1_PROFILE.route]) {
    const index = route.findIndex(stage => stage.pass === 1);
    const crossing = route[index];
    assert.equal(route[index - 1].kind, 'corners');
    assert.equal(crossing.direction, null);
    const entry = pathPoint(crossing, 0);
    const exit = pathPoint(crossing, crossing.length);
    assert.equal(entry.x, exit.x);
    assert.ok(exit.z < -15);
    assert.equal(route[index + 1].kind, 'curves');
    assert.equal(pathPoint(route[index + 1], 0).angle, exit.angle);
    const [westbound, towardRail, towardFinish] = route.filter(stage => stage.pass > 1);
    assert.equal(westbound.direction, null);
    assert.ok(pathPoint(westbound, 0).x > pathPoint(westbound, westbound.length).x);
    assert.equal(towardRail.direction, 'left');
    assert.equal(towardRail.northSouth, true);
    assert.equal(pathPoint(towardRail, 0).angle, Math.PI / 2);
    assert.equal(pathPoint(towardRail, towardRail.length).angle, 0);
    assert.equal(towardFinish.direction, 'right');
    assert.equal(towardFinish.northSouth, false);
    assert.equal(pathPoint(towardFinish, 0).angle, 0);
    assert.equal(pathPoint(towardFinish, towardFinish.length).angle, Math.PI / 2);
    const finish = route.at(-1);
    assert.equal(pathPoint(finish, 0).z, pathPoint(finish, finish.length).z);
    assert.ok(pathPoint(finish, 0).x > pathPoint(finish, finish.length).x);
  }
  assert.match(LESSON_SIGNS.find(sign => sign.id === 'nga-tu').text, /ĐI THẲNG/);
});

test('the exam chooses exactly one of the three emergency-test sections', () => {
  for (const vehicle of [undefined, VEHICLES.find(model => model.licence === 'C1')]) {
    const variants = [0, 0.5, 0.999].map(value => newExam({ vehicle, random: () => value }));
    const route = variants[0].profile.route;
    assert.equal(route.filter(stage => stage.hazard).length, 3);
    const [rail, speed, finish] = variants.map(exam => exam.hazardAt);
    assert.equal(route[rail - 1].pass, 3);
    assert.equal(route[rail + 1].course.id, 'duong-sat');
    assert.equal(route[speed - 1].kind, 'speed');
    assert.equal(route[finish - 1].pass, 4);
    assert.equal(route[finish + 1].kind, 'finish');
  }
});

test('the wheel-track junction joins both road surfaces and keeps signs outside the paved lane', () => {
  const connector = OTHER_CLASS_ROADS.find(stage => stage.section === 'Nối');
  assert.ok(isInWheelTrackJunction(pathPoint(connector, 0)));
  assert.ok(isInWheelTrackJunction(pointOnRoadEdge(connector, 0, 2.9)));
  assert.ok(isInWheelTrackJunction({ x: 75.7, z: 39.52 }));
  const mainJoin = locationOnPath(WHEEL_TRACK_APPROACH, connector.points[0]).at;
  assert.ok(isInWheelTrackJunction(pathPoint(WHEEL_TRACK_APPROACH, mainJoin)));
  assert.ok(ROAD_KERBS.every(kerb => !isInWheelTrackJunction(kerb)));
  for (const sign of WHEEL_TRACK_SIGNS) {
    assert.ok(EXAM_ROUTE.every(stage => locationOnPath(stage, sign).distance > ROAD_HALF_WIDTH + 0.5));
    assert.ok(OTHER_CLASS_ROADS.every(stage => locationOnPath(stage, sign).distance > stage.halfWidth + 0.5));
  }
});

test('all 11 exercises have roadside signs and the approach signs leave room to drive', () => {
  assert.deepEqual(LESSON_SIGNS.map(sign => sign.id), EXAM_COURSES.map(course => course.id));
  for (const sign of [...LESSON_SIGNS, ...JUNCTION_DIRECTION_SIGNS]) {
    assert.ok(sign.x > EXAM_BOUNDS.left && sign.x < EXAM_BOUNDS.right);
    assert.ok(sign.z > EXAM_BOUNDS.top && sign.z < EXAM_BOUNDS.bottom);
    for (const road of [...EXAM_ROUTE, ...OTHER_CLASS_ROADS]) {
      assert.ok(locationOnPath(road, sign).distance > (road.halfWidth ?? ROAD_HALF_WIDTH) + 0.45, sign.text);
    }
  }
});

test('lampposts and tree trunks are outside the main exam lane', () => {
  for (const [x, z] of [...YARD_LIGHTS, ...YARD_PLANTING]) {
    assert.ok(EXAM_ROUTE.every(road => locationOnPath(road, { x, z }).distance > ROAD_HALF_WIDTH + 0.22));
  }
});

test('wheel contact with a raised kerb disqualifies outside the intersection as well', () => {
  const startKerb = ROAD_KERBS.find(({ x, z }) => x > -80 && x < -65 && z < 66 && z > 61);
  const curvesKerb = ROAD_KERBS.find(({ x, z }) => x > 26 && x < 74 && z < -39 && z > -61);
  for (const kerb of [startKerb, curvesKerb, INTERSECTION_CURBS[0]]) {
    assert.ok(kerb);
    const exam = examAt();
    const offset = worldPoint({ x: 0, z: 0, yaw: exam.car.yaw }, TIRES[0].x, TIRES[0].z);
    Object.assign(exam.car, { x: kerb.x - offset.x, z: kerb.z - offset.z });
    assert.ok(isOnKerb(kerb));
    advanceExam(exam, { belt: true, brake: true }, dt);
    assert.equal(exam.status, 'failed');
    assert.equal(exam.journal[0].label, 'Xe leo lên vỉa hè');
    assert.equal(exam.events.at(-2).audio, 'curb');
    assert.equal(exam.events.at(-1).kind, 'failed');
  }
});

test('the vehicle footprint detects collisions while leaving clearance in adjacent lanes', () => {
  const exam = examAt();
  const { x, z, yaw } = exam.car;
  advanceExam(exam, { brake: true }, dt, [{ x, z: z + 2, yaw }]);
  assert.equal(exam.status, 'running');
  const bot = { x: x + 3.8, z, yaw: 0 };
  advanceExam(exam, { brake: true }, dt, [bot]);
  assert.equal(exam.status, 'failed');
  assert.equal(exam.journal[0].label, 'Va chạm trong sân thi');
  assert.equal(exam.journal[0].points, 0);
  assert.deepEqual(bot, { x: x + 3.8, z, yaw: 0 });
});

test('a collision with course fixtures or the perimeter disqualifies', () => {
  const fixture = examAt();
  Object.assign(fixture.car, TRAINING_OFFICE);
  advanceExam(fixture, { brake: true }, dt);
  assert.equal(fixture.events.at(-2).audio, 'collision');

  const fence = examAt();
  Object.assign(fence.car, { x: 90.5, z: 60, gear: 'D', speed: 4.2 });
  advanceExam(fence, { throttle: true }, dt);
  assert.equal(fence.events.at(-2).audio, 'collision');
  assert.equal(fence.car.speed, 0);
});

test('the hill guardrail blocks free driving and counts as a collision in an exam', () => {
  const hillIndex = EXAM_ROUTE.findIndex(stage => stage.course?.stop?.type === 'hill');
  const stage = EXAM_ROUTE[hillIndex];
  const start = { ...toWorld(stage.frame, 0.7, stage.course.start.z - 0.5), yaw: Math.PI };
  const free = newSession({ start, lines: [], heightAt: examRoadHeight }, EXAM_BOUNDS);
  shift(free, 'D');
  for (let i = 0; i < 240; i++) advanceFreeDrive(free, { throttle: true }, dt);
  assert.equal(free.impact?.kind, 'collision');
  assert.match(free.notice, /lan can/);
  assert.equal(free.speed, 0);
  assert.equal(yardObstacle(free), undefined);
  assert.equal(free.done, false);
  assert.equal(free.faults.length, 0);
  const firstImpact = free.impact;
  advanceFreeDrive(free, { throttle: true }, dt);
  assert.equal(free.impact, firstImpact);
  const stoppedAt = free.z;
  shift(free, 'R');
  for (let i = 0; i < 80; i++) advanceFreeDrive(free, { throttle: true }, dt);
  assert.ok(free.z < stoppedAt);

  const exam = examAt(hillIndex);
  Object.assign(exam.car, newSession({ ...stage.course, start }, exam.profile.bounds), { gear: 'D', speed: 2 });
  for (let i = 0; i < 120 && exam.status === 'running'; i++) advanceExam(exam, { throttle: true }, dt);
  assert.equal(exam.car.impact?.kind, 'collision');
  assert.equal(exam.status, 'failed');
  assert.equal(exam.events.at(-2).audio, 'collision');
  assert.equal(yardObstacle(exam.car), undefined);
});

test('in neutral both types of brake hold the car on the hill, and releasing both makes it roll back', () => {
  for (const vehicle of VEHICLES) {
    const profile = examProfile(vehicle);
    const hill = profile.route.find(stage => stage.course?.stop?.type === 'hill');
    const start = { ...toWorld(hill.frame, -3, hill.course.start.z), yaw: -Math.PI / 2 };
    const car = newSession({ start, lines: [], heightAt: (x, z) => examRoadHeight(x, z, profile.scale) }, profile.bounds, vehicle);
    shift(car, 'N');
    assert.equal(car.gear, 'N');
    for (const input of [{ handbrake: true }, { brake: true }, {}]) {
      for (let tick = 0; tick < 2 / dt; tick++) advanceFreeDrive(car, input, dt);
      if (input.brake || input.handbrake) assert.equal(car.x, start.x);
    }
    assert.ok(car.x < start.x - 0.1, vehicle.label);
    assert.ok(car.speed < 0);
  }
});

test('a low kerb gives feedback without stopping or scoring a free drive', () => {
  const kerb = ROAD_KERBS.find(({ x, z }) => x > -80 && x < -74 && z < 66 && z > 61);
  const car = newSession({ start: { x: kerb.x, z: kerb.z + 3.8, yaw: 0 }, lines: [] }, EXAM_BOUNDS);
  shift(car, 'D');
  for (let i = 0; i < 120 && !car.impact; i++) advanceFreeDrive(car, { throttle: true }, dt);
  assert.equal(car.impact?.kind, 'kerb');
  assert.ok(car.speed > 0);
  assert.equal(car.done, false);
  assert.equal(car.faults.length, 0);
});

test('free driving can reach 40 km/h and lets the driver practice D2 and D1', () => {
  const start = { ...EXAM_ROUTE[0].points[0], yaw: -Math.PI / 2 };
  const car = newSession({ start, lines: [], heightAt: examRoadHeight }, EXAM_BOUNDS);
  shift(car, 'D');
  for (let i = 0; i < 600; i++) advanceFreeDrive(car, { throttle: true }, dt);
  assert.ok(Math.abs(car.speed * 3.6 - 40) < 0.1);
  assert.equal(car.autoGear, 2);
  for (let i = 0; i < 110; i++) advanceFreeDrive(car, { brake: true }, dt);
  assert.equal(car.autoGear, 1);
  assert.equal(car.faults.length, 0);
});

test('when a moving bot hits a stationary player, only that bot is disqualified', () => {
  const player = examAt();
  const traffic = newExamTraffic(player.intersection);
  const [bot] = traffic;
  const { exam } = bot;
  startExam(exam);
  advanceExamClock(exam, 0, 'left', false);
  const clearance = player.car.vehicle.body.rear - exam.car.vehicle.body.front;
  Object.assign(exam.car, { x: player.car.x - clearance - 0.01, gear: 'D', speed: 3 });

  advanceExam(exam, { throttle: true }, dt, [player.car]);
  advanceExam(player, { brake: true }, dt, [exam.car]);

  assert.equal(trafficSnapshot(traffic)[0].failure, 'Va chạm trong sân thi');
  assert.equal(exam.status, 'failed');
  assert.equal(player.status, 'running');
  assert.deepEqual(player.journal, []);
  assert.equal(traffic[1].exam.status, 'ready');
});

test('overspeed is charged once per three continuous seconds and exempt during the speed exercise', () => {
  const index = EXAM_ROUTE.findIndex(stage => stage.hazard);
  const exam = examAt(index);
  const start = pathPoint(EXAM_ROUTE[index], 1);
  Object.assign(exam.car, { ...start, speed: 7.5, gear: 'D' });
  exam.sustainedThrottle = 4.5;
  for (let tick = 0; tick < 2 * 120; tick++) advanceExam(exam, { throttle: true }, dt);
  assert.equal(exam.score, 100);
  for (let tick = 0; tick < 4 * 120; tick++) advanceExam(exam, { throttle: true }, dt);
  assert.equal(exam.score, 98);
  assert.ok(exam.journal.every(fault => fault.label === 'Chạy quá tốc độ 24 km/h'));

  const speedIndex = EXAM_ROUTE.findIndex(stage => stage.kind === 'speed');
  const speedExam = examAt(speedIndex);
  Object.assign(speedExam.car, { ...pathPoint(EXAM_ROUTE[speedIndex], 1), yaw: Math.PI / 2, speed: 7.2, gear: 'D' });
  speedExam.car.course = { ...speedExam.car.course, driveSpeed: 7.2 };
  for (let tick = 0; tick < 3 * 120; tick++) advanceExam(speedExam, { throttle: true }, dt);
  assert.equal(speedExam.score, 100);
});

test('the automatic B speed exercise can reach 32 km/h and return to D1 on the second half', () => {
  const speedIndex = EXAM_ROUTE.findIndex(stage => stage.kind === 'speed');
  const exam = examAt(speedIndex - 1);
  const leadIn = EXAM_ROUTE[speedIndex - 1];
  exam.stage.progress = leadIn.length - 2;
  Object.assign(exam.car, { ...pathPoint(leadIn, exam.stage.progress), yaw: Math.PI / 2, speed: 4.2, gear: 'D' });
  advanceExam(exam, { throttle: true }, dt);
  assert.equal(exam.routeIndex, speedIndex);
  let peak = 0;
  let shiftedUp = false;
  let shiftedDown = false;
  for (let i = 0; i < 35 * 120 && exam.routeIndex === speedIndex && exam.status === 'running'; i++) {
    const firstHalf = exam.stage.progress < 25;
    advanceExam(exam, { throttle: firstHalf, brake: !firstHalf && exam.car.speed * 3.6 > 18 }, dt);
    peak = Math.max(peak, exam.car.speed * 3.6);
    shiftedUp ||= exam.stage.autoGear === 2 && exam.stage.accelerated;
    shiftedDown ||= exam.stage.autoGear === 1 && exam.stage.slowed;
  }
  assert.ok(peak >= 31.9);
  assert.ok(shiftedUp && shiftedDown);
  assert.equal(exam.routeIndex, speedIndex + 1);
  assert.equal(exam.score, 100);
});

test('only the combustion car is charged per event above 4,000 RPM', () => {
  const petrol = examAt();
  const electric = examAt(0, VEHICLES.find(vehicle => vehicle.id === 'vf5'));
  for (const exam of [petrol, electric]) {
    for (const pressed of [true, false, true]) {
      for (let tick = 0; tick < 3 * 120; tick++) advanceExam(exam, { throttle: pressed }, dt);
    }
  }
  assert.equal(petrol.score, 90);
  assert.equal(petrol.journal.length, 2);
  assert.ok(petrol.journal.every(fault => fault.label.includes('4.000')));
  assert.equal(electric.score, 100);
});

test('only a turn without the correct turn signal costs five points at each intersection', () => {
  for (const pass of [1, 2, 3, 4]) {
    const routeIndex = EXAM_ROUTE.findIndex(stage => stage.pass === pass);
    const stage = EXAM_ROUTE[routeIndex];
    for (const input of [{ signal: stage.direction }, {}, { signal: stage.direction === 'left' ? 'right' : 'left' },
      { signal: stage.direction, hazards: true }]) {
      const exam = examAt(routeIndex);
      exam.intersection.now = stage.northSouth ? 15 : 0;
      exam.stageStartedAt = 0;
      exam.stage.lightCheckedAt = 0;
      function sample(at) {
        const point = pathPoint(stage, at);
        Object.assign(exam.car, point, { yaw: -point.angle - Math.PI / 2 });
        exam.stage.progress = at;
        advanceExam(exam, { ...input, brake: true }, dt);
      }

      sample(stage.stopAt - 2);
      assert.deepEqual(exam.journal, [], 'no penalty while still on the approach, pass ' + pass);
      sample(stage.stopAt + .1);
      sample(stage.stopAt + .5);
      const missed = stage.direction && (input.signal !== stage.direction || input.hazards);
      assert.equal(exam.status, 'running');
      assert.equal(exam.score, missed ? 95 : 100);
      assert.deepEqual(exam.journal.map(fault => fault.points), missed ? [5] : []);
    }
  }
});
