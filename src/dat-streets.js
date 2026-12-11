import { locationOnPath, pathPoint } from './exam-layout.js';
import { overlapsFootprint, rectangleFootprint } from './driving.js';
import { datPoint } from './dat-geometry.js';

export const DAT_KERB_HEIGHT = .14;
export const DAT_SIGNAL_POST = .18;

export function datKerbs(route, sectors, roadWidth) {
  const kerbs = [];
  for (const { from, to } of sectors) {
    const segments = Math.ceil((to - from) / 1.4);
    const length = (to - from) / segments;
    for (let segment = 0; segment < segments; segment++) {
      const at = from + (segment + .5) * length;
      for (const side of [-1, 1]) {
        const p = datPoint(route.main, at, side * (roadWidth(route, at) + .16));
        if (route.sideRoads.some(branch => locationOnPath(branch, p).distance < branch.width + .55)) continue;
        kerbs.push({ ...p, side, length: length + .025, footprint: rectangleFootprint(p.x, p.z, p.angle, length + .025, .28) });
      }
    }
  }
  return kerbs;
}

export function datJunctions(route, roadWidth, random) {
  return route.townCrossings.map(at => {
    const crossingAt = at - 6;
    const width = roadWidth(route, crossingAt);
    const edge = width + 1.5;
    const lights = [
      { ...datPoint(route.main, at + 5.9, edge), turn: Math.PI / 2, axis: 'main' },
      { ...datPoint(route.main, at - 5.9, -edge), turn: -Math.PI / 2, axis: 'main' },
      { ...datPoint(route.main, at - 5.9, edge), turn: 0, axis: 'side' },
      { ...datPoint(route.main, at + 5.9, -edge), turn: Math.PI, axis: 'side' },
    ];
    return {
      at, crossingAt, width, lights, phaseOffset: random() * 8,
      people: [
        { cross: true, side: 1, delay: 0, color: '#d27a38' },
        { cross: true, side: -1, delay: 1.25, color: '#507eb7' },
        { cross: false, side: -1, delay: random() * 8, color: '#a34e6b' },
        { cross: false, side: 1, delay: random() * 8, color: '#4d927b' },
      ],
    };
  });
}

export function datSignal(junction, clock) {
  const phase = (clock + junction.phaseOffset) % 32;
  return { phase, main: phase < 11 ? 'green' : phase < 13 ? 'yellow' : 'red',
    side: phase >= 23 && phase < 29 ? 'green' : phase >= 29 && phase < 31 ? 'yellow' : 'red' };
}

function walkingPath(points) {
  if (points.length < 2) return null;
  let length = 0;
  const stations = points.map((p, i) => {
    if (i) length += Math.hypot(p.x - points[i - 1].x, p.z - points[i - 1].z);
    return { x: p.x, z: p.z, at: length };
  });
  return { points: stations, length };
}

export function planDatWalkingPaths(route, junction, objects) {
  const centre = datPoint(route.main, junction.crossingAt);
  const local = objects.filter(object => Math.hypot(object.x - centre.x, object.z - centre.z) < 29);
  const clear = p => {
    const person = rectangleFootprint(p.x, p.z, 0, .68, .68);
    return local.every(object => !overlapsFootprint(person, object.footprint));
  };
  function clearBetween(a, b) {
    const intervals = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .14);
    for (let i = 0; i <= intervals; i++) {
      const t = intervals ? i / intervals : 0;
      if (!clear({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t })) return false;
    }
    return true;
  }
  for (const person of junction.people) {
    const offsetAt = (at, inset) => datPoint(route.main, at, person.side * (junction.width + inset));
    if (person.cross) {
      for (const offset of [person.side * .48, person.side * .8, 0]) {
        const at = junction.crossingAt + offset;
        const p = offsetAt(at, .68);
        const q = datPoint(route.main, at, -person.side * (junction.width + .68));
        if (clearBetween(p, q)) {
          person.path = walkingPath([p, q]);
          break;
        }
      }
      continue;
    }

    // Keep reachable alternatives across the sidewalk so walkers can go around a post.
    const lanes = [.85, .50, 1.20, 1.53];
    const from = junction.crossingAt - 16;
    let paths = lanes.map(inset => [offsetAt(from, inset)]).filter(([p]) => clear(p));
    for (let at = from + .65; at < junction.crossingAt - 1; at += .65) {
      const next = lanes.flatMap(inset => {
        const p = offsetAt(at, inset);
        const previous = paths.find(points => clearBetween(points.at(-1), p));
        return previous ? [[...previous, p]] : [];
      });
      if (!next.length) break;
      paths = next;
    }
    person.path = walkingPath(paths[0] ?? []);
  }
}

export function datWalker(junction, person, clock, phase = datSignal(junction, clock).phase) {
  if (!person.path) return null;
  const { length } = person.path;
  if (person.cross) {
    const distance = (phase - 14 - person.delay) * 1.55;
    return distance < 0 || distance >= length ? null : pathPoint(person.path, distance);
  }
  const stride = ((clock + person.delay) * 1.13) % (length * 2);
  const point = pathPoint(person.path, stride <= length ? stride : length * 2 - stride);
  return { ...point, angle: point.angle + (stride <= length ? 0 : Math.PI) };
}
