import { B2_PARKING_ROADS, RAIL_AXIS, RAIL_HALF_WIDTH, C1_PARKING_ROADS, C1_WHEEL_ROADS, EXAM_ROUTE, ROAD_HALF_WIDTH, locationOnPath, pathPoint } from './exam-layout.js';

export function roadSection(stage, start, end = stage.length) {
  return { points: [pathPoint(stage, start),
    ...stage.points.filter(point => point.at > start && point.at < end), pathPoint(stage, end)] };
}

export function pointOnRoadEdge(stage, at, offset) {
  const { x, z, angle } = pathPoint(stage, at);
  return { x: x - Math.sin(angle) * offset, z: z + Math.cos(angle) * offset };
}

export const SPEED_APPROACH = EXAM_ROUTE.find(stage => stage.kind === 'link' && stage.lesson === 9);

// End the two center lines before the open turning area.
const speedZ = SPEED_APPROACH.pavement.points.at(-1).z;
const clearance = RAIL_HALF_WIDTH + 4;
export const SPEED_DIVIDER = { points: [
  { x: RAIL_AXIS - clearance, z: speedZ },
  { x: SPEED_APPROACH.points.at(-1).x, z: speedZ },
] };
export const RAIL_DIVIDER = { points: [
  { x: RAIL_AXIS, z: SPEED_APPROACH.points[0].z },
  { x: RAIL_AXIS, z: speedZ + clearance },
] };

function courseStage(id) {
  return EXAM_ROUTE.find(stage => stage.course?.id === id);
}

function roadsideSign(id, text, stage, at, offset) {
  const { angle } = pathPoint(stage, at);
  return { id, text, ...pointOnRoadEdge(stage, at, offset), rotation: -angle - Math.PI / 2 };
}

export const PARKING_SIGNS = [
  roadsideSign('ghep-doc', 'HẠNG B', courseStage('ghep-doc'), 5.4, 5.65),
  roadsideSign('ghep-ngang', 'HẠNG B', courseStage('ghep-ngang'), 4, 6.5),
];

export const B2_PARKING_SIGN = roadsideSign('ghep-doc-b2', 'HẠNG B', B2_PARKING_ROADS[1], 1.1, 5.65);
export const C1_PARKING_SIGN = roadsideSign('ghep-doc-c1', 'HẠNG C1', C1_PARKING_ROADS[1], 5.2, 5.65);
export const INTERSECTION_MANDATORY_SIGNS = EXAM_ROUTE.filter(stage => stage.pass)
  .map(stage => ({ ...roadsideSign(`direction-${stage.pass}`, '', stage, 3.2, 4.9), direction: stage.direction ?? 'straight' }));

// Position posts outside the common road, including the widened parallel parking approach.
export const WARNING_SIGNS = [
  { x: -23, z: 70.7, rotation: -Math.PI / 2, kind: 'uphill' },
  { x: -5, z: 70.7, rotation: -Math.PI / 2, kind: 'downhill' },
  ...[[6.9, 6, 0], [-6.9, -26, Math.PI], [16, -17, Math.PI / 2], [-16, 1, -Math.PI / 2]]
    .flatMap(([x, z, rotation]) => [
      { x, z, rotation, kind: 'signals' },
      { x: x + 4 * Math.sin(rotation), z: z + 4 * Math.cos(rotation), rotation, kind: 'junction' },
    ]),
];

const speed = EXAM_ROUTE.find(stage => stage.kind === 'speed');
export const SPEED_SIGNS = [
  [0, 'BẮT ĐẦU TĂNG SỐ, TĂNG TỐC ĐỘ'], [25, 'BẮT ĐẦU GIẢM SỐ, GIẢM TỐC ĐỘ'], [50, 'KẾT THÚC GIẢM SỐ, GIẢM TỐC ĐỘ'],
].map(([at, text]) => roadsideSign('speed-' + at, text, speed, at, 5.6));

const trackIndex = EXAM_ROUTE.findIndex(stage => stage.course?.id === 'vet-banh');
export const WHEEL_TRACK = EXAM_ROUTE[trackIndex];
export const WHEEL_TRACK_APPROACH = EXAM_ROUTE[trackIndex - 1];
export const WHEEL_TRACK_TURN = locationOnPath(WHEEL_TRACK_APPROACH, { x: 81, z: 55 }).at;
const truckConnector = C1_WHEEL_ROADS[0];
const trunkX = truckConnector.points[0].x;
const branchZ = WHEEL_TRACK.points[0].z;
const turnRadius = 3;
const westEdge = trunkX - ROAD_HALF_WIDTH - turnRadius;

export const WHEEL_TRACK_FILLET_EDGES = [-1, 1].map(side => {
  const arcZ = branchZ + side * (ROAD_HALF_WIDTH + turnRadius);
  return {
    side,
    point(angle, inset = 0) {
      return { x: westEdge + (turnRadius + inset) * Math.cos(angle),
        z: arcZ - side * (turnRadius + inset) * Math.sin(angle) };
    },
  };
});

const [farFillet, nearFillet] = WHEEL_TRACK_FILLET_EDGES;
const arc = fillet => Array.from({ length: 13 }, (_, index) => fillet.point(Math.PI * index / 24));
const farEdge = farFillet.point(0).z;
const nearEdge = nearFillet.point(0).z;
export const WHEEL_TRACK_JUNCTION = [
  ...arc(nearFillet).reverse(),
  { x: trunkX + ROAD_HALF_WIDTH - .03, z: nearEdge },
  { x: trunkX + ROAD_HALF_WIDTH - .03, z: farEdge },
  ...arc(farFillet),
];

export function isInWheelTrackJunction({ x, z }) {
  if (z < farEdge || z > nearEdge || x > trunkX + ROAD_HALF_WIDTH - .03 || x < westEdge) return false;
  if (x >= trunkX - ROAD_HALF_WIDTH || Math.abs(z - branchZ) <= ROAD_HALF_WIDTH) return true;
  const filletZ = z < branchZ ? farEdge : nearEdge;
  return Math.hypot(x - westEdge, z - filletZ) >= turnRadius;
}
