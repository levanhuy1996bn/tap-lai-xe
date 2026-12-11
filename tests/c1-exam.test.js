import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceExam, advanceExamClock, examSnapshot, newExam, startExam } from '../src/driving-exam.js';
import { EXAM_ROUTE, pathPoint } from '../src/exam-layout.js';
import { VEHICLES } from '../src/vehicles.js';

const c1Vehicle = VEHICLES.find(vehicle => vehicle.licence === 'C1');
const dt = 1 / 120;

function examAt(predicate) {
  const exam = newExam({ vehicle: c1Vehicle });
  startExam(exam);
  advanceExamClock(exam, 0, 'left');
  if (predicate) {
    exam.routeIndex = exam.profile.route.findIndex(predicate);
    exam.hazardAt = -1;
  }
  return exam;
}

test('C1 has 10 lessons, a wider vertical bay, and a distinct 50 m speed section', () => {
  const exam = examAt();
  const { profile } = exam;
  assert.equal(profile.duration, 1200);
  assert.equal(profile.courses.length, 10);
  assert.equal(profile.courses.at(-1).id, 'ket-thuc');
  assert.ok(!profile.route.some(stage => stage.course?.id === 'ghep-ngang'));
  assert.equal(profile.route.find(stage => stage.kind === 'speed').length, 50);
  const parking = profile.route.find(stage => stage.course?.id === 'ghep-doc');
  assert.ok(parking.bays[0].zone.right - parking.bays[0].zone.left > c1Vehicle.body.halfWidth * 2);
  assert.ok(parking.bays[0].zone.bottom - parking.bays[0].zone.top > c1Vehicle.body.rear - c1Vehicle.body.front);
  assert.ok(EXAM_ROUTE.some(stage => stage.course?.id === 'ghep-ngang'));
  assert.equal(examSnapshot(exam).profile.id, 'C1');
});

test('C1 charges overtime only after 20 minutes and charges overspeed above 20 km/h', () => {
  const exam = examAt();
  advanceExamClock(exam, 1199000);
  assert.equal(exam.score, 100);
  advanceExamClock(exam, 1203000);
  assert.equal(exam.score, 99);

  const driving = examAt(stage => stage.hazard);
  const stage = driving.profile.route[driving.routeIndex];
  Object.assign(driving.car, pathPoint(stage, 5), { yaw: -Math.PI / 2, gear: '2', speed: 6.1 });
  for (let i = 0; i < 360; i++) advanceExam(driving, { throttle: true, driveSpeed: 6.3 }, dt);
  assert.ok(driving.journal.some(fault => fault.label === 'Chạy quá tốc độ 20 km/h' && fault.points === 1));
});

test('C1 charges one ten-point penalty for passing an intersection on red and continues', () => {
  const exam = examAt(stage => stage.pass === 1);
  const stage = exam.profile.route[exam.routeIndex];
  Object.assign(exam.car, pathPoint(stage, 4.9), { yaw: 0, gear: '1', speed: 2.1 });
  exam.stageStartedAt = 0;
  exam.stage.lightCheckedAt = 0;
  for (let i = 0; i < 30; i++) advanceExam(exam, { throttle: true, signal: 'right' }, dt);
  assert.equal(exam.status, 'running');
  assert.equal(exam.score, 90);
  assert.deepEqual(exam.journal.map(fault => [fault.label, fault.points]), [['Vượt đèn đỏ', 10]]);
});

test('C1 speed scoring requires actual gears 2, 3, and 2 on the correct halves', () => {
  const exam = examAt(stage => stage.kind === 'speed');
  const stage = exam.profile.route[exam.routeIndex];
  const step = (at, gear, speed) => {
    exam.stage.progress = at;
    Object.assign(exam.car, pathPoint(stage, at), { yaw: Math.PI / 2, speed, gear });
    advanceExam(exam, { throttle: true }, dt);
  };
  step(2, '1', 4);
  step(8, '3', 6.2);
  assert.equal(exam.stage.accelerated, false);
  step(11, '2', 5);
  step(18, '3', 6.2);
  assert.equal(exam.stage.accelerated, true);
  step(29, '1', 4.5);
  assert.equal(exam.stage.slowed, false);
  step(35, '2', 4.5);
  assert.equal(exam.stage.slowed, true);
});
