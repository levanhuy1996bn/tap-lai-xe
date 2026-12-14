import { COURSES, roadHeight } from './courses.js';

const EAST = 0;
const WEST = Math.PI;
const NORTH = -Math.PI / 2;
const SOUTH = Math.PI / 2;
const LANE = -5.1;
export const PARKING_APPROACH_Z = LANE + 4.1;
export const PARKING_MOUTH_OVERLAP = 3.8;
export const PARKING_MOUTH_RADIUS = 1.6;
const VERTICAL_PARKING_EDGES = { top: -6.25, bottom: .1 };
const TRUCK_PARKING_EDGES = { top: -6.6, bottom: .25 };

export function parkingMouthCurve(stage, side, angle) {
  const edge = side < 0 ? stage.apron.top : stage.apron.bottom;
  return {
    x: stage.mouth + PARKING_MOUTH_RADIUS * (1 - Math.cos(angle)),
    z: edge + side * PARKING_MOUTH_RADIUS * (1 - Math.sin(angle)),
  };
}
export const SPEED_TEST_THRESHOLD = 20;
export const SPEED_JUNCTION = { x: 0, z: -73.2 };
export const PARKING_BAY_COUNT = 3;
const BAY_SPACING = 16;
const C1_SCALE = 1.32;

export const EXAM_BOUNDS = { left: -96, right: 94, top: -87, bottom: 77 };
export const ROAD_HALF_WIDTH = 3.7;

export function roadHalfWidthAt(stage, at, scale = 1) {
  const approachWidth = ROAD_HALF_WIDTH * scale;
  if (stage.curveHalfWidth === undefined) return approachWidth;
  const transition = Math.max(0, Math.min(1, at / stage.widthTransition,
    (stage.length - at) / stage.widthTransition));
  const blend = transition * transition * (3 - 2 * transition);
  return approachWidth + (stage.curveHalfWidth - approachWidth) * blend;
}
export const INTERSECTION_CENTER = { x: 0, z: -10 };
export const INTERSECTION_HALF_WIDTH = ROAD_HALF_WIDTH + 1.8;
const INTERSECTION_CROSSWALK_OFFSET = 6.15;
const INTERSECTION_CROSSWALK_DEPTH = 1.50;
const INTERSECTION_STOP_GAP = .28;
export const INTERSECTION_CURBS = [-1, 1].flatMap(xSide => [-1, 1].map(zSide => ({
  x: INTERSECTION_CENTER.x + xSide * 5.6, z: INTERSECTION_CENTER.z + zSide * 5.6, halfSize: 1.24,
})));
export const EXAM_COURSES = [
  ['xuat-phat', 'Xuất phát'],
  ['nhuong-nguoi-di-bo', COURSES['nhuong-nguoi-di-bo'].title],
  ['ngang-doc', COURSES['ngang-doc'].title],
  ['vet-banh', 'Vệt bánh và đường chữ Z'],
  ['nga-tu', 'Qua ngã tư đèn tín hiệu'],
  ['chu-s', 'Đường vòng quanh co chữ S'],
  ['ghep-doc', COURSES['ghep-doc'].title],
  ['duong-sat', COURSES['duong-sat'].title],
  ['tang-toc', 'Thay đổi tốc độ trên đường bằng'],
  ['ghep-ngang', COURSES['ghep-ngang'].title],
  ['ket-thuc', 'Kết thúc'],
].map(([id, title]) => ({ id, title }));

export function toWorld(frame, x, z) {
  const across = (z - LANE) * (frame.mirrored ? -1 : 1);
  return { x: frame.x + x * frame.cos - across * frame.sin,
    z: frame.z + x * frame.sin + across * frame.cos };
}

export function toLocal(frame, x, z) {
  const dx = x - frame.x;
  const dz = z - frame.z;
  const across = -dx * frame.sin + dz * frame.cos;
  return { x: dx * frame.cos + dz * frame.sin, z: across * (frame.mirrored ? -1 : 1) + LANE };
}

export function toLocalYaw(frame, yaw) {
  const heading = yaw + frame.angle;
  return frame.mirrored ? Math.PI - heading : heading;
}

export function toWorldYaw(frame, yaw) {
  return (frame.mirrored ? Math.PI - yaw : yaw) - frame.angle;
}

export function pedestrianCrossing(stage) {
  const { stop, start } = stage.course;
  const center = start.z;
  const x = stop.x + 2.45;
  const depth = 2.5;
  const sign = { x: stop.judgeFrom - 1.2, z: center + ROAD_HALF_WIDTH + 1.05, rotation: -Math.PI / 2 };
  return { x, depth, center, sign, width: 2 * ROAD_HALF_WIDTH - 0.3 };
}

export function stopSignPosition(course, distance = 1.45) {
  return { x: course.stop.x - distance, z: course.start.z + ROAD_HALF_WIDTH + 0.98, rotation: -Math.PI / 2 };
}

export function crossingWarningSignPosition(course) {
  return stopSignPosition(course, course.stop.type === 'rail' ? 5.2 : 4.7);
}

function point(x, z) { return { x, z }; }
function lerp(a, b, t) { return point(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t); }
export function pointDistance(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }

function measurePath(points) {
  let traveled = 0;
  return points.map((current, i) => {
    if (i) traveled += pointDistance(points[i - 1], current);
    return { ...current, at: traveled };
  });
}

function roundCorners(positions, radius) {
  const result = [positions[0]];
  for (let i = 1; i < positions.length - 1; i++) {
    const [before, corner, after] = positions.slice(i - 1, i + 2);
    const inLength = pointDistance(before, corner);
    const outLength = pointDistance(corner, after);
    const trim = Math.min(radius, inLength * 0.44, outLength * 0.44);
    const enter = lerp(corner, before, trim / inLength);
    const exit = lerp(corner, after, trim / outLength);
    for (let n = 0; n <= 8; n++) {
      const t = n / 8;
      result.push(lerp(lerp(enter, corner, t), lerp(corner, exit, t), t));
    }
  }
  result.push(positions.at(-1));
  return measurePath(result);
}

export function path(kind, lesson, vertices, options = {}) {
  const positions = vertices.map(pair => point(...pair));
  const points = roundCorners(positions, options.radius ?? 8);
  // The Z course has square pavement boundaries and a rounded driving line through the corners.
  const pavement = kind === 'corners' ? measurePath(positions) : null;
  return { kind, lesson, points, length: points.at(-1).at,
    ...(pavement && { pavement: { points: pavement, length: pavement.at(-1).at } }), ...options };
}

export function offsetRoadVertex(points, index, offset) {
  const point = points[index];
  const before = points[index - 1] ?? point;
  const after = points[index + 1] ?? point;
  const first = before === point ? Math.atan2(after.z - point.z, after.x - point.x)
    : Math.atan2(point.z - before.z, point.x - before.x);
  const second = after === point ? first : Math.atan2(after.z - point.z, after.x - point.x);
  const turn = Math.atan2(Math.sin(second - first), Math.cos(second - first));
  const bisector = first + turn / 2;
  const miter = offset / Math.max(.5, Math.cos(turn / 2));
  return { x: point.x - Math.sin(bisector) * miter, z: point.z + Math.cos(bisector) * miter };
}

function existing(lesson, x, z, angle, entry, exit, mirrored = false) {
  const course = COURSES[EXAM_COURSES[lesson - 1].id];
  const frame = { x, z, angle, mirrored, sin: Math.sin(angle), cos: Math.cos(angle) };
  const points = [toWorld(frame, entry, LANE), toWorld(frame, exit, LANE)];
  return { ...path('course', lesson, points.map(p => [p.x, p.z])), course, frame, entry, exit };
}

function parkingArea(lesson, x, z, angle, site, { entry = -9 } = {}) {
  const vertical = lesson === 7;
  const truck = site === 'C1';
  const apron = truck ? TRUCK_PARKING_EDGES : VERTICAL_PARKING_EDGES;
  const count = vertical ? 1 : PARKING_BAY_COUNT;
  const exit = vertical ? (truck ? 12.4 : 11.8) : 19 + (count - 1) * BAY_SPACING;
  const stage = existing(lesson, x, z, angle, entry, exit, vertical);
  const { course } = stage;
  const dz = (vertical ? apron.bottom - 3.15 : PARKING_APPROACH_Z) - LANE;
  const pocketOffset = vertical ? apron.bottom - course.zone.top : dz;
  const bays = Array.from({ length: count }, (_, index) => {
    const dx = index * BAY_SPACING;
    const shiftPoint = p => p && { ...p, x: p.x + dx, z: p.z + dz };
    const { left, right, top } = course.zone;
    const end = vertical ? top + (truck ? 6.3 : 6) : course.zone.bottom;
    const extraHalfWidth = truck ? .08 : 0;
    return {
      ...course, bay: site === 'B2' ? 2 : index + 1, staging: shiftPoint(course.staging), turn: shiftPoint(course.turn), focus: { ...shiftPoint(course.focus), z: course.focus.z + pocketOffset },
      zone: { left: left + dx - extraHalfWidth, right: right + dx + extraHalfWidth,
        top: top + pocketOffset, bottom: end + pocketOffset },
      lines: course.lines.map(line => ({
        ...line,
        x: line.x + dx + (line.id === 'left' ? -extraHalfWidth : line.id === 'right' ? extraHalfWidth : 0),
        z: (vertical ? line.id === 'back' ? end : (top + end) / 2 : line.z) + pocketOffset,
        length: vertical && line.id !== 'back' ? end - top : line.length,
        width: line.id === 'back' ? line.width + 2 * extraHalfWidth : line.width,
      })),
    };
  });
  return { ...stage, bays, site, licence: vertical ? site === "C1" ? "C1" : "B" : undefined, returnThroughEntry: vertical,
    ...(vertical && { apron }) };
}

function intersection(pass, lesson, vertices, direction) {
  const [[x, z], [nextX, nextZ]] = vertices;
  const northSouth = Math.abs(nextZ - z) > Math.abs(nextX - x);
  const approachLength = northSouth ? Math.abs(z - INTERSECTION_CENTER.z) : Math.abs(x - INTERSECTION_CENTER.x);
  const stopAt = approachLength - INTERSECTION_CROSSWALK_OFFSET - INTERSECTION_CROSSWALK_DEPTH / 2 - INTERSECTION_STOP_GAP;
  return path('intersection', lesson, vertices, { pass, direction, northSouth, radius: 6, stopAt });
}

const SPEED_START = [25, -75];
const SPEED_END = [-25, -75];

const S_CONNECTOR_Z = -71.4;
const S_ENTRY_Z = -60;
const S_EXIT_Z = -29;
const B_CURVE_X = 32;
const C1_CURVE_X = 58;
export const CURVE_ENTRY_FILLETS = [[B_CURVE_X, -1], [B_CURVE_X, 1], [C1_CURVE_X, -1]].map(([x, side]) => {
  const radius = 1.75;
  const corner = { x: x + side * ROAD_HALF_WIDTH, z: S_CONNECTOR_Z + ROAD_HALF_WIDTH };
  const center = { x: corner.x + side * radius, z: corner.z + radius };
  return {
    corner, center, side, radius,
    point(angle, inset = 0) {
      return { x: center.x - side * (radius + inset) * Math.sin(angle),
        z: center.z - (radius + inset) * Math.cos(angle) };
    },
  };
});
function sRoad(x, curveHalfWidth) {
  // Steer out and back in two opposing bends, easing the steering around their shared tangent.
  const lead = 4;
  const steps = 64;
  const bend = [point(0, 0)];
  for (let i = 0; i < steps; i++) {
    const turn = 1 - Math.abs(2 * (i + .5) / steps - 1);
    const angle = (82 * Math.PI / 180) * turn ** 2 * (3 - 2 * turn);
    const previous = bend.at(-1);
    bend.push(point(previous.x + Math.sin(angle), previous.z + Math.cos(angle)));
  }
  const scale = (S_EXIT_Z - S_ENTRY_Z - 2 * lead) / bend.at(-1).z;
  const points = measurePath([point(x, S_ENTRY_Z),
    ...bend.map(offset => point(x + offset.x * scale, S_ENTRY_Z + lead + offset.z * scale)),
    point(x + bend.at(-1).x * scale, S_EXIT_Z)]);
  return { kind: 'curves', lesson: 6, points, length: points.at(-1).at, curveHalfWidth, widthTransition: 7.5 };
}
const curveApproach = (x) => path('link', 6, [
  [1.8, -23], [1.8, S_CONNECTOR_Z], [x, S_CONNECTOR_Z], [x, S_ENTRY_Z],
], { radius: 7 });
const curveExit = ({ points }) => {
  const { x, z } = points.at(-1);
  return path('link', 7, [[x, z], [x, -11.8], [14, -11.8]]);
};
const carCurveApproach = curveApproach(B_CURVE_X);
const carCurves = sRoad(B_CURVE_X, 3.1);
const carCurveExit = curveExit(carCurves);

function wheelTrack(x, z) {
  const stage = existing(4, x, z, WEST, -7, 9.6);
  const { course } = stage;
  const offset = 1.05;
  return {
    ...stage,
    course: {
      ...course,
      axis: course.axis + offset,
      start: { ...course.start, z: LANE },
      zone: { ...course.zone, top: course.zone.top + offset, bottom: course.zone.bottom + offset },
      lines: course.lines.map(line => ({ ...line, z: line.z + offset })),
    },
  };
}

function squareBends(x, z, bendX, crossZ) {
  return path('corners', 4, [[x, z], [bendX, z], [bendX, crossZ], [1.8, crossZ], [1.8, 1]], { radius: 5 });
}

const B1_LANE_X = -36;
const bParking = { ...parkingArea(7, B1_LANE_X, -24.2, NORTH, 'B1'), mouth: -8.7 };
const bParkingApproach = path('link', 7, [[-14, -11.8], [B1_LANE_X, -11.8], [B1_LANE_X, -15.2]]);
const PARKING_WEST_X = -85.4;
const PARKING_WEST_TURN = [PARKING_WEST_X, -11.8];
const PARKING_NORTH_TURN = [PARKING_WEST_X, S_CONNECTOR_Z];
const PARKING_TO_RAIL = [[-1.8, S_CONNECTOR_Z], [-1.8, -21]];
const bParkingExit = path('link', 8, [
  [B1_LANE_X, -15.2], [B1_LANE_X, -11.8], PARKING_WEST_TURN, PARKING_NORTH_TURN, ...PARKING_TO_RAIL,
]);

// Each repeated intersection traversal uses the same physical crossing.
export const EXAM_ROUTE = [
  path('start', 1, [[-83,66],[-56,66]], { entryAt: 7 }),
  path('link', 2, [[-56,66],[-49,66]]),
  existing(2, -41, 66, EAST, -8, 10),
  path('link', 3, [[-31,66],[-20,66]]),
  existing(3, -11, 66, EAST, -9, COURSES['ngang-doc'].stop.exit),
  path('link', 4, [[-11 + COURSES['ngang-doc'].stop.exit,66],[81,66],[81,43],[49,43]]),
  wheelTrack(42, 43),
  squareBends(32.4, 43, 26, 54),
  intersection(1, 5, [[1.8,1],[1.8,-23]], null),
  carCurveApproach,
  carCurves,
  carCurveExit,
  intersection(2, 7, [[14,-11.8],[-14,-11.8]], null),
  bParkingApproach,
  bParking,
  bParkingExit,
  intersection(3, 8, [[-1.8,-21],[-1.8,-8.2],[14,-8.2]], 'left'),
  path('link', 8, [[14,-8.2],[86,-8.2],[86,-31]], { hazard: true }),
  existing(8, 86, -39, NORTH, -8, 10),
  path('link', 9, [[86,-49],[86,-75],SPEED_START]),
  path('speed', 9, [SPEED_START,SPEED_END]),
  path('link', 10, [SPEED_END,[-89,-75],[-89,-8.2],[-78,-8.2]], { hazard: true }),
  parkingArea(10, -69, -8.2, EAST),
  path('link', 11, [[-18,-8.2],[-14,-8.2]]),
  intersection(4, 11, [[-14,-8.2],[-1.8,-8.2],[-1.8,1]], 'right'),
  path('link', 11, [[-1.8,1],[-1.8,28],[-67,28]], { hazard: true }),
  path('finish', 11, [[-67,28],[-87,28]], { finishAt: 10 }),
];

const truckTrackApproach = path('link', 4, [[-11 + COURSES['ngang-doc'].stop.exit,66],[81,66],[81,30],[49,30]]);
const truckTrack = wheelTrack(42, 30);
const truckCorners = squareBends(32.4, 30, 16, 41);
const truckFork = locationOnPath(truckTrackApproach, { x: 81, z: 53 }).at;
const forkPoint = { ...pathPoint(truckTrackApproach, truckFork), at: 0 };
const truckBranch = { ...truckTrackApproach, length: truckTrackApproach.length - truckFork,
  points: [forkPoint, ...truckTrackApproach.points.filter(point => point.at > truckFork)
    .map(point => ({ ...point, at: point.at - truckFork }))] };

export const C1_WHEEL_ROADS = [truckBranch, truckTrack, truckCorners];

const truckCurves = sRoad(C1_CURVE_X, 3.2);
const truckCurveApproach = curveApproach(C1_CURVE_X);
const truckCurveExit = curveExit(truckCurves);
const curveFork = locationOnPath(truckCurveApproach, { x: B_CURVE_X - 8, z: S_CONNECTOR_Z }).at;
const curveMerge = locationOnPath(truckCurveExit, { x: B_CURVE_X - 4, z: -11.8 }).at;
export const C1_CURVE_ROADS = [
  truckCurves,
  roadPart(truckCurveExit, 0, curveMerge),
  roadPart(truckCurveApproach, curveFork),
];

const B2_LANE_Z = -37;
const B2_LANE_X = -68;
const b2Mouth = PARKING_WEST_X + ROAD_HALF_WIDTH - B2_LANE_X;
const b2Entry = b2Mouth + PARKING_MOUTH_RADIUS + .15;
const b2Parking = { ...parkingArea(7, B2_LANE_X, B2_LANE_Z, EAST, 'B2', { entry: b2Entry }), mouth: b2Mouth, entryMark: b2Entry };
const b2EntryPoint = [B2_LANE_X + b2Entry, B2_LANE_Z];
const b2ParkingApproach = path('link', 7, [[-14, -11.8], PARKING_WEST_TURN, [PARKING_WEST_X, B2_LANE_Z], b2EntryPoint]);
const b2ParkingExit = path('link', 8, [b2EntryPoint, [PARKING_WEST_X, B2_LANE_Z], PARKING_NORTH_TURN, ...PARKING_TO_RAIL]);
const b2Fork = locationOnPath(b2ParkingApproach, { x: PARKING_WEST_X, z: -24 }).at;
const b2Merge = locationOnPath(b2ParkingExit, { x: PARKING_WEST_X, z: -48 }).at;
export const B2_PARKING_ROADS = [
  parkingLink(roadPart(b2ParkingApproach, b2Fork), b2Parking, true),
  b2Parking,
  parkingLink(roadPart(b2ParkingExit, 0, b2Merge), b2Parking, false),
];

const C1_PARKING_LANE_X = -23;
const truckParking = { ...parkingArea(7, C1_PARKING_LANE_X, -56, SOUTH, 'C1'), mouth: S_CONNECTOR_Z + ROAD_HALF_WIDTH + 56 };
const truckParkingApproach = path('link', 7, [
  [-14, -11.8], PARKING_WEST_TURN, PARKING_NORTH_TURN, [C1_PARKING_LANE_X, S_CONNECTOR_Z], [C1_PARKING_LANE_X, -65],
]);
const truckParkingExit = path('link', 8, [[C1_PARKING_LANE_X, -65], [C1_PARKING_LANE_X, S_CONNECTOR_Z], ...PARKING_TO_RAIL]);
const truckForkAt = locationOnPath(truckParkingApproach, { x: -35, z: S_CONNECTOR_Z }).at;
const truckMergeAt = locationOnPath(truckParkingExit, { x: -12, z: S_CONNECTOR_Z }).at;
export const C1_PARKING_ROADS = [
  parkingLink(roadPart(truckParkingApproach, truckForkAt), truckParking, true),
  truckParking,
  parkingLink(roadPart(truckParkingExit, 0, truckMergeAt), truckParking, false),
];

function roadPart(stage, start, end = stage.length) {
  return {
    ...stage,
    length: end - start,
    points: [
      { ...pathPoint(stage, start), at: start },
      ...stage.points.filter(point => point.at > start && point.at < end),
      { ...pathPoint(stage, end), at: end },
    ].map(point => ({ ...point, at: point.at - start })),
  };
}

function parkingLink(stage, parking, entering) {
  const mouth = toWorld(parking.frame, parking.mouth, LANE);
  const { at } = locationOnPath(stage, mouth);
  // The full route still guides the turn. The apron supplies the asphalt beyond its mouth.
  return { ...stage, pavement: entering ? roadPart(stage, 0, at) : roadPart(stage, at) };
}

const hill = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'hill');
export function examRoadHeight(x, z, scale = 1) {
  const local = toLocal(hill.frame, x / scale, z / scale);
  return roadHeight(hill.course, local.x, local.z);
}

export function pathPoint(stage, traveled) {
  const { points } = stage;
  let first = 1, last = points.length - 1;
  while (first < last) {
    const middle = Math.floor((first + last) / 2);
    if (points[middle].at < traveled) first = middle + 1;
    else last = middle;
  }
  const [a, b] = [points[first - 1], points[first]];
  const offset = (traveled - a.at) / (b.at - a.at);
  return { ...lerp(a, b, offset), angle: Math.atan2(b.z - a.z, b.x - a.x) };
}

export function intersectionStopPoint(stage) {
  const { x, z, angle } = pathPoint(stage, 0);
  return { x: x + Math.cos(angle) * stage.stopAt, z: z + Math.sin(angle) * stage.stopAt, angle };
}

export function intersectionCrosswalk(stage, scale = 1) {
  const { angle } = pathPoint(stage, 0);
  const forwardX = Math.cos(angle);
  const forwardZ = Math.sin(angle);
  return {
    x: (INTERSECTION_CENTER.x - forwardX * INTERSECTION_CROSSWALK_OFFSET) * scale,
    z: (INTERSECTION_CENTER.z - forwardZ * INTERSECTION_CROSSWALK_OFFSET) * scale,
    angle,
    width: (2 * INTERSECTION_HALF_WIDTH - .65) * scale,
    depth: INTERSECTION_CROSSWALK_DEPTH * scale,
  };
}

export function intersectionStopDistance(stage, { x, z }) {
  const stop = intersectionStopPoint(stage);
  return (stop.x - x) * Math.cos(stop.angle) + (stop.z - z) * Math.sin(stop.angle);
}

export function locationOnPath(stage, position, near = null) {
  let result = { distance: Infinity, at: 0 };
  for (let i = 1; i < stage.points.length; i++) {
    const [a, b] = [stage.points[i - 1], stage.points[i]];
    if (near !== null && (b.at < near - 8 || a.at > near + 12)) continue;
    const x = b.x - a.x;
    const z = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((position.x - a.x) * x + (position.z - a.z) * z) / (x*x + z*z)));
    const distance = pointDistance(lerp(a, b, t), position);
    if (distance < result.distance) result = { distance, at: a.at + (b.at - a.at) * t };
  }
  return result;
}

// The truck uses a wider version of the yard, with its own sensors and a 50 m speed section.
const c1LocalZ = z => LANE + (z - LANE) * C1_SCALE;
const scaleLocalPoint = p => p && { ...p, x: p.x * C1_SCALE, z: c1LocalZ(p.z) };

function scaleTruckCourse(course) {
  const { zone, stop, finish } = course;
  const scaleZone = ({ left, right, top, bottom }) =>
    ({ left: left * C1_SCALE, right: right * C1_SCALE, top: c1LocalZ(top), bottom: c1LocalZ(bottom) });
  return {
    ...course, layoutScale: C1_SCALE, start: scaleLocalPoint(course.start), focus: scaleLocalPoint(course.focus),
    staging: scaleLocalPoint(course.staging), turn: scaleLocalPoint(course.turn),
    zone: scaleZone(zone), finish: finish && scaleZone(finish),
    axis: course.axis === undefined ? undefined : c1LocalZ(course.axis),
    lines: course.lines.map(line => ({ ...scaleLocalPoint(line), width: line.width * C1_SCALE, length: line.length * C1_SCALE })),
    stop: stop && { ...stop, x: stop.x * C1_SCALE, judgeFrom: stop.judgeFrom * C1_SCALE, exit: stop.exit * C1_SCALE },
  };
}

function scaleTruckStage(stage) {
  const { frame, course, bays } = stage;
  const scaled = {
    ...stage, points: stage.points.map(({ x, z, at }) => ({ x: x * C1_SCALE, z: z * C1_SCALE, at: at * C1_SCALE })),
    length: stage.length * C1_SCALE,
  };
  for (const key of ['entryAt', 'stopAt', 'finishAt', 'entry', 'exit', 'curveHalfWidth', 'widthTransition']) {
    if (stage[key] !== undefined) scaled[key] = stage[key] * C1_SCALE;
  }
  if (frame) scaled.frame = { ...frame, x: frame.x * C1_SCALE, z: frame.z * C1_SCALE };
  if (stage.apron) scaled.apron = { top: c1LocalZ(stage.apron.top), bottom: c1LocalZ(stage.apron.bottom) };
  if (course) scaled.course = scaleTruckCourse(course);
  if (bays) scaled.bays = bays.map(scaleTruckCourse);
  return scaled;
}

const truckRoute = EXAM_ROUTE.map((stage, index) => {
  if (stage.course?.id === 'ghep-ngang') {
    return scaleTruckStage(path('link', 10, stage.points.map(({ x, z }) => [x, z])));
  }
  if (stage.lesson === 4) {
    const truckStage = { link: truckTrackApproach, course: truckTrack, corners: truckCorners }[stage.kind];
    return scaleTruckStage(truckStage);
  }
  if (stage === carCurves) return scaleTruckStage(truckCurves);
  if (stage === carCurveApproach) return scaleTruckStage(truckCurveApproach);
  if (stage === carCurveExit) return scaleTruckStage(truckCurveExit);
  if (stage.course?.id === 'ghep-doc') return scaleTruckStage(truckParking);
  if (EXAM_ROUTE[index + 1]?.course?.id === 'ghep-doc') return scaleTruckStage(truckParkingApproach);
  if (EXAM_ROUTE[index - 1]?.course?.id === 'ghep-doc') return scaleTruckStage(truckParkingExit);
  return scaleTruckStage(stage.lesson === 11 ? { ...stage, lesson: 10 } : stage);
});
const truckSpeedIndex = truckRoute.findIndex(stage => stage.kind === 'speed');
const truckSpeedEnd = truckRoute[truckSpeedIndex].points.at(-1);
const truckSpeedStart = [truckSpeedEnd.x + 50, truckSpeedEnd.z];
truckRoute[truckSpeedIndex] = path('speed', 9, [truckSpeedStart, [truckSpeedEnd.x, truckSpeedEnd.z]]);
truckRoute[truckSpeedIndex - 1] = path('link', 9, [[86 * C1_SCALE, -49 * C1_SCALE], [86 * C1_SCALE, -75 * C1_SCALE], truckSpeedStart]);

const B_PROFILE = {
  id: 'B', scale: 1, route: EXAM_ROUTE, courses: EXAM_COURSES, bounds: EXAM_BOUNDS,
  duration: 18 * 60, speedLimit: 24, lowerGear: '1', upperGear: '2', redLightPenalty: 0,
};
const B2_PROFILE = {
  ...B_PROFILE,
  route: EXAM_ROUTE.map(stage => stage === bParkingApproach ? b2ParkingApproach
    : stage === bParking ? b2Parking : stage === bParkingExit ? b2ParkingExit : stage),
};
export const C1_PROFILE = {
  id: 'C1', scale: C1_SCALE, route: truckRoute, courses: EXAM_COURSES.filter(course => course.id !== 'ghep-ngang'),
  bounds: Object.fromEntries(Object.entries(EXAM_BOUNDS).map(([side, coordinate]) => [side, coordinate * C1_SCALE])),
  duration: 20 * 60, speedLimit: 20, lowerGear: '2', upperGear: '3', redLightPenalty: 10,
};

export function examStartPose(profile = B_PROFILE) {
  const start = pathPoint(profile.route[0], 0);
  return { x: start.x, z: start.z + 1.7 * profile.scale, yaw: -Math.PI / 2 };
}

export function examProfile(vehicle, parkingBay = 1) {
  return vehicle?.licence === 'C1' ? C1_PROFILE : parkingBay === 2 ? B2_PROFILE : B_PROFILE;
}
