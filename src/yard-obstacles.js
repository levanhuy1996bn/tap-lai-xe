import {
  EDGE_WIDTH, B2_PARKING_ROADS, C1_CURVE_ROADS, C1_PARKING_ROADS, C1_WHEEL_ROADS, CURVE_ENTRY_FILLETS, EXAM_ROUTE, INTERSECTION_CENTER, INTERSECTION_CURBS,
  PARKING_MOUTH_OVERLAP, PARKING_MOUTH_RADIUS, ROAD_HALF_WIDTH, SPEED_JUNCTION, crossingWarningSignPosition, locationOnPath, offsetRoadVertex, parkingMouthCurve, pathPoint, pedestrianCrossing, roadHalfWidthAt, stopSignPosition, toLocal, toWorld,
} from './exam-layout.js';
import { HILL_PROFILE } from './courses.js';
import { advance, automaticGear, carFootprint, overlapsFootprint, worldPoint } from './driving.js';
import { WARNING_SIGNS, SPEED_SIGNS, B2_PARKING_SIGN, C1_PARKING_SIGN, INTERSECTION_MANDATORY_SIGNS, isInWheelTrackJunction, PARKING_SIGNS, WHEEL_TRACK_APPROACH, WHEEL_TRACK_FILLET_EDGES } from './yard-markings.js';

export const CURB_BAND_LENGTH = 1.65;
export function curbBands(start, length) {
  const end = start + length;
  const first = Math.floor(start / CURB_BAND_LENGTH);
  const last = Math.ceil(end / CURB_BAND_LENGTH);
  return Array.from({ length: last - first }, (_, offset) => {
    const band = first + offset;
    const from = Math.max(start, band * CURB_BAND_LENGTH);
    const to = Math.min(end, (band + 1) * CURB_BAND_LENGTH);
    return { start: from - start, length: to - from, color: CURB_COLORS[band % 2] };
  }).filter(part => part.length > .001);
}

export const CURB_COLORS = ['#f2eee3', '#b73731'];
export const CURB_SIZE = [1.19, 0.16, 0.29];
const FREE_DRIVE_SPEED = 40 / 3.6;
export const HILL_RAIL_OFFSET = 3.54;
export const HILL_RAIL_WIDTH = 0.30;
export const START_APPROACH = { points: [{ x: -93, z: 66, at: 0 }, { x: -83, z: 66, at: 10 }], length: 10 };
export const TRAINING_OFFICE = { x: -62, z: 35, halfLength: 6.25, halfWidth: 2.3 };
export const YARD_PLANTING = [[-54, 36], [-42, 18], [-68, -82], [-57, -82], [-44, -82], [30, 53], [46, 56], [63, 55],
  [6.5, -43], [22, -36], [28, -61.5], [38, -55], [52, -34], [20, -29], [38, -63], [7, 22.8], [-18, 18], [-69, 20]];
export const YARD_LIGHTS = [[-61, 58], [-27, 58], [9, 60], [-47, -81], [56, -81.5], [-71, -81], [-34, -81],
  [-39, 15], [-65, 15], [12, -25], [33, -65], [75, -61], [10, -20]];
export const TRAFFIC_POSTS = INTERSECTION_CURBS.map(island => {
  const x = island.x - INTERSECTION_CENTER.x;
  const z = island.z - INTERSECTION_CENTER.z;
  const vertical = x * z < 0;
  const rotation = vertical ? (x > 0 ? 0 : Math.PI) : -Math.sign(x) * Math.PI / 2;
  return [x, z, rotation, vertical ? 0 : 1];
});

function rectangle(x, z, angle, halfLength, halfWidth) {
  return { x, z, angle, cos: Math.cos(angle), sin: Math.sin(angle), halfLength, halfWidth };
}

const roads = [START_APPROACH, ...EXAM_ROUTE, ...C1_WHEEL_ROADS, ...C1_CURVE_ROADS, ...C1_PARKING_ROADS, ...B2_PARKING_ROADS];
const parking = [...EXAM_ROUTE, ...C1_PARKING_ROADS, ...B2_PARKING_ROADS].filter(stage => stage.bays);
const pedestrianStage = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'pedestrian');
const crossing = pedestrianCrossing(pedestrianStage);
const pedestrianWarning = toWorld(pedestrianStage.frame, crossing.sign.x, crossing.sign.z);
const inside = (zone, x, z, margin) => x >= zone.left - margin && x <= zone.right + margin
  && z >= zone.top - margin && z <= zone.bottom + margin;

function onParkingSurface(x, z) {
  return parking.some(stage => {
    const local = toLocal(stage.frame, x, z);
    if (stage.apron && Math.abs(local.x - stage.mouth - .21) < .08
      && local.z >= stage.apron.top - PARKING_MOUTH_RADIUS - .5
      && local.z <= stage.apron.bottom + PARKING_MOUTH_RADIUS + .5) return true;
    const intoApron = Math.max(0, (local.x - stage.mouth) / PARKING_MOUTH_RADIUS);
    const flare = stage.apron && local.x >= stage.mouth - .7 && local.x < stage.mouth + PARKING_MOUTH_RADIUS
      ? PARKING_MOUTH_RADIUS * (1 - Math.sqrt(intoApron * (2 - intoApron))) : 0;
    const apron = { left: stage.returnThroughEntry ? Math.min(stage.mouth - .75, stage.entry - PARKING_MOUTH_OVERLAP) : stage.entry,
      right: stage.exit, top: (stage.apron?.top ?? -8.8) - flare, bottom: (stage.apron?.bottom ?? 3.8) + flare };
    return inside(apron, local.x, local.z, .4)
      || stage.bays.some(bay => inside(bay.zone, local.x, local.z, .4));
  });
}

function isLegacyParkingMouthKerb(x, z, angle) {
  return parking.some(stage => {
    if (!stage.apron || Math.abs(Math.cos(angle - stage.frame.angle)) < .6) return false;
    const local = toLocal(stage.frame, x, z);
    return local.x >= stage.mouth - PARKING_MOUTH_OVERLAP && local.x <= stage.mouth + PARKING_MOUTH_RADIUS
      && Math.abs(local.z + 5.1) <= ROAD_HALF_WIDTH + .5;
  });
}

const wheelTrackBranch = C1_WHEEL_ROADS[0];

const wheelTrackFork = wheelTrackBranch.points[0];
const wheelTrackOutsideX = wheelTrackFork.x + ROAD_HALF_WIDTH + .21;
const wheelTrackKerbStart = wheelTrackFork.z + 2;
const wheelTrackKerbEnd = wheelTrackFork.z - 5.4;

function kerbSegment(from, to, color, inside) {
  const span = Math.hypot(to.x - from.x, to.z - from.z);
  return {
    ...rectangle((from.x + to.x) / 2, (from.z + to.z) / 2, Math.atan2(to.z - from.z, to.x - from.x),
      span / 2 + .018, CURB_SIZE[2] / 2),
    color, inside,
  };
}

const forkOuterKerbs = curbBands(0, wheelTrackKerbStart - wheelTrackKerbEnd).map(({ start, length, color }) =>
  kerbSegment({ x: wheelTrackOutsideX, z: wheelTrackKerbStart - start },
    { x: wheelTrackOutsideX, z: wheelTrackKerbStart - start - length }, color, -1));
function arcKerbs(fillet) {
  const a = fillet.point(0, -.18);
  const b = fillet.point(Math.PI / 2, -.18);
  const radius = Math.hypot(a.x - b.x, a.z - b.z) / Math.SQRT2;
  return curbBands(0, Math.PI / 2 * radius).flatMap(({ start, length, color }) => {
    const count = Math.ceil(length / .39);
    return Array.from({ length: count }, (_, index) => {
      const from = (start + index * length / count) / radius;
      const to = (start + (index + 1) * length / count) / radius;
      return {
        ...kerbSegment(fillet.point(from, -.18), fillet.point(to, -.18), color, fillet.side),
        edgeLine: kerbSegment(fillet.point(from, .42), fillet.point(to, .42), color, fillet.side),
      };
    });
  });
}

const forkFilletKerbs = WHEEL_TRACK_FILLET_EDGES.flatMap(arcKerbs);
const curveEntryKerbs = CURVE_ENTRY_FILLETS.flatMap(arcKerbs);

const junctionEdge = 5.63;
const junctionRadius = .82;
const junctionArm = 14.2;
const intersectionCornerKerbs = [-1, 1].flatMap(sideX => [-1, 1].flatMap(sideZ => {
  const tangent = junctionEdge + junctionRadius;
  const arc = Array.from({ length: 7 }, (_, index) => {
    const angle = Math.PI * index / 12;
    return [tangent - junctionRadius * Math.cos(angle), tangent - junctionRadius * Math.sin(angle)];
  });
  const divisions = Array.from({ length: 6 }, (_, i) => tangent + (junctionArm - tangent) * (i + 1) / 6);
  const outline = [
    ...divisions.slice().reverse().map(z => [junctionEdge, z]),
    ...arc,
    ...divisions.map(x => [x, junctionEdge]),
  ].map(([x, z]) => ({ x: INTERSECTION_CENTER.x + sideX * x, z: INTERSECTION_CENTER.z + sideZ * z }));
  const edge = kerbEdge({ points: outline }, 0);
  return kerbCuts(edge).flatMap((end, index, cuts) => {
    const start = cuts[index - 1];
    if (index === 0 || end - start < .001) return [];
    return [kerbSegment(pathPoint(edge, start), pathPoint(edge, end), kerbBandColor((start + end) / 2), -sideX * sideZ)];
  });
}));

function kerbEdge(stage, offset) {
  const points = [];
  let length = 0;
  stage.points.forEach((point, index) => {
    const width = typeof offset === 'function' ? offset(point.at) : offset;
    const { x, z } = offsetRoadVertex(stage.points, index, width);
    const previous = points.at(-1);
    if (previous) length += Math.hypot(x - previous.x, z - previous.z);
    points.push({ x, z, at: length });
  });
  return { points, length };
}

function kerbBandColor(at) {
  return CURB_COLORS[Math.floor(at / CURB_BAND_LENGTH) % 2];
}

function kerbCuts(edge) {
  const step = CURB_BAND_LENGTH / 3;
  return [...Array.from({ length: Math.ceil(edge.length / step) }, (_, i) => i * step), edge.length,
    ...edge.points.slice(1, -1).map(point => point.at)].sort((a, b) => a - b);
}

function onRoadSurface(road, point, clearance) {
  const { distance, at } = locationOnPath(road.pavement ?? road, point);
  return distance < (road.halfWidth ?? roadHalfWidthAt(road.pavement ?? road, at)) + clearance;
}

const roadKerbs = roads.flatMap(stage => {
  if (stage.kind === 'intersection' || stage.bays || stage.course?.stop?.type === 'hill') return [];
  const segments = [];
  for (const side of [-1, 1]) {
    const surface = stage.pavement ?? stage;
    const offset = at => side * ((stage.halfWidth ?? roadHalfWidthAt(surface, at)) + .21);
    const edge = kerbEdge(surface, offset);
    const paint = stage.pavement && kerbEdge(surface, at => offset(at) - side * .60);
    const joints = kerbCuts(edge);
    for (let index = 1; index < joints.length; index++) {
      const start = joints[index - 1];
      const end = joints[index];
      if (end - start < .001) continue;
      const from = pathPoint(edge, start);
      const to = pathPoint(edge, end);
      const px = (from.x + to.x) / 2;
      const pz = (from.z + to.z) / 2;
      // Both Z paths share the same final straight. Emit its two edges only once.
      if (stage === C1_WHEEL_ROADS[2] && Math.abs(from.angle + Math.PI / 2) < .001 && px < 6) continue;
      if (stage.kind === 'finish' && side === -1 && px < -82.3) continue;
      if (intersectionCornerKerbs.some(kerb => Math.abs(px - kerb.x) < .30 && Math.abs(pz - kerb.z) < .30)) continue;
      if (stage.course?.stop?.type === 'rail' && Math.abs(toLocal(stage.frame, px, pz).x - stage.course.stop.x - 5.9) < 1.7) continue;
      if (side === 1 && (stage === WHEEL_TRACK_APPROACH || stage === wheelTrackBranch)
        && Math.abs(px - wheelTrackOutsideX) < .28 && pz <= wheelTrackKerbStart && pz >= wheelTrackKerbEnd) continue;
      if ((stage === WHEEL_TRACK_APPROACH || stage === wheelTrackBranch) && forkFilletKerbs.some(kerb =>
        Math.hypot(px - kerb.x, pz - kerb.z) < .24)) continue;
      if (CURVE_ENTRY_FILLETS.some(({ corner, center, side, radius }) =>
        (px - corner.x) * side >= -.36 && (px - center.x) * side <= .38
        && pz >= corner.z - .36 && pz <= corner.z + radius + .38)) continue;
      if (Math.abs(px - SPEED_JUNCTION.x) < 2.3 && pz > -72 && pz < -67) continue;
      if (isInWheelTrackJunction({ x: px, z: pz }) || isLegacyParkingMouthKerb(px, pz, from.angle)
        || onParkingSurface(px, pz) || roads.some(road =>
        road !== stage && onRoadSurface(road, { x: px, z: pz }, .15))) continue;
      const at = (start + end) / 2;
      const color = kerbBandColor(at);
      const kerb = kerbSegment(from, to, color, -side);
      if (paint) {
        const leg = edge.points.findIndex(point => point.at > at) - 1;
        const edgeStart = edge.points[leg].at;
        const edgeLength = edge.points[leg + 1].at - edgeStart;
        const paintStart = paint.points[leg].at;
        const paintLength = paint.points[leg + 1].at - paintStart;
        kerb.edgeLine = kerbSegment(pathPoint(paint, paintStart + (start - edgeStart) / edgeLength * paintLength),
          pathPoint(paint, paintStart + (end - edgeStart) / edgeLength * paintLength), color, -side);
      }
      segments.push(kerb);
    }
  }
  return segments;
});

export const ROAD_KERBS = [
  ...roadKerbs,
  ...forkOuterKerbs,
  ...forkFilletKerbs,
  ...curveEntryKerbs,
  ...intersectionCornerKerbs,
];

export function parkingKerbs(stage) {
  const vertical = stage.lesson === 7;
  if (!vertical && stage.lesson !== 10) return [];
  const segments = (start, end, fixed, across, inside) => {
    const count = Math.ceil((end - start) / CURB_BAND_LENGTH);
    return Array.from({ length: count }, (_, i) => {
      const offset = start + i * CURB_BAND_LENGTH;
      const length = Math.min(CURB_BAND_LENGTH, end - offset);
      const at = offset + length / 2;
      return {
        x: across ? fixed : at, z: across ? at : fixed,
        angle: across ? Math.PI / 2 : 0, length, inside, color: CURB_COLORS[i % 2],
      };
    });
  };
  const bays = stage.bays.flatMap(({ zone: { left, right, top, bottom } }) => {
    const edge = bottom + (vertical ? .35 : .45);
    const opening = top - .12;
    return [
      ...segments(left - .32, right + .32, edge, false, -1),
      ...segments(opening, edge, left - .32, true, -1),
      ...segments(opening, edge, right + .32, true, 1),
    ];
  });
  if (!vertical) {
    const edge = stage.bays[0].zone.top;
    const last = stage.bays.at(-1).zone;
    return [...bays,
      ...stage.bays.flatMap(({ zone }, index) => segments(
        index ? stage.bays[index - 1].zone.right + .32 : stage.entry, zone.left - .32, edge, false, -1)),
      ...segments(last.right + .32, stage.exit, edge, false, -1),
      ...segments(-1.4, edge, stage.entry, true, -1),
      ...segments(-1.4, edge, stage.exit, true, 1)];
  }
  const wings = stage.bays.flatMap(({ zone }, index) => segments(
    index ? stage.bays[index - 1].zone.right + .32 : stage.mouth + PARKING_MOUTH_RADIUS,
    zone.left - .32, stage.apron.bottom, false, -1));
  const last = stage.bays.at(-1).zone;
  const fillets = [-1, 1].flatMap(side => {
    const join = (a, b, color) => ({
      x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, angle: Math.atan2(b.z - a.z, b.x - a.x),
      length: Math.hypot(b.x - a.x, b.z - a.z) + .012, inside: -side, color,
    });
    const mainEdge = parkingMouthCurve(stage, side, 0);
    let nearest = null;
    let gap = 2.4;
    for (const kerb of roadKerbs) {
      const center = toLocal(stage.frame, kerb.x, kerb.z);
      if (Math.abs(center.x - mainEdge.x) > .01
        || Math.abs(kerb.cos * stage.frame.cos + kerb.sin * stage.frame.sin) > .25) continue;
      const clearance = (center.z - mainEdge.z) * side - kerb.halfLength;
      if (clearance < 0 || clearance >= gap) continue;
      gap = clearance;
      nearest = { x: center.x, z: center.z - side * kerb.halfLength };
    }
    const pieces = Array.from({ length: 12 }, (_, i) =>
      join(parkingMouthCurve(stage, side, Math.PI * i / 24),
        parkingMouthCurve(stage, side, Math.PI * (i + 1) / 24), CURB_COLORS[Math.floor(i / 6)]));
    if (nearest) pieces.push(join(nearest, mainEdge, CURB_COLORS[1]));
    for (const piece of pieces) piece.paintInset = .32 + .28 * Math.abs(Math.sin(piece.angle));
    return pieces;
  });
  return [...fillets, ...bays, ...wings,
    ...segments(last.right + .32, stage.exit, stage.apron.bottom, false, -1),
    ...segments(stage.mouth + PARKING_MOUTH_RADIUS, stage.exit, stage.apron.top, false, 1),
    ...segments(stage.apron.top, stage.apron.bottom, stage.exit, true, 1),
  ];
}

const hill = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'hill');
const hillStart = hill.course.stop.x + HILL_PROFILE[0][0];
const hillEnd = hill.course.stop.x + HILL_PROFILE.at(-1)[0];
const hillKerbs = [-1, 1].map(side => {
  const center = toWorld(hill.frame, (hillStart + hillEnd) / 2, hill.course.start.z + side * HILL_RAIL_OFFSET);
  return rectangle(center.x, center.z, hill.frame.angle, (hillEnd - hillStart) / 2, HILL_RAIL_WIDTH / 2);
});
export function hillExitEdge(side, paint = false) {
  const start = side * (HILL_RAIL_OFFSET - (paint ? .34 : 0));
  const end = side * (ROAD_HALF_WIDTH + .21 - (paint ? .60 : 0));
  const depth = hill.exit - hillEnd;
  return {
    x: (hillEnd + hill.exit) / 2, z: (start + end) / 2,
    length: Math.hypot(depth, end - start), angle: Math.atan2(end - start, depth),
  };
}

const hillExitKerbs = [-1, 1].map(side => {
  const edge = hillExitEdge(side);
  const center = toWorld(hill.frame, edge.x, hill.course.start.z + edge.z);
  return rectangle(center.x, center.z, hill.frame.angle + edge.angle, edge.length / 2, HILL_RAIL_WIDTH / 2);
});
export const kerbs = [
  ...ROAD_KERBS, ...hillKerbs, ...hillExitKerbs,
  ...parking.flatMap(stage => parkingKerbs(stage).map(({ x, z, angle, length }) => {
    const center = toWorld(stage.frame, x, z);
    return rectangle(center.x, center.z, stage.frame.angle + (stage.frame.mirrored ? -angle : angle), length / 2, .115);
  })),
  ...INTERSECTION_CURBS.map(({ x, z, halfSize }) => rectangle(x, z, 0, halfSize, halfSize)),
];

export const YARD_OBJECTS = [
  ...hillKerbs.map(rail => ({ ...rail, name: 'lan can' })),
  rectangle(TRAINING_OFFICE.x, TRAINING_OFFICE.z, 0, TRAINING_OFFICE.halfLength, TRAINING_OFFICE.halfWidth),
  rectangle(-81.4, 32.75, 0, .07, .07),
  ...[...WARNING_SIGNS, ...SPEED_SIGNS, ...PARKING_SIGNS, ...INTERSECTION_MANDATORY_SIGNS, B2_PARKING_SIGN, C1_PARKING_SIGN].map(({ id, x, z }) =>
    ({ ...rectangle(x, z, 0, 0.07, 0.07), bOnly: id === 'ghep-ngang' })),
  rectangle(pedestrianWarning.x, pedestrianWarning.z, 0, .07, .07),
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
// The renderer and the wheel sensors share the same paint segments, even at square corners.
export const ROAD_EDGE_LINES = ROAD_KERBS.map(kerb => {
  const { x, z, cos, sin, angle, inside, halfLength } = kerb;
  const edge = kerb.edgeLine ?? { x: x - sin * inside * .60, z: z + cos * inside * .60, angle, halfLength };
  return rectangle(edge.x, edge.z, edge.angle, edge.halfLength + .0175, EDGE_WIDTH / 2);
});

function segmentTest(segments) {
  const cells = new Map();
  for (const segment of segments) {
    const radius = Math.hypot(segment.halfLength, segment.halfWidth);
    for (let x = Math.floor((segment.x - radius) / CELL_SIZE); x <= Math.floor((segment.x + radius) / CELL_SIZE); x++) {
      for (let z = Math.floor((segment.z - radius) / CELL_SIZE); z <= Math.floor((segment.z + radius) / CELL_SIZE); z++) {
        const id = x + ',' + z;
        if (!cells.has(id)) cells.set(id, []);
        cells.get(id).push(segment);
      }
    }
  }
  return ({ x, z }) => cells.get(key(x, z))?.some(rect => {
    const dx = x - rect.x;
    const dz = z - rect.z;
    return Math.abs(dx * rect.cos + dz * rect.sin) <= rect.halfLength
      && Math.abs(-dx * rect.sin + dz * rect.cos) <= rect.halfWidth;
  }) ?? false;
}

export const isOnKerb = segmentTest(kerbs);
export const isOnEdgeLine = segmentTest(ROAD_EDGE_LINES);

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
