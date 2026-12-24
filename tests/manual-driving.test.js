import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COURSES } from '../src/courses.js';
import { advance, newSession, shift, toggleEngine } from '../src/driving.js';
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
