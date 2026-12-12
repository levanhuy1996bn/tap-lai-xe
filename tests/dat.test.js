import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { advanceDat, createDeliveryRoute, datHistory, datPoint, DAT_LANE, DAT_LONG_ROUTE, DAT_ROUTES, DAT_SAVE_INTERVAL, formatDatDistance, generateDatExploration, generateDatRoute, newDatRun, shiftDatGear, toggleDatEngine, toggleDatHandbrake } from '../src/dat.js';
import { DELIVERY_APRON, DELIVERY_BAY, deliveryCategories, deliveryGuidance } from '../src/dat-delivery.js';
import { requestDriveShift } from '../src/drive-controls.js';
import { advanceDatTraffic } from '../src/dat-traffic.js';
import { datSignal, datWalker, planDatWalkingPaths } from '../src/dat-streets.js';
import { DAT_BICYCLES, DAT_CARS, DAT_MOTORCYCLES } from '../src/dat-vehicle-types.js';
import { carFootprint, overlapsFootprint, rectangleFootprint } from '../src/driving.js';
import { locationOnPath, path, pathPoint } from '../src/exam-layout.js';
import { createProgressStore } from '../src/progress.js';
import { DAT_EXPLORATION_VEHICLES, DAT_TRAINING_VEHICLES, VEHICLES } from '../src/vehicles.js';

const STEP = 1 / 120;
const clamp = value => Math.max(0, Math.min(1, value));

test('DAT exploration generates a connected variant by seed and supports two heavy vehicles', () => {
  const first = generateDatExploration('alpha');
  const same = generateDatExploration('alpha');
  const second = generateDatExploration('beta');
  assert.equal(first.sectors.length, 6);
  assert.ok(first.metres > 3000);
  assert.deepEqual(first.main, same.main);
  assert.deepEqual(first.objects, same.objects);
  assert.notDeepEqual(first.main, second.main);
  assert.ok(first.objects.filter(object => object.style === 'speed').length >= 6);
  for (const branch of first.sideRoads.filter(road => road.kind === 'trail')) {
    assert.ok(locationOnPath(first.main, branch.points.at(-1)).distance < .01);
  }
  for (const id of ['truck-c1', 'volvo-fh-container']) {
    const model = DAT_EXPLORATION_VEHICLES.find(vehicle => vehicle.id === id);
    assert.ok(!DAT_TRAINING_VEHICLES.some(vehicle => vehicle.id === id));
    const run = newDatRun(first, model);
    const manual = model.transmission === 'manual';
    const controls = { brake: true, clutch: Number(manual) };
    hold(run, controls, .35);
    toggleDatEngine(run.car, controls);
    shiftDatGear(run.car, manual ? '1' : 'D', controls);
    toggleDatHandbrake(run.car, controls);
    hold(run, { throttle: true, slowClutch: true }, 2);
    assert.ok(run.car.travel > .3, `${id} drove ${run.car.travel} m`);
  }
});

function stoppedTrafficScenario(vehicle, clearance) {
  const route = {
    main: path('dat-test', 0, [[0, 0], [240, 0]]), title: 'Va chạm DAT', width: 4,
    startAt: 10, finishAt: 200, checkpoints: [200], heightAt: () => 0,
    bounds: { left: -20, right: 260, top: -30, bottom: 30 },
    ridges: [], objects: [], kerbs: [], junctions: [], sideRoads: [], townSections: [],
    trafficPlan: [{ at: 40, vehicle, direction: 1, speed: 0, cruising: 0 }],
  };
  const run = newDatRun(route, VEHICLES.find(vehicle => vehicle.id === 'xforce'));
  const { car } = run;
  const [bot] = car.datTraffic;
  car.x = bot.footprint.x - bot.footprint.halfLength + car.vehicle.body.front - clearance;
  car.z = bot.z;
  prepare(run);
  return { run, car, bot };
}

test('DAT blocks entry into a car and allows reverse out of an existing overlap', () => {
  const { run, car, bot } = stoppedTrafficScenario(DAT_CARS[0], -.15);
  const startX = car.x;
  assert.ok(overlapsFootprint(carFootprint(car), bot.footprint));
  hold(run, { throttle: true }, .5);
  assert.equal(car.x, startX);
  assert.match(car.notice, /Xe chạm ô tô/);

  shiftDatGear(car, 'R', { brake: true });
  hold(run, { throttle: true }, 1.2);
  assert.ok(car.x < startX - .3);
  assert.ok(!overlapsFootprint(carFootprint(car), bot.footprint));
  assert.equal(car.notice, '');
});

test('DAT rebound and camera strength reflect impact, and a hit does not trap the car', () => {
  const { run, car, bot } = stoppedTrafficScenario(DAT_CARS[0], .04);
  car.speed = 7;
  advanceDat(run, { throttle: true }, STEP);
  assert.ok(car.speed < 0);
  assert.ok(car.impact.strength > .5);
  assert.ok(!overlapsFootprint(carFootprint(car), bot.footprint));
  const contact = { player: car.x, bot: bot.x };
  hold(run, { brake: true }, .5);
  assert.ok(car.x < contact.player - .04 && bot.x > contact.bot + .04);
  assert.match(car.notice, /Xe chạm ô tô/);
  shiftDatGear(car, 'R', { brake: true });
  hold(run, { throttle: true }, 1.2);
  assert.ok(car.speed < 0 && !car.notice);
});

test('DAT oncoming traffic pulls right, then leaves room for a reversing player', () => {
  const route = { ...DAT_ROUTES[0], objects: [], junctions: [], trafficPlan: [
    { at: 50, vehicle: DAT_CARS[0], direction: -1, speed: 4, cruising: 8 },
  ] };
  const { car } = newDatRun(route);
  const [bot] = car.datTraffic;
  Object.assign(car, { x: 39, z: bot.z, yaw: -Math.PI / 2 });
  for (let i = 0; i < 180; i++) advanceDatTraffic(route, car, car.x, STEP);
  assert.ok(bot.z < car.z - .35);
  assert.ok(bot.speed < 1);
  const stoppedAt = bot.at;
  for (let i = 0; i < 90; i++) {
    car.x -= .025;
    advanceDatTraffic(route, car, car.x, STEP);
  }
  assert.ok(stoppedAt - bot.at < 1);
  assert.ok(!overlapsFootprint(carFootprint(car), bot.footprint));
});

test('DAT accepts F, I and D on the same continuous brake press', () => {
  const run = newDatRun(DAT_ROUTES[0]);
  const { car } = run;
  const heldSpace = { brake: true };
  toggleDatHandbrake(car, heldSpace);
  advanceDat(run, heldSpace, STEP);
  toggleDatEngine(car, heldSpace);
  advanceDat(run, heldSpace, STEP);
  assert.equal(requestDriveShift(car, 'D', heldSpace), null);
  assert.equal(car.gear, 'D');
  assert.equal(car.speed, 0);
  assert.equal(car.notice, '');
});

test('DAT landscape keeps the bridge deck above water and supports a raised levee', () => {
  const plains = DAT_ROUTES.find(route => route.scenery === 'plains');
  const [bridge] = plains.bridges;
  assert.ok(bridge.waterY < plains.heightAt(bridge.x, bridge.z));
  for (const offset of [-18, 18]) {
    const bank = datPoint(plains.main, bridge.at, offset);
    assert.ok(plains.terrainAt(bank.x, bank.z) < bridge.waterY);
  }
  const levee = datPoint(plains.main, plains.leveeAt);
  const field = datPoint(plains.main, plains.leveeAt, 18);
  assert.ok(plains.heightAt(levee.x, levee.z) > plains.terrainAt(field.x, field.z) + 1);
  assert.ok(plains.village);
});

test('DAT light bicycle contact leaves the rider upright, while a harder hit separates bike and rider', () => {
  const light = stoppedTrafficScenario(DAT_BICYCLES[0], .002);
  light.car.speed = .6;
  advanceDat(light.run, { throttle: true }, STEP);
  assert.match(light.car.notice, /Xe chạm xe đạp/);
  assert.equal(light.bot.crash, undefined);
  assert.equal(light.car.speed, 0);

  for (const vehicle of [DAT_BICYCLES[0], DAT_MOTORCYCLES[0]]) {
    const { run, car, bot } = stoppedTrafficScenario(vehicle, .025);
    const origin = { x: bot.x, z: bot.z };
    car.speed = 7;
    advanceDat(run, { throttle: true }, STEP);
    assert.ok(bot.crash);
    assert.ok(car.impact.strength > light.car.impact.strength);
    const { bike, rider } = bot.crash;
    hold(run, { brake: true }, .8);
    assert.ok(Math.hypot(bike.x - origin.x, bike.z - origin.z) > .4);
    assert.ok(Math.hypot(rider.x - bike.x, rider.z - bike.z) > .25);
    assert.ok(Math.abs(bike.roll) > 1 && Math.abs(rider.roll) > 1);
    assert.equal(bot.crash.lift, 0);
    assert.ok(bot.crash.riderFootprint);
  }
});

function steerTo(car, aim) {
  const heading = Math.atan2(car.x - aim.x, car.z - aim.z);
  const error = heading - car.yaw;
  const steering = -Math.atan(2 * car.vehicle.wheelbase * Math.sin(error) / Math.hypot(aim.x - car.x, aim.z - car.z)) / car.vehicle.steerLimit;
  return { left: clamp(-steering), right: clamp(steering) };
}

function prepare(run) {
  const { car } = run;
  const manual = car.vehicle.transmission === 'manual';
  const pedals = { brake: true, clutch: Number(manual) };
  if (manual) {
    for (let tick = 0; tick < 12; tick++) advanceDat(run, pedals, STEP);
  }
  toggleDatEngine(car, pedals);
  shiftDatGear(car, manual ? '1' : 'D', pedals);
  toggleDatHandbrake(car, pedals);
}

function drive(run, checkpoint = run.route.checkpoints.length) {
  const { car, route } = run;
  prepare(run);
  for (let tick = 0; tick < 430 / STEP && run.checkpoint < checkpoint; tick++) {
    const { at } = locationOnPath(route.main, car);
    const aim = datPoint(route.main, at + 6, DAT_LANE);
    const lead = car.datTraffic.filter(bot => bot.visible && bot.direction === 1 && bot.at > at)
      .reduce((closest, bot) => bot.at < closest.at ? bot : closest, { at: Infinity, speed: 8 });
    const safeSpeed = Math.min(8, Math.max(0, lead.speed + (lead.at - at - 10) * .42));
    advanceDat(run, { ...steerTo(car, aim), throttle: car.speed < safeSpeed, brake: car.speed > safeSpeed + .3 }, STEP);
  }
}

test('C1 delivery follows GPS through the route and requires a secured reverse park', () => {
  const route = createDeliveryRoute();
  const truck = VEHICLES.find(vehicle => vehicle.id === 'truck-c1');
  const run = newDatRun(route, truck);
  const { car } = run;
  assert.notEqual(run.id, newDatRun(route, truck).id);
  assert.ok(car.datTraffic.some(bot => bot.direction === 1 && bot.vehicle.kind === 'car'));
  assert.ok(car.datTraffic.some(bot => bot.direction === -1 && bot.vehicle.kind === 'motorcycle'));
  const trafficStart = car.datTraffic[0].at;
  assert.equal(deliveryGuidance(run).direction, 'right');
  drive(run);
  assert.notEqual(car.datTraffic[0].at, trafficStart);
  assert.ok(car.datTraffic.every(bot => !bot.footprint || bot.z < DELIVERY_APRON.top));
  assert.equal(run.delivery.phase, 'parking');
  assert.equal(run.completed, false);
  assert.equal(deliveryGuidance(run).direction, 'reverse');

  const pedals = { brake: true, clutch: 1 };
  hold(run, pedals, 1.1);
  shiftDatGear(car, 'R', pedals);
  for (let tick = 0; tick < 20 / STEP && car.x > 209; tick++) {
    advanceDat(run, { throttle: car.x > 210, brake: car.x <= 210, clutch: car.x <= 210 ? 1 : 0 }, STEP);
    if (car.x <= 210 && Math.abs(car.speed) < .02) break;
  }
  assert.ok(run.delivery.reversedIn);
  assert.equal(run.completed, false);
  shiftDatGear(car, 'N', pedals);
  toggleDatHandbrake(car, pedals);
  hold(run, pedals, .2);
  assert.equal(run.delivery.result?.score, 100);
  assert.equal(run.completed, true);
  assert.equal(run.savedMilestone, 0);
});

test('delivery refuses a shortcut and a truck outside the bay, then reports distinct deductions', () => {
  const route = createDeliveryRoute();
  const run = newDatRun(route, VEHICLES.find(vehicle => vehicle.id === 'truck-c1'));
  const { car, delivery } = run;
  const centerZ = (DELIVERY_BAY.top + DELIVERY_BAY.bottom) / 2;
  Object.assign(car, { x: 209, z: centerZ, yaw: -Math.PI / 2 });
  hold(run, {}, .1);
  assert.equal(run.completed, false);
  delivery.phase = 'parking';
  hold(run, {}, .1);
  assert.equal(run.completed, false);
  Object.assign(delivery, { reversedIn: true, line: true, contact: true });
  car.z = centerZ + 1.2;
  hold(run, {}, .1);
  assert.equal(run.completed, false);
  car.z = centerZ + .6;
  hold(run, {}, .1);
  assert.equal(run.delivery.result?.score, 65);
  assert.deepEqual(deliveryCategories(run.delivery.result).map(item => item.deduction), [0, 10, 10, 15]);
});

test('three short DAT routes complete and old journal entries still add up', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  const store = createProgressStore(storage, 'learner');
  for (const route of DAT_ROUTES) {
    const run = newDatRun(route);
    drive(run);
    assert.equal(run.completed, true, route.id);
    assert.equal(run.checkpoint, route.checkpoints.length);
    store.save([['dat:trip:' + run.id, { route: route.title, metres: route.metres, date: '2026-12-11T00:00:00Z' }]]);
  }
  const journal = datHistory(createProgressStore(storage, 'learner').getSnapshot());
  assert.equal(journal.trips.length, 3);
  assert.equal(formatDatDistance(journal.metres), '1 km 195 m');
  assert.equal(formatDatDistance(710_000), '710 km');
  assert.equal(datHistory(createProgressStore(storage, 'other-learner').getSnapshot()).metres, 0);
});

test('the continuous route can resume at a confirmed milestone and finish once with either gearbox', () => {
  const route = DAT_LONG_ROUTE;
  for (const id of ['xforce', 'manual']) {
    const vehicle = VEHICLES.find(vehicle => vehicle.id === id);
    const first = newDatRun(route, vehicle);
    const milestone = 22;
    drive(first, milestone * DAT_SAVE_INTERVAL);
    assert.equal(first.checkpoint, milestone * DAT_SAVE_INTERVAL);
    assert.equal(route.sectorAt(first.progress).route.scenery, 'highlands');
    const resumed = newDatRun(route, vehicle, { id: first.id, milestone, seconds: Math.round(first.elapsed) });
    assert.equal(resumed.id, first.id);
    assert.equal(resumed.progress, first.progress);
    assert.equal(resumed.checkpoint, first.checkpoint);
    drive(resumed);
    assert.equal(resumed.completed, true);
    assert.equal(resumed.checkpoint, route.checkpoints.length);
    assert.equal(route.sectorAt(resumed.progress).route.scenery, 'plains');
  }
});

test('Supabase and the driving model use matching DAT route distances and checkpoints', () => {
  const migration = readFileSync(new URL('../supabase/migrations/202612110005_dat_trips.sql', import.meta.url), 'utf8');
  for (const route of [...DAT_ROUTES, DAT_LONG_ROUTE]) {
    assert.ok(migration.includes(`('${route.id}', ${route.metres}, ${route.checkpoints.length})`));
  }
});

test('the B manual car can complete the graded highland route', () => {
  const run = newDatRun(DAT_ROUTES.find(route => route.scenery === 'highlands'), VEHICLES.find(vehicle => vehicle.id === 'manual'));
  drive(run);
  assert.equal(run.completed, true);
  assert.equal(run.car.stalls, 0);
});

test('starting near the finish cannot earn DAT distance by skipping the route', () => {
  const run = newDatRun(DAT_ROUTES[0]);
  const p = datPoint(run.route.main, run.route.finishAt - 4, DAT_LANE);
  Object.assign(run.car, p, { yaw: -p.angle - Math.PI / 2 });
  prepare(run);
  for (let tick = 0; tick < 4 / STEP; tick++) advanceDat(run, { throttle: true }, STEP);
  assert.equal(run.checkpoint, 0);
  assert.equal(run.completed, false);
});

test('houses, lamp posts, tree trunks, signs and rails stop the car and let it reverse away', () => {
  for (const kind of ['building', 'pole', 'tree', 'sign', 'rail']) {
    // Exercise the same shifted footprints used after the two joins.
    const route = kind === 'rail' ? DAT_LONG_ROUTE : DAT_ROUTES[0];
    const object = route.objects.find(item => item.kind === kind && (kind !== 'rail' || item.x > 800));
    const { footprint } = object;
    const run = newDatRun(route);
    const { car } = run;
    const side = kind === 'pole' ? -1 : 1;
    const distance = side * (footprint.halfWidth - car.vehicle.body.front + 1.25);
    const x = footprint.x - footprint.sin * distance;
    const z = footprint.z + footprint.cos * distance;
    Object.assign(car, { x, z, yaw: -Math.atan2(footprint.sin, footprint.cos) + (side < 0 ? Math.PI : 0) });
    prepare(run);
    for (let tick = 0; tick < 2 / STEP; tick++) advanceDat(run, { throttle: true }, STEP);
    assert.equal(run.blockedBy, object, kind);
    assert.ok(car.travel > 1 && car.travel <= 1.25, kind);
    assert.equal(car.speed, 0, kind);
    assert.equal(car.impact?.kind, 'collision', kind);
    assert.equal(overlapsFootprint(carFootprint(car), footprint), false, kind);
    assert.equal(run.checkpoint, 0, kind);

    const impact = car.impact;
    const travel = car.travel;
    for (let tick = 0; tick < 0.5 / STEP; tick++) advanceDat(run, { throttle: true }, STEP);
    assert.equal(car.impact, impact, kind);
    assert.equal(car.travel, travel, kind);

    shiftDatGear(car, 'R', { brake: true });
    for (let tick = 0; tick < 1 / STEP; tick++) advanceDat(run, { throttle: true }, STEP);
    assert.ok(car.travel < travel - .5, kind);
    assert.equal(run.blockedBy, null, kind);
    assert.doesNotMatch(car.notice, /Xe chạm/, kind);
  }
});

test('mountains leave both highland trails clear and stop a car that leaves the road', () => {
  const route = DAT_ROUTES.find(route => route.scenery === 'highlands');
  for (const ridge of route.ridges) {
    for (const trail of route.sideRoads) {
      assert.ok(locationOnPath(trail, ridge).distance > Math.max(ridge.radiusX, ridge.radiusZ) + trail.width);
    }
  }
  for (const trail of route.sideRoads) {
    const run = newDatRun(route);
    const start = datPoint(trail, 2);
    const { car } = run;
    Object.assign(car, start, { yaw: -start.angle - Math.PI / 2 });
    prepare(run);
    let at = start.at;
    for (let i = 0; i < 40 / STEP && at < trail.length - 2; i++) {
      advanceDat(run, { ...steerTo(car, datPoint(trail, at + 4)), throttle: car.speed < 4.3, brake: car.speed > 4.8 }, STEP);
      at = locationOnPath(trail, car).at;
    }
    assert.ok(at >= trail.length - 2);
    assert.equal(car.impact, undefined);
    assert.equal(run.checkpoint, 0);
  }
  const ridge = route.ridges[0];
  const run = newDatRun(route);
  const { car } = run;
  const start = ridge.x + ridge.radiusX + 5;
  Object.assign(car, { x: start, z: ridge.z, yaw: Math.PI / 2 });
  prepare(run);
  for (let tick = 0; tick < 10 / STEP; tick++) advanceDat(run, { throttle: true }, STEP);
  assert.ok(car.x < start - 1);
  assert.ok(car.x > ridge.x + ridge.radiusX * .94);
  assert.equal(car.speed, 0);
  assert.equal(car.impact?.kind, 'collision');
  assert.match(car.notice, /sườn núi/);
  const stopped = car.x;
  shiftDatGear(car, 'R', { brake: true });
  for (let tick = 0; tick < 2 / STEP; tick++) advanceDat(run, { throttle: true }, STEP);
  assert.ok(car.x > stopped + 1);
  assert.equal(car.notice, '');
});

test('DAT automatic ignition and gear changes require the right brake and parking state', () => {
  const run = newDatRun(DAT_ROUTES[0]);
  const { car } = run;
  assert.equal(car.gear, 'P');
  assert.equal(car.engineOn, false);
  assert.equal(car.handbrake, true);
  toggleDatEngine(car, {});
  assert.equal(car.engineOn, false);
  assert.match(car.notice, /phanh chân/);
  shiftDatGear(car, 'D', { brake: true });
  assert.equal(car.gear, 'P');
  assert.match(car.notice, /nổ máy/);

  toggleDatEngine(car, { brake: true });
  assert.equal(car.engineOn, true);
  shiftDatGear(car, 'N', {});
  assert.equal(car.gear, 'P');
  shiftDatGear(car, 'D', {});
  assert.equal(car.gear, 'P');
  shiftDatGear(car, 'D', { brake: true });
  assert.equal(car.gear, 'D');
  toggleDatHandbrake(car, {});
  assert.equal(car.handbrake, true);
  for (let tick = 0; tick < 120; tick++) advanceDat(run, { throttle: true }, STEP);
  assert.equal(car.travel, 0);
  toggleDatHandbrake(car, { brake: true });
  assert.equal(car.handbrake, false);

  car.speed = 2;
  shiftDatGear(car, 'R', { brake: true });
  assert.equal(car.gear, 'D');
  car.speed = 0;
  shiftDatGear(car, 'R', {});
  assert.equal(car.gear, 'D');
  shiftDatGear(car, 'R', { brake: true });
  shiftDatGear(car, 'D', {});
  assert.equal(car.gear, 'R');
  shiftDatGear(car, 'D', { brake: true });
  assert.equal(car.gear, 'D');
  toggleDatEngine(car, { brake: true });
  assert.equal(car.engineOn, true);
  shiftDatGear(car, 'P', { brake: true });
  toggleDatHandbrake(car, {});
  toggleDatEngine(car, {});
  assert.equal(car.engineOn, false);
});

test('DAT manual car starts in neutral with brake and clutch, and shifts with the clutch', () => {
  const run = newDatRun(DAT_ROUTES[0], VEHICLES.find(vehicle => vehicle.id === 'manual'));
  const { car } = run;
  assert.equal(car.gear, 'N');
  assert.equal(car.engineOn, false);
  assert.equal(car.handbrake, true);
  toggleDatEngine(car, { brake: true });
  assert.match(car.notice, /côn/);
  for (let tick = 0; tick < 12; tick++) advanceDat(run, { brake: true, clutch: 1 }, STEP);
  toggleDatEngine(car, { clutch: 1 });
  assert.equal(car.engineOn, false);
  toggleDatEngine(car, { brake: true, clutch: 1 });
  assert.equal(car.engineOn, true);
  shiftDatGear(car, '1', {});
  assert.equal(car.gear, 'N');
  shiftDatGear(car, '1', { clutch: 1 });
  assert.equal(car.gear, '1');
  car.speed = 3;
  shiftDatGear(car, '2', { clutch: 1 });
  assert.equal(car.gear, '2');
  shiftDatGear(car, 'R', { brake: true, clutch: 1 });
  assert.equal(car.gear, '2');
});

function hold(run, input, seconds) {
  for (let tick = 0; tick < Math.round(seconds / STEP); tick++) advanceDat(run, input, STEP);
}

test('DAT pedal pressure ramps up and carries momentum between taps', () => {
  const flat = DAT_ROUTES[0];
  const tap = newDatRun(flat);
  const held = newDatRun(flat);
  prepare(tap);
  prepare(held);
  hold(tap, { throttle: true }, .12);
  hold(held, { throttle: true }, 1.2);
  assert.ok(tap.pedalPressure.throttle > 0 && tap.pedalPressure.throttle < .3);
  assert.equal(held.pedalPressure.throttle, 1);
  assert.ok(held.car.speed > tap.car.speed + 1);
  const beforeOverlap = held.car.speed;
  hold(held, { brake: true }, .1);
  assert.ok(held.pedalPressure.throttle > 0);
  assert.ok(held.car.speed < beforeOverlap);
  hold(held, { throttle: true }, .8);

  const moving = held.car.speed;
  hold(held, {}, .1);
  assert.ok(held.car.speed > moving * .9);
  assert.ok(held.pedalPressure.throttle < 1);
  hold(held, {}, 1.3);
  assert.ok(held.car.speed > 0 && held.car.speed < moving);

  const beforeBrake = held.car.speed;
  hold(held, { brake: true }, .1);
  assert.ok(held.pedalPressure.brake < .3 && held.car.speed > beforeBrake * .7);
  hold(held, { brake: true }, 1);
  assert.equal(held.pedalPressure.brake, 1);
  assert.equal(held.car.speed, 0);
});

test('DAT coasts downhill, rolls back uphill and rolls in neutral unless a brake holds it', () => {
  const hill = DAT_ROUTES[1];
  const point = datPoint(hill.main, 67, DAT_LANE);
  const onSlope = (downhill = false) => {
    const run = newDatRun(hill);
    Object.assign(run.car, point, { yaw: -point.angle - Math.PI / 2 + (downhill ? Math.PI : 0) });
    prepare(run);
    return run;
  };
  const uphill = onSlope();
  uphill.car.speed = .6;
  hold(uphill, {}, 3);
  assert.ok(uphill.car.speed < -.2);

  const downhill = onSlope(true);
  downhill.car.speed = 3;
  hold(downhill, {}, 1.5);
  assert.ok(downhill.car.speed >= 3);

  const neutral = onSlope();
  shiftDatGear(neutral.car, 'N', {});
  hold(neutral, {}, 2);
  assert.ok(neutral.car.speed < -1);
  toggleDatHandbrake(neutral.car, {});
  hold(neutral, {}, 2);
  assert.equal(neutral.car.speed, 0);
  toggleDatHandbrake(neutral.car, { brake: true });
  hold(neutral, { brake: true }, 2);
  assert.equal(neutral.car.speed, 0);
  hold(neutral, {}, 2);
  assert.ok(neutral.car.speed < -.5);
});

test('DAT recreates its generated roads and scenery from the trip ID without changing the credited route', () => {
  const first = generateDatRoute('lien-tuyen', 'trip-a');
  const resumed = generateDatRoute('lien-tuyen', 'trip-a');
  const next = generateDatRoute('lien-tuyen', 'trip-b');
  assert.deepEqual(first.objects, resumed.objects);
  assert.deepEqual(first.sideRoads, resumed.sideRoads);
  assert.deepEqual(first.junctions, resumed.junctions);
  assert.notDeepEqual(first.objects, next.objects);
  assert.notDeepEqual(first.ridges, next.ridges);
  assert.notDeepEqual(first.sideRoads, next.sideRoads);
  assert.equal(first.metres, DAT_LONG_ROUTE.metres);
  assert.deepEqual(first.checkpoints, DAT_LONG_ROUTE.checkpoints);
  assert.equal(first.townSections.length, 2);
  assert.equal(first.junctions.length, 3);
  assert.ok(first.sectors.at(-1).route.fields.length >= 30);
  assert.ok(first.objects.some(object => object.kind === 'terrace'));
  assert.ok(first.objects.every(object => object.text !== 'CHẶNG DAT'));

  for (const route of [first, next]) {
    for (const branch of route.sideRoads.filter(branch => branch.kind === 'trail')) {
      assert.ok(branch.rejoins > branch.at);
      assert.ok(locationOnPath(route.main, branch.points[0]).distance < .001);
      assert.ok(locationOnPath(route.main, branch.points.at(-1)).distance < .001);
      const run = newDatRun(route);
      run.car.datTraffic = [];
      const start = datPoint(branch, 2);
      Object.assign(run.car, start, { yaw: -start.angle - Math.PI / 2 });
      prepare(run);
      let { at } = start;
      for (let i = 0; i < 100 / STEP && at < branch.length - 1; i++) {
        const inputs = steerTo(run.car, datPoint(branch, at + 4, .4));
        advanceDat(run, { ...inputs, throttle: run.car.speed < 4.3, brake: run.car.speed > 4.8 }, STEP);
        ({ at } = locationOnPath(branch, run.car));
      }
      assert.ok(at >= branch.length - 1, JSON.stringify({
        at, end: branch.length, join: branch.at, notice: run.car.notice, x: run.car.x, z: run.car.z,
      }));
      assert.equal(run.checkpoint, 0);
    }
    const run = newDatRun(route, undefined, { id: 'daylight-test', started_at: '2026-12-11T01:00:00Z' });
    drive(run);
    assert.equal(run.completed, true, JSON.stringify({ progress: run.progress, notice: run.car.notice }));
  }
});

test('DAT pedestrian crossings operate only while vehicles face red in both directions', () => {
  const route = generateDatRoute('lien-tuyen', 'street-signals');
  for (const junction of route.junctions) {
    const walkers = junction.people.filter(person => person.cross);
    let crossings = 0;
    for (let clock = 0; clock < 64; clock += .25) {
      const signal = datSignal(junction, clock);
      assert.ok(signal.main === 'red' || signal.side === 'red');
      for (const walker of walkers) {
        if (datWalker(junction, walker, clock)) {
          assert.equal(signal.main, 'red');
          assert.equal(signal.side, 'red');
          crossings++;
        }
      }
    }
    assert.ok(crossings > 0);
  }
});

test('mounting a DAT kerb triggers a bump and lets the car drive back down', () => {
  const run = newDatRun(DAT_ROUTES[0]);
  Object.assign(run.car, { x: 34, z: .1, yaw: -Math.PI });
  prepare(run);
  let bump;
  for (let i = 0; i < 360 && !bump; i++) {
    advanceDat(run, { throttle: true }, STEP);
    bump = run.car.impact;
  }
  assert.equal(bump?.kind, 'kerb');
  assert.ok(run.car.speed > 0);
  hold(run, { brake: true }, 1);
  shiftDatGear(run.car, 'R', { brake: true });
  hold(run, { throttle: true }, 1.5);
  assert.equal(run.touchingKerb, false);
});

test('pedestrians can detour around a post and their generated paths avoid solid objects', () => {
  const route = generateDatRoute('lien-tuyen', 'sidewalk-planning');
  const [original] = route.junctions;
  const junction = { ...original, people: [{ cross: false, side: 1, delay: 0 }] };
  const post = datPoint(route.main, junction.crossingAt - 8, junction.width + .85);
  const obstacle = { ...post, footprint: rectangleFootprint(post.x, post.z, 0, .20, .20) };
  planDatWalkingPaths(route, junction, [obstacle]);
  const [walker] = junction.people;
  assert.ok(walker.path.length > 13);

  for (const [layout, objects] of [[junction, [obstacle]], ...route.junctions.map(item => [item, route.objects])]) {
    for (const person of layout.people) {
      assert.ok(person.path, 'walking path exists');
      for (let at = 0; at <= person.path.length; at += .07) {
        const p = pathPoint(person.path, at);
        const body = rectangleFootprint(p.x, p.z, p.angle, .48, .48);
        assert.ok(objects.every(object => !overlapsFootprint(body, object.footprint)));
      }
    }
  }
});

test('DAT traffic waits at a red light and pedestrians defer crossing when a car blocks the zebra', () => {
  const route = generateDatRoute('do-thi', 'crosswalk-queue');
  const run = newDatRun(route, undefined, { id: 'traffic-test', started_at: '2026-12-11T01:00:00Z' });
  const { car } = run;
  const [junction] = route.junctions;
  const bot = car.datTraffic.find(item => item.direction === 1);
  car.datTraffic = [bot];
  bot.active = true;
  bot.at = junction.crossingAt - 18;
  bot.speed = 8;
  car.datClock = 13.4 - junction.phaseOffset;
  hold(run, {}, 4.8);
  const line = junction.crossingAt - 2.2 + bot.vehicle.body.front - .24;
  assert.ok(bot.at <= line + .05 && bot.at >= line - .3);
  assert.ok(bot.speed < .1);
  hold(run, {}, 20);
  assert.ok(bot.at > junction.at);

  const parked = newDatRun(route);
  const point = datPoint(route.main, junction.crossingAt, DAT_LANE);
  Object.assign(parked.car, point, { yaw: -point.angle - Math.PI / 2, datClock: 13.5 - junction.phaseOffset, datTraffic: [] });
  hold(parked, {}, 5);
  for (const human of parked.car.datWalkers.values()) {
    if (human.junction === junction && human.person.cross) assert.equal(human.pose, null);
  }
});
