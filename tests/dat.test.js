import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { prepareDatAhead, advanceDat, continueDatAfterCredit, createDeliveryRoute, prepareContinuousDat, datHistory, datPoint, DAT_LANE, DAT_LONG_ROUTE, DAT_ROUTES, DAT_SAVE_INTERVAL, formatDatDistance, generateDatExploration, generateDatRoute, newDatRun, shiftDatGear, toggleDatEngine, toggleDatHandbrake } from '../src/dat.js';
import { datMainSpeedLimit, datRoadWidth, datTrunkAt, restoreDatPosition } from '../src/dat.js';
import { readDatResume, saveDatResume } from '../src/dat-resume.js';
import { DELIVERY_APRON, DELIVERY_BAY, deliveryCategories, deliveryGuidance } from '../src/dat-delivery.js';
import { acceptsDriveGearKey, continueDriveShift, requestDriveShift } from '../src/drive-controls.js';
import { advanceDatTraffic, newDatTraffic } from '../src/dat-traffic.js';
import { datBranchRails, datJunctions, datKerbs, datPavementIndex, datSignal, datWalker, planDatWalkingPaths } from '../src/dat-streets.js';
import { datPaintPlan, DAT_CENTRE_PAINT } from '../src/dat-paint.js';
import { advanceDatCoach } from '../src/dat-coach.js';
import { datGlancingMotion } from '../src/dat-physics.js';
import { datChunk, roadLabEdge, roadLabNode } from '../src/dat-road-lab.js';
import { DAT_BICYCLES, DAT_CARS, DAT_MOTORCYCLES } from '../src/dat-vehicle-types.js';
import { carFootprint, overlapsFootprint, rectangleFootprint } from '../src/driving.js';
import { locationOnPath, path, pathPoint } from '../src/exam-layout.js';
import { createProgressStore } from '../src/progress.js';
import { DAT_EXPLORATION_VEHICLES, DAT_TRAINING_VEHICLES, VEHICLES } from '../src/vehicles.js';

const STEP = 1 / 120;
const clamp = value => Math.max(0, Math.min(1, value));

test('DAT clears paint and guardrail through skewed junctions on two-way roads', () => {
  const main = path('dat', null, [[0, 0], [160, 0]]);
  const branch = { ...path('branch', null, [[45, 0], [62, 21], [92, 49], [130, 0]], { radius: 6 }), width: 3.3, kind: 'street' };
  const route = { main, sideRoads: [branch], width: 8.6, wideRoad: true, townCrossings: [45] };
  const pavement = datPavementIndex(route, datRoadWidth);
  route.junctions = datJunctions(route, datRoadWidth, () => 0, pavement);
  const paint = datPaintPlan(route, pavement);
  const branchLines = paint.lines.filter(line => line.road === branch);
  const branchPaint = datPaintPlan(route, pavement, branch);
  const mainPaint = datPaintPlan(route, pavement, main);
  assert.deepEqual(branchPaint.lines, branchLines);
  assert.deepEqual(branchPaint.arrows, []);
  assert.deepEqual(mainPaint.lines, paint.lines.filter(line => line.road === main));
  assert.deepEqual(mainPaint.arrows, paint.arrows);
  assert.ok(branchLines.some(line => line.color === DAT_CENTRE_PAINT && line.a > 16));
  assert.ok(branchLines.some(line => line.fromOffset > 2.8));
  assert.ok(branchLines.every(line => !pavement(datPoint(branch, (line.a + line.b) / 2,
    (line.fromOffset + line.toOffset) / 2), { ignore: branch })));
  assert.ok(paint.arrows.length > 0);
  assert.ok(paint.arrows.every(arrow => Math.abs(arrow.z) < route.width));
  const rails = datBranchRails(route, datRoadWidth, pavement);
  assert.ok(rails.some(rail => rail.side === 1) && rails.some(rail => rail.side === -1));
  assert.ok(rails.every(rail => [rail.a, rail, rail.b].every(point => !pavement(point, { margin: .13 }))));
  const [junction] = route.junctions;
  assert.ok(junction.stopAt < junction.crossingAt && junction.reverseStopAt > junction.reverseCrossingAt);
  assert.ok(junction.reverseCrossingAt > junction.at + 6);
});

test('DAT guardrails join continuously on both sides of a tight bend', () => {
  const main = path('dat', null, [[-500, 100], [-400, 100]]);
  for (const radius of [2, 4, 5]) {
    const branch = { ...path('branch', null, [[0, -30], [0, 0], [34, 0]], { radius }), width: 2.5 };
    const route = { main, sideRoads: [branch], width: 3.35 };
    const pavement = datPavementIndex(route, datRoadWidth);
    const rails = datBranchRails(route, datRoadWidth, pavement);
    for (const side of [-1, 1]) {
      const pieces = rails.filter(rail => rail.side === side);
      assert.ok(pieces.length > 10);
      assert.ok(pieces[0].a.z < -20 && pieces.at(-1).b.x > 26);
      for (const [index, rail] of pieces.entries()) {
        assert.ok([rail.a, rail, rail.b].every(point => !pavement(point, { margin: .13 })));
        if (index) {
          const previous = pieces[index - 1].b;
          assert.ok(Math.hypot(previous.x - rail.a.x, previous.z - rail.a.z) < .05);
        }
      }
    }
  }
});

test('DAT braking distances vary by surface and precipitation, with suspension pitch', () => {
  const main = path('dat', null, [[0, 0], [350, 0]]);
  const route = { ...DAT_ROUTES[0], main, sideRoads: [], objects: [], ridges: [], kerbs: [], branchRails: [],
    trafficPlan: [], junctions: [], bounds: { left: -10, right: 370, top: -80, bottom: 80 },
    pavement: datPavementIndex({ main, sideRoads: [], width: 4.3 }, datRoadWidth), heightAt: () => 0 };
  const stop = (weather, z) => {
    const run = newDatRun(route);
    prepare(run);
    Object.assign(run.car, { x: 20, z, yaw: -Math.PI / 2, speed: 13 });
    hold(run, { brake: true, weather }, .45);
    assert.ok(run.car.datBody.pitch < -.01);
    if (weather === 'clear') assert.equal(run.car.slip, 0);
    else assert.ok(run.car.slip > 0);
    hold(run, { brake: true, weather }, 6);
    assert.equal(run.car.speed, 0);
    assert.ok(Math.abs(run.car.datBody.pitch) < .001);
    assert.equal(run.car.slip, 0);
    assert.ok(Math.abs(run.car.datBody.heaveVelocity) < .001);
    return run.car.x - 20;
  };
  const dry = stop('clear', 2), wet = stop('rain', 2), grass = stop('rain', 18);
  assert.ok(dry < wet && wet < grass, [dry, wet, grass].join(', '));
  const cornering = weather => {
    const run = newDatRun(route);
    prepare(run);
    Object.assign(run.car, { x: 20, z: 2, yaw: -Math.PI / 2, speed: 17, steer: .27 });
    advanceDat(run, { right: true, weather }, STEP);
    return run.car.lateralAcceleration;
  };
  assert.ok(cornering('clear') > cornering('rain'));
});

test('DAT traffic uses the two car lanes and the separate outer lane in both directions', () => {
  const main = path('dat', null, [[0, 0], [300, 0]]);
  const trafficPlan = [-1, 1].flatMap(direction => [
    { direction, at: 50, vehicle: DAT_CARS[0] },
    { direction, at: 100, vehicle: DAT_CARS[1], outerLane: true },
    { direction, at: 150, vehicle: DAT_MOTORCYCLES[0] },
  ]);
  const bots = newDatTraffic({ main, wideRoad: true, trafficPlan }, 8, false);
  assert.deepEqual(bots.map(bot => Number(bot.z.toFixed(2))), [-1.6, -4.8, -7.45, 1.6, 4.8, 7.45]);
});

test('a glancing contact keeps tangential motion while a direct hit cannot slide', () => {
  const previous = { x: 0, z: 0, yaw: 0, travel: 0 };
  const car = { x: 1, z: .2, speed: 8 };
  const slide = datGlancingMotion(previous, car, { x: 0, z: 1 });
  assert.ok(slide.x > .5 && slide.z < 0 && slide.speed > 0 && slide.speed < car.speed);
  assert.equal(datGlancingMotion(previous, car, { x: 1, z: 0 }), null);
});

test('DAT exercises measure braking distance, rollback and time headway', () => {
  const car = { vehicle: VEHICLES[0], x: 0, z: 0, yaw: 0, speed: 9, travel: 0, datTraffic: [],
    course: { heightAt: (_x, z) => -z * .08 } };
  const wetBrake = { mode: 'braking' };
  advanceDatCoach(wetBrake, car, { weather: 'rain', brake: true }, STEP, 'paved');
  Object.assign(car, { speed: 0, travel: 9.5 });
  advanceDatCoach(wetBrake, car, { weather: 'rain', brake: true }, STEP, 'paved');
  assert.match(wetBrake.result, /9\.5 m/);
  const slope = { mode: 'slope' };
  advanceDatCoach(slope, car, { brake: true }, STEP);
  car.travel -= .2;
  advanceDatCoach(slope, car, {}, STEP);
  car.travel += 6;
  advanceDatCoach(slope, car, {}, STEP);
  assert.match(slope.result, /0\.20 m/);
  const following = { mode: 'following' };
  car.speed = 8;
  car.datTraffic = [{ visible: true, active: true, speed: 7, x: 0, z: -21, yaw: 0, vehicle: DAT_CARS[0] }];
  for (let i = 0; i < 9; i++) advanceDatCoach(following, car, {}, 1);
  assert.match(following.result, /2\.1 giây/);
});

test('DAT exploration generates a connected variant by seed and supports two heavy vehicles', () => {
  const first = generateDatExploration('alpha');
  const same = generateDatExploration('alpha');
  const second = generateDatExploration('beta');
  assert.equal(first.sectors.length, 6);
  assert.deepEqual(new Set(first.sectors.map(s => s.route.biome)), new Set(['city', 'plains', 'highlands', 'steppe', 'desert']));
  assert.ok(first.objects.some(object => object.cactus));
  assert.equal(first.sectors.find(s => s.route.biome === 'steppe').route.fields.length, 0);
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
    shiftDatGear(run.car, manual ? '1' : 'D', controls);
    hold(run, { throttle: true, slowClutch: true }, 2);
    assert.ok(run.car.travel > .3, `${id} drove ${run.car.travel} m`);
    assert.equal(run.elapsed, 0);
    assert.equal(run.checkpoint, 0);
    assert.ok(run.car.datClock > 0);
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

test('DAT starts and changes between D and R on the same continuous brake press', () => {
  const run = newDatRun(DAT_ROUTES[0]);
  const { car } = run;
  const heldSpace = { brake: true };
  advanceDat(run, heldSpace, STEP);
  advanceDat(run, heldSpace, STEP);
  assert.equal(requestDriveShift(car, 'D', heldSpace), null);
  assert.equal(car.gear, 'D');
  assert.equal(car.speed, 0);
  assert.equal(car.notice, '');
  for (const [target, speed] of [['R', 2], ['D', -2], ['R', 1]]) {
    car.speed = speed;
    const pending = requestDriveShift(car, target, heldSpace);
    assert.equal(pending, target);
    assert.equal(acceptsDriveGearKey({ repeat: true }, target, pending), false);
    assert.notEqual(car.gear, target);
    assert.equal(continueDriveShift(car, pending, heldSpace), pending);
    hold(run, heldSpace, .9);
    assert.equal(continueDriveShift(car, pending, heldSpace), null);
    assert.equal(car.gear, target);
    assert.equal(car.speed, 0);
  }
  for (const target of ['D', 'R', 'D', 'R']) {
    const previous = car.gear;
    assert.ok(acceptsDriveGearKey({ repeat: false }, target, null));
    assert.equal(requestDriveShift(car, target, heldSpace), null);
    assert.equal(acceptsDriveGearKey({ repeat: true }, previous, null), false);
    assert.equal(acceptsDriveGearKey({ repeat: true }, previous, target), false);
    assert.equal(car.gear, target);
  }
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
  shiftDatGear(car, manual ? '1' : 'D', pedals);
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
  toggleDatHandbrake(car, {});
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

test('DAT restores the Bùi Xá approach before the first rated checkpoint', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const id = 'resume-bui-xa';
  const route = generateDatRoute(DAT_LONG_ROUTE.id, id);
  const start = milestone => prepareContinuousDat(newDatRun(route, undefined, { id, milestone }), { startInBuiXa: true });
  const original = start(0);
  Object.assign(original.car, datPoint(original.route.main, 80, DAT_LANE), { yaw: .75, datClock: 16 });
  Object.assign(original, { distanceDriven: 74.5, elapsed: 16 });
  saveDatResume('learner', original, storage);
  assert.equal(readDatResume('other-learner', 'automatic', storage), null);
  assert.equal(readDatResume('learner', 'manual', storage), null);
  const snapshot = readDatResume('learner', 'automatic', storage);
  const resumed = start(0);
  restoreDatPosition(resumed, snapshot);
  assert.deepEqual([resumed.car.x, resumed.car.z, resumed.car.yaw], [original.car.x, original.car.z, .75]);
  assert.deepEqual([resumed.distanceDriven, resumed.elapsed, resumed.car.datClock], [74.5, 16, 16]);
  assert.equal(resumed.car.speed, 0);
  assert.equal(resumed.car.handbrake, false);
  assert.equal(resumed.car.engineOn, true);
  assert.equal(resumed.savedMilestone, 0);

  const newer = start(1);
  const newerPose = [newer.car.x, newer.car.z];
  restoreDatPosition(newer, snapshot);
  assert.deepEqual([newer.car.x, newer.car.z], newerPose);
  assert.equal(newer.checkpoint, DAT_SAVE_INTERVAL);
});

test('DAT reconstructs a streamed window and keeps credited trips in exploration', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const id = 'resume-streamed';
  const route = generateDatRoute(DAT_LONG_ROUTE.id, id);
  const milestone = Math.ceil(route.checkpoints.length / DAT_SAVE_INTERVAL);
  const start = () => prepareContinuousDat(newDatRun(route, undefined, { id, milestone }), { startInBuiXa: true });
  const original = start();
  continueDatAfterCredit(original);
  Object.assign(original.car, datPoint(original.route.main, original.route.main.length - 90));
  advanceDat(original, { brake: true }, STEP);
  assert.ok(original.route.firstSector > 0);
  original.distanceDriven = 5432;
  saveDatResume('learner', original, storage);

  const resumed = start();
  continueDatAfterCredit(resumed);
  restoreDatPosition(resumed, readDatResume('learner', 'automatic', storage));
  assert.deepEqual(resumed.route.main.points, original.route.main.points);
  assert.deepEqual(resumed.route.checkpoints, original.route.checkpoints);
  assert.deepEqual([resumed.car.x, resumed.car.z], [original.car.x, original.car.z]);
  assert.equal(resumed.distanceDriven, 5432);
  assert.equal(resumed.savedMilestone, milestone);
  assert.equal(resumed.route.exploration, true);
  assert.equal(resumed.creditReached, false);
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
  for (const trail of route.sideRoads.filter(road => road.kind === 'trail')) {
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
  assert.equal(car.engineOn, true);
  assert.equal(car.handbrake, false);
  toggleDatHandbrake(car, {});
  toggleDatEngine(car, {});
  assert.equal(car.engineOn, false);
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
  assert.equal(car.engineOn, true);
  assert.equal(car.handbrake, false);
  toggleDatHandbrake(car, {});
  toggleDatEngine(car, {});
  assert.equal(car.engineOn, false);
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

test('DAT automatic creeps in D and R after releasing the brake', () => {
  for (const gear of ['D', 'R']) {
    const run = newDatRun(DAT_ROUTES[0]);
    const { car } = run;
    const brake = { brake: true };
    shiftDatGear(car, gear, brake);
    hold(run, brake, 1);
    assert.equal(car.speed, 0);
    hold(run, {}, 3.8);
    const direction = gear === 'D' ? 1 : -1;
    assert.ok(Math.abs(car.speed * 3.6 - direction * 9) < .1);
    assert.ok(direction * car.travel > 4);
    hold(run, brake, 1);
    assert.equal(car.speed, 0);
  }
});

test('different exploration seeds can change the street graph and keep road seams tangent', () => {
  const topology = new Set();
  for (const seed of ['pho-a', 'pho-b', 'pho-c', 'pho-d']) {
    const route = generateDatExploration(seed);
    topology.add(route.sectors.map(({ route }) => route.sideRoads.length).join(','));
    for (const sector of route.sectors.slice(1)) {
      const before = datPoint(route.main, sector.at - .5);
      const after = datPoint(route.main, sector.at + .5);
      assert.ok(Math.abs(before.angle - after.angle) < 1e-9);
      assert.ok(Math.abs(before.z - after.z) < 1e-9);
      assert.ok(Math.abs(route.heightAt(before.x, before.z) - route.heightAt(after.x, after.z)) < .001);
    }
  }
  assert.ok(topology.size > 1);
});

test('DAT keeps sidewalk tiles out of the paved opening of an oblique side road', () => {
  const main = path('dat', null, [[0, 0], [72, 0]]);
  const branch = { ...path('dat-branch', null, [[34, 0], [54, 26]]), width: 3.35 };
  const route = { main, sideRoads: [branch] };
  const kerbs = datKerbs(route, [{ from: 2, to: 66, village: true }], () => 3.45);
  assert.ok(kerbs.some(kerb => kerb.side > 0 && kerb.at < 26));
  assert.ok(kerbs.some(kerb => kerb.side > 0 && kerb.at > 47));
  assert.equal(kerbs.some(kerb => kerb.side > 0 && kerb.at >= 36 && kerb.at <= 40), false);
  assert.ok(kerbs.some(kerb => kerb.side < 0 && kerb.at >= 36 && kerb.at <= 40));
});

test('Road Lab edges share seeded nodes across positive and negative chunk coordinates', () => {
  assert.equal(datChunk(-1), -1);
  assert.equal(datChunk(159), 0);
  assert.equal(datChunk(160), 1);
  for (const seed of ['village', 'city', 'edge']) {
    for (let i = -8; i < 8; i++) {
      for (let j = -8; j < 8; j++) {
        const east = roadLabEdge(seed, i, j, true);
        const north = roadLabEdge(seed, i, j, false);
        assert.deepEqual(east[0], north[0]);
        assert.deepEqual(east.at(-1), roadLabNode(seed, i + 1, j));
        assert.deepEqual(north.at(-1), roadLabNode(seed, i, j + 1));
        assert.deepEqual(east, roadLabEdge(seed, i, j, true));
      }
    }
  }
  const route = generateDatExploration('lab-district-connections');
  const streets = route.sideRoads.filter(road => road.kind === 'lab-street');
  assert.ok(streets.length > 12);
  assert.ok(streets.some(road => road.labId.endsWith(':rim') && road.length > 350));
  for (const road of streets) {
    for (const point of [road.points[0], road.points.at(-1)]) {
      assert.ok(route.sideRoads.some(other => other !== road && locationOnPath(other, point).distance < .02));
    }
  }
});

test('DAT stages the nearest sector first and reuses it on forward and reverse crossings', () => {
  const id = 'prefetch';
  const run = prepareContinuousDat(newDatRun(generateDatRoute('lien-tuyen', id), undefined, { id, milestone: 1 }));
  const factory = run.sectorFactory;
  const calls = [];
  run.sectorFactory = i => { calls.push(i); return factory(i); };
  for (const forward of [true, false]) {
    const old = run.route;
    const edge = forward ? old.main.length : 0;
    const sign = forward ? -1 : 1;
    Object.assign(run.car, datPoint(old.main, edge + sign * 420));
    calls.length = 0;
    for (let i = 0; i < 6; i++) {
      prepareDatAhead(run);
      assert.equal(calls.length, Math.min(i + 1, 4));
      assert.equal(run.route, old);
    }
    Object.assign(run.car, datPoint(old.main, edge + sign * 90));
    advanceDat(run, {}, STEP);
    assert.equal(run.route.firstSector, forward ? 4 : 0);
    assert.deepEqual(calls, forward ? [6, 7, 8, 9] : [3, 2, 1, 0]);
  }
});

test('DAT exploration loads roads ahead and restores the same road on return', () => {
  const original = generateDatExploration('streaming');
  const run = newDatRun(original);
  const { car } = run;
  for (let window = 1; window <= 3; window++) {
    const old = run.route;
    const pose = datPoint(old.main, old.finishAt - 75);
    Object.assign(car, pose);
    advanceDat(run, {}, STEP);
    assert.equal(run.route.firstSector, window * 4);
    assert.equal(run.route.sectors.length, original.sectors.length);
    assert.equal(run.route.sectors[0].route, old.sectors[4].route);
    assert.ok(locationOnPath(run.route.main, pose).distance < .001);
    assert.equal(run.completed, false);
  }
  for (let window = 2; window >= 0; window--) {
    Object.assign(car, datPoint(run.route.main, 80));
    advanceDat(run, {}, STEP);
    assert.equal(run.route.firstSector, window * 4);
    assert.equal(run.route.sectors.length, original.sectors.length);
  }
  run.route.main.points.forEach((point, index) => {
    assert.ok(Math.abs(point.x - original.main.points[index].x) < .001);
    assert.ok(Math.abs(point.z - original.main.points[index].z) < .001);
  });
  assert.equal(run.distanceDriven, 0);
});

test('DAT blocks and rural branches keep both ends connected', () => {
  for (const route of [...DAT_ROUTES, generateDatExploration('closed-network')]) {
    const roads = [route.main, ...route.sideRoads];
    if (route.scenery === 'city') assert.ok(route.sideRoads.filter(road => road.kind === 'connector').length >= 5);
    for (const branch of route.sideRoads) {
      for (const endpoint of [branch.points[0], branch.points.at(-1)]) {
        assert.ok(roads.some(road => road !== branch && locationOnPath(road, endpoint).distance < .02),
          `${route.id}: disconnected ${branch.kind} endpoint ${JSON.stringify(endpoint)}`);
      }
    }
  }
  for (const route of DAT_ROUTES) {
    const signs = route.objects.filter(object => object.kind === 'sign');
    assert.ok(signs.every(sign => ['street-name', 'speed', 'W.209', 'W.221a', 'R.420', 'R.421'].includes(sign.style)));
  }
  for (const route of DAT_ROUTES.filter(route => route.scenery !== 'city')) {
    const paved = route.sideRoads.find(road => road.kind !== 'trail' && road.rejoins !== undefined);
    assert.ok(paved.length > 90);
    assert.ok(locationOnPath(route.main, paved.points.at(-1)).distance < .001);
  }
});

test('registered DAT can enter the generated sections without replacing the car or losing the credited finish', () => {
  const registered = generateDatRoute('lien-tuyen', 'dat-linear-to-world');
  const run = prepareContinuousDat(newDatRun(registered, undefined, { id: 'dat-linear-to-world', milestone: 2 }));
  const { car } = run;
  assert.equal(run.route.checkpoints, registered.checkpoints);
  assert.equal(run.route.finishAt, registered.finishAt);
  assert.equal(run.route.metres, registered.metres);
  assert.ok(run.route.main.length > registered.main.length + 900);
  const point = datPoint(run.route.main, registered.finishAt - .02, DAT_LANE);
  Object.assign(car, point, { yaw: -point.angle - Math.PI / 2 });
  prepare(run);
  car.speed = 5;
  car.datTraffic = [];
  run.checkpoint = registered.checkpoints.length - 1;
  advanceDat(run, { throttle: true }, STEP);
  assert.equal(run.creditReached, true);
  assert.equal(run.completed, false);
  assert.ok(car.speed > 0);
  const { x, z, speed } = car;
  continueDatAfterCredit(run);
  assert.equal(car, run.car);
  assert.deepEqual([car.x, car.z, car.speed], [x, z, speed]);
  assert.equal(run.route.exploration, true);
  const window = run.route;
  Object.assign(car, datPoint(window.main, window.main.length - 90));
  advanceDat(run, { brake: true }, STEP);
  assert.equal(run.route.firstSector, 4);
  assert.ok(run.route.continuous);
});

test('the regional ring crosses every seam twice and streams while DAT credit is still pending', () => {
  const id = 'regional-ring-before-credit';
  const registered = generateDatRoute('lien-tuyen', id);
  const run = prepareContinuousDat(newDatRun(registered, undefined, { id, milestone: 1 }), { startInBuiXa: true });
  const prior = run.route;
  const ring = prior.sideRoads.filter(road => road.kind === 'regional-road');
  for (const seam of prior.sectors.slice(1)) {
    const incoming = ring.filter(road => road.rejoins === seam.at);
    const outgoing = ring.filter(road => road.at === seam.at && road.rejoins !== undefined);
    assert.equal(incoming.length, 2);
    assert.equal(outgoing.length, 2);
    for (const [index, road] of incoming.entries()) {
      const last = road.points.at(-1);
      const first = outgoing[index].points[0];
      assert.ok(Math.hypot(last.x - first.x, last.z - first.z) < .001);
      assert.ok(Math.abs(datPoint(road, road.length - .5).angle - datPoint(outgoing[index], .5).angle) < .001);
    }
  }
  const end = prior.main.points.at(-1);
  assert.equal(ring.filter(road => Math.hypot(road.points.at(-1).x - end.x, road.points.at(-1).z - end.z) < .001).length, 2);
  const tail = ring.find(road => road.rejoins === prior.main.length);
  const pose = datPoint(tail, tail.length - 70);
  const savedCheckpoint = run.checkpoint;
  Object.assign(run.car, pose);
  advanceDat(run, {}, STEP);
  const next = run.route;
  assert.equal(next.firstSector, 4);
  assert.equal(next.sectors.length, 6);
  assert.equal(next.exploration, false);
  assert.equal(run.checkpoint, savedCheckpoint);
  assert.equal(run.savedMilestone, 1);
  assert.equal(next.metres, prior.metres);
  assert.ok(next.sideRoads.some(road => road.kind === 'regional-road' && locationOnPath(road, pose).distance < .001));
  assert.ok(Math.abs(next.checkpoints[savedCheckpoint] - prior.checkpoints[savedCheckpoint] + prior.sectors[4].at) < .001);
});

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

test('the Bùi Xá approach joins the seeded network and preserves the registered DAT milestones', () => {
  const id = 'bui-xa-dat';
  const registered = generateDatRoute('lien-tuyen', id);
  const start = milestone => prepareContinuousDat(newDatRun(registered, undefined, { id, milestone }),
    { startInBuiXa: true });
  const run = start(0);
  const { route, car } = run;
  const seam = route.ratedOffset;
  assert.equal(route.sectorAt(run.progress).route.id, 'bui-xa');
  assert.deepEqual([car.x, car.z], [datPoint(route.main, route.startAt, DAT_LANE).x,
    datPoint(route.main, route.startAt, DAT_LANE).z]);
  assert.ok(seam > 1600 && seam < 1800);
  assert.ok(car.x >= route.bounds.left && car.z <= route.bounds.bottom);
  const village = route.sectors[0].route;
  assert.ok(village.kerbs.filter(kerb => kerb.village).length > 60);
  assert.ok(village.powerPoles.length > 3);
  assert.ok(route.villageWalking.flatMap(junction => junction.people).length > 4);
  assert.ok([...run.car.datWalkers.values()].some(walker => !walker.person.cross && walker.person.path));
  const lanes = village.sideRoads.filter(road => road.kind === 'village-lane');
  assert.equal(datMainSpeedLimit(route, 25), 50);
  assert.equal(datMainSpeedLimit(route, 260), 80);
  assert.equal(datTrunkAt(route, 260), true);
  assert.ok(datRoadWidth(route, 260) >= 8.5);
  assert.ok(route.branchRails.some(rail => rail.side < 0 && rail.at < 80));
  assert.ok(route.branchRails.some(rail => rail.side > 0 && rail.at < 80));
  assert.equal(lanes.length, 4);
  for (const lane of lanes) {
    assert.ok(locationOnPath(village.main, lane.points[0]).distance < .001);
    assert.ok(locationOnPath(village.main, lane.points.at(-1)).distance < .001);
  }
  const homes = village.sceneryObjects.filter(object => object.villageHouse && Math.hypot(object.x, object.z) < 80);
  assert.ok(homes.length > 20);
  assert.ok(village.fields.some(field => field.corn));
  assert.ok(village.fields.some(field => !field.corn));
  for (const kind of ['village-pond', 'village-well', 'village-banyan']) {
    assert.ok(village.sceneryObjects.some(object => object.kind === kind));
  }
  for (const home of homes) {
    const clearance = Math.hypot(home.width, home.depth) / 2;
    assert.ok(locationOnPath(village.main, home).distance > village.width + clearance);
    assert.ok(lanes.every(lane => locationOnPath(lane, home).distance > lane.width + clearance));
  }
  const loop = route.sideRoads.find(branch => branch.at === 0 && branch.rejoins > 0);
  assert.ok(loop);
  assert.equal(locationOnPath(route.main, loop.points[0]).distance, 0);
  assert.equal(locationOnPath(route.main, loop.points.at(-1)).distance, 0);
  assert.ok(locationOnPath(route.main, datPoint(loop, loop.length / 2)).distance > 10);
  assert.equal(route.sectorAt(seam + 1).route.id, 'do-thi');
  assert.equal(datPoint(route.main, seam - .1).angle, datPoint(route.main, seam + .1).angle);
  assert.deepEqual(route.objects.filter(object => object.style === 'place-name').map(object => object.text),
    ['BÙI XÁ', 'QUỐC LỘ 38', 'ĐT.281', 'CẦU GÁY']);
  assert.equal(route.metres, registered.metres);
  assert.equal(route.checkpoints[0], seam + registered.checkpoints[0]);

  const beforeSeam = datPoint(route.main, seam - .02, DAT_LANE);
  Object.assign(car, beforeSeam, { yaw: -beforeSeam.angle - Math.PI / 2, datTraffic: [] });
  prepare(run);
  car.speed = 5;
  advanceDat(run, { throttle: true }, STEP);
  assert.equal(route.sectorAt(run.progress).route.id, 'do-thi');
  assert.equal(run.checkpoint, 0);
  const next = datPoint(route.main, route.checkpoints[0] - .02, DAT_LANE);
  Object.assign(car, next, { yaw: -next.angle - Math.PI / 2 });
  advanceDat(run, { throttle: true }, STEP);
  assert.equal(run.checkpoint, 1);

  const resumed = start(2);
  assert.equal(resumed.progress, resumed.route.checkpoints[2 * DAT_SAVE_INTERVAL - 1]);
  assert.equal(resumed.checkpoint, 2 * DAT_SAVE_INTERVAL);
  assert.equal(resumed.route.sectorAt(resumed.progress).route.id, 'do-thi');
});

test('DAT caps off-road and branch speeds at 50 km/h and allows 80 on the open main road', () => {
  const main = path('dat', null, [[0, 0], [420, 0]]);
  const branch = { ...path('dat-branch', null, [[0, 16], [420, 16]]), at: 0, rejoins: 420, width: 3.1 };
  const route = { ...DAT_ROUTES[0], main, sideRoads: [branch], width: 4.8, wideRoad: true,
    highwayAt: undefined, townSections: [{ from: 0, to: 80 }], villageSidewalks: [],
    objects: [], branchRails: [], ridges: [], trafficPlan: [], junctions: [], kerbs: [] };
  const stepAt = (x, z, speed) => {
    const run = newDatRun(route);
    prepare(run);
    Object.assign(run.car, { x, z, yaw: -Math.PI / 2, speed: speed / 3.6 });
    advanceDat(run, { throttle: true }, STEP);
    return run.car.speed * 3.6;
  };
  assert.ok(stepAt(30, 2, 65) <= 50);
  assert.ok(stepAt(140, 16, 65) <= 50);
  assert.ok(stepAt(140, 32, 45) >= 44);
  assert.ok(stepAt(140, 32, 65) <= 50);
  assert.ok(stepAt(140, 2, 85) >= 79 && stepAt(140, 2, 85) <= 80);
});

test('DAT forward throttle accelerates above creeping speed on grass', () => {
  const flat = DAT_ROUTES[0];
  const route = { ...flat, main: path('dat', null, [[0, 0], [420, 0]]), sideRoads: [], objects: [],
    ridges: [], kerbs: [], trafficPlan: [], junctions: [], bounds: { left: -20, right: 440, top: -100, bottom: 100 } };
  const run = newDatRun(route);
  prepare(run);
  Object.assign(run.car, { x: 46, z: 28, yaw: -Math.PI / 2 });
  hold(run, {}, 4);
  assert.ok(Math.abs(run.car.speed * 3.6 - 9) < .1);
  hold(run, { throttle: true }, 13);
  assert.ok(run.car.speed * 3.6 > 47 && run.car.speed * 3.6 <= 50);

  const truck = newDatRun({ ...route, delivery: true }, DAT_EXPLORATION_VEHICLES.find(vehicle => vehicle.licence === 'C1'));
  prepare(truck);
  Object.assign(truck.car, { x: 46, z: 28, yaw: -Math.PI / 2 });
  hold(truck, { throttle: true }, 8);
  assert.ok(truck.car.speed * 3.6 > 13);
});

test('DAT steering builds gradually and keeps full lock during slow maneuvers', () => {
  const route = { ...DAT_ROUTES[0], objects: [], trafficPlan: [], junctions: [] };
  const run = newDatRun(route);
  hold(run, { right: true, progressiveSteering: true }, .2);
  assert.ok(run.car.steer > 0 && run.car.steer < .026);
  hold(run, { right: true, progressiveSteering: true }, 3);
  assert.equal(run.car.steer, run.car.vehicle.steerLimit);
  const touch = newDatRun(route);
  hold(touch, { right: .6, touchSteering: true, progressiveSteering: true }, .2);
  assert.ok(touch.car.steer > 0 && touch.car.steer < run.car.steer * .06);
});

test('DAT bots pass a slower bicycle on a clear straight and queue for oncoming traffic', () => {
  const bicycle = { at: 75, direction: 1, vehicle: DAT_BICYCLES[0], speed: 4, cruising: 4 };
  const follower = { at: 56, direction: 1, vehicle: DAT_CARS[0], speed: 7, cruising: 12 };
  const opposing = { at: 120, direction: -1, vehicle: DAT_CARS[1], speed: 0, cruising: 0 };
  function simulate(oncoming) {
    const route = { ...DAT_ROUTES[0], main: path('dat', null, [[0, 0], [420, 0]]),
      width: 4.2, highwayAt: undefined, objects: [], bridges: [], junctions: [], sideRoads: [], townSections: [],
      trafficPlan: oncoming ? [bicycle, follower, opposing] : [bicycle, follower] };
    const { car } = newDatRun(route);
    Object.assign(car, { x: 0, z: 15 });
    const [bike, bot] = car.datTraffic;
    let leftLane = false;
    for (let i = 0; i < 12 / STEP; i++) {
      advanceDatTraffic(route, car, 0, STEP);
      leftLane ||= bot.laneShift < -2;
      assert.equal(overlapsFootprint(bot.footprint, bike.footprint), false);
    }
    return { bike, bot, leftLane };
  }
  const clearRoad = simulate(false);
  assert.ok(clearRoad.leftLane);
  assert.ok(clearRoad.bot.at > clearRoad.bike.at + 7);
  assert.ok(Math.abs(clearRoad.bot.laneShift) < .05);
  const busyRoad = simulate(true);
  assert.equal(busyRoad.leftLane, false);
  assert.ok(busyRoad.bot.at < busyRoad.bike.at);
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

test('DAT streams a bounded grid in all four directions and restores a remote trip', () => {
  const id = 'dat-four-directions';
  const route = generateDatRoute(DAT_LONG_ROUTE.id, id);
  const start = () => prepareContinuousDat(newDatRun(route, undefined, { id, milestone: 0 }), { startInBuiXa: true });
  const run = start();
  const original = run.route;
  const visit = (i, j) => {
    Object.assign(run.car, { x: i * 320, z: j * 320 });
    advanceDat(run, { brake: true }, STEP);
    assert.equal(run.surface, 'paved');
    assert.equal(run.car.examBounds, run.route.bounds);
    assert.ok(run.car.x >= run.route.bounds.left && run.car.x <= run.route.bounds.right);
    assert.ok(run.car.z >= run.route.bounds.top && run.car.z <= run.route.bounds.bottom);
    const roads = run.route.sideRoads.filter(road => road.worldId);
    assert.equal(new Set(roads.map(r => r.worldId)).size, roads.length);
    assert.ok(run.route.sideRoads.length <= run.route.corridor.sideRoads.length + 40);
    const incident = roads.filter(r => [r.points[0], r.points.at(-1)].some(p => Math.hypot(p.x - run.car.x, p.z - run.car.z) < .01));
    assert.equal(incident.length, 4);
    return incident.map(r => r.points);
  };
  const initial = visit(-3, -3);
  for (const [x, z] of [[-4, -3], [-4, -4], [-3, -4], [-3, -3]]) visit(x, z);
  assert.deepEqual(visit(-3, -3), initial);
  visit(-50, 0);
  visit(2, -65);
  const remote = visit(3, 70);
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  saveDatResume('four', run, storage);
  const resumed = start();
  restoreDatPosition(resumed, readDatResume('four', 'automatic', storage));
  assert.equal(resumed.car.z, 70 * 320);
  assert.deepEqual(resumed.route.frontier, run.route.frontier);
  assert.deepEqual(resumed.route.sideRoads.filter(r => r.worldId && locationOnPath(r, resumed.car).distance < .01)
    .map(r => r.points), remote);
  Object.assign(run.car, datPoint(original.main, original.startAt));
  advanceDat(run, { brake: true }, STEP);
  assert.equal(run.route.frontier, undefined);
  assert.equal(run.route.sideRoads, original.sideRoads);
  assert.equal(run.checkpoint, 0);
});

test('DAT leaves the full signal box clear while retaining both outside edge lines', () => {
  const main = path('dat', null, [[0, 0], [160, 0]]);
  const route = { main, wideRoad: true, sideRoads: [], townCrossings: [80] };
  route.junctions = datJunctions(route, datRoadWidth, () => 0);
  const [junction] = route.junctions;
  const { lines, arrows } = datPaintPlan(route);
  const inside = lines.filter(l => l.b > junction.stopAt && l.a < junction.reverseStopAt);
  assert.ok(inside.some(l => l.fromOffset > 8) && inside.some(l => l.fromOffset < -8));
  assert.ok(inside.every(l => Math.abs(l.fromOffset) > 8));
  assert.ok(arrows.every(a => a.at + 1.8 < junction.stopAt || a.at - 1.8 > junction.reverseStopAt));
});

test('DAT clears both yellow lines at a T and joins the outer edge across a grid seam', () => {
  const main = path('dat', null, [[0, 0], [160, 0]]);
  const branch = (a, b) => ({ ...path('branch', null, [a, b]), width: 3.65 });
  const first = branch([80, 0], [80, 60]);
  const second = branch([80, 60], [80, 120]);
  const route = { main, wideRoad: true, sideRoads: [first, second], junctions: [] };
  const { lines } = datPaintPlan(route);
  const across = lines.filter(l => l.road === main && l.a <= 80 && l.b >= 80);
  assert.ok(across.length && across.every(l => l.fromOffset < -8));
  assert.ok(lines.some(l => l.road === first && l.b === first.length));
  assert.ok(lines.some(l => l.road === second && l.a === 0));
});

test('Khám phá keeps the chosen regions on new roads and leaves DAT progress untouched', () => {
  const regions = ['desert', 'city', 'steppe'];
  const run = newDatRun(generateDatExploration('chosen-regions', regions));
  const checkRegions = () => assert.deepEqual(run.route.sectors.map(s => s.route.biome),
    Array.from({ length: 6 }, (_, i) => regions[(run.route.firstSector + i) % regions.length]));
  checkRegions();
  Object.assign(run.car, datPoint(run.route.main, run.route.main.length - 90));
  advanceDat(run, { brake: true }, STEP);
  assert.equal(run.route.firstSector, 4);
  checkRegions();
  Object.assign(run.car, datPoint(run.route.main, 80));
  advanceDat(run, { brake: true }, STEP);
  assert.equal(run.route.firstSector, 0);
  checkRegions();
  assert.equal(run.checkpoint, 0);
  saveDatResume('learner', run, { setItem: () => assert.fail('overwrote DAT trip') });
  const desert = newDatRun(generateDatExploration('only-desert', ['desert']));
  Object.assign(desert.car, { x: -3200, z: 0 });
  advanceDat(desert, { brake: true }, STEP);
  assert.ok(desert.route.sectors.every(s => s.route.biome === 'desert'));
  assert.ok(desert.route.objects.some(o => o.x < -2500 && o.cactus));
  assert.ok(!desert.route.objects.some(o => o.x < -2500 && o.kind === 'building'));
});

test('Steppe flowers repeat by position and highland tracks gain relief away from the main road', async () => {
  const { landscapePatch } = await import('../src/dat-landscape.js');
  const meadow = generateDatExploration('flowers', ['steppe']);
  const patch = landscapePatch(meadow, 0, 0);
  assert.deepEqual(landscapePatch(meadow, 0, 0), patch);
  assert.deepEqual(landscapePatch(meadow,0,0,false),{...patch,flowers:[]});
  const mixed={...meadow,sectors:[{x:0,route:{biome:'steppe'}},{x:16,route:{biome:'highlands'}}]};
  assert.deepEqual(landscapePatch(mixed,0,0,false),{...landscapePatch(mixed,0,0),flowers:[]});
  assert.ok(patch.flowers.length > 20 && new Set(patch.flowers.map(f => f.color)).size > 1);
  assert.ok(patch.flowers.every(p => !meadow.pavement(p, { margin: 1.2 })));
  const hills = generateDatExploration('flowers', ['highlands']);
  const { rocks, pines } = landscapePatch(hills, 4, 2);
  assert.ok(rocks.length && pines.length);
  assert.ok([...rocks, ...pines].every(p => !hills.pavement(p, { margin: 1.9 })));
  const branch = hills.sideRoads.find(r => r.kind === 'regional-road');
  const points = Array.from({ length: 100 }, (_, i) => datPoint(branch, 80 + i * 2));
  const samples = points.map(p => hills.heightAt(p.x, p.z));
  assert.ok(Math.max(...samples) - Math.min(...samples) > 2);
  const pass = hills.sectors[0].route.main;
  const peaks = pass.points.filter((p, i, list) => i && i < list.length - 1
    && Math.abs(p.z) > 40 && (p.z - list[i-1].z) * (p.z - list[i+1].z) > 0);
  assert.equal(peaks.length, 4);
  const span = pass.points.at(-1).x;
  const crest = hills.heightAt(span * .55, 0);
  assert.ok(crest > 19);
  let last = 0;
  for (let x = 1; x < span; x++) {
    const y = hills.heightAt(x, 0);
    assert.ok(Math.abs(y - last) < .20);
    assert.ok(x < span * .6 ? y >= last : y <= last);
    last = y;
  }
});

test('a shallow scrape along a fixed barrier retains motion and produces less impact than a frontal hit',()=>{
  const strike=yaw=>{
    const main=path('dat',null,[[0,0],[350,0]]);
    const wall={x:20,z:5,name:'lan can',footprint:rectangleFootprint(20,5,0,20,.2)};
    const route={...DAT_ROUTES[0],main,sideRoads:[],objects:[wall],ridges:[],kerbs:[],branchRails:[],
      trafficPlan:[],junctions:[],heightAt:()=>0,bounds:{left:-10,right:370,top:-80,bottom:80}};
    const run=newDatRun(route);
    prepare(run);
    const car=run.car;
    const {front,halfWidth}=car.vehicle.body;
    const z=4.899+front*Math.sin(yaw)-halfWidth*Math.abs(Math.cos(yaw));
    Object.assign(car,{x:20,z,yaw:-Math.PI/2-yaw,speed:10});
    advanceDat(run,{},STEP);
    assert.equal(car.impact?.kind,'collision');
    return car;
  };
  const scrape=strike(.25), direct=strike(Math.PI/2);
  assert.ok(scrape.speed>0&&direct.speed===0);
  assert.ok(scrape.impact.strength<direct.impact.strength);
});

test('incremental city streaming preserves the direct build and never exposes partial roads', () => {
  const run = newDatRun(generateDatExploration('street', ['city']));
  const original = run.route;
  const end = original.main.length;
  Object.assign(run.car, datPoint(original.main, end - 420));
  let steps = 0;
  while (prepareDatAhead(run)) {
    assert.equal(run.route, original);
    assert.ok(++steps < 5000);
  }
  assert.ok(steps >= 4);
  Object.assign(run.car, datPoint(original.main, end - 90));
  advanceDat(run, {}, STEP);
  const origin = original.sectors[4];
  const direct = generateDatExploration('street', ['city'], { firstSector:4, origin });
  assert.equal(run.route.firstSector, 4);
  assert.deepEqual(run.route.main.points, direct.main.points);
  assert.deepEqual(run.route.kerbs, direct.kerbs);
  assert.deepEqual(run.route.branchRails, direct.branchRails);
  assert.deepEqual(run.route.objects.map(o => [o.kind,o.x,o.z]), direct.objects.map(o => [o.kind,o.x,o.z]));
});

test('city signs, signal posts and dropped kerbs clear intersections across seeds', () => {
  for (const seed of ['roads512','roads513','roads514']) {
    const route = generateDatExploration(seed, ['city']);
    assert.equal(new Set(route.places.map(p=>p.id)).size,route.places.length);
    assert.ok(route.kerbs.some(k => k.lowered));
    assert.ok(route.kerbs.some(k => !k.lowered));
    assert.ok(route.objects.some(o => o.style === 'street-name'));
    for (const j of route.junctions) assert.equal(j.lights.length, 4);
    for (const o of route.objects.filter(o => ['sign','traffic'].includes(o.kind))) {
      assert.equal(route.pavement(o.footprint,{margin:.5}),false,seed);
      if (o.style === 'speed') assert.equal(Number(o.text),datMainSpeedLimit(route,o.at));
      if (o.kind === 'sign') assert.ok(route.junctions.every(j => o.at < j.crossingAt-2 || o.at > j.reverseCrossingAt+2));
    }
  }
});

test('pedestrian contact transfers motion, brakes once and lets the walker resume', () => {
  for (const speed of [1, 10, -5]) {
    const main = path('dat', null, [[0,0],[200,0]]);
    const route = {...DAT_ROUTES[0],main,sideRoads:[],junctions:[],villageWalking:[],objects:[],
      branchRails:[],kerbs:[],trafficPlan:[],ridges:[],heightAt:()=>0,
      bounds:{left:0,right:200,top:-40,bottom:40}};
    const run = newDatRun(route), car = run.car;
    Object.assign(car,{engineOn:true, handbrake:false, gear:speed>0?'D':'R',speed,x:40,z:0,yaw:-Math.PI/2});
    const x = car.x - (speed>0 ? car.vehicle.body.front-.243 : car.vehicle.body.rear+.243);
    const person = {cross:true,side:1,delay:0,path:path('walk',null,[[x,-6],[x,6]])};
    const w = {person, junction:{phaseOffset:0}, pose:{x,z:0,angle:Math.PI/2}, distance:0,crossing:6/1.55};
    car.datWalkers.set(person,w);
    advanceDat(run,{},STEP);
    assert.ok(w.reaction, String(speed));
    assert.ok(car.speed*speed>0 && Math.abs(car.speed)<Math.abs(speed),JSON.stringify([speed,car.speed,w.reaction]));
    const until = run.walkerBrakeUntil;
    hold(run,{throttle:true},.25);
    assert.ok(w.reaction.lean>0);
    assert.ok((w.pose.x-x)*speed>0);
    assert.equal(run.walkerBrakeUntil,until);
    hold(run,{brake:true},6);
    assert.ok(!w.reaction, JSON.stringify([speed,w.pose,car.x]));
    assert.ok(w.pose === null || w.pose.z > 0);
  }
});

test('walker recoil stops at a wall, fades and works in the opposite direction', async () => {
  const {bumpWalker, advanceWalkerReaction, walkerFootprint} = await import('../src/dat-impact.js');
  const wall = rectangleFootprint(0,.8,0,4,.2);
  const route = {objects:[{footprint:wall}], branchRails:[], ridges:[],
    bounds:{left:-20,right:20,top:-20,bottom:20}};
  const car = {x:8,z:8,yaw:0,datWalkers:new Map()};
  const walker = {pose:{x:0,z:0,angle:0},person:{cross:false},clock:0,distance:0};
  for (const direction of [1,-1]) {
    bumpWalker(walker,{x:0,z:direction},8);
    for (let i=0;i<60;i++) {
      advanceWalkerReaction(route,car,walker,[],STEP,()=>null);
      assert.ok(!overlapsFootprint(walkerFootprint(walker.pose),wall));
    }
    assert.ok(direction>0 ? walker.pose.z>0 && walker.pose.z<.5 : walker.pose.z < -1);
    for (let i=0;i<600 && walker.reaction;i++) advanceWalkerReaction(route,car,walker,[],STEP,()=>null);
    assert.equal(walker.reaction,null);
    assert.equal(walker.pose.z,0);
  }
});
