import { datPoint, datRandom } from './dat-geometry.js';
import { path } from './exam-layout.js';

export const DAT_SCENERY_CHUNK = 160;
export const datChunk = coordinate => Math.floor(coordinate / DAT_SCENERY_CHUNK);
export const datChunkKey = (x, z) => `${x},${z}`;

// Both directions use the same seeded node coordinates. Each cell owns only
// the outgoing east and north edges, so adjacent cells do not duplicate them.
export function roadLabNode(seed, i, j) {
  const random = datRandom(`dat-lab-node:${seed}:${i}:${j}`);
  return [i * DAT_SCENERY_CHUNK + (random() - .5) * 31, j * DAT_SCENERY_CHUNK + (random() - .5) * 31];
}

export function roadLabEdge(seed, i, j, east) {
  const start = roadLabNode(seed, i, j);
  const end = roadLabNode(seed, i + Number(east), j + Number(!east));
  const random = datRandom(`dat-lab-edge:${seed}:${i}:${j}:${east}`);
  const bend = (random() - .5) * 30;
  const points = Array.from({ length: 7 }, (_, index) => {
    const t = index / 6;
    const curve = Math.sin(Math.PI * t) * bend;
    return [start[0] + (end[0] - start[0]) * t + (east ? 0 : curve),
      start[1] + (end[1] - start[1]) * t + (east ? curve : 0)];
  });
  points[0] = start;
  points[6] = end;
  return points;
}

export function roadLabDistricts(sectors, ring, seed, firstSector) {
  const roads = [];
  for (const [index, sector] of sectors.entries()) {
    const section = sector.route;
    const id = firstSector + index;
    if (section.scenery !== 'city' && !(section.scenery === 'plains' && section.generated && id % 2 === 0)) continue;
    const districtSeed = `${seed}:${id}`;
    const side = datRandom(districtSeed)() < .5 ? -1 : 1;
    const outlets = ring.filter(road => road.at === sector.at && road.rejoins !== undefined);
    const bypass = outlets[side < 0 ? 0 : 1];
    if (!bypass) continue;

    const first = bypass.points[0], last = bypass.points.at(-1);
    const originX = (first.x + last.x) / 2 - DAT_SCENERY_CHUNK;
    const originZ = (first.z + last.z) / 2 + side * 93;
    const world = ([x, z]) => [originX + x, originZ + z * side];
    const endI = 2, endJ = section.scenery === 'city' ? 2 : 1;
    const add = (id, vertices, at, radius) => roads.push({
      ...path('dat-branch', null, vertices, { radius }),
      labId: `${districtSeed}:${id}`, at, width: 3.65, kind: 'lab-street',
    });
    for (let i = 0; i <= endI; i++) {
      const at = sector.at + section.main.length * (.25 + i * .25);
      for (let j = 0; j <= endJ; j++) {
        if (i < endI) add(`${i}:${j}:east`, roadLabEdge(districtSeed, i, j, true).map(world), at, 12);
        if (j < endJ) add(`${i}:${j}:north`, roadLabEdge(districtSeed, i, j, false).map(world), at, 12);
      }
    }
    // Continue the two outer streets around the district. The raised arc
    // stays outside the grid and meets both seeded junctions exactly.
    const random = datRandom(`dat-rim:${districtSeed}`);
    const depth = 90 + random() * 65;
    const phase = random() * Math.PI * 2;
    const left = roadLabNode(districtSeed, 0, endJ);
    const right = roadLabNode(districtSeed, endI, endJ);
    const rim = Array.from({ length: 25 }, (_, k) => {
      if (k === 0) return world(left);
      if (k === 24) return world(right);
      const angle = Math.PI * k / 24;
      const t = (1 - Math.cos(angle)) / 2;
      const rise = Math.sin(angle) * (depth + 13 * Math.sin(4 * angle + phase));
      return world([left[0] + (right[0] - left[0]) * t, left[1] + (right[1] - left[1]) * t + rise]);
    });
    add('rim', rim, sector.at + section.main.length / 2, 18);
    for (const i of [0, endI]) {
      const fraction = i === 0 ? .19 : .81;
      const inlet = datPoint(bypass, bypass.length * fraction);
      const [x, z] = world(roadLabNode(districtSeed, i, 0));
      add(`inlet:${i}`, [[inlet.x, inlet.z], [(inlet.x + x) / 2, inlet.z + side * 36], [x, z]],
        sector.at + section.main.length * fraction, 13);
    }
  }
  return roads;
}
