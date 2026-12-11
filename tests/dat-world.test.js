import assert from 'node:assert/strict';
import { test } from 'node:test';
import { datDayPart, datHour, datTimestamp } from '../src/dat-clock.js';
import { advanceDat, generateDatRoute, newDatRun } from '../src/dat.js';
import { DAT_BICYCLES, DAT_CARS, DAT_MOTORCYCLES, datPedalPosition } from '../src/dat-vehicle-types.js';

test('DAT clock advances through dawn, noon, evening and midnight using the Vietnam offset', () => {
  const car = { datStartedAt: Date.parse('2026-12-11T00:00:00Z'), datClock: 0 };
  assert.equal(datHour(car), 7);
  assert.equal(datDayPart(datHour(car)), 'Buổi sáng');
  car.datClock = 200;
  assert.equal(datHour(car), 12);
  assert.equal(datDayPart(datHour(car)), 'Buổi trưa');
  car.datClock = 400;
  assert.equal(datDayPart(datHour(car)), 'Buổi chiều');
  car.datClock = 720;
  assert.equal(datHour(car), 1);
  assert.equal(datDayPart(datHour(car)), 'Ban đêm');
  assert.equal(new Date(datTimestamp(car) + 7 * 3_600_000).toISOString(), '2026-12-12T01:00:00.000Z');
});

test('seeded DAT traffic includes all representative forms and night has fewer street users', () => {
  const route = generateDatRoute('lien-tuyen', 'traffic-catalogue');
  const categories = [...DAT_CARS, ...DAT_MOTORCYCLES, ...DAT_BICYCLES].map(vehicle => vehicle.id);
  const models = new Set(route.trafficPlan.map(item => item.vehicle.id));
  assert.ok(categories.every(id => models.has(id)));
  const day = newDatRun(route, undefined, { id: 'day', started_at: '2026-12-11T03:00:00Z' });
  const night = newDatRun(route, undefined, { id: 'night', started_at: '2026-12-11T15:00:00Z' });
  for (let i = 0; i < 120; i++) {
    advanceDat(day, {}, 1 / 120);
    advanceDat(night, {}, 1 / 120);
  }
  const countCars = run => run.car.datTraffic.filter(bot => bot.visible).length;
  const countWalkers = run => [...run.car.datWalkers.values()].filter(walker => walker.pose).length;
  assert.ok(countCars(day) > countCars(night));
  assert.ok(countCars(night) > 0);
  assert.ok(countWalkers(day) > countWalkers(night));
  assert.ok(countWalkers(night) > 0);
});

test('bicycle pedals follow a full circle with opposite feet', () => {
  const left = datPedalPosition(0, -1, .4, -.5);
  const right = datPedalPosition(Math.PI, 1, .4, -.5);
  const leftQuarter = datPedalPosition(Math.PI / 2, -1, .4, -.5);
  assert.ok(left[1] > right[1]);
  assert.ok(leftQuarter[2] > left[2]);
  assert.ok(Math.abs(Math.hypot(leftQuarter[1] - .4, leftQuarter[2] + .5) - .142) < 1e-8);
});
