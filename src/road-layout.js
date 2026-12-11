import { locationOnPath, path, pathPoint } from './exam-layout.js';
import { rectangleFootprint } from './driving.js';

export const ROAD_PATH = path('road', null, [
  [0, 0], [76, 0], [155, -22], [225, -22], [307, -3], [375, -3], [456, -3],
], { radius: 21 });

export const ROAD_LANE = 1.78;
export const ROAD_EDGE = 3.6;
export const ROAD_LIMIT = 40;
export const ROAD_START = 7;
export const ROAD_ACCELERATE = { from: 34, to: 116, min: 25, max: 38 };
export const ROAD_DECELERATE = { from: 184, to: 268, min: 13, max: 22 };
export const ROAD_STOP = { cue: 341, entry: 365, start: 391, end: 420, exit: 434, left: 2.9, right: 5.95 };
export const ROAD_BOUNDS = { left: -8, right: 465, top: -70, bottom: 43 };

export function roadPoint(at, offset = 0) {
  const { x, z, angle } = pathPoint(ROAD_PATH, at);
  return { x: x - Math.sin(angle) * offset, z: z + Math.cos(angle) * offset, angle };
}

export function roadPosition(point) {
  const { at, distance } = locationOnPath(ROAD_PATH, point);
  const { x, z, angle } = roadPoint(at);
  return { at, distance, offset: -(point.x - x) * Math.sin(angle) + (point.z - z) * Math.cos(angle) };
}

// A tapered pull-off joins the right lane near the end of the route.
export function rightEdge(at) {
  const { entry, start, end, exit, right } = ROAD_STOP;
  const fraction = Math.min(1, (at - entry) / (start - entry), (exit - at) / (exit - end));
  return ROAD_EDGE + Math.max(0, fraction) * (right - ROAD_EDGE);
}

export const STOP_BAY = {
  left: roadPoint(ROAD_STOP.start).x,
  right: roadPoint(ROAD_STOP.end).x,
  top: roadPoint(ROAD_STOP.start, ROAD_STOP.left).z,
  bottom: roadPoint(ROAD_STOP.end, ROAD_STOP.right).z,
};

export const ROAD_TREE_POSITIONS = Array.from({ length: 40 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const p = roadPoint(2 + Math.floor(i / 2) * 23, side * (10.3 + i % 5 * 2.1));
  const scale = .83 + i % 5 * .105;
  return { ...p, scale, footprint: rectangleFootprint(p.x, p.z, 0, .34 * scale, .34 * scale) };
});
export const ROAD_BUILDING_WIDTH = 8.1;
export const ROAD_BUILDING_DEPTH = 5.3;
export const ROAD_BUILDINGS = [21, 88, 139, 197, 250, 284, 357, 439].map((at, i) => {
  const p = roadPoint(at, i % 2 ? -18.6 : 19);
  return { ...p, footprint: rectangleFootprint(p.x, p.z, 0, ROAD_BUILDING_WIDTH, ROAD_BUILDING_DEPTH) };
});
export const ROAD_SIGN_POSITIONS = [roadPoint(27, 5.4), roadPoint(ROAD_STOP.entry - 8, 5.9)];
export const ROAD_SIGN_FOOTPRINTS = ROAD_SIGN_POSITIONS.map(p => rectangleFootprint(p.x + .06, p.z, 0, .085, .085));

export const ROAD_KERB_WIDTH = .28;
export const ROAD_KERB_HEIGHT = .13;
export const ROAD_KERBS = Array.from({ length: Math.ceil(ROAD_PATH.length / 1.8) }, (_, i) => {
  const length = ROAD_PATH.length / Math.ceil(ROAD_PATH.length / 1.8);
  const at = (i + .5) * length;
  return [roadPoint(at, -ROAD_EDGE - .11), roadPoint(at, rightEdge(at) + .11)].map(point =>
    ({ ...point, length: length + .04 }));
}).flat();
