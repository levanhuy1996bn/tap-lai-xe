import { pathPoint } from './exam-layout.js';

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

export function datRandom(seed) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

