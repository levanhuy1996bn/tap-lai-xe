import { isManual } from './manual-driving.js';

const keyFor = (userId, transmission) => `truong-lai:dat-resume:v1:${userId}:${transmission}`;

export function readDatResume(userId, transmission, storage) {
  if (!userId) return null;
  try {
    const saved = JSON.parse((storage ?? globalThis.localStorage).getItem(keyFor(userId, transmission)));
    const { id, routeId, firstSector, checkpoint, elapsed, clock, distanceDriven,
      x, z, yaw, startAt, originX, originZ } = saved;
    if (typeof id !== 'string' || typeof routeId !== 'string'
      || ![firstSector, checkpoint].every(value => Number.isSafeInteger(value) && value >= 0)
      || ![x, z, yaw, startAt, originX, originZ].every(Number.isFinite)
      || ![elapsed, clock, distanceDriven].every(value => Number.isFinite(value) && value >= 0)) return null;
    return saved;
  } catch {
    return null;
  }
}

export function saveDatResume(userId, run, storage) {
  if (!userId || !run.route.continuous || run.route.delivery) return;
  const { route, car } = run;
  const [origin] = route.sectors;
  const transmission = isManual(car.vehicle) ? 'manual' : 'automatic';
  const saved = {
    id: run.id, routeId: run.registeredRouteId, firstSector: route.firstSector, startAt: route.startAt,
    originX: origin.x, originZ: origin.z, x: car.x, z: car.z, yaw: car.yaw,
    checkpoint: run.checkpoint, elapsed: run.elapsed, clock: car.datClock, distanceDriven: run.distanceDriven,
  };
  try {
    (storage ?? globalThis.localStorage).setItem(keyFor(userId, transmission), JSON.stringify(saved));
  } catch {
    // Storage may be disabled. The server can still resume a recorded checkpoint.
  }
}
