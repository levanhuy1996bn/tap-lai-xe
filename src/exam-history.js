import {newId} from './uuid.js';
import { HISTORY_PREFIX } from './progress.js';
import { BASE_QUALIFICATION } from './qualification.js';

export function recordExam(store, run, settings, kind, qualification = false) {
  const entry = {
    kind, date: new Date().toISOString(), vehicle: run.car.vehicle.label, vehicleId: run.car.vehicle.id, passed: run.status === 'passed',
    points: run.score, seconds: run.elapsed, faults: run.journal.length, weather: settings.weather, scenery: settings.scenery,
  };
  const track = qualification === true ? BASE_QUALIFICATION : qualification;
  const transmission = run.car.vehicle.transmission ?? 'automatic';
  if (track && run.car.vehicle.licence !== 'C1' && (!track.transmission || track.transmission === transmission)) {
    entry.qualification = track.id;
  }
  store.save([[HISTORY_PREFIX + newId(), entry]]);
}
