import { locationOnPath, path, pathPoint } from './exam-layout.js';
import { rectangleFootprint } from './driving.js';
import { datPoint, datRandom } from './dat-geometry.js';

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

// A tapered pull-off joins the right lane near the end of the route.
export function rightEdge(at) {
  const { entry, start, end, exit, right } = ROAD_STOP;
  const fraction = Math.min(1, (at - entry) / (start - entry), (exit - at) / (exit - end));
  return ROAD_EDGE + Math.max(0, fraction) * (right - ROAD_EDGE);
}

export const ROAD_BUILDING_WIDTH = 8.1;
export const ROAD_BUILDING_DEPTH = 5.3;
export const ROAD_KERB_WIDTH = .28;
export const ROAD_KERB_HEIGHT = .13;

function roadLayout(main, bounds, seed) {
  const point = (at, offset = 0) => datPoint(main, at, offset);
  const position = value => {
    const { at, distance } = locationOnPath(main, value);
    const { x, z, angle } = point(at);
    return { at, distance, offset: -(value.x - x) * Math.sin(angle) + (value.z - z) * Math.cos(angle) };
  };
  const random = seed === undefined ? () => .5 : datRandom(`road-objects-v1:${seed}`);
  const trees = Array.from({ length: 40 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const tree = point(2 + Math.floor(i / 2) * 23 + (random() - .5) * 3, side * (10.3 + i % 5 * 2.1));
    const scale = .83 + i % 5 * .105;
    return { ...tree, scale, footprint: rectangleFootprint(tree.x, tree.z, 0, .34 * scale, .34 * scale) };
  });
  const buildings = [21, 88, 139, 197, 250, 284, 357, 439].map((at, i) => {
    const building = point(at + (random() - .5) * 8, i % 2 ? -18.6 : 19);
    return { ...building, footprint: rectangleFootprint(building.x, building.z, 0, ROAD_BUILDING_WIDTH, ROAD_BUILDING_DEPTH) };
  });
  const signs = [point(27, 5.4), point(ROAD_STOP.entry - 8, 5.9)];
  const signFootprints = signs.map(p => rectangleFootprint(p.x + .06, p.z, 0, .085, .085));
  const count = Math.ceil(main.length / 1.8);
  const length = main.length / count;
  const kerbs = Array.from({ length: count }, (_, i) => {
    const at = (i + .5) * length;
    return [point(at, -ROAD_EDGE - .11), point(at, rightEdge(at) + .11)].map(p => ({ ...p, length: length + .04 }));
  }).flat();
  const bay = { left: point(ROAD_STOP.start).x, right: point(ROAD_STOP.end).x,
    top: point(ROAD_STOP.start, ROAD_STOP.left).z, bottom: point(ROAD_STOP.end, ROAD_STOP.right).z };
  return { seed, main, bounds, point, position, trees, buildings, signs, signFootprints, kerbs, bay };
}

export const DEFAULT_ROAD_LAYOUT = roadLayout(ROAD_PATH, ROAD_BOUNDS);
export const roadPoint = DEFAULT_ROAD_LAYOUT.point;
export const roadPosition = DEFAULT_ROAD_LAYOUT.position;

export function generateRoadLayout(seed) {
  const random = datRandom(`road-exam-v1:${seed}`);
  const direction = random() < .5 ? -1 : 1;
  const middle = direction * (13 + random() * 14);
  const end = middle + direction * (random() - .72) * 20;
  const vertices = [[0, 0], [119, 0], [152 + random() * 9, middle * .55], [175, middle],
    [270, middle], [305, end], [456, end]];
  const profile = { radius: 19 + random() * 5 };
  const initial = path('road', null, vertices, profile);
  // The last segment is straight; trimming it keeps every stimulus at the same course station.
  vertices.at(-1)[0] += ROAD_PATH.length - initial.length;
  const main = path('road', null, vertices, profile);
  const bounds = { left: -8, right: main.points.at(-1).x + 9,
    top: Math.min(0, middle, end) - 48, bottom: Math.max(0, middle, end) + 48 };
  return roadLayout(main, bounds, seed);
}
