import { datPoint, datRandom } from './dat-geometry.js';
import { path } from './exam-layout.js';

export function explorationRegion(seed, index) {
  const group = Math.floor(index / 3);
  const order = [0, 1, 2];
  const random = datRandom(`dat-regions-v3:${seed}:${group}`);
  const first = group === 0 ? 1 : 0;
  for (let i = order.length - 1; i > first; i--) {
    const j = first + Math.floor(random() * (i - first + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order[index % order.length];
}

export function explorationVertices(random, region) {
  const end = 552 + random() * 142;
  const count = 6 + Math.floor(random() * 4);
  const amplitude = region === 'city' ? 36 : region === 'plains' ? 53 : 68;
  const step = (end - 112) / (count + 1);
  const points = [[0, 0], [52, 0]];
  let offset = 0;
  for (let i = 1; i <= count; i++) {
    offset = offset * .45 + (random() - .5) * amplitude * 1.45;
    points.push([52 + step * (i + (random() - .5) * .30), offset]);
  }
  return [...points, [end - 60, 0], [end, 0]];
}

// Alternate broad bends between straight seam approaches. Keep the original
// span so that changing the pass does not move downstream district origins.
export function mountainPass(span, random) {
  const side = random() < .5 ? -1 : 1;
  const bends = [0, 1, -1, 1, -1, 0].map(sign => sign * side * (46 + random() * 16));
  const points = [[0, 0]];
  for (let i = 0; i < 5; i++) {
    for (let k = 0; k < 12; k++) {
      const t = k / 12;
      const z = bends[i] + (bends[i + 1] - bends[i]) * (.5 - .5 * Math.cos(Math.PI * t));
      points.push([38 + (span - 76) * (i + t) / 5, z]);
    }
  }
  return [...points, [span - 38, 0], [span, 0]];
}

export function explorationBranches(random, region, length) {
  const branches = [];
  if (region === 'city') {
    const crossings = 3 + Math.floor(random() * 3);
    for (let i = 0; i < crossings; i++) {
      const at = length * (.19 + .48 * i / (crossings - 1)) + (random() - .5) * 15;
      for (const side of [-1, 1]) {
        const reach = 40 + random() * 34;
        branches.push({ at, kind: 'street', ends: [[at, 22 * side],
          [at + (random() - .5) * 20, reach * side]] });
      }
    }
    return branches;
  }

  const highlands = region === 'highlands';
  const side = random() < .5 ? -1 : 1;
  const from = highlands ? .13 : .31;
  const to = highlands ? .52 : .65;
  for (const [lane, kind] of [[side, 'connector'], [-side, 'trail']]) {
    const at = length * (from + random() * .055);
    const rejoins = length * (to - random() * .044);
    const span = rejoins - at;
    const width = 39 + random() * 32;
    branches.push({
      at, rejoins, kind, ends: [[at + span * .14, 22 * lane],
        [at + span * .39, width * lane], [at + span * .69, (width - random() * 16) * lane],
        [at + span * .88, 18 * lane]],
    });
  }
  if (highlands && random() > .35) {
    const at = length * .74;
    branches.push({ at, kind: 'trail', ends: [[at + 25, -side * 29], [at + 63, -side * 66]], rejoins: length * .90 });
  }
  if (!highlands) {
    for (let i = 0; i < 3; i++) {
      const at = length * (.15 + i * .23) + (random() - .5) * 14;
      for (const side of [-1, 1]) {
        branches.push({ at, kind: 'street', ends: [[at + 12, side * 28],
          [at + (random() - .3) * 36, side * (63 + random() * 19)]] });
      }
    }
  }
  return branches;
}

// Independent roads cross the same sector seams as the main route. Their local
// shape stays fixed when the streaming window is rebuilt.
export function regionalRingRoads(main, sectors, seed, firstSector) {
  const roads = [];
  const add = (vertices, at, rejoins, radius = 16) => roads.push({
    ...path('dat-branch', null, vertices, { radius }), at, rejoins, width: 3.45, kind: 'regional-road',
  });
  const position = (road, at) => {
    const p = datPoint(road, at);
    return [p.x, p.z];
  };
  for (const side of [-1, 1]) {
    const offset = 146 * side;
    for (const [index, sector] of sectors.entries()) {
      const reference = sector.route.id === 'bui-xa';
      const at = sector.at + (reference ? sector.route.main.length * .36 : 0);
      const endAt = sector.at + sector.route.main.length;
      const [x0, z0] = position(main, at);
      const [x1, z1] = position(main, endAt);
      const span = x1 - x0;
      const lead = Math.min(28, span * .17);
      const random = datRandom(`dat-ring:${seed}:${firstSector + index}:${side}`);
      const vertices = [[x0, z0 + offset], [x0 + lead, z0 + offset],
        [x0 + span * .36, z0 * .64 + z1 * .36 + offset + side * (8 + random() * 32)],
        [x0 + span * .72, z0 * .28 + z1 * .72 + offset + side * (6 + random() * 27)],
        [x1 - lead, z1 + offset], [x1, z1 + offset]];
      const bypass = path('dat-branch', null, vertices, { radius: 22 });
      roads.push({ ...bypass, at, rejoins: endAt, width: 3.45, kind: 'regional-road' });
      const links = sector.route.scenery === 'highlands' ? [.52]
        : reference || sector.route.scenery === 'plains' ? [.22, .51, .79] : [.31, .70];
      for (const link of links) {
        const fraction = link + (random() - .5) * .08;
        const accessAt = at + (endAt - at) * fraction;
        const [a, b] = position(main, accessAt);
        const [c, d] = position(bypass, bypass.length * fraction);
        add([[a, b], [a + 12, b + offset * .46], [c + 8, d - offset * .22], [c, d]], accessAt, undefined);
      }
      if (index === 0) {
        add([[x0, z0], [x0 - 22, z0 + offset * .2], [x0 - 22, z0 + offset * .82], vertices[0]], at, undefined);
      }
      if (index === sectors.length - 1) {
        add([vertices.at(-1), [x1 + 24, z1 + offset * .80], [x1 + 26, z1 + offset * .24],
          [x1 + 12, z1 + offset * .065], [x1, z1]], endAt, undefined);
      }
    }
  }
  return roads;
}

// A second row of blocks connects to the existing junction graph at both ends.
export function cityBlockNetwork(main, streets, pointAt, makePath, random) {
  const roads = [];
  for (const side of [-1, 1]) {
    const junctions = streets.filter(street => Math.sign(street.points.at(-1).z - pointAt(main, street.at).z) === side)
      .sort((a, b) => a.points.at(-1).x - b.points.at(-1).x);
    if (junctions.length < 2) continue;
    const outer = side * (Math.max(...junctions.map(street => side * street.points.at(-1).z)) + 28);
    const nodes = junctions.map(street => {
      const end = street.points.at(-1);
      const x = end.x + (random() - .5) * 6;
      roads.push({ ...makePath('dat-branch', null, [[end.x, end.z], [x, outer]]),
        at: street.at, kind: 'connector', width: 3.25 });
      return { x, z: outer, at: street.at };
    });
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1], b = nodes[i];
      roads.push({ ...makePath('dat-branch', null, [[a.x, a.z], [b.x, b.z]], { radius: 8 }),
        at: a.at, kind: 'connector', width: 3.25 });
    }
  }
  return roads;
}

export function ruralLoopRoads(main, branches, pointAt, makePath, random) {
  return branches.filter(branch => branch.rejoins && branch.length >= 110).flatMap(branch => {
    const a = pointAt(branch, branch.length * (.23 + random() * .07));
    const b = pointAt(branch, branch.length * (.70 + random() * .08));
    const side = Math.sign(a.z - pointAt(main, branch.at).z) || 1;
    const extra = 22 + random() * 13;
    const z = side * (Math.min(115, Math.max(Math.abs(a.z), Math.abs(b.z)) + extra));
    const width = branch.kind === 'trail' ? 2.1 : 3.1;
    const outer = makePath('dat-branch', null, [[a.x, a.z], [a.x + 10, z], [b.x - 10, z], [b.x, b.z]], { radius: 12 });
    if (b.x - a.x < 30) return [];
    return [{ ...outer, at: branch.at, kind: 'connector', width }];
  });
}
