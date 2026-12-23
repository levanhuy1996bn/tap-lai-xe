const HOUR_MS = 3_600_000;
export const VIETNAM_OFFSET = 7 * HOUR_MS;
export const SIMULATION_RATE = 90;

export const DAT_WEATHER = {
  clear: { label: 'Nắng', mist: 0 },
  fog: { label: 'Sương mù', mist: .89 },
  rain: { label: 'Mưa', mist: .62 },
  snow: { label: 'Tuyết', mist: .43 },
};

// Convoy infrastructure follows the room epoch even after a background tab resumes.
export function roadSeconds(car,now=Date.now()){
  return car.convoy?.team?Math.max(0,(now-car.datStartedAt)/1000):car.datClock;
}

export function datTimestamp(car) {
  return car.datStartedAt + (car.convoy?.team?roadSeconds(car):car.datClock) * SIMULATION_RATE * 1000;
}

export function datHour(car) {
  return (datTimestamp(car) / HOUR_MS + VIETNAM_OFFSET / HOUR_MS) % 24;
}

export function datDayPart(hour) {
  if (hour < 5.5 || hour >= 19.5) return 'Ban đêm';
  if (hour < 11) return 'Buổi sáng';
  if (hour < 15) return 'Buổi trưa';
  return 'Buổi chiều';
}

export function quietDatTraffic(hour) {
  return hour < 6 || hour >= 19;
}

export function setWorldHour(car,hour) {
  const local = new Date(datTimestamp(car) + VIETNAM_OFFSET);
  local.setUTCHours(hour,0,0,0);
  car.datStartedAt = local.getTime() - VIETNAM_OFFSET - car.datClock*SIMULATION_RATE*1000;
}

// Ramp street lighting independently of the traffic timetable.
export function streetLightLevel(hour,mist=0){
  const t=Math.min(1,Math.max(0,(Math.abs(hour-12)-5.45)/1.3));
  const dusk=t*t*(3-2*t);
  return dusk+(1-dusk)*Math.max(0,mist-.35)*.65;
}
