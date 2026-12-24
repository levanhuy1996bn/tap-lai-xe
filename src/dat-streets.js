import {apronRadius} from './game/intercity.js';
import { offsetRoadVertex, pathPoint } from './exam-layout.js';
import { overlapsFootprint, rectangleFootprint } from './driving.js';
import { datPoint, datSurfacePoint } from './dat-geometry.js';

export const DAT_KERB_HEIGHT = .14;
export const DAT_SIGNAL_POST = .18;
export const DAT_SIDEWALK_WIDTH = 1.56;

export function datPavementIndex(route, mainWidth, padding = 2) {
  const size = 32;
  const cell = coordinate => Math.floor(coordinate / size);
  const bins = new Map();
  for (const road of route.main ? [route.main, ...route.sideRoads] : route.sideRoads) {
    const width = road === route.main ? 14 : (road.maxWidth??road.width) + padding;
    for (let i = 1; i < road.points.length; i++) {
      const a = road.points[i - 1], b = road.points[i];
      const dx = b.x - a.x, dz = b.z - a.z;
      const squared = dx * dx + dz * dz;
      if (!squared) continue;
      const segment = { road, a, b, dx, dz, squared };
      for (let x = cell(Math.min(a.x, b.x) - width); x <= cell(Math.max(a.x, b.x) + width); x++) {
        for (let z = cell(Math.min(a.z, b.z) - width); z <= cell(Math.max(a.z, b.z) + width); z++) {
          let column = bins.get(x);
          if (!column) bins.set(x, column = new Map());
          let list = column.get(z);
          if (!list) column.set(z, list = []);
          list.push(segment);
        }
      }
    }
  }
  // Adjacent sidewalk samples usually share a cell. Cache only the immutable
  // segment list, never a query result (width, surface and margin vary).
  const pads=new Map();
  for(const p of route.turnarounds??[]){
    for(let x=cell(p.x)-1;x<=cell(p.x)+1;x++)for(let z=cell(p.z)-1;z<=cell(p.z)+1;z++)
      pads.set(x+','+z,p);
  }
  let lastX, lastZ, segments, pad;
  return (point, { ignore, margin = 0, surface, flatEnds = false } = {}) => {
    const x = cell(point.x), z = cell(point.z);
    if (x !== lastX || z !== lastZ) {
      lastX = x;
      lastZ = z;
      segments = bins.get(x)?.get(z);
      if(pads.size)pad=pads.get(x+','+z);
    }
    if(pad&&surface!=='trail'&&Math.hypot(point.x-pad.x,point.z-pad.z)<apronRadius+margin)return true;
    if (!segments) return false;
    for (let i = 0; i < segments.length; i++) {
      const { road, a, b, dx, dz, squared } = segments[i];
      if (road === ignore || (surface && surface !== (road.kind === 'trail' ? 'trail' : 'paved'))) continue;
      const px = point.x - a.x, pz = point.z - a.z;
      const projection = (px * dx + pz * dz) / squared;
      // Painted edges meet at the actual seam, without the rounded collision cap.
      if (flatEnds && ((projection <= 1e-8 && a === road.points[0])
        || (projection >= 1 - 1e-8 && b === road.points.at(-1)))) continue;
      const t = Math.max(0, Math.min(1, projection));
      const rx = px - t * dx, rz = pz - t * dz;
      const d2 = rx * rx + rz * rz;
      if (road === route.main && d2 > 196) continue;
      const width = (road === route.main ? mainWidth(route, a.at + t * (b.at - a.at)) : road.widthAt?.(a.at+t*(b.at-a.at))??road.width) + margin;
      if (width > 0 && d2 < width * width) return true;
    }
    return false;
  };
}

export function datSidewalkClear(pavement, point, length, width) {
  const cos = Math.cos(point.angle), sin = Math.sin(point.angle);
  const rows = Math.ceil(length / .28), columns = Math.ceil(width / .25);
  const sample = {x:0,z:0}, options = {margin:.065};
  for (let i = 0; i <= rows; i++) {
    const along = length * (i / rows - .5);
    for (let j = 0; j <= columns; j++) {
      const lateral = width * (j / columns - .5);
      sample.x = point.x + cos * along - sin * lateral;
      sample.z = point.z + sin * along + cos * lateral;
      if (pavement(sample, options)) return false;
    }
  }
  return true;
}

// On a tight inside corner, the offset line can cross itself. Use the
// intersection of its approach and exit instead of following the small loop.
function railEdge(road, side) {
  const points = road.points.map((point, index) => ({
    ...offsetRoadVertex(road.points, index, side * (road.width + .36)), at: point.at,
  }));
  for (let i = 1; i < points.length - 2; i++) {
    const a = points[i - 1], b = points[i];
    const dx = b.x - a.x, dz = b.z - a.z;
    for (let j = i + 2; j < points.length; j++) {
      const c = points[j - 1], d = points[j];
      const ex = d.x - c.x, ez = d.z - c.z;
      const determinant = dx * ez - dz * ex;
      if (Math.abs(determinant) < 1e-8) continue;
      const x = c.x - a.x, z = c.z - a.z;
      const t = (x * ez - z * ex) / determinant;
      const u = (x * dz - z * dx) / determinant;
      if (t > 0 && t < 1 && u > 0 && u < 1) {
        points.splice(i, j - i, { x: a.x + t * dx, z: a.z + t * dz,
          at: (a.at + t * (b.at - a.at) + c.at + u * (d.at - c.at)) / 2 });
        break;
      }
    }
  }
  return points;
}

export function datBranchRails(route, mainWidth, pavement = datPavementIndex(route, mainWidth)) {
  const steps = branchRailSteps(route, pavement);
  let step;
  do { step = steps.next(); } while (!step.done);
  return step.value;
}

export function* branchRailSteps(route, pavement) {
  const rails = [];
  for (const road of route.sideRoads) {
    yield;
    if(road.kind==='airport'||road.residential)continue;
    for (const side of [-1, 1]) {
      const points = railEdge(road, side);
      const open = point => !pavement(point, { ignore: road, margin: 1.25 })
        && !pavement(point, { margin: .14 });
      let distanceFromPost = 4;
      let previousEnd = -Infinity;
      function add(from, to, a, b) {
        const p = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, at: (from + to) / 2 };
        const length = Math.hypot(b.x - a.x, b.z - a.z);
        if (length < .03) return;
        const clearCount = [a, p, b].filter(open).length;
        if (clearCount < 3) {
          if (clearCount && length > .4) {
            add(from, p.at, a, p);
            add(p.at, to, p, b);
          }
          return;
        }
        const angle = Math.atan2(b.z - a.z, b.x - a.x);
        const post = from - previousEnd > .01 || distanceFromPost >= 4;
        rails.push({ ...p, a, b, angle, side, length: length + .08, post,
          kind: 'branch-rail', name: 'lan can đường nhánh',
          footprint: rectangleFootprint(p.x, p.z, angle, length + .08, .18) });
        previousEnd = to;
        distanceFromPost = post ? length / 2 : distanceFromPost + length;
      }
      for (let index = 1; index < points.length; index++) {
        const start = points[index - 1], end = points[index];
        const from = Math.max(7, start.at), to = Math.min(road.length - 7, end.at);
        if (to <= from) continue;
        const span = end.at - start.at;
        const steps = Math.ceil((to - from) / span * Math.hypot(end.x - start.x, end.z - start.z) / 2);
        const pointAt = at => {
          const amount = (at - start.at) / span;
          return { x: start.x + (end.x - start.x) * amount, z: start.z + (end.z - start.z) * amount };
        };
        for (let step = 0; step < steps; step++) {
          const a = from + (to - from) * step / steps;
          const b = from + (to - from) * (step + 1) / steps;
          add(a, b, pointAt(a), pointAt(b));
        }
      }
    }
  }
  return rails;
}

export function datKerbs(route, sectors, roadWidth) {
  const steps = kerbSteps(route, sectors, roadWidth, datPavementIndex(route, roadWidth));
  let step;
  do { step = steps.next(); } while (!step.done);
  return step.value;
}

export function* kerbSteps(route, sectors, roadWidth, pavement) {
  const kerbs = [];
  if (!sectors.length) return kerbs;
  const seen = new Set();
  for (const { from, to, village } of sectors) {
    const segments = Math.ceil((to - from) / 1.4);
    const length = (to - from) / segments;
    for (let segment = 0; segment < segments; segment++) {
      if (segment % 16 === 0) yield;
      const at = from + (segment + .5) * length;
      for (const side of [-1, 1]) {
        // Join successive offset samples, including on the outside of a bend.
        const strip = offset => {
          const end = t => datSurfacePoint(route.main, t, side * (roadWidth(route, t) + offset));
          const a = end(at - length/2), b = end(at + length/2);
          return {at, x:(a.x+b.x)/2, z:(a.z+b.z)/2, angle:Math.atan2(b.z-a.z,b.x-a.x),
            length:Math.hypot(b.x-a.x,b.z-a.z) + .012};
        };
        const p = strip(.24), sidewalk = strip(1.15);
        const segmentLength = p.length;
        if (segmentLength > 2.4 || sidewalk.length > 2.6
          || !datSidewalkClear(pavement, p, segmentLength, .28)
          || !datSidewalkClear(pavement, sidewalk, sidewalk.length, DAT_SIDEWALK_WIDTH)) continue;
        const lowered = route.junctions?.some(j => Math.abs(at-j.crossingAt)<1.8
          || Math.abs(at-j.reverseCrossingAt)<1.8) ?? false;
        const key = `${side},${Math.round(at * 2)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        kerbs.push({ ...p, lowered, sidewalk, side, village, length: segmentLength,
          footprint: rectangleFootprint(p.x, p.z, p.angle, segmentLength, .28) });
      }
    }
  }
  return kerbs;
}

export function villageWalkingAreas(kerbs) {
  const areas = [];
  const colors = ['#c46446', '#5d88a8', '#a48349', '#668b67'];
  for (const side of [-1, 1]) {
    const sections = [];
    for (const kerb of kerbs.filter(kerb => kerb.village && kerb.side === side)) {
      const section = sections.at(-1);
      if (section?.length && kerb.at - section.at(-1).at < 1.8) section.push(kerb);
      else sections.push([kerb]);
    }
    for (const section of sections.filter(pieces => pieces.length >= 5)) {
      const path = walkingPath(section.map(kerb => kerb.sidewalk));
      const crossingAt = section[0].at;
      const count = path.length > 18 ? 2 : 1;
      const people = Array.from({ length: count }, (_, i) => ({
        path, cross: false, side, delay: 2 + i * path.length / 1.2,
        color: colors[(areas.length + i) % colors.length],
      }));
      areas.push({ at: crossingAt, crossingAt, phaseOffset: 0, people, lights: [] });
    }
  }
  return areas;
}

export function datJunctions(route, roadWidth, random, pavement = datPavementIndex(route, roadWidth)) {
  return route.townCrossings.map(at => {
    const approach = direction => {
      for (let distance = 6; distance <= 28; distance += .5) {
        const station = at + direction * distance;
        const width = roadWidth(route, station);
        if (station < 2 || station > route.main.length - 2) break;
        if ([-1.1, 0, 1.1].every(delta => [-width + .25, -width / 2, 0, width / 2, width - .25].every(offset =>
          !pavement(datPoint(route.main, station + delta, offset), { ignore: route.main, margin: .35 })))) return station;
      }
      return at + direction * 6;
    };
    const crossingAt = approach(-1);
    const reverseCrossingAt = approach(1);
    const width = roadWidth(route, crossingAt);
    const lights = [];
    for (const direction of [-1, 1]) {
      const crossing = direction < 0 ? crossingAt : reverseCrossingAt;
      for (const side of [-1, 1]) {
        for (const delta of [1.9, 2.6, 3.5, 5, 7, 9, 12, 15]) {
          const station = crossing + direction * delta;
          if (station < 0 || station > route.main.length) continue;
          const point = datPoint(route.main, station, side * (roadWidth(route, station) + 1.65));
          if (pavement(point, {margin: .65})) continue;
          const main = side === direction;
          lights.push({...point, axis: main ? 'main' : 'side',
            turn: main ? side * Math.PI / 2 : side > 0 ? 0 : Math.PI});
          break;
        }
      }
    }
    return {
      at, crossingAt, reverseCrossingAt, stopAt: crossingAt - 2.2, reverseStopAt: reverseCrossingAt + 2.2,
      width, lights, phaseOffset: random() * 8,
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

export function signalSeconds(phase,axis){
  const next=axis==='main' ? (phase<11?11:phase<13?13:32)
    : phase<23?23:phase<29?29:phase<31?31:55;
  return Math.ceil(next-phase);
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

// Reuse candidates across physics ticks. Leave a full cell of slack for
// motion inside the cell, including contact with the trailer and slide tests.
const nearbyRails = new WeakMap();
export function railsByCar(rails, car) {
  if (!rails?.length) return [];
  const x = Math.floor(car.x / 48), z = Math.floor(car.z / 48);
  const cached = nearbyRails.get(rails);
  if (cached && cached.x === x && cached.z === z) return cached.items;
  const items = rails.filter(p => Math.abs(p.x - (x * 48 + 24)) < 72 && Math.abs(p.z - (z * 48 + 24)) < 72);
  nearbyRails.set(rails, { x, z, items });
  return items;
}

export function stopLine(j,dir){
  return dir===1 ? j.stopAt??j.crossingAt-2.2 : j.reverseStopAt??j.at+7.7;
}
