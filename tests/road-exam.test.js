import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceRoadExam, newRoadExam, ROAD_SECONDS, roadSnapshot, startRoadExam } from '../src/road-exam.js';
import { shift } from '../src/driving.js';
import { ROAD_PATH, ROAD_STOP, generateRoadLayout } from '../src/road-layout.js';
import { VEHICLES } from '../src/vehicles.js';
import { roadDriver } from './fixtures/road-driver.js';

const dt = 1 / 120;

function driveRoute(vehicle, options, seed) {
  const run = newRoadExam(vehicle, seed);
  startRoadExam(run);
  for (let i = 0; i < ROAD_SECONDS / dt && run.status === 'running'; i++) {
    advanceRoadExam(run, roadDriver(run, options), dt);
  }
  return run;
}

test('seeded road exams vary the bends and keep the same four playable stages', () => {
  const first = generateRoadLayout('song');
  assert.deepEqual(first.main, generateRoadLayout('song').main);
  assert.notDeepEqual(first.main, generateRoadLayout('pho').main);
  for (const seed of ['song', 'pho', 'deo']) {
    const layout = generateRoadLayout(seed);
    assert.ok(Math.abs(layout.main.length - ROAD_PATH.length) < .001);
    assert.equal(layout.point(ROAD_STOP.entry).angle, 0);
    assert.equal(layout.point(ROAD_STOP.exit).angle, 0);
    for (const id of ['sedan', 'manual']) {
      const run = driveRoute(VEHICLES.find(vehicle => vehicle.id === id), {}, seed);
      assert.equal(run.status, 'passed', JSON.stringify(run.journal));
      assert.equal(run.score, 100, JSON.stringify(run.journal));
    }
  }
});

test('automatic and manual cars pass all four road commands from start to parking', () => {
  const cars = VEHICLES.filter(vehicle => vehicle.licence !== 'C1' && (vehicle.id === 'sedan' || vehicle.transmission === 'manual'));
  assert.deepEqual(cars.map(vehicle => vehicle.id), ['sedan', 'manual']);
  for (const vehicle of cars) {
    const run = driveRoute(vehicle);
    assert.equal(run.status, 'passed', JSON.stringify(run.journal));
    assert.equal(run.score, 100, JSON.stringify(run.journal));
    assert.deepEqual(run.events.filter(event => event.kind === 'cue').map(event => event.audio),
      ['silent', 'depart', 'accelerate', 'decelerate', 'stop', 'secure']);
    assert.ok(run.car.gear === 'P' || run.car.gear === 'N');
  }
});

test('the road exam records a missing belt and signaling once and continues', () => {
  const run = driveRoute(VEHICLES[0], { belt: false, signalRight: false });
  assert.equal(run.status, 'passed');
  assert.equal(run.score, 90);
  assert.deepEqual(run.journal.map(fault => fault.audio), ['belt', 'signal-right']);
});

test('ignoring speed change commands records distinct five-point deductions', () => {
  const run = driveRoute(VEHICLES[0], { staySlow: true });
  assert.equal(run.status, 'passed');
  assert.equal(run.score, 90);
  assert.deepEqual(run.journal.map(fault => fault.audio), ['missed-accelerate', 'missed-decelerate']);
});

test('parking in the through lane is recorded as a stop outside the bay', () => {
  const run = driveRoute(VEHICLES[0], { pullOver: false });
  assert.equal(run.status, 'passed');
  assert.equal(run.score, 95);
  assert.deepEqual(run.journal.map(fault => fault.audio), ['wrong-stop']);
});

test('staying over the centerline is charged once per excursion', () => {
  const run = newRoadExam(VEHICLES[0]);
  startRoadExam(run);
  run.car.z = 0.2;
  for (let frame = 0; frame < 400; frame++) advanceRoadExam(run, { brake: true }, dt);
  assert.deepEqual(run.journal.map(fault => fault.audio), ['lane']);
  assert.equal(run.score, 90);
  run.car.z = 1.8;
  advanceRoadExam(run, { brake: true }, dt);
  run.car.z = 0.2;
  advanceRoadExam(run, { brake: true }, dt);
  assert.equal(run.score, 80);
});

test('departing under power before the command fails and reports the reason', () => {
  const run = newRoadExam(VEHICLES[0]);
  startRoadExam(run);
  shift(run.car, 'D');
  advanceRoadExam(run, { throttle: true }, dt);
  assert.equal(roadSnapshot(run).status, 'failed');
  assert.equal(run.journal[0].audio, 'early');
  assert.equal(run.car.speed, 0);
});

test('leaving the road over a kerb shakes the camera before the lesson ends', () => {
  const run = newRoadExam(VEHICLES[0]);
  startRoadExam(run);
  run.elapsed = 3;
  Object.assign(run.car, { x: 24, z: .09, yaw: -Math.PI, speed: 2, gear: 'D' });
  for (let i = 0; i < 100 && run.status === 'running'; i++) advanceRoadExam(run, { throttle: true }, dt);
  assert.equal(run.status, 'failed');
  assert.equal(run.car.impact?.kind, 'kerb');
  assert.equal(run.car.speed, 0);
});
