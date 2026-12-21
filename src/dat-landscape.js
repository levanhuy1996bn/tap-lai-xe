import {inArcade} from './game/lotus-park.js';
import { datRandom } from './dat-geometry.js';
import { frontierBiome } from './dat-frontier.js';

export const PATCH = 32;

export function landscapeAt(route, x, z) {
  if(route.pass && x>0 && x<2170 && z< -930 && z> -1660){
    if(z< -1410 || z> -1090 || Math.sin(x*.033+z*.021)>.35)return 'highlands';
    return 'steppe';
  }
  const outer = frontierBiome(route.seed, x, z, route.regions);
  if (outer) return outer;
  const sector = route.sectors.findLast(s => s.x <= x) ?? route.sectors[0];
  return sector.route.biome ?? sector.route.scenery;
}

const smooth = t => {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
};

// Fade the relief at shared boundaries so both neighbouring meshes meet.
export function mountainWeight(seed, regions, x, z) {
  const outside = Math.max(-520 - x, -520 - z, z - 1160);
  if (outside > 0) {
    if (frontierBiome(seed, x, z, regions) !== 'highlands') return 0;
    const edge = v => Math.abs(v - 800 * Math.round(v / 800));
    return smooth(Math.min(outside, edge(x), edge(z)) / 85);
  }
  return 0;
}

export function mountainRelief(x, z) {
  return 3.8 * Math.sin(x / 61 + z / 80) + 2.1 * Math.cos(z / 38 - x / 63);
}

// A level crest carries the bridge. Both ends meet the lowlands at zero grade.
export function passHeight(x, span) {
  const t = x / span;
  return span * .038 * smooth((t - .035) / .47) * smooth((.97 - t) / .30);
}

const petals = ['#fff6df', '#ffbf28', '#ff6995', '#c197ff', '#ff6642'];
export function landscapePatch(route, i, j, includeFlowers=true) {
  const rng = datRandom(`flora:${route.seed}:${i}:${j}`);
  const flowers = [], pines = [], rocks = [];
  for (let n = 0; n < 23; n++) {
    const x = (i + rng()) * PATCH, z = (j + rng()) * PATCH;
    if(route.pass&&z< -900&&z> -1650){
      const {sites,water}=route.pass;
      if(water(x,z)?.distance<9||[5,6,7,8,10].some(id=>Math.abs(sites[id].x-x)<67&&Math.abs(sites[id].z-z)<76))continue;
    }
    const biome = landscapeAt(route, x, z);
    if (biome === 'steppe') {
      // Preserve the RNG sequence for adjacent highlands without sampling terrain or roads.
      if(!includeFlowers){
        for(let k=0;k<1+16*5;k++)rng();
        continue;
      }
      const tint = Math.floor(rng() * petals.length);
      for (let k = 0; k < 16; k++) {
        const angle = rng() * Math.PI * 2, radius = Math.sqrt(rng()) * 3;
        const p = { x: x + Math.cos(angle) * radius, z: z + Math.sin(angle) * radius * .72,
          scale: .55 + rng() * .84, yaw: rng() * 6.28, color: petals[rng() < .8 ? tint : 0] };
        if (route.district&&inArcade(p.x,p.z,1)||route.inBay?.(p) || route.pavement(p, { margin: 1.25 }) || landscapeAt(route, p.x, p.z) !== biome) continue;
        const y = route.terrainAt(p.x, p.z);
        if (y < route.heightAt(p.x, p.z) - .15) continue;
        flowers.push({ ...p, y: y - .15 });
      }
    } else if (biome === 'highlands') {
      if (n >= 15) continue;
      const pine = rng() < .58;
      const scale = .55 + rng() * 1.18;
      const yaw = rng() * Math.PI * 2;
      if (route.district&&inArcade(x,z,3)||route.inBay?.({x,z}) || route.pavement({ x, z }, { margin: 2 })) continue;
      const y = route.terrainAt(x, z);
      if (y < route.heightAt(x, z) - .15) continue;
      (pine ? pines : rocks).push({ x, y: y - .31, z, scale, yaw,
        color: pine ? (n % 2 ? '#286249' : '#42774c') : (n % 2 ? '#9b9081' : '#716e67') });
    }
  }
  return { flowers, pines, rocks };
}
