import { offsetRoadVertex, pathPoint } from './exam-layout.js';

export const DAT_TRUNK_LANES = {
  carCentres: [1.6, 4.8],
  carDivider: 3.2,
  motorcycleDivider: 6.4,
  motorcycleCentre: 7.45,
};

export function datPoint(road, at, offset = 0) {
  const { x, z, angle } = pathPoint(road, at);
  return { x: x - Math.sin(angle) * offset, z: z + Math.cos(angle) * offset, angle, at };
}

// Interpolate the same joined normals for asphalt, edge paint and lane
// dividers. A segment normal alone jumps sideways at each bend vertex.
const roadNormals = new WeakMap();
export function datSurfacePoint(road, at, offset) {
  const { points } = road;
  let normals = roadNormals.get(points);
  if (!normals) {
    normals = points.map((p, i) => {
      const q = offsetRoadVertex(points, i, 1);
      return { x: q.x - p.x, z: q.z - p.z };
    });
    roadNormals.set(points, normals);
  }
  let lo = 1, hi = points.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid].at < at) lo = mid + 1;
    else hi = mid;
  }
  const a = points[lo - 1], b = points[lo];
  const u = normals[lo - 1], v = normals[lo];
  const t = (at - a.at) / (b.at - a.at);
  return {
    x: a.x + (b.x - a.x) * t + offset * (u.x + (v.x - u.x) * t),
    z: a.z + (b.z - a.z) * t + offset * (u.z + (v.z - u.z) * t),
  };
}

export function datRandom(seed) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

