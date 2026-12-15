import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceExam, advanceExamClock, newExam, startExam } from '../src/driving-exam.js';
import { INTERSECTION_CENTER, INTERSECTION_HALF_WIDTH, RAIL_AXIS, RAIL_HALF_WIDTH, EDGE_INSET, C1_CURVE_ROADS, C1_PROFILE, C1_WHEEL_ROADS, EXAM_BOUNDS, EXAM_ROUTE, INTERSECTION_CURBS, ROAD_HALF_WIDTH, SPEED_TEST_THRESHOLD,
  examProfile, examRoadHeight, intersectionCrosswalk, intersectionStopDistance, intersectionStopPoint, locationOnPath, offsetRoadVertex, pathPoint, roadHalfWidthAt,
  pedestrianCrossing, pointDistance, toWorld } from '../src/exam-layout.js';
import { automaticGear, TIRES, newSession, shift, worldPoint } from '../src/driving.js';
import { newExamTraffic, trafficSnapshot } from '../src/exam-traffic.js';
import { VEHICLES } from '../src/vehicles.js';
import { assessStop, newStopAssessment } from '../src/stop-assessment.js';
import { TRAFFIC_POSTS, advanceFreeDrive, hillExitEdge, isOnKerb, isOnEdgeLine, ROAD_KERBS, TRAINING_OFFICE, YARD_LIGHTS, YARD_PLANTING, yardObstacle } from '../src/yard-obstacles.js';
import { INTERSECTION_MANDATORY_SIGNS, isInWheelTrackJunction, PARKING_SIGNS,
  RAIL_DIVIDER, SPEED_APPROACH, SPEED_DIVIDER, WHEEL_TRACK_APPROACH, WHEEL_TRACK_FILLET_EDGES } from '../src/yard-markings.js';

const dt = 1 / 120;

function examAt(routeIndex = 0, vehicle) {
  const exam = newExam({ vehicle });
  startExam(exam);
  advanceExamClock(exam, 0, 'left');
  exam.routeIndex = routeIndex;
  exam.hazardAt = -1;
  return exam;
}

test('both S courses keep the full approach width through both bends', () => {
  const profiles = [
    [examProfile(), VEHICLES[0]],
    [C1_PROFILE, VEHICLES.find(vehicle => vehicle.id === 'truck-c1')],
  ];
  for (const [profile, vehicle] of profiles) {
    const stage = profile.route.find(part => part.kind === 'curves');
    const width = roadHalfWidthAt(stage, stage.length / 2, profile.scale);
    assert.equal(profile.scale, 1);
    assert.ok(Math.abs(width - EDGE_INSET) >= 2.2 * vehicle.body.halfWidth);
    const pavement = profile.route.find(s => s.kind === 'corners').pavement;
    assert.equal(roadHalfWidthAt(pavement, pavement.points[2].at), ROAD_HALF_WIDTH);
    const track = profile.route.find(s => s.course?.finish).course.zone;
    assert.ok(Math.abs(track.right - track.left - (vehicle.body.rear - vehicle.body.front)) < 1e-6);
    for (const { at } of stage.points) {
      assert.equal(roadHalfWidthAt(stage, at, profile.scale), ROAD_HALF_WIDTH * profile.scale);
    }
    assert.ok(stage.length / profile.scale < 45);
    assert.equal(pathPoint(stage, 3.4 * profile.scale).angle, Math.PI / 2);
    assert.equal(pathPoint(stage, stage.length - 3.4 * profile.scale).angle, Math.PI / 2);
    assert.ok(Math.PI / 2 - pathPoint(stage, stage.length / 2).angle >= 78 * Math.PI / 180);
    let prior = pathPoint(stage, 0).angle;
    const turns = [];
    for (const { at } of stage.points.slice(1)) {
      const current = pathPoint(stage, at).angle;
      const turn = Math.sign(current - prior);
      if (turn && turns.at(-1) !== turn && Math.abs(current - prior) > 1e-5) turns.push(turn);
      prior = current;
    }
    assert.deepEqual(turns, [-1, 1]);
  }
  for (const stage of [EXAM_ROUTE.find(part => part.kind === 'curves'), C1_CURVE_ROADS[0]]) {
    assert.ok(stage.points.every(({ at }, index) => [-1, 1].every(side =>
      isOnKerb(offsetRoadVertex(stage.points, index, side * (roadHalfWidthAt(stage, at) + .21))))));
  }
});

test('speed approach divider is centered before C1 and joins the yellow speed line', () => {
  const end = SPEED_APPROACH.points.at(-1);
  const straight = SPEED_DIVIDER.points.slice(-2);
  assert.equal(straight[0].z, straight[1].z);
  assert.ok(straight[0].x > C1_CURVE_ROADS[0].points[0].x);
  for (const x of [55, 62, 70, 76]) {
    for (const side of [-1, 1]) {
      assert.ok(isOnKerb({ x, z: straight[0].z + side * (ROAD_HALF_WIDTH + 1.8 + .21) }));
    }
  }
  const join = SPEED_DIVIDER.points.at(-1);
  assert.equal(join.x, end.x);
  assert.equal(join.z, end.z + 1.8);
  assert.ok(Math.abs(join.z - end.z - (C1_CURVE_ROADS[2].points[0].z - join.z)) < 1e-6);
});

test('rail and speed roads meet at right angles with equal lanes and an unpainted turn', () => {
  const rail = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'rail');
  assert.equal(rail.pavement.halfWidth, SPEED_APPROACH.pavement.halfWidth);
  assert.equal(rail.pavement.halfWidth, RAIL_HALF_WIDTH);
  const [a, b] = RAIL_DIVIDER.points;
  const [c, d] = SPEED_DIVIDER.points;
  assert.equal(a.x, b.x);
  assert.equal(c.z, d.z);
  assert.ok(b.z - c.z > RAIL_HALF_WIDTH && a.x - c.x > RAIL_HALF_WIDTH);
  for (const z of [-34, -48, -55, -62]) {
    for (const side of [-1, 1]) {
      assert.ok(isOnKerb({ x: RAIL_AXIS + side * (RAIL_HALF_WIDTH + .21), z }));
    }
  }
});

test('C1 S bend leaves a grass strip between its outer edge and the rail approach', () => {
  const rail = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'rail');
  const outside = Math.max(...C1_CURVE_ROADS[0].points.map(p => p.x)) + ROAD_HALF_WIDTH;
  assert.ok(rail.pavement.points[0].x - RAIL_HALF_WIDTH - outside >= 7);
});

test('the two exam routes join continuously and the pedestrian crossing follows the stop line', () => {
  for (const route of [EXAM_ROUTE, C1_PROFILE.route]) {
    for (let i = 1; i < route.length; i++) {
      const previous = route[i - 1];
      assert.ok(pointDistance(pathPoint(previous, previous.returnThroughEntry ? 0 : previous.length), pathPoint(route[i], 0)) < 0.001);
    }
    for (const intersection of route.filter(stage => stage.pass)) {
      const approach = pathPoint(intersection, 0);
      const stop = intersectionStopPoint(intersection);
      assert.equal(stop.angle, approach.angle);
      assert.ok(Math.abs(intersectionStopDistance(intersection, approach) - intersection.stopAt) < 0.001);
      const scale = route === C1_PROFILE.route ? C1_PROFILE.scale : 1;
      const crossing = intersectionCrosswalk(intersection, scale);
      const gap = (crossing.x - stop.x) * Math.cos(stop.angle) + (crossing.z - stop.z) * Math.sin(stop.angle);
      assert.equal(crossing.depth, 3);
      assert.ok(Math.abs(gap - crossing.depth / 2 - 1.6) < 1e-6);
    }
  }
  const stage = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'pedestrian');
  const { x, depth, center, sign, width } = pedestrianCrossing(stage);
  assert.ok(sign.x < stage.course.stop.judgeFrom);
  assert.ok(sign.z - center > ROAD_HALF_WIDTH);
  assert.equal(center, stage.course.start.z);
  assert.ok(x - depth / 2 > stage.course.stop.x);
  assert.ok(x + depth / 2 < stage.exit);
  assert.ok(width > 7);
  for (const side of [-1, 1]) {
    for (let at = stage.entry; at <= stage.exit; at += .05) {
      assert.ok(isOnKerb(toWorld(stage.frame, at, center + side * (ROAD_HALF_WIDTH + .21))));
      assert.ok(isOnEdgeLine(toWorld(stage.frame, at, center + side * (ROAD_HALF_WIDTH - EDGE_INSET))));
    }
  }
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
    assert.equal(route[index + 1].kind, 'link');
    assert.equal(route[index + 2].kind, 'curves');
    assert.ok(pathPoint(route[index + 2], 0).x > exit.x + 10);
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
  assert.equal(INTERSECTION_MANDATORY_SIGNS[0].direction, 'straight');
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
  const connector = C1_WHEEL_ROADS[0];
  const fork = { x: 81, z: 43 };
  const truckJoin = locationOnPath(connector, fork).at;
  assert.ok(isInWheelTrackJunction(pathPoint(connector, truckJoin)));
  const mainJoin = locationOnPath(WHEEL_TRACK_APPROACH, fork).at;
  assert.ok(isInWheelTrackJunction(pathPoint(WHEEL_TRACK_APPROACH, mainJoin)));
  assert.ok(ROAD_KERBS.every(kerb => !isInWheelTrackJunction(kerb)));
  for (let z = 47.8; z <= 54.8; z += .25) {
    assert.ok(isOnKerb({ x: fork.x + ROAD_HALF_WIDTH + .21, z }), `outer kerb gap at z=${z}`);
  }
  for (const fillet of WHEEL_TRACK_FILLET_EDGES) {
    for (let angle = .15; angle <= 1.45; angle += .1) {
      assert.ok(isOnKerb(fillet.point(angle, -.18)), `kerb gap on fillet at ${angle}`);
      assert.equal(isOnKerb(fillet.point(angle, .8)), false);
    }
  }
  assert.equal(isOnKerb(fork), false);
});

test('wheel tracks and square bends have continuous parallel edges for B and C1', () => {
  for (const route of [EXAM_ROUTE, C1_WHEEL_ROADS]) {
    const index = route.findIndex(stage => stage.course?.id === 'vet-banh');
    const approach = route[index - 1];
    const track = route[index];
    const pavement = route[index + 1].pavement;
    const width = roadHalfWidthAt(pavement, 0);
    assert.equal(width, 3.7);
    for (const { at } of approach.points) assert.equal(roadHalfWidthAt(approach, at), width);
    for (let i = 0; i <= 40; i++) assert.equal(roadHalfWidthAt(track, track.length * i / 40), width);
    for (const side of [-1, 1]) {
      const edge = pavement.points.map(({ at }, i) =>
        offsetRoadVertex(pavement.points, i, side * roadHalfWidthAt(pavement, at)));
      assert.ok(Math.abs(edge[0].z - (track.points.at(-1).z - side * width)) < 1e-6);
      for (let i = 1; i < edge.length; i++) {
        const axis = i % 2 ? 'z' : 'x';
        assert.ok(Math.abs(edge[i][axis] - edge[i - 1][axis]) < 1e-6);
      }
    }
  }
});

test('C1 uses separate wheel-track and S lanes and both straight approaches are marked', () => {
  for (const vehicle of [undefined, VEHICLES.find(model => model.licence === 'C1')]) {
    const exam = newExam({ vehicle });
    assert.equal(exam.car.engineOn, true);
    assert.equal(exam.car.handbrake, false);
    const center = pathPoint(exam.profile.route[0], 0);
    assert.ok(exam.car.z - center.z > 1.5 * exam.profile.scale);
    const track = exam.profile.route.find(stage => stage.course?.id === 'vet-banh');
    const axle = toWorld(track.frame, 0, track.course.axis);
    assert.ok(axle.z < track.frame.z - .95 * exam.profile.scale);
    const firstCurve = exam.profile.route.find(stage => stage.kind === 'curves');
    assert.equal(pathPoint(firstCurve, 0).angle, Math.PI / 2);
    assert.equal(pathPoint(firstCurve, firstCurve.length).angle, Math.PI / 2);
    const curveExit = exam.profile.route[exam.profile.route.findIndex(stage => stage.pass === 2) - 1];
    const straight = pathPoint(curveExit, curveExit.length - 14);
    const stop = pathPoint(curveExit, curveExit.length);
    assert.equal(straight.z, stop.z);
  }
  const track = C1_PROFILE.route.find(stage => stage.course?.id === 'vet-banh');
  const curves = C1_PROFILE.route.find(stage => stage.kind === 'curves');
  assert.equal(track.frame.z, C1_WHEEL_ROADS[1].frame.z * C1_PROFILE.scale);
  assert.notEqual(track.frame.z / C1_PROFILE.scale, EXAM_ROUTE.find(stage => stage.course?.id === 'vet-banh').frame.z);
  for (const zigzag of [EXAM_ROUTE.find(stage => stage.kind === 'corners'), C1_WHEEL_ROADS[2]]) {
    const { points } = zigzag.pavement;
    assert.equal(points.length, 5);
    assert.ok(points[2].z > points[1].z);
    assert.ok(points[3].x < points[2].x);
    assert.ok(points.slice(1).every(({ x, z }, index) => x === points[index].x || z === points[index].z));
  }
  assert.equal(curves.length, C1_CURVE_ROADS[0].length * C1_PROFILE.scale);
  assert.deepEqual(INTERSECTION_MANDATORY_SIGNS.map(sign => sign.direction), ['straight', 'straight', 'left', 'right']);
});

test('the starting label is painted and roadside signs leave room to drive', () => {
  assert.deepEqual(PARKING_SIGNS.map(sign => sign.id), ['ghep-doc', 'ghep-ngang']);
  for (const sign of PARKING_SIGNS) {
    assert.ok(sign.x > EXAM_BOUNDS.left && sign.x < EXAM_BOUNDS.right);
    assert.ok(sign.z > EXAM_BOUNDS.top && sign.z < EXAM_BOUNDS.bottom);
    for (const road of EXAM_ROUTE) {
      assert.ok(locationOnPath(road, sign).distance > (road.halfWidth ?? ROAD_HALF_WIDTH) + 0.45, sign.text);
    }
  }
});

test('lampposts and tree trunks are outside the main exam lane', () => {
  for (const [x, z] of [...YARD_LIGHTS, ...YARD_PLANTING]) {
    assert.ok([...EXAM_ROUTE, ...C1_CURVE_ROADS].every(road => locationOnPath(road, { x, z }).distance > ROAD_HALF_WIDTH + 0.22));
  }
});

test('traffic lights and their entire bases sit behind both road edges', () => {
  for (const [x, z] of TRAFFIC_POSTS) {
    const base = INTERSECTION_CURBS.find(b => b.x === INTERSECTION_CENTER.x + x && b.z === INTERSECTION_CENTER.z + z);
    assert.ok(base);
    assert.ok(Math.min(Math.abs(x), Math.abs(z)) - base.halfSize > INTERSECTION_HALF_WIDTH);
  }
});

test('finish gate is closer to the turn and leaves the parking approach open', () => {
  const finish = EXAM_ROUTE.at(-1);
  assert.equal(pathPoint(finish, finish.finishAt).x, -57);
  assert.equal(pathPoint(finish, finish.length).x, -87);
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
  const hill = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'hill');
  for (const side of [-1, 1]) {
    const edge = hillExitEdge(side);
    assert.ok(isOnKerb(toWorld(hill.frame, edge.x, hill.course.start.z + edge.z)));
  }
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
  assert.equal(SPEED_TEST_THRESHOLD, 20);
  assert.equal(automaticGear(20.1, 1, SPEED_TEST_THRESHOLD, SPEED_TEST_THRESHOLD), 2);
  assert.equal(automaticGear(19.9, 2, SPEED_TEST_THRESHOLD, SPEED_TEST_THRESHOLD), 1);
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

test('the three stop exercises report the exact overrun message and keep their penalties', () => {
  const stages = EXAM_ROUTE.filter(stage => stage.course?.stop);
  assert.equal(stages.length, 3);
  for (const { course } of stages) {
    const state = newStopAssessment(course);
    const z = (course.zone.top + course.zone.bottom) / 2;
    assessStop(state, course, { front: { x: course.stop.x + .18, z }, rear: { x: course.stop.x - 4, z },
      axleX: course.stop.x - .8, stopped: true, time: 1 });
    const [event] = state.events;
    const hill = course.stop.type === 'hill';
    assert.equal(event.label, 'Dừng xe quá vị trí');
    assert.equal(event.audio, hill ? 'hill-overrun' : 'stop-overrun');
    assert.equal(event.points, hill ? 0 : 5);
  }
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
