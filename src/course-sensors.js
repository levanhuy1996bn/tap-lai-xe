import { Box3, Vector3 } from 'three';
import { LINE_WIDTH } from './courses.js';

const parkingVolumes = new WeakMap();
const stoppingVolumes = new WeakMap();

// The caller supplies course-local X/Z. Elevation is handled by the road surface.
function volume(left, right, top, bottom) {
  return new Box3(new Vector3(left, -Infinity, top), new Vector3(right, Infinity, bottom));
}

export function parkingVolumesFor(course) {
  if (!parkingVolumes.has(course)) {
    const { left, right, top, bottom } = course.zone;
    const margin = LINE_WIDTH / 2;
    parkingVolumes.set(course, {
      bay: volume(left, right, top, bottom),
      inset: volume(left + margin, right - margin, top + (course.id === 'ghep-doc' ? 0 : margin), bottom - margin),
    });
  }
  return parkingVolumes.get(course);
}

export function stoppingVolumeFor(course) {
  if (!stoppingVolumes.has(course)) {
    const { top, bottom } = course.zone;
    // Keep reading past the stop line so the assessor can tell an overrun from a missed stop.
    stoppingVolumes.set(course, volume(course.stop.judgeFrom, Infinity, top, bottom));
  }
  return stoppingVolumes.get(course);
}
