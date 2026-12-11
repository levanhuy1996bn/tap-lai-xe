import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COURSES } from '../src/courses.js';
import { advance, newSession, shift, toggleEngine } from '../src/driving.js';
import { advanceExam, advanceExamClock, examSnapshot, newExam, startExam } from '../src/driving-exam.js';
import { EXAM_ROUTE, pathPoint } from '../src/exam-layout.js';
import { VEHICLES } from '../src/vehicles.js';

const manual = VEHICLES.find(vehicle => vehicle.transmission === 'manual');
const dt = 1 / 120;

function drive(car, input, frames = 45) {
  for (let index = 0; index < frames; index++) advance(car, input, dt);
}

test('manual shifts require the clutch and forward gears remain available while rolling', () => {
  const car = newSession(COURSES['ghep-doc'], undefined, manual);
  assert.equal(car.gear, 'N');
  shift(car, '1');
  assert.equal(car.gear, 'N');
  drive(car, { clutch: 1 });
  shift(car, '1');
  assert.equal(car.gear, '1');
  drive(car, { throttle: true }, 160);
  assert.ok(car.speed > 2.5);
  drive(car, { clutch: 1 });
  shift(car, '2');
  assert.equal(car.gear, '2');
  shift(car, 'R');
  assert.equal(car.gear, '2');
});

test('partial clutch in first gear creeps and slow release is gradual', () => {
  const car = newSession(COURSES['ghep-doc'], undefined, manual);
  drive(car, { clutch: 1 });
  shift(car, '1');
  drive(car, { slowClutch: true }, 24);
  assert.ok(car.clutch > 0.8);
  drive(car, { clutch: 0.35 }, 170);
  assert.ok(car.speed > 0.4);
  assert.equal(car.stalls, 0);
  assert.ok(car.engineOn);
});

test('an exam penalizes each stall once and requires neutral or clutch for ignition', () => {
  const exam = newExam({ vehicle: manual });
  startExam(exam);
  advanceExamClock(exam, 0, 'left');
  const { car } = exam;
  const frame = input => {
    for (let index = 0; index < 120; index++) {
      advanceExam(exam, { belt: true, signal: 'left', ...input }, dt);
    }
  };

  frame({ clutch: 1, brake: true });
  shift(car, '1');
  frame({});
  frame({});
  assert.equal(car.stalls, 1);
  assert.equal(exam.score, 95);
  assert.equal(exam.journal[0].label, 'Xe bị chết máy');
  toggleEngine(car);
  assert.equal(car.engineOn, false);

  frame({ clutch: 1, brake: true });
  shift(car, 'N');
  toggleEngine(car);
  assert.equal(car.engineOn, true);
  shift(car, '1');
  frame({});
  assert.equal(exam.score, 90);
  assert.equal(exam.journal.length, 2);
  assert.ok(exam.journal.every(fault => fault.points === 5));
  assert.equal(exam.status, 'running');
});

test('the clutch works before departure permission without moving the car or starting the clock', () => {
  const exam = newExam({ vehicle: manual });
  startExam(exam);
  const { car } = exam;
  const origin = car.x;
  for (let frame = 0; frame < 45; frame++) advanceExam(exam, { clutch: 1 }, dt);
  shift(car, '1');
  for (let frame = 0; frame < 80; frame++) advanceExam(exam, { throttle: true }, dt);
  assert.equal(car.gear, '1');
  assert.equal(car.x, origin);
  assert.equal(exam.startedAt, null);
});

test('the speed exercise records real shifts and no longer infers a manual gear from speed', () => {
  const index = EXAM_ROUTE.findIndex(stage => stage.kind === 'speed');
  const stage = EXAM_ROUTE[index];
  const exam = newExam({ vehicle: manual });
  startExam(exam);
  advanceExamClock(exam, 0, 'left');
  exam.routeIndex = index;
  const { car } = exam;
  car.course = { ...car.course, driveSpeed: 7.2 };
  Object.assign(car, pathPoint(stage, 2), { yaw: Math.PI / 2, gear: '1', speed: 4.2 });
  advanceExam(exam, { throttle: true }, dt);
  assert.ok(exam.stage.usedLowGear);
  assert.equal(examSnapshot(exam).autoGear, null);

  for (let i = 0; i < 20; i++) advanceExam(exam, { clutch: 1 }, dt);
  shift(car, '2');
  for (let i = 0; i < 165; i++) advanceExam(exam, { throttle: true }, dt);
  assert.ok(exam.stage.accelerated);

  for (let frame = 0; frame < 360 && exam.stage.progress < 25; frame++) advanceExam(exam, { throttle: true }, dt);
  assert.ok(exam.stage.progress >= 25);
  for (let i = 0; i < 30; i++) advanceExam(exam, { clutch: 1, brake: true }, dt);
  shift(car, '1');
  for (let i = 0; i < 80; i++) advanceExam(exam, { throttle: true }, dt);
  assert.ok(exam.stage.slowed);
});
