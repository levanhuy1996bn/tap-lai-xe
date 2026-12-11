import { COURSES, roadHeight } from './courses.js';

const EAST = 0;
const WEST = Math.PI;
const NORTH = -Math.PI / 2;
const LANE = -5.1;
export const PARKING_APPROACH_Z = LANE + 4.1;
export const PARKING_BAY_COUNT = 3;
const BAY_SPACING = 16;

export const EXAM_BOUNDS = { left: -96, right: 94, top: -87, bottom: 77 };
export const ROAD_HALF_WIDTH = 3.7;
export const INTERSECTION_CENTER = { x: 0, z: -10 };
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
  return { x: frame.x + x * frame.cos - (z - LANE) * frame.sin,
    z: frame.z + x * frame.sin + (z - LANE) * frame.cos };
}

export function toLocal(frame, x, z) {
  const dx = x - frame.x;
  const dz = z - frame.z;
  return { x: dx * frame.cos + dz * frame.sin, z: -dx * frame.sin + dz * frame.cos + LANE };
}

export function pedestrianCrossing(stage) {
  const { stop, start } = stage.course;
  const center = start.z;
  const x = stop.x + 2.45;
  const depth = 2.5;
  const signs = [
    { x: stop.x - 1.5, z: center + ROAD_HALF_WIDTH + 1.05, rotation: -Math.PI / 2 },
    { x: x + 1.9, z: center - ROAD_HALF_WIDTH - 1.05, rotation: Math.PI / 2 },
  ];
  return { x, depth, center, signs, width: 2 * ROAD_HALF_WIDTH - 0.3 };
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
  let traveled = 0;
  return result.map((current, i) => {
    if (i) traveled += pointDistance(result[i - 1], current);
    return { ...current, at: traveled };
  });
}

export function path(kind, lesson, vertices, options = {}) {
  const points = roundCorners(vertices.map(pair => point(...pair)), options.radius ?? 8);
  return { kind, lesson, points, length: points.at(-1).at, ...options };
}

function existing(lesson, x, z, angle, entry, exit) {
  const course = COURSES[EXAM_COURSES[lesson - 1].id];
  const frame = { x, z, angle, sin: Math.sin(angle), cos: Math.cos(angle) };
  const points = [toWorld(frame, entry, LANE), toWorld(frame, exit, LANE)];
  return { ...path('course', lesson, points.map(p => [p.x, p.z])), course, frame, entry, exit };
}

function parkingArea(lesson, x, z, angle) {
  const spacing = lesson === 7 ? 14 : BAY_SPACING;
  const stage = existing(lesson, x, z, angle, -9, 19 + (PARKING_BAY_COUNT - 1) * spacing);
  const { course } = stage;
  const dz = PARKING_APPROACH_Z - LANE;
  const bays = Array.from({ length: PARKING_BAY_COUNT }, (_, index) => {
    const dx = index * spacing;
    const shiftPoint = p => p && { ...p, x: p.x + dx, z: p.z + dz };
    const { left, right, top, bottom } = course.zone;
    return {
      ...course, bay: index + 1, staging: shiftPoint(course.staging), turn: shiftPoint(course.turn), focus: shiftPoint(course.focus),
      zone: { left: left + dx, right: right + dx, top: top + dz, bottom: bottom + dz },
      lines: course.lines.map(shiftPoint),
    };
  });
  return { ...stage, bays };
}

function intersection(pass, lesson, vertices, direction) {
  const [[x, z], [nextX, nextZ]] = vertices;
  return path('intersection', lesson, vertices, {
    pass, direction, northSouth: Math.abs(nextZ - z) > Math.abs(nextX - x), radius: 6, stopAt: 6,
  });
}

const SPEED_END = [6, -75];

// Each repeated intersection traversal uses the same physical crossing.
export const EXAM_ROUTE = [
  path('start', 1, [[-83,66],[-56,66]], { entryAt: 7 }),
  path('link', 2, [[-56,66],[-49,66]]),
  existing(2, -41, 66, EAST, -8, 10),
  path('link', 3, [[-31,66],[-20,66]]),
  existing(3, -11, 66, EAST, -9, COURSES['ngang-doc'].stop.exit),
  path('link', 4, [[-11 + COURSES['ngang-doc'].stop.exit,66],[81,66],[81,43],[49,43]]),
  existing(4, 42, 43, WEST, -7, 9.6),
  path('corners', 4, [[32.4,43],[26,43],[26,54],[1.8,54],[1.8,1]], { radius: 5 }),
  intersection(1, 5, [[1.8,1],[1.8,-23]], null),
  path('curves', 6, [[1.8,-23],[1.8,-53],[22,-53],[22,-40],[27,-34],[42,-33],[49,-26],[49,-19]], { radius: 7 }),
  path('link', 7, [[49,-19],[49,-11.8],[14,-11.8]]),
  intersection(2, 7, [[14,-11.8],[-14,-11.8]], null),
  path('link', 7, [[-14,-11.8],[-22,-11.8],[-22,-55],[-28,-55]]),
  parkingArea(7, -37, -55, WEST),
  path('link', 8, [[-84,-55],[-92,-55],[-92,-64],[-1.8,-64],[-1.8,-21]]),
  intersection(3, 8, [[-1.8,-21],[-1.8,-8.2],[14,-8.2]], 'left'),
  path('link', 8, [[14,-8.2],[86,-8.2],[86,-31]], { hazard: true }),
  existing(8, 86, -39, NORTH, -8, 10),
  path('link', 9, [[86,-49],[86,-75],[56,-75]]),
  path('speed', 9, [[56,-75],SPEED_END]),
  path('link', 10, [SPEED_END,[-89,-75],[-89,-8.2],[-78,-8.2]], { hazard: true }),
  parkingArea(10, -69, -8.2, EAST),
  path('link', 11, [[-18,-8.2],[-14,-8.2]]),
  intersection(4, 11, [[-14,-8.2],[-1.8,-8.2],[-1.8,1]], 'right'),
  path('link', 11, [[-1.8,1],[-1.8,28],[-67,28]], { hazard: true }),
  path('finish', 11, [[-67,28],[-87,28]], { finishAt: 10 }),
];

// Labels follow the reference map. These branches share the yard, while the exam runs the B route.
export const OTHER_CLASS_ROADS = [
  ['C', 'Nối', [[81,43],[83,37],[83,35]], 3.2],
  ['C', 'S', [[13,-23],[13,-64],[39,-64],[39,-49],[47,-42],[57,-44],[65,-37],[65,-11.8]], 2.5],
  ['C', 'Z', [[81,37],[19,37],[19,46],[1.8,46]], 2.45],
  ['C', 'P', [[-87,-34],[-72,-34],[-72,-22],[-57,-22],[-57,-11.8]], 2.4],
].map(([className, section, vertices, halfWidth]) => ({
  ...path('class-road', null, vertices, { radius: section === 'Z' ? 4.5 : 7 }), className, section, halfWidth,
}));

export const OTHER_CLASS_PARKING = [
  { className: 'C', opening: 'right', zone: { left: -77.5, right: -72, top: -31, bottom: -27 } },
];

const hill = EXAM_ROUTE.find(stage => stage.course?.stop?.type === 'hill');
export function examRoadHeight(x, z, scale = 1) {
  const local = toLocal(hill.frame, x / scale, z / scale);
  return roadHeight(hill.course, local.x, local.z);
}

export function pathPoint(stage, traveled) {
  const { points } = stage;
  const index = points.findIndex((p, i) => i && p.at >= traveled);
  const i = index === -1 ? points.length - 1 : index;
  const [a, b] = [points[i - 1], points[i]];
  const offset = (traveled - a.at) / (b.at - a.at);
  return { ...lerp(a, b, offset), angle: Math.atan2(b.z - a.z, b.x - a.x) };
}

export function intersectionStopPoint(stage) {
  const { x, z, angle } = pathPoint(stage, 0);
  return { x: x + Math.cos(angle) * stage.stopAt, z: z + Math.sin(angle) * stage.stopAt, angle };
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
const C1_SCALE = 1.32;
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
  for (const key of ['entryAt', 'stopAt', 'finishAt', 'entry', 'exit']) {
    if (stage[key] !== undefined) scaled[key] = stage[key] * C1_SCALE;
  }
  if (frame) scaled.frame = { ...frame, x: frame.x * C1_SCALE, z: frame.z * C1_SCALE };
  if (course) scaled.course = scaleTruckCourse(course);
  if (bays) scaled.bays = bays.map(scaleTruckCourse);
  return scaled;
}

const truckRoute = EXAM_ROUTE.map(stage => {
  if (stage.course?.id === 'ghep-ngang') {
    return scaleTruckStage(path('link', 10, stage.points.map(({ x, z }) => [x, z])));
  }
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
export const C1_PROFILE = {
  id: 'C1', scale: C1_SCALE, route: truckRoute, courses: EXAM_COURSES.filter(course => course.id !== 'ghep-ngang'),
  bounds: Object.fromEntries(Object.entries(EXAM_BOUNDS).map(([side, coordinate]) => [side, coordinate * C1_SCALE])),
  duration: 20 * 60, speedLimit: 20, lowerGear: '2', upperGear: '3', redLightPenalty: 10,
};

export function examProfile(vehicle) {
  return vehicle?.licence === 'C1' ? C1_PROFILE : B_PROFILE;
}
