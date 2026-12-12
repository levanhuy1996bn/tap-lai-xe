import { advance, blockingFootprintContact, carFootprint, moveTowards, newSession, overlapsFootprint, rectangleFootprint, worldPoint } from './driving.js';
import { locationOnPath, path, pathPoint } from './exam-layout.js';
import { isManual } from './manual-driving.js';
import { coldStart, START_PROMPT } from './drive-controls.js';
import { datPoint, datRandom } from './dat-geometry.js';
import { datJunctions, datKerbs, DAT_SIGNAL_POST, planDatWalkingPaths } from './dat-streets.js';
import { datHour, quietDatTraffic } from './dat-clock.js';
import { advanceDatTraffic, datTrafficPlan, datWalkers, newDatTraffic } from './dat-traffic.js';
import { bumpDatTraffic, trafficImpactNotice, trafficImpactSpeed } from './dat-impact.js';
import { DELIVERY_APRON, DELIVERY_DEPOT, DELIVERY_MARKET, newDeliveryId, updateDeliveryParking } from './dat-delivery.js';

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
  for (const bridge of route.bridges) {
    for (const side of [-1, 1]) {
      const point = datPoint(main, bridge.at, side * (route.width + .22));
      objects.push(solid('bridge-rail', 'lan can cầu', point, 17, .24));
    }
  }
  if (route.village) {
    for (const side of [-1, 1]) {
      const point = datPoint(main, route.village.at, side * (route.width + .65));
      objects.push(solid('village-post', 'cổng làng', point, .57, .57));
      for (let i = 0; i < 3; i++) addBuilding(datPoint(main, route.village.at + 9 + i * 10, side * 11), 3 + i * .35, i, false);
    }
  }
  const buildings = objects.filter(object => object.kind === 'building');
  return objects.filter(object => object.kind !== 'tree' || (
    route.bridges.every(bridge => Math.hypot(object.x - bridge.x, object.z - bridge.z) > 52
      || route.terrainAt(object.x, object.z) > bridge.waterY + .15)
    && buildings.every(building => Math.hypot(object.x - building.x, object.z - building.z) > 6)));
}

function routeSigns(route) {
  const sectors = route.sectors ?? [{ at: 0, route }];
  const markers = [
    ...[...new Map(route.sideRoads.map(branch => [branch.at, branch])).values()].map(branch =>
      [branch.at - 9, branch.kind === 'trail' ? 'ĐƯỜNG MÒN' : 'GIAO LỘ']),
    ...sectors.flatMap(({ at, route: section }) => [
      [at + 24, section.scenery === 'city' ? '40' : '50', 'speed'],
      ...section.bridges.map(bridge => [at + bridge.at - 16, 'CẦU', 'warning']),
      ...(section.roughAt === null ? [] : [[at + section.roughAt - 25, 'ĐƯỜNG GẬP GHỀNH', 'warning']]),
      ...(section.leveeAt === null ? [] : [[at + section.leveeAt - 25, 'ĐƯỜNG LÊN ĐÊ', 'warning']]),
      ...section.townCrossings.map(crossing => [at + crossing - 23, 'NGƯỜI ĐI BỘ', 'warning']),
      ...(section.scenery === 'highlands' ? [[at + 42, 'DỐC VÀ ĐƯỜNG CONG', 'warning']] : []),
      ...(section.highwayAt === undefined ? [] : [[at + section.highwayAt - 8, 'NHẬP CAO TỐC'],
        [at + section.highwayAt + 39, '80', 'speed']]),
      ...(section.destinationAt === undefined ? [] : [[at + section.destinationAt + 6, 'PHỐ VEN SÔNG'],
        [at + section.destinationAt + 15, '40', 'speed']]),
    ]),
  ];
  const signs = [];
  for (const [at, text, style] of markers) {
    for (const shift of [0, -3, 3, -6, 6, -9, 9, -12]) {
      const station = at + shift;
      const point = datPoint(route.main, station, datRoadWidth(route, station) + 1.3);
      if (station > START + 3 && station < route.finishAt - 3 && signs.every(other => Math.hypot(other.x - point.x, other.z - point.z) > 4)
        && route.sideRoads.every(branch => locationOnPath(branch, point).distance > branch.width + .85)) {
        signs.push(sign({ ...point, angle: point.angle + Math.PI / 2 }, text, { height: 1.6, style }));
        break;
      }
    }
  }
  return signs;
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
  const townCrossings = id === 'do-thi' ? [...new Set(branches.filter(branch => branch.kind === 'street').map(branch => branch.at))] : arrivalJunction;
  const townSections = id === 'do-thi' ? [{ from: 0, to: spec.highwayAt - 11 }]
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
    return { ...branch, at, rejoins, kind, width: kind === 'trail' ? 1.75 : spec.width >= 4.8 ? 4.3 : 3.4 };
  });
  const finishAt = main.length - END_BUFFER;
  function elevation(at) {
    return grades.reduce((height, [start, end, peak]) => {
      const fraction = Math.max(0, Math.min(1, (at - start) / (end - start)));
      return height + peak * Math.sin(Math.PI * fraction) ** 2;
    }, 0);
  }
  const plains = spec.scenery === 'plains';
  const highlands = spec.scenery === 'highlands';
  const bridges = (plains ? [.113] : highlands ? [.625] : []).map(fraction => {
    const at = main.length * fraction;
    return { ...datPoint(main, at), at, waterY: elevation(at) - 1.12 };
  });
  const village = plains ? datPoint(main, main.length * .265) : null;
  const roughAt = highlands ? main.length * .39 : null;
  const leveeAt = plains ? main.length * .442 : null;
  const envelope = (at, center, radius) => center === null ? 0 : Math.max(0, 1 - ((at - center) / radius) ** 2) ** 2;
  const baseHeightAt = (x, z) => elevation(locationOnPath(main, { x, z }).at);
  const heightAt = (x, z) => {
    const { at, distance } = locationOnPath(main, { x, z });
    const taper = Math.max(0, 1 - Math.max(0, distance - spec.width - .9) / 7);
    return elevation(at) + taper * (1.28 * envelope(at, leveeAt, 25)
      + .19 * envelope(at, roughAt, 23) * Math.sin((at - roughAt) * 1.3));
  };
  const terrainAt = (x, z) => {
    const ground = heightAt(x, z);
    for (const bridge of bridges) {
      const dx = x - bridge.x, dz = z - bridge.z;
      const along = dx * Math.cos(bridge.angle) + dz * Math.sin(bridge.angle);
      const across = -dx * Math.sin(bridge.angle) + dz * Math.cos(bridge.angle);
      const bend = Math.sin(across * .10) * Math.min(2.2, Math.max(0, Math.abs(across) - 5) * .18);
      const bank = Math.max(0, Math.min(1, (Math.abs(along - bend) - 5) / 5));
      const end = Math.max(0, Math.min(1, (51 - Math.abs(across)) / 7));
      return ground + (Math.min(ground, bridge.waterY - .85) - ground) * (1 - bank) * end;
    }
    return ground;
  };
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
    heightAt, baseHeightAt, terrainAt, bridges, village, roughAt, leveeAt, checkpoints, destinationAt, highwayEnd: destinationAt, townCrossings, townSections };
  route.fields = fieldPlots(route, jitter).filter(field => bridges.every(bridge => {
    const along = (field.x - bridge.x) * Math.cos(bridge.angle) + (field.z - bridge.z) * Math.sin(bridge.angle);
    return Math.abs(along) > 12 + field.length / 2;
  }));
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

function connectRoutes(routes, seed, exploration = false) {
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
  const sampleSector = name => (x, z) => {
    const sector = sectors.findLast(item => x >= item.x) ?? sectors[0];
    return sector.route[name](x - sector.x, z - sector.z);
  };
  const heightAt = sampleSector('heightAt');
  const terrainAt = sampleSector('terrainAt');
  const baseHeightAt = sampleSector('baseHeightAt');
  const checkpoints = Array.from({ length: Math.ceil((finishAt - START) / CHECKPOINT_SPACING) }, (_, i) =>
    Math.min(finishAt, START + (i + 1) * CHECKPOINT_SPACING));
  let metres = 0;
  for (let at = START; at < finishAt; at++) {
    const next = Math.min(at + 1, finishAt);
    const a = pathPoint(main, at), b = pathPoint(main, next);
    metres += Math.hypot(next - at, baseHeightAt(b.x, b.z) - baseHeightAt(a.x, a.z));
  }
  const route = {
    id: 'lien-tuyen', title: 'Liên tuyến DAT', detail: 'Phố trung tâm → Cao nguyên → Đồng bằng → Phố ven sông.',
    main, sideRoads, ridges, sectors, sectorAt, heightAt, terrainAt, checkpoints, townCrossings, townSections,
    startAt: START, finishAt, metres: Math.round(metres),
    bounds: { left: -45, right: x + 45, top: Math.min(...points.map(p => p.z)) - 110, bottom: Math.max(...points.map(p => p.z)) + 110 },
    ...(exploration && { id: 'kham-pha', title: 'Khám phá liên vùng',
      detail: 'Lái qua sáu khu nối liền. Đường chính, độ dốc và các nhánh thay đổi theo từng bản đồ.', exploration, seed }),
  };
  const objects = sectors.flatMap(({ route: sector, x, z, next }) => sector.sceneryObjects.filter(object =>
    !next || object.kind !== 'rail' || object.at < sector.main.length - 27).map(object => ({
    ...object, x: object.x + x, z: object.z + z,
    footprint: { ...object.footprint, x: object.footprint.x + x, z: object.footprint.z + z },
  })));
  return decorateRoute(route, objects, datRandom(`dat-v1:${seed ?? 'template'}:junctions`), seed);
}

export const DAT_LONG_ROUTE = connectRoutes(DAT_ROUTES);

export function createDeliveryRoute() {
  const approach = [[0, 0], [45, 0], [82, -12], [115, -12], [149, 0], [186, 0]];
  const route = defineRoute({
    id: 'giao-hang-c1', title: 'Giao hàng C1', detail: 'Chở hàng từ kho đến chợ ven sông, sau đó lùi vào ô giao hàng.',
    scenery: 'city', width: 4.8, radius: 12,
    vertices: [...approach, [186, 34], [198, 48], [245, 48]],
    grades: [], branches: [], seed: 'delivery-c1-v1', delivery: true,
  });
  const apron = DELIVERY_APRON;
  const deliveryObjects = [DELIVERY_DEPOT, DELIVERY_MARKET].flatMap(site => [
    solid('delivery-building', site.name, { ...site, angle: 0 }, 9, 7, { market: site === DELIVERY_MARKET }),
    sign({ x: site.x + 6, z: site.z - 4, angle: Math.PI / 2 }, site.text, { height: 1.6 }),
  ]);
  const cornerAt = (x, z) => locationOnPath(route.main, { x, z }).at;
  const street = { ...path('dat-branch', null, [[171, 0], [259, 0]]), kind: 'connector', width: route.width, at: cornerAt(186, 0) };
  const trafficRoad = path('dat', null, [...approach, [259, 0]], { radius: 12 });
  const delivery = {
    ...route,
    bounds: { ...route.bounds, right: 304 },
    sideRoads: [street],
    trafficRoad,
    objects: [...route.objects.filter(object => (object.at ?? 0) > 26
      && !(object.x > apron.left - 8 && object.z > apron.top - 7)
      && !(object.x > 169 && Math.abs(object.z) < 9)),
      ...deliveryObjects],
    deliverySteps: [
      { at: cornerAt(186, 0), direction: 'right', text: 'Rẽ phải vào đường chợ' },
      { at: cornerAt(190, 40), direction: 'left', text: 'Theo cua trái vào sân giao hàng' },
      { at: route.finishAt, direction: 'straight', text: 'Tiến tới vạch căn lùi' },
    ],
  };
  return { ...delivery, trafficPlan: datTrafficPlan(delivery, datRandom('c1-market-traffic-v1')) };
}

export function generateDatExploration(seed) {
  const random = datRandom(`dat-explore-v1:${seed}`);
  const sections = [...DAT_SPECS, DAT_SPECS[1], DAT_SPECS[2], DAT_SPECS[0]].map((spec, index) => {
    const scale = 1.38 + random() * .37;
    const sway = (random() - .5) * 28;
    const width = 4.8;
    const [endX] = spec.vertices.at(-1);
    const vertices = spec.vertices.map(([x, z], i) => [x * scale,
      z + (i > 1 && i < spec.vertices.length - 2 ? sway * Math.sin(Math.PI * x / endX) : 0)]);
    const length = path('dat', null, vertices, { radius: spec.radius * 1.5 }).length;
    const stationScale = length / DAT_ROUTES[DAT_SPECS.indexOf(spec)].main.length;
    return defineRoute({ ...spec, width, radius: spec.radius * 1.5, vertices,
      highwayAt: spec.highwayAt === undefined ? undefined : spec.highwayAt * stationScale,
      grades: spec.grades.map(([from, to, peak]) => [from * stationScale, to * stationScale, peak * (.85 + random() * .3)]),
      branches: spec.branches.map(({ at, rejoins, kind, ends }) => ({
        at: at * stationScale, kind, ends: ends.map(([along, offset]) => [along * stationScale, offset]),
        rejoins: rejoins === undefined ? undefined : Math.min(length, rejoins * stationScale),
      })),
    }, `${seed}:${index}`);
  });
  return connectRoutes(sections, seed, true);
}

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
  const start = datPoint(route.main, progress, route.exploration ? route.sectors[0].route.width / 2 : DAT_LANE);
  const car = newSession({
    id: 'chay-dat', title: route.title, lines: [], heightAt: route.heightAt,
    start: { ...start, yaw: -start.angle - Math.PI / 2 },
  }, route.bounds, vehicle);
  coldStart(car);
  car.datClock = saved?.seconds ?? 0;
  car.datStartedAt = saved?.started_at ? Date.parse(saved.started_at) : Date.now();
  car.datTraffic = newDatTraffic(route, progress, quietDatTraffic(datHour(car)));
  car.datWalkers = datWalkers(route);
  return { id: saved?.id ?? (route.delivery ? newDeliveryId() : route.seed ?? crypto.randomUUID()), route, car, checkpoint, progress, elapsed: saved?.seconds ?? 0,
    savedMilestone: saved?.milestone ?? 0, pedalPressure: { throttle: 0, brake: 0 }, completed: false,
    ...(route.delivery && { delivery: { phase: 'drive', reversedIn: false, line: false, contact: false } }) };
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
  if (run.recoil) {
    const { x, z, speed } = run.recoil;
    car.x += x * speed * dt;
    car.z += z * speed * dt;
    run.recoil.speed = moveTowards(speed, 0, dt * 5.5);
    if (!run.recoil.speed) run.recoil = null;
  }
  if (car.stalls > stalls) car.notice = 'Chết máy. Về N, giữ phanh và đạp hết côn để nổ máy lại.';
  if (car.started) run.elapsed += dt;
  if (car.x !== previous.x || car.z !== previous.z) {
    const { halfWidth, front, rear } = car.vehicle.body;
    const reach = Math.max(Math.abs(front), rear) + 16;
    const hitRidge = route.ridges.some(ridge => {
      // Skip distant ridges before calculating the positions of the vehicle corners.
      if (Math.abs(car.x - ridge.x) > ridge.radiusX + reach || Math.abs(car.z - ridge.z) > ridge.radiusZ + reach) return false;
      return [-halfWidth, halfWidth].some(side => [front, rear].some(end => {
        const { x, z } = worldPoint(car, side, end);
        return ((x - ridge.x) / ridge.radiusX) ** 2 + ((z - ridge.z) / ridge.radiusZ) ** 2 <= .94 ** 2;
      }));
    });
    const footprint = carFootprint(car);
    const previousFootprint = carFootprint({ ...previous, vehicle: car.vehicle });
    const blocking = other => other && blockingFootprintContact(previousFootprint, footprint, other);
    const obstacle = route.objects.find(object => Math.abs(object.x - car.x) <= reach
      && Math.abs(object.z - car.z) <= reach && blocking(object.footprint));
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
      if (run.delivery) run.delivery.contact = true;
      const fixed = obstacle || hitRidge;
      const contact = obstacle ?? (hitRidge ? 'mountain' : traffic ?? pedestrian);
      const notice = obstacle ? `Xe chạm ${obstacle.name}. Lùi lại hoặc đổi hướng.`
        : hitRidge ? MOUNTAIN_STOP : traffic ? trafficImpactNotice(traffic.vehicle)
          : 'Dừng xe và nhường đường cho người đi bộ.';
      run.recoil = null;
      let rebound = 0;
      if (run.blockedBy !== contact) {
        if (traffic && !fixed) {
          const closing = trafficImpactSpeed(traffic, normal, (car.x - previous.x) / dt, (car.z - previous.z) / dt);
          car.impact = { kind: 'collision', strength: .18 + Math.min(.82, closing / 9) };
          run.trafficNotice = { text: notice, until: car.datClock + .9 };
          traffic.yieldUntil = car.datClock + 1.45;
          bumpDatTraffic(traffic, normal, closing);
          if (closing > 1.25) run.recoil = { x: -normal.x, z: -normal.z, speed: Math.min(2.2, closing * .26) };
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
      if (run.delivery) run.delivery.phase = 'parking';
      else {
        run.completed = true;
        car.done = true;
        car.speed = 0;
      }
    }
  }
  if (run.delivery) updateDeliveryParking(run, previous);
}

export function datHistory(records) {
  const trips = Object.entries(records).filter(([key, { value }]) => key.startsWith(DAT_PREFIX)
    && value && Number.isFinite(value.metres) && value.metres > 0)
    .map(([id, { value }]) => ({ ...value, id })).sort((a, b) => b.date.localeCompare(a.date));
  return { trips, metres: trips.reduce((total, trip) => total + trip.metres, 0) };
}
