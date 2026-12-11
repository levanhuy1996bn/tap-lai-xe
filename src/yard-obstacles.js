import {
  EXAM_ROUTE, INTERSECTION_CENTER, INTERSECTION_CURBS, OTHER_CLASS_PARKING, OTHER_CLASS_ROADS,
  ROAD_HALF_WIDTH, crossingWarningSignPosition, locationOnPath, pathPoint, pedestrianCrossing, stopSignPosition, toLocal, toWorld,
} from './exam-layout.js';
import { HILL_PROFILE } from './courses.js';
import { advance, automaticGear, carFootprint, overlapsFootprint, worldPoint } from './driving.js';
import { isInWheelTrackJunction, JUNCTION_DIRECTION_SIGNS, LESSON_SIGNS, WHEEL_TRACK_SIGNS } from './yard-markings.js';

export const CURB_COLORS = ['#f2eee3', '#b73731'];
export const CURB_SIZE = [1.19, 0.116, 0.29];
const FREE_DRIVE_SPEED = 40 / 3.6;
export const HILL_RAIL_OFFSET = 3.54;
export const HILL_RAIL_WIDTH = 0.30;
export const START_APPROACH = { points: [{ x: -93, z: 66, at: 0 }, { x: -83, z: 66, at: 10 }], length: 10 };
export const TRAINING_OFFICE = { x: -62, z: 35, halfLength: 6.25, halfWidth: 2.3 };
export const YARD_PLANTING = [[-54, 36], [-42, 18], [-68, -82], [-57, -82], [-44, -82], [30, 53], [46, 56], [63, 55],
  [12, -44], [29, -47], [34, -60], [43, -59], [63, -52], [31, -29], [52, -70.0], [7, 22.8], [-18, 18], [-69, 20]];
export const YARD_LIGHTS = [[-61, 58], [-27, 58], [9, 60], [-47, -81], [57, -70.15], [-71, -81], [-34, -81],
  [-39, 15], [-65, 15], [12, -25], [46, -56], [66, -53], [7.6, -18]];
export const TRAFFIC_POSTS = [
  [5.05, -5.35, 0, 0], [-5.05, 5.35, Math.PI, 0],
  [-5.35, -5.05, Math.PI / 2, 1], [5.35, 5.05, -Math.PI / 2, 1],
];

function rectangle(x, z, angle, halfLength, halfWidth) {
  return { x, z, angle, cos: Math.cos(angle), sin: Math.sin(angle), halfLength, halfWidth };
}

const roads = [START_APPROACH, ...EXAM_ROUTE, ...OTHER_CLASS_ROADS];
const parking = EXAM_ROUTE.filter(stage => stage.bays);
const pedestrianStage = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'pedestrian');
const crossing = pedestrianCrossing(pedestrianStage);
const inside = (zone, x, z, margin) => x >= zone.left - margin && x <= zone.right + margin
  && z >= zone.top - margin && z <= zone.bottom + margin;

function onParkingSurface(x, z) {
  return parking.some(stage => {
    const local = toLocal(stage.frame, x, z);
    const apron = { left: stage.entry, right: stage.exit, top: -8.8, bottom: stage.lesson === 7 ? 5.2 : 3.8 };
    return inside(apron, local.x, local.z, 0.4)
      || stage.bays.some(bay => inside(bay.zone, local.x, local.z, 0.4));
  }) || OTHER_CLASS_PARKING.some(({ zone }) => inside(zone, x, z, 0.4));
}

export const ROAD_KERBS = roads.flatMap(stage => {
  if (stage.kind === 'intersection' || stage.bays || ['hill', 'rail'].includes(stage.course?.stop?.type)) return [];
  const segments = [];
  for (const side of [-1, 1]) {
    for (let at = 1.2; at < stage.length - 1.2; at += 1.2) {
      const { x, z, angle } = pathPoint(stage, at);
      const offset = side * ((stage.halfWidth ?? ROAD_HALF_WIDTH) + 0.21);
      const px = x - Math.sin(angle) * offset;
      const pz = z + Math.cos(angle) * offset;
      if (stage === pedestrianStage && Math.abs(toLocal(stage.frame, px, pz).x - crossing.x) < crossing.depth / 2 + 0.52) continue;
      if (isInWheelTrackJunction({ x: px, z: pz }) || onParkingSurface(px, pz) || roads.some(road => road !== stage &&
        locationOnPath(road, { x: px, z: pz }).distance < (road.halfWidth ?? ROAD_HALF_WIDTH) + 0.45)) continue;
      segments.push({
        ...rectangle(px, pz, angle, CURB_SIZE[0] / 2, CURB_SIZE[2] / 2),
        color: CURB_COLORS[Math.floor(at / 2.4) % 2],
      });
    }
  }
  return segments;
});

export function parkingKerbs(stage) {
  if (stage.lesson !== 10) return [];
  return Array.from({ length: Math.floor((stage.exit - stage.entry) / 2.15) }, (_, i) =>
    ({ x: stage.entry + 1.1 + i * 2.15, z: 3.89, color: CURB_COLORS[i % 2] }));
}

const hill = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'hill');
const hillStart = hill.course.stop.x + HILL_PROFILE[0][0];
const hillEnd = hill.course.stop.x + HILL_PROFILE.at(-1)[0];
const hillKerbs = [-1, 1].map(side => {
  const center = toWorld(hill.frame, (hillStart + hillEnd) / 2, hill.course.start.z + side * HILL_RAIL_OFFSET);
  return rectangle(center.x, center.z, hill.frame.angle, (hillEnd - hillStart) / 2, HILL_RAIL_WIDTH / 2);
});
const horizontal = parking.find(stage => stage.lesson === 10);
const kerbs = [
  ...ROAD_KERBS, ...hillKerbs,
  ...parkingKerbs(horizontal).map(({ x, z }) => {
    const center = toWorld(horizontal.frame, x, z);
    return rectangle(center.x, center.z, horizontal.frame.angle, 1.06, 0.115);
  }),
  ...INTERSECTION_CURBS.map(({ x, z, halfSize }) => rectangle(x, z, 0, halfSize, halfSize)),
];

const YARD_OBJECTS = [
  ...hillKerbs.map(rail => ({ ...rail, name: 'lan can' })),
  rectangle(TRAINING_OFFICE.x, TRAINING_OFFICE.z, 0, TRAINING_OFFICE.halfLength, TRAINING_OFFICE.halfWidth),
  rectangle(-69.2, 60.9, 0, 0.07, 0.07),
  ...[...LESSON_SIGNS, ...JUNCTION_DIRECTION_SIGNS, ...WHEEL_TRACK_SIGNS].map(({ id, x, z }) =>
    ({ ...rectangle(x, z, 0, 0.07, 0.07), bOnly: id === 'ghep-ngang' })),
  ...crossing.signs.map(sign => {
    const { x, z } = toWorld(pedestrianStage.frame, sign.x, sign.z);
    return rectangle(x, z, 0, 0.07, 0.07);
  }),
  ...EXAM_ROUTE.filter(stage => ['pedestrian', 'rail'].includes(stage.course?.stop?.type)).map(stage => {
    const sign = crossingWarningSignPosition(stage.course);
    const { x, z } = toWorld(stage.frame, sign.x, sign.z);
    return rectangle(x, z, 0, 0.07, 0.07);
  }),
  ...EXAM_ROUTE.filter(stage => ['hill', 'rail'].includes(stage.course?.stop?.type)).map(stage => {
    const sign = stopSignPosition(stage.course);
    const { x, z } = toWorld(stage.frame, sign.x, sign.z);
    return rectangle(x, z, 0, 0.07, 0.07);
  }),
  ...YARD_LIGHTS.map(([x, z]) => rectangle(x, z, 0, 0.215, 0.215)),
  ...YARD_PLANTING.map(([x, z]) => rectangle(x, z, 0, 0.12, 0.12)),
  ...TRAFFIC_POSTS.map(([x, z]) => rectangle(INTERSECTION_CENTER.x + x, INTERSECTION_CENTER.z + z, 0, 0.18, 0.185)),
];

export function yardObstacle(car, scale = 1) {
  const footprint = carFootprint(car, scale);
  return YARD_OBJECTS.find(object => (!object.bOnly || car.vehicle?.licence !== 'C1') && overlapsFootprint(footprint, object));
}

const CELL_SIZE = 8;
const key = (x, z) => Math.floor(x / CELL_SIZE) + ',' + Math.floor(z / CELL_SIZE);
const cells = new Map();
for (const curb of kerbs) {
  const radius = Math.hypot(curb.halfLength, curb.halfWidth);
  for (let x = Math.floor((curb.x - radius) / CELL_SIZE); x <= Math.floor((curb.x + radius) / CELL_SIZE); x++) {
    for (let z = Math.floor((curb.z - radius) / CELL_SIZE); z <= Math.floor((curb.z + radius) / CELL_SIZE); z++) {
      const id = x + ',' + z;
      if (!cells.has(id)) cells.set(id, []);
      cells.get(id).push(curb);
    }
  }
}

export function isOnKerb({ x, z }) {
  return cells.get(key(x, z))?.some(curb => {
    const dx = x - curb.x;
    const dz = z - curb.z;
    return Math.abs(dx * curb.cos + dz * curb.sin) <= curb.halfLength
      && Math.abs(-dx * curb.sin + dz * curb.cos) <= curb.halfWidth;
  }) ?? false;
}

export function advanceFreeDrive(car, input, dt) {
  const previous = { x: car.x, z: car.z, yaw: car.yaw, travel: car.travel };
  const hitBoundary = advance(car, { ...input, driveSpeed: FREE_DRIVE_SPEED }, dt);
  const moved = car.travel !== previous.travel;
  const obstacle = moved && yardObstacle(car);
  if (hitBoundary || obstacle) {
    Object.assign(car, previous, { speed: 0, autoGear: 1 });
    if (!car.yardBlocked) car.impact = { kind: 'collision' };
    car.yardBlocked = true;
    if (obstacle) car.notice = obstacle.name ? `Xe chạm ${obstacle.name}. Lùi lại hoặc đổi hướng.` : 'Xe chạm vật cản. Lùi lại hoặc đổi hướng.';
    return;
  }
  if (car.gear === 'D') car.autoGear = automaticGear(car.speed * 3.6, car.autoGear);
  if (!moved) return;
  if (car.yardBlocked && car.notice.startsWith('Xe chạm')) car.notice = '';
  car.yardBlocked = false;
  const touchingKerb = car.vehicle.tires.some(tire => isOnKerb(worldPoint(car, tire.x, tire.z)));
  car.kerbCooldown = Math.max(0, (car.kerbCooldown ?? 0) - dt);
  if (touchingKerb && !car.touchingKerb && !car.kerbCooldown) {
    car.speed *= 0.75;
    car.impact = { kind: 'kerb' };
    car.kerbCooldown = 0.28;
  }
  car.touchingKerb = touchingKerb;
}
