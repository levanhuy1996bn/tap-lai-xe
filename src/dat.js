import { advance, blockingFootprintContact, carFootprint, moveTowards, newSession, overlapsFootprint, rectangleFootprint, worldPoint } from './driving.js';
import { locationOnPath, path, pathPoint } from './exam-layout.js';
import { isManual } from './manual-driving.js';
import { coldStart, START_PROMPT } from './drive-controls.js';
import { datPoint, datRandom } from './dat-geometry.js';
import { datJunctions, datKerbs, DAT_SIGNAL_POST, planDatWalkingPaths } from './dat-streets.js';
import { datHour, quietDatTraffic } from './dat-clock.js';
import { advanceDatTraffic, datTrafficPlan, datWalkers, newDatTraffic } from './dat-traffic.js';
import { bumpDatTraffic, trafficImpactNotice, trafficImpactSpeed } from './dat-impact.js';

export { shiftDriveGear as shiftDatGear, toggleDriveEngine as toggleDatEngine, toggleDriveHandbrake as toggleDatHandbrake } from './drive-controls.js';
export { datPoint } from './dat-geometry.js';
export { DAT_TARGETS, formatDatDistance } from './dat-distance.js';

const START = 7;
const END_BUFFER = 10;
const CHECKPOINT_SPACING = 2;
export const DAT_PREFIX = 'dat:trip:';
export const DAT_LANE = 1.8;
const MOUNTAIN_STOP = 'Đã chạm sườn núi. Lùi xe để quay lại đường.';
const KERB_NOTICE = 'Xe vừa leo lên vỉa hè. Giảm ga và trở lại phần đường.';
const DRIVE_PROMPTS = {
  parking: 'Hạ phanh tay trước khi tăng ga.',
  gear: 'Vào số tiến hoặc số lùi trước khi tăng ga.',
};

export const DAT_SAVE_INTERVAL = 10;
export const DAT_BUILDING_WIDTH = 8.5;
export const DAT_BUILDING_DEPTH = 7;
export const DAT_POLE_WIDTH = .16;
export const DAT_RAIL_LENGTH = 5.1;
export const DAT_RAIL_WIDTH = .15;

export function datRoadWidth(route, at) {
  if (route.sectors) {
    const sector = route.sectorAt(at);
    const local = at - sector.at;
    const width = datRoadWidth(sector.route, local);
    const remaining = sector.route.main.length - local;
    if (!sector.next || remaining >= 24) return width;
    return width + (sector.next.width - width) * (1 - remaining / 24);
  }
  if (route.highwayAt === undefined) return route.width;
  const exit = route.highwayEnd === undefined ? 1 : (route.highwayEnd - at) / 27;
  return route.width + (7.2 - route.width) * Math.max(0, Math.min(1, (at - route.highwayAt) / 28, exit));
}

function solid(kind, name, point, length, width, extra = {}) {
  const { x, z, angle, at } = point;
  return { kind, name, x, z, angle, at, ...extra, footprint: rectangleFootprint(x, z, angle, length, width) };
}

function sign(point, name, extra) {
  // Sign's post is set back 6 cm from the centre of its panel.
  const post = { ...point, x: point.x + Math.sin(point.angle) * .06, z: point.z - Math.cos(point.angle) * .06 };
  return { ...solid('sign', 'biển báo', post, .085, .085, extra), ...point, text: name };
}

function sceneryObjects(route, jitter) {
  const { main, scenery, highwayAt, sideRoads } = route;
  const city = scenery === 'city';
  const objects = [];
  const clearOfBranches = (point, clearance) => sideRoads.every(branch =>
    locationOnPath(branch, point).distance > branch.width + clearance);
  const addBuilding = (point, height, index, city) => {
    if (clearOfBranches(point, 6)) {
      objects.push(solid('building', 'nhà', point, DAT_BUILDING_WIDTH, DAT_BUILDING_DEPTH, { height, index, city }));
    }
  };
  for (let i = 0; i < (city ? 30 : 49); i++) {
    const at = 7 + (i * 17.6) % (main.length - 12) + jitter(4);
    const offset = (i % 2 ? 1 : -1) * (11 + (i % 7) * 3 + jitter(2));
    const point = { ...datPoint(main, at, offset), angle: 0 };
    if (city && at < 250 && i % 4 !== 0) {
      addBuilding(point, 6.3 + (i % 5) * 2.5 + jitter(1), i, true);
    } else if (clearOfBranches(point, .5) && !route.fields.some(field => {
      const tree = rectangleFootprint(point.x, point.z, 0, 1.4, 1.4);
      return overlapsFootprint(tree, rectangleFootprint(field.x, field.z, field.angle, field.length, field.width));
    })) {
      const scale = .78 + (i % 4) * .19 + jitter(.12);
      objects.push(solid('tree', 'thân cây', point, .34 * scale, .34 * scale, { scale, seed: 26 + i }));
    }
  }
  if (scenery === 'highlands') {
    [25, 305, 358].forEach((at, i) => addBuilding(datPoint(main, at, 16), 3.2, i, false));
    for (const [i, at] of [42, 117, 205, 282, 381].entries()) {
      const point = datPoint(main, at + jitter(7), (i % 2 ? 1 : -1) * (31 + jitter(4)));
      if (clearOfBranches(point, 15)) {
        objects.push(solid('terrace', 'bờ ruộng bậc thang', point, 22, 17, { tiers: 4 + i % 2, rise: .78 + jitter(.12) }));
      }
    }
  }
  if (city) {
    for (let i = 0; i < 12; i++) {
      const point = datPoint(main, 14 + i * 19, i % 2 ? -5.6 : 5.6);
      if (clearOfBranches(point, .35)) objects.push(solid('pole', 'cột đèn', { ...point, angle: 0 }, DAT_POLE_WIDTH, DAT_POLE_WIDTH));
    }
  }
  if (route.destinationAt !== undefined) {
    for (let i = 0; i < 7; i++) {
      const at = route.destinationAt + 6 + Math.floor(i / 2) * 18 + jitter(3);
      const p = datPoint(main, at, (i % 2 ? 1 : -1) * (12 + jitter(2)));
      addBuilding(p, 4.9 + i % 4 + jitter(.85), i + 2, true);
    }
  }
  if (highwayAt !== undefined) {
    for (let at = highwayAt + 30; at + 2.5 < (route.highwayEnd ?? main.length) - (route.highwayEnd ? 27 : 0); at += 5) {
      for (const side of [-7.6, 7.6]) {
        objects.push(solid('rail', 'lan can', datPoint(main, at, side), DAT_RAIL_LENGTH, DAT_RAIL_WIDTH));
      }
    }
  }
  return objects;
}

function routeSigns(route) {
  const markers = [
    ...[...new Map(route.sideRoads.map(branch => [branch.at, branch])).values()].map(branch =>
      [branch.at - 9, branch.kind === 'trail' ? 'ĐƯỜNG MÒN' : 'GIAO LỘ']),
    ...(route.sectors ?? [{ at: 0, route }]).flatMap(sector => sector.route.highwayAt === undefined
      ? [] : [[sector.at + sector.route.highwayAt - 8, 'NHẬP CAO TỐC']]),
  ];
  return markers.flatMap(([at, text]) => {
    for (const shift of [0, -3, 3, -6, 6, -9, 9, -12]) {
      const station = at + shift;
      const point = datPoint(route.main, station, datRoadWidth(route, station) + 1.3);
      if (route.sideRoads.every(branch => locationOnPath(branch, point).distance > branch.width + .85)) {
        return [sign({ ...point, angle: point.angle + Math.PI / 2 }, text, { height: 1.6 })];
      }
    }
    return [];
  });
}

function placeRidges(main, sideRoads, width, jitter) {
  return Array.from({ length: 14 }, (_, i) => {
    const at = i * main.length / 13;
    const side = i % 2 ? -1 : 1;
    const radiusX = 36 + jitter(4);
    const radiusZ = 29 + jitter(4);
    let offset = 57 + i % 3 * 8 + jitter(5);
    let center = datPoint(main, at, side * offset);
    while (sideRoads.some(road =>
      locationOnPath(road, center).distance < Math.max(radiusX, radiusZ) + road.width + 3) ||
      locationOnPath(main, center).distance < Math.max(radiusX, radiusZ) + width + 3) {
      offset += 5;
      center = datPoint(main, at, side * offset);
    }
    return { x: center.x, z: center.z, radiusX, radiusZ, height: 15 + i % 4 * 5 + jitter(4) };
  });
}

function decorateRoute(route, scenery, random, seed) {
  const junctions = datJunctions(route, datRoadWidth, random);
  const lamps = junctions.flatMap(junction => junction.lights.map(light =>
    solid('traffic', 'cột đèn giao thông', light, DAT_SIGNAL_POST, DAT_SIGNAL_POST)));
  const kerbs = datKerbs(route, route.townSections, datRoadWidth);
  const objects = [...scenery, ...routeSigns(route), ...lamps];
  junctions.forEach(junction => planDatWalkingPaths(route, junction, objects));
  return { ...route, kerbs, junctions, sceneryObjects: scenery, objects,
    trafficPlan: seed ? datTrafficPlan(route, random) : [] };
}

function fieldPlots(route, jitter) {
  if (route.scenery !== 'plains') return [];
  const fields = [];
  for (let at = 17; at < route.destinationAt - 22; at += 37) {
    for (const side of [-1, 1]) {
      for (const offset of [20, 43, 67]) {
        const point = datPoint(route.main, at + jitter(5), side * (offset + jitter(1.5)));
        if (route.sideRoads.some(branch => locationOnPath(branch, point).distance < branch.width + 19)) continue;
        if (point.x > 4 && point.x < 96 && Math.abs(point.z - 57) < 13) continue;
        fields.push({ ...point, length: 27 + jitter(3), width: 13 + jitter(2), hue: Math.floor(3 + jitter(3)) });
      }
    }
  }
  return fields;
}

function defineRoute(spec, seed) {
  const { id, vertices, grades, branches, ...options } = spec;
  const main = path('dat', null, vertices, { radius: spec.radius });
  const random = datRandom(`dat-v1:${seed ?? 'template'}:${id}`);
  const jitter = amount => seed ? (random() * 2 - 1) * amount : 0;
  const destinationAt = id === 'dong-bang' ? main.length - 82 : undefined;
  const arrivalJunction = destinationAt === undefined ? [] : [destinationAt + 38];
  const townCrossings = id === 'do-thi' ? [58, 237] : arrivalJunction;
  const townSections = id === 'do-thi' ? [{ from: 0, to: 249 }]
    : arrivalJunction.map(() => ({ from: destinationAt, to: main.length }));
  const sideSpecs = [...branches, ...arrivalJunction.flatMap(at => [-1, 1].map(side =>
    ({ at, kind: 'street', ends: [[at, side * 26], [at + 5, side * 56]] })))];
  const sideRoads = sideSpecs.map(({ at, ends, kind, rejoins }) => {
    const varied = ends.map(([along, across], i) => i === 0 || kind !== 'trail'
      ? [along, across] : [along + jitter(3), across + jitter(5)]);
    const branch = path('dat-branch', null, [[at, 0], ...varied, ...(rejoins ? [[rejoins, 0]] : [])].map(([along, across]) => {
      const point = datPoint(main, along, across);
      return [point.x, point.z];
    }), { radius: 8 });
    return { ...branch, at, rejoins, kind, width: kind === 'trail' ? 1.75 : 3.4 };
  });
  const finishAt = main.length - END_BUFFER;
  function elevation(at) {
    return grades.reduce((height, [start, end, peak]) => {
      const fraction = Math.max(0, Math.min(1, (at - start) / (end - start)));
      return height + peak * Math.sin(Math.PI * fraction) ** 2;
    }, 0);
  }
  function heightAt(x, z) {
    return elevation(locationOnPath(main, { x, z }).at);
  }
  let metres = 0;
  for (let at = START; at < finishAt; at++) {
    const next = Math.min(at + 1, finishAt);
    metres += Math.hypot(next - at, elevation(next) - elevation(at));
  }
  const checkpoints = Array.from({ length: Math.ceil((finishAt - START) / CHECKPOINT_SPACING) }, (_, i) =>
    Math.min(finishAt, START + (i + 1) * CHECKPOINT_SPACING));
  const bounds = {
    left: Math.min(...main.points.map(p => p.x)) - 45, right: Math.max(...main.points.map(p => p.x)) + 45,
    top: Math.min(...main.points.map(p => p.z)) - 110, bottom: Math.max(...main.points.map(p => p.z)) + 110,
  };
  const ridges = spec.scenery === 'highlands' ? placeRidges(main, sideRoads, spec.width, jitter) : [];
  const route = { ...options, id, main, sideRoads, ridges, startAt: START, finishAt, metres: Math.round(metres), bounds,
    heightAt, checkpoints, destinationAt, highwayEnd: destinationAt, townCrossings, townSections };
  route.fields = fieldPlots(route, jitter);
  return decorateRoute(route, sceneryObjects(route, jitter), random, seed);
}

const DAT_SPECS = [
  {
    id: 'do-thi', title: 'Qua khu đô thị', scenery: 'city', detail: 'Phố có vạch sang đường, giao lộ và lối nhập cao tốc.',
    width: 3.8, radius: 21, highwayAt: 260, vertices: [[0, 0], [105, 0], [158, -16], [222, -16], [268, -3], [375, -3]],
    grades: [[194, 295, 1.8]], branches: [
      { at: 58, kind: 'street', ends: [[58, -54], [78, -77]] },
      { at: 58, kind: 'street', ends: [[58, 62]] },
      { at: 237, kind: 'street', ends: [[235, 25], [219, 66]] },
      { at: 237, kind: 'street', ends: [[237, -27], [226, -57]] },
    ],
  },
  {
    id: 'cao-nguyen', title: 'Đèo cao nguyên', scenery: 'highlands', detail: 'Dốc lên xuống, cua liên tiếp, làng ven đèo và đường mòn.',
    width: 3.65, radius: 33, vertices: [[0, 0], [75, 0], [130, -43], [173, -45], [220, -9], [275, 19], [332, 7], [395, 7]],
    grades: [[20, 226, 8.2], [220, 387, 5.7]], branches: [
      { at: 64, kind: 'trail', ends: [[83, 24], [107, 36], [128, 60], [178, 58], [209, 31]], rejoins: 227 },
      { at: 329, kind: 'trail', ends: [[344, -23], [361, -46], [384, -52], [402, -26]], rejoins: 417 },
    ],
  },
  {
    id: 'dong-bang', title: 'Qua đồng bằng', scenery: 'plains', detail: 'Đường làng, ruộng và kênh ven đường, rồi nhập đoạn cao tốc.',
    width: 3.65, radius: 26, highwayAt: 222, vertices: [[0, 0], [113, 0], [169, 22], [211, 22], [255, 3], [438, 3]],
    grades: [[114, 186, 1.3]], branches: [
      { at: 87, kind: 'trail', ends: [[100, 29], [128, 44], [153, 44], [180, 45], [201, 31]], rejoins: 218 },
      { at: 87, kind: 'street', ends: [[87, -61]] },
    ],
  },
];
export const DAT_ROUTES = DAT_SPECS.map(spec => defineRoute(spec));

function connectRoutes(routes, seed) {
  const points = [], sectors = [], sideRoads = [], ridges = [], townCrossings = [], townSections = [];
  let x = 0, z = 0, at = 0;
  for (const [index, route] of routes.entries()) {
    const translate = point => ({ ...point, x: point.x + x, z: point.z + z });
    sectors.push({ route, x, z, at, next: routes[index + 1] });
    points.push(...route.main.points.slice(index ? 1 : 0).map(p => ({ ...translate(p), at: p.at + at })));
    sideRoads.push(...route.sideRoads.map(branch => ({
      ...branch, at: branch.at + at, rejoins: branch.rejoins === undefined ? undefined : branch.rejoins + at,
      points: branch.points.map(translate),
    })));
    townCrossings.push(...route.townCrossings.map(crossing => crossing + at));
    townSections.push(...route.townSections.map(section => ({ from: section.from + at, to: section.to + at })));
    ridges.push(...route.ridges.map(translate));
    ({ x, z, at } = points.at(-1));
  }
  const main = { ...routes[0].main, points, length: at };
  const finishAt = main.length - END_BUFFER;
  const sectorAt = at => sectors.findLast(sector => at >= sector.at) ?? sectors[0];
  const heightAt = (x, z) => {
    const sector = sectors.findLast(sector => x >= sector.x) ?? sectors[0];
    return sector.route.heightAt(x - sector.x, z - sector.z);
  };
  const checkpoints = Array.from({ length: Math.ceil((finishAt - START) / CHECKPOINT_SPACING) }, (_, i) =>
    Math.min(finishAt, START + (i + 1) * CHECKPOINT_SPACING));
  let metres = 0;
  for (let at = START; at < finishAt; at++) {
    const next = Math.min(at + 1, finishAt);
    const a = pathPoint(main, at), b = pathPoint(main, next);
    metres += Math.hypot(next - at, heightAt(b.x, b.z) - heightAt(a.x, a.z));
  }
  const route = {
    id: 'lien-tuyen', title: 'Liên tuyến DAT', detail: 'Phố trung tâm → Cao nguyên → Đồng bằng → Phố ven sông.',
    main, sideRoads, ridges, sectors, sectorAt, heightAt, checkpoints, townCrossings, townSections,
    startAt: START, finishAt, metres: Math.round(metres),
    bounds: { left: -45, right: x + 45, top: Math.min(...points.map(p => p.z)) - 110, bottom: Math.max(...points.map(p => p.z)) + 110 },
  };
  const objects = sectors.flatMap(({ route: sector, x, z, next }) => sector.sceneryObjects.filter(object =>
    !next || object.kind !== 'rail' || object.at < sector.main.length - 27).map(object => ({
    ...object, x: object.x + x, z: object.z + z,
    footprint: { ...object.footprint, x: object.footprint.x + x, z: object.footprint.z + z },
  })));
  return decorateRoute(route, objects, datRandom(`dat-v1:${seed ?? 'template'}:junctions`), seed);
}

export const DAT_LONG_ROUTE = connectRoutes(DAT_ROUTES);

export function generateDatRoute(routeId, tripId) {
  if (routeId === DAT_LONG_ROUTE.id) return connectRoutes(DAT_SPECS.map(spec => defineRoute(spec, tripId)), tripId);
  return defineRoute(DAT_SPECS.find(spec => spec.id === routeId), tripId);
}

export function datHighway(route, at, distancePastEntry = 28) {
  const sector = route.sectors?.length ? route.sectorAt(at) : null;
  const road = sector?.route ?? route;
  const local = at - (sector?.at ?? 0);
  return road.highwayAt !== undefined && local >= road.highwayAt + distancePastEntry
    && local < (road.highwayEnd === undefined ? sector?.next ? road.main.length - 24 : Infinity : road.highwayEnd - 27);
}

export function newDatRun(route, vehicle, saved) {
  const checkpoint = Math.min((saved?.milestone ?? 0) * DAT_SAVE_INTERVAL, route.checkpoints.length);
  const progress = route.checkpoints[checkpoint - 1] ?? route.startAt;
  const start = datPoint(route.main, progress, DAT_LANE);
  const car = newSession({
    id: 'chay-dat', title: route.title, lines: [], heightAt: route.heightAt,
    start: { ...start, yaw: -start.angle - Math.PI / 2 },
  }, route.bounds, vehicle);
  coldStart(car);
  car.datClock = saved?.seconds ?? 0;
  car.datStartedAt = saved?.started_at ? Date.parse(saved.started_at) : Date.now();
  car.datTraffic = newDatTraffic(route, progress, quietDatTraffic(datHour(car)));
  car.datWalkers = datWalkers(route);
  return { id: saved?.id ?? crypto.randomUUID(), route, car, checkpoint, progress, elapsed: saved?.seconds ?? 0,
    savedMilestone: saved?.milestone ?? 0, pedalPressure: { throttle: 0, brake: 0 }, completed: false };
}

export function advanceDat(run, input, dt) {
  if (run.completed) return;
  const { route, car } = run;
  car.datClock += dt;
  if (run.trafficNotice && car.datClock >= run.trafficNotice.until) {
    if (car.notice === run.trafficNotice.text) car.notice = '';
    run.trafficNotice = null;
  }
  const before = locationOnPath(route.main, car);
  advanceDatTraffic(route, car, before.at, dt);
  const onRoad = before.distance < datRoadWidth(route, before.at) + 0.15;
  const onBranch = !onRoad && route.sideRoads.some(branch => locationOnPath(branch, car).distance <= branch.width);
  const fastRoad = datHighway(route, before.at);
  const previous = { x: car.x, z: car.z, yaw: car.yaw, travel: car.travel, reversed: car.reversed };
  const stalls = car.stalls;
  if (input.throttle && !input.brake && !car.notice) {
    if (!car.engineOn) car.notice = isManual(car.vehicle) ? 'Về N, giữ phanh và đạp hết côn để nổ máy.' : START_PROMPT;
    else if (car.handbrake) car.notice = DRIVE_PROMPTS.parking;
    else if (car.gear === 'P' || car.gear === 'N') car.notice = DRIVE_PROMPTS.gear;
  }
  const { pedalPressure } = run;
  const pressingGas = input.throttle && !input.brake && car.engineOn && !car.handbrake && !['N', 'P'].includes(car.gear);
  pedalPressure.throttle = moveTowards(pedalPressure.throttle, Number(Boolean(pressingGas)), dt * (pressingGas ? 1.4 : 4));
  pedalPressure.brake = moveTowards(pedalPressure.brake, Number(Boolean(input.brake)), dt * (input.brake ? 2.4 : 6));
  advance(car, { ...input, handbrake: car.handbrake, slowClutch: true, pedalPressure,
    driveSpeed: (onRoad ? fastRoad ? 80 : 44 : onBranch ? 27 : 10) / 3.6 }, dt);
  if (car.stalls > stalls) car.notice = 'Chết máy. Về N, giữ phanh và đạp hết côn để nổ máy lại.';
  if (car.started) run.elapsed += dt;
  if (car.travel !== previous.travel) {
    const { halfWidth, front, rear } = car.vehicle.body;
    const hitRidge = route.ridges.some(ridge => {
      // Skip distant ridges before calculating the positions of the vehicle corners.
      if (Math.abs(car.x - ridge.x) > ridge.radiusX + 5 || Math.abs(car.z - ridge.z) > ridge.radiusZ + 5) return false;
      return [-halfWidth, halfWidth].some(side => [front, rear].some(end => {
        const { x, z } = worldPoint(car, side, end);
        return ((x - ridge.x) / ridge.radiusX) ** 2 + ((z - ridge.z) / ridge.radiusZ) ** 2 <= .94 ** 2;
      }));
    });
    const footprint = carFootprint(car);
    const previousFootprint = carFootprint({ ...previous, vehicle: car.vehicle });
    const blocking = other => other && blockingFootprintContact(previousFootprint, footprint, other);
    const obstacle = route.objects.find(object => blocking(object.footprint));
    let traffic;
    let normal;
    for (const bot of car.datTraffic) {
      normal = blocking(bot.footprint);
      if (normal) {
        traffic = bot;
        break;
      }
    }
    const pedestrian = car.datTraffic.find(bot => blocking(bot.crash?.riderFootprint))?.crash
      ?? [...car.datWalkers.values()].find(({ pose }) => {
        if (!pose || Math.abs(pose.x - car.x) > 6 || Math.abs(pose.z - car.z) > 6) return false;
        return blocking(rectangleFootprint(pose.x, pose.z, pose.angle, .48, .48));
      });
    if (hitRidge || obstacle || traffic || pedestrian) {
      const fixed = obstacle || hitRidge;
      const contact = obstacle ?? (hitRidge ? 'mountain' : traffic ?? pedestrian);
      const notice = obstacle ? `Xe chạm ${obstacle.name}. Lùi lại hoặc đổi hướng.`
        : hitRidge ? MOUNTAIN_STOP : traffic ? trafficImpactNotice(traffic.vehicle)
          : 'Dừng xe và nhường đường cho người đi bộ.';
      let rebound = 0;
      if (run.blockedBy !== contact) {
        if (traffic && !fixed) {
          const closing = trafficImpactSpeed(traffic, normal, (car.x - previous.x) / dt, (car.z - previous.z) / dt);
          car.impact = { kind: 'collision', strength: .18 + Math.min(.82, closing / 9) };
          run.trafficNotice = { text: notice, until: car.datClock + .9 };
          bumpDatTraffic(traffic, normal, closing);
          if (closing > 1.25 && Math.abs(car.speed) > 1.25) {
            rebound = -Math.sign(car.speed) * Math.min(1.15, Math.abs(car.speed) * .13, closing * .13);
          }
        } else car.impact = { kind: 'collision' };
      }
      run.blockedBy = contact;
      Object.assign(car, previous, { speed: rebound, notice });
      return;
    }
    if (run.blockedBy && car.notice !== run.trafficNotice?.text
      && (car.notice === MOUNTAIN_STOP || car.notice.startsWith('Xe chạm ') ||
      car.notice.startsWith('Dừng xe và nhường'))) car.notice = '';
    const priorBot = run.blockedBy?.vehicle ? run.blockedBy : null;
    const stillNear = priorBot?.footprint && overlapsFootprint({
      ...footprint, halfLength: footprint.halfLength + .08, halfWidth: footprint.halfWidth + .08,
    }, priorBot.footprint);
    if (!stillNear) run.blockedBy = null;
    const wheels = car.vehicle.tires.map(tire => worldPoint(car, tire.x, tire.z));
    const touchingKerb = route.kerbs.some(({ footprint: kerb }) =>
      Math.abs(car.x - kerb.x) < 5 && Math.abs(car.z - kerb.z) < 5 && wheels.some(wheel => {
        const dx = wheel.x - kerb.x, dz = wheel.z - kerb.z;
        return Math.abs(dx * kerb.cos + dz * kerb.sin) <= kerb.halfLength + .1
          && Math.abs(-dx * kerb.sin + dz * kerb.cos) <= kerb.halfWidth + .08;
      }));
    if (touchingKerb && !run.touchingKerb && car.datClock >= (run.nextKerbImpact ?? 0)) {
      car.impact = { kind: 'kerb' };
      car.speed *= .78;
      run.nextKerbImpact = car.datClock + .32;
      if (!car.notice) car.notice = KERB_NOTICE;
    }
    if (!touchingKerb && car.notice === KERB_NOTICE) car.notice = '';
    run.touchingKerb = touchingKerb;
  }
  const after = locationOnPath(route.main, car);
  // Count the checkpoints in order, based on actual movement along the road.
  const next = route.checkpoints[run.checkpoint];
  if (onRoad && after.distance <= datRoadWidth(route, after.at) && before.at <= next && after.at >= next
    && after.at > before.at && after.at - before.at < CHECKPOINT_SPACING && car.speed > 0) {
    run.checkpoint++;
    run.progress = next;
    if (next === route.finishAt) {
      run.completed = true;
      car.done = true;
      car.speed = 0;
    }
  }
}

export function datHistory(records) {
  const trips = Object.entries(records).filter(([key, { value }]) => key.startsWith(DAT_PREFIX)
    && value && Number.isFinite(value.metres) && value.metres > 0)
    .map(([id, { value }]) => ({ ...value, id })).sort((a, b) => b.date.localeCompare(a.date));
  return { trips, metres: trips.reduce((total, trip) => total + trip.metres, 0) };
}
