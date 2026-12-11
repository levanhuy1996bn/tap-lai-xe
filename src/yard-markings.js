import { EXAM_ROUTE, OTHER_CLASS_ROADS, ROAD_HALF_WIDTH, locationOnPath, pathPoint } from './exam-layout.js';

export function roadSection(stage, start, end = stage.length) {
  return { points: [pathPoint(stage, start),
    ...stage.points.filter(point => point.at > start && point.at < end), pathPoint(stage, end)] };
}

const BRANCH_PAINT_CLEARANCE = 0.45;
const BRANCH_SAMPLE_INTERVAL = 0.35;

export function pointOnRoadEdge(stage, at, offset) {
  const { x, z, angle } = pathPoint(stage, at);
  return { x: x - Math.sin(angle) * offset, z: z + Math.cos(angle) * offset };
}

function courseStage(id) {
  return EXAM_ROUTE.find(stage => stage.course?.id === id);
}

function roadsideSign(id, text, stage, at, offset) {
  const { angle } = pathPoint(stage, at);
  return { id, text, ...pointOnRoadEdge(stage, at, offset), rotation: -angle - Math.PI / 2 };
}

export const LESSON_SIGNS = [
  roadsideSign('xuat-phat', 'XUẤT PHÁT', EXAM_ROUTE[0], 4.5, 5.2),
  roadsideSign('nhuong-nguoi-di-bo', 'NHƯỜNG NGƯỜI ĐI BỘ', courseStage('nhuong-nguoi-di-bo'), -4, 5.25),
  roadsideSign('ngang-doc', 'DỪNG NGANG DỐC', courseStage('ngang-doc'), -4, 5.25),
  roadsideSign('vet-banh', 'ĐƯỜNG CHỮ Z', courseStage('vet-banh'), courseStage('vet-banh').length - 1, -5.45),
  roadsideSign('nga-tu', 'ĐI THẲNG · ĐƯỜNG CHỮ S', EXAM_ROUTE.find(stage => stage.pass === 1), -1.6, 5.55),
  roadsideSign('chu-s', 'ĐƯỜNG CHỮ S', EXAM_ROUTE.find(stage => stage.kind === 'curves'), -0.6, 5.55),
  roadsideSign('ghep-doc', 'GHÉP XE DỌC', courseStage('ghep-doc'), -1.6, -5.65),
  roadsideSign('duong-sat', 'DỪNG TRƯỚC ĐƯỜNG SẮT', courseStage('duong-sat'), -2.6, 5.15),
  roadsideSign('tang-toc', 'TĂNG VÀ GIẢM TỐC', EXAM_ROUTE.find(stage => stage.kind === 'speed'), -2.3, 5.1),
  roadsideSign('ghep-ngang', 'GHÉP XE NGANG', courseStage('ghep-ngang'), -1.7, -5.65),
  roadsideSign('ket-thuc', 'KẾT THÚC', EXAM_ROUTE.at(-1), 4.2, 5.3),
];

export const JUNCTION_DIRECTION_SIGNS = [
  roadsideSign('ghep-doc', 'ĐI THẲNG · GHÉP DỌC', EXAM_ROUTE.find(stage => stage.pass === 2), -1.2, 5.75),
  roadsideSign('duong-sat', 'RẼ TRÁI · ĐƯỜNG SẮT', EXAM_ROUTE.find(stage => stage.pass === 3), -4, -8.0),
  roadsideSign('ket-thuc', 'RẼ PHẢI · VỀ ĐÍCH', EXAM_ROUTE.find(stage => stage.pass === 4), 2.6, 5.5),
];

const trackIndex = EXAM_ROUTE.findIndex(stage => stage.course?.id === 'vet-banh');
export const WHEEL_TRACK = EXAM_ROUTE[trackIndex];
export const WHEEL_TRACK_APPROACH = EXAM_ROUTE[trackIndex - 1];
export const WHEEL_TRACK_TURN = locationOnPath(WHEEL_TRACK_APPROACH, { x: 81, z: 55 }).at;
export const WHEEL_TRACK_CONNECTOR = OTHER_CLASS_ROADS.find(stage => stage.section === 'Nối');
export const WHEEL_TRACK_SIDE_ROAD = OTHER_CLASS_ROADS.find(stage => stage.className === 'C' && stage.section === 'Z');
const connection = locationOnPath(WHEEL_TRACK_APPROACH, WHEEL_TRACK_CONNECTOR.points[0]).at;
const sideRoadJoin = locationOnPath(WHEEL_TRACK_CONNECTOR, WHEEL_TRACK_SIDE_ROAD.points[0]).at;

export const WHEEL_TRACK_SIGNS = [[WHEEL_TRACK_TURN, 4.8], [WHEEL_TRACK_APPROACH.length - 6, -4.8]].map(([at, offset]) => ({
  ...pointOnRoadEdge(WHEEL_TRACK_APPROACH, at, offset),
  rotation: -pathPoint(WHEEL_TRACK_APPROACH, at).angle - Math.PI / 2,
}));

function cross(a, b, c) {
  return (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
}

const corners = [
  [WHEEL_TRACK_APPROACH, connection - 4.5],
  [WHEEL_TRACK_APPROACH, connection + 5.1],
  [WHEEL_TRACK_CONNECTOR, sideRoadJoin + 0.8],
  [WHEEL_TRACK_SIDE_ROAD, 5.2],
]
  .flatMap(([stage, at]) => [-1, 1].map(side => pointOnRoadEdge(stage, at, side * ((stage.halfWidth ?? ROAD_HALF_WIDTH) - 0.05))))
  .sort((a, b) => a.x - b.x || a.z - b.z);

function hullEdge(points) {
  const edge = [];
  for (const point of points) {
    while (edge.length > 1 && cross(edge.at(-2), edge.at(-1), point) <= 0) edge.pop();
    edge.push(point);
  }
  return edge.slice(0, -1);
}

export const WHEEL_TRACK_JUNCTION = [...hullEdge(corners), ...hullEdge([...corners].reverse())];
export function isInWheelTrackJunction(point) {
  return WHEEL_TRACK_JUNCTION.every((corner, index) =>
    cross(corner, WHEEL_TRACK_JUNCTION[(index + 1) % WHEEL_TRACK_JUNCTION.length], point) >= 0);
}

export function branchMarkings(stage) {
  const otherRoads = [...EXAM_ROUTE, ...OTHER_CLASS_ROADS.filter(road => road !== stage)];
  const overlaps = (point, clearance) => otherRoads.some(road =>
    locationOnPath(road, point).distance < (road.halfWidth ?? ROAD_HALF_WIDTH) + clearance);
  const end = stage.length - 2.2;
  const edges = [-1, 1].flatMap(side => {
    const offset = side * (stage.halfWidth - 0.08);
    const sections = [];
    let start = null;
    let last = 2.2;
    for (let at = 2.2; at <= end; at += BRANCH_SAMPLE_INTERVAL) {
      if (overlaps(pointOnRoadEdge(stage, at, offset), BRANCH_PAINT_CLEARANCE)) {
        if (start != null && last - start >= 1.05) sections.push({ start, end: last, offset });
        start = null;
      } else {
        start ??= at;
        last = at;
      }
    }
    if (start != null && last - start >= 1.05) sections.push({ start, end: last, offset });
    return sections;
  });

  if (stage.section !== 'Nối') {
    for (let at = 3.5; at <= end; at += 0.75) {
      const point = pathPoint(stage, at);
      if (!overlaps(point, 1.1)) return { edges, label: point };
    }
  }
  return { edges, label: null };
}
