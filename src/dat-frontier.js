import { path } from './exam-layout.js';
import { datPoint, datRandom } from './dat-geometry.js';

// Reserve a strip for the original DAT corridor (including the Bùi Xá approach).
// Grid addresses are absolute, independent of the current six-sector window.
export const WORLD_STEP = 320;
const STEP = WORLD_STEP, WEST = -2, NORTH = -2, SOUTH = 4;
const node = (i, j) => [i * STEP, j * STEP];
const street = (vertices, key) => ({
  ...path('dat-branch', null, vertices, { radius: 42 }),
  kind: 'world-road', worldId: key, width: 3.65,
});

function edge(seed, i, j, east) {
  const key = [i, j, east ? 'x' : 'z'].join('/');
  const random = datRandom(seed + '/edge/' + key);
  const [x, z] = node(i, j);
  // Keep the grid endpoints and take the north road around the east threshold.
  if(key==='4/-3/z')return street([[x,z],[1530,-934],[1530,-778],[x,-702],[x,z+STEP]],key);
  const bend = (random() - .5) * 94;
  const wave = (random() - .5) * 36;
  const vertices = Array.from({ length: 9 }, (_, k) => {
    const t = k / 8;
    const offset = k <= 1 || k >= 7 ? 0 : Math.sin(Math.PI * t) ** 2 * (bend + wave * Math.cos(Math.PI * t));
    return east ? [x + STEP * t, z + offset] : [x + offset, z + STEP * t];
  });
  return street(vertices, key);
}

export function worldLinks(sectors, ring, seed, firstSector) {
  const roads = [];
  for (const j of [NORTH, SOUTH]) {
    let previous = firstSector === 0 ? WEST : null;
    for (const [index, sector] of sectors.entries()) {
      const outlets = ring.filter(r => r.rejoins !== undefined && r.at >= sector.at && r.at < sector.at + sector.route.main.length);
      const bypass = outlets[j === NORTH ? 0 : 1];
      if (!bypass) continue;
      const p = datPoint(bypass, bypass.length * .5);
      const i = Math.round(p.x / STEP);
      for (let k = previous ?? i; k < i; k++) roads.push(edge(seed, k, j, true));
      previous = i;
      roads.push(street([[p.x, p.z], [p.x, p.z + Math.sign(j) * 55],
        [i * STEP, j * STEP - Math.sign(j) * 60], node(i, j)], 'access/' + (firstSector + index) + '/' + j));
    }
  }
  if (firstSector === 0) {
    for (let j = NORTH; j < SOUTH; j++) roads.push(edge(seed, WEST, j, false));
    const west = ring.flatMap(r => r.points).reduce((a, b) => a.x < b.x ? a : b);
    roads.push(street([[west.x, west.z], [west.x - 85, west.z], [-540, 0], node(WEST, 0)], 'west'));
  }
  return roads;
}

export function frontierCenter({ x, z }, current) {
  const distance = Math.max(WEST * STEP - x, NORTH * STEP - z, z - SOUTH * STEP);
  if (distance < -480) return null;
  if (current && Math.abs(current.i * STEP - x) < 210 && Math.abs(current.j * STEP - z) < 210) return current;
  return { i: Math.round(x / STEP), j: Math.round(z / STEP) };
}

export function frontierRoads(seed, center, existing) {
  const roads = [];
  const ids = new Set(existing.map(road => road.worldId));
  const add = road => { if (!ids.has(road.worldId)) roads.push(road); };
  for (let i = center.i - 2; i <= center.i + 2; i++) {
    for (let j = center.j - 2; j <= center.j + 2; j++) {
      if (i < center.i + 2 && (i < WEST || j <= NORTH || j >= SOUTH)) add(edge(seed, i, j, true));
      if (j < center.j + 2 && (i <= WEST || j < NORTH || j >= SOUTH)) add(edge(seed, i, j, false));
    }
  }
  return roads;
}

const names = { city: 'Đô thị', plains: 'Nông thôn', steppe: 'Thảo nguyên', desert: 'Sa mạc đá đỏ', highlands: 'Vùng cao', coast: 'Ven biển', industry: 'Khu công nghiệp' };
export const DAT_REGIONS = Object.keys(names);
export const frontierName = biome => names[biome];
// Preserve the original frontier distribution for existing unfiltered seeds.
const legacyRegions = DAT_REGIONS.filter(id => !['coast','industry'].includes(id));
export function frontierBiome(seed, x, z, regions = legacyRegions) {
  if (x > -520 && z > -520 && z < 1160) return null;
  const i = Math.floor(x / 800), j = Math.floor(z / 800);
  return regions[Math.floor(datRandom(seed + '/region/' + i + '/' + j)() * regions.length)];
}
