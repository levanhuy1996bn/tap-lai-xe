const LIMITS = {
  R: { top: 2.35, idle: 0.65, minimum: 0.33, rpmPerSpeed: 360 },
  1: { top: 4.9, idle: 0.65, minimum: 0.33, rpmPerSpeed: 370 },
  2: { top: 8.2, idle: 1.6, minimum: 1.55, rpmPerSpeed: 275 },
  3: { top: 10.2, idle: 2.5, minimum: 2.5, rpmPerSpeed: 225 },
  4: { top: 12.6, idle: 3.5, minimum: 3.5, rpmPerSpeed: 190 },
  5: { top: 15, idle: 4.4, minimum: 4.4, rpmPerSpeed: 165 },
};

export const ROAD_REVERSE_SPEED = 18 / 3.6;
export const CLUTCH_SHIFT_POINT = 0.9;
export const STALL_NOTICE = 'Chết máy. Đạp côn hoặc về N rồi nổ máy lại.';
export const isManual = vehicle => vehicle.transmission === 'manual';
export const isManualGear = gear => gear === 'N' || Object.hasOwn(LIMITS, gear);

export function updateClutch(car, input, dt) {
  const target = Math.min(1, Math.max(0, Number(input.clutch ?? 0)));
  const rate = target > car.clutch ? 12 : input.slowClutch ? 0.65 : 6;
  const difference = target - car.clutch;
  car.clutch += Math.sign(difference) * Math.min(Math.abs(difference), dt * rate);
}

export function manualPower(car, input, dt, grade, coastingSpeed) {
  updateClutch(car, input, dt);
  const gear = LIMITS[car.gear];
  const direction = car.gear === 'R' ? -1 : 1;
  const coupling = Math.min(1, Math.max(0, (0.74 - car.clutch) / 0.74));
  const throttle = input.throttle && !input.brake && !input.handbrake;
  const speedAlongGear = direction * car.speed;
  const lowSpeed = speedAlongGear < gear?.minimum;
  const resistingLaunch = grade * direction > 0.05;
  const loaded = car.engineOn && gear && coupling > 0.82 && lowSpeed
    && (!throttle || (car.gear !== '1' && car.gear !== 'R'));
  car.stallLoad = loaded ? car.stallLoad + dt : 0;
  if (car.stallLoad >= 0.18) {
    car.engineOn = false;
    car.stalls += 1;
    car.stallLoad = 0;
    car.notice = STALL_NOTICE;
  }

  if (!car.engineOn || !gear || coupling === 0 || loaded) return { speed: coastingSpeed, acceleration: 2.65, coupling: 0 };
  const launchSpeed = !throttle && resistingLaunch && speedAlongGear < gear.minimum ? 0 : gear.idle;
  const top = input.openRoad && direction < 0 ? ROAD_REVERSE_SPEED : gear.top;
  const desired = throttle ? Math.min(top, input.driveSpeed ?? car.course.driveSpeed ?? (car.gear === '1' ? 4.2 : top)) : launchSpeed;
  const poweredSpeed = direction * desired - grade * (throttle ? 5 : 11);
  return { speed: coastingSpeed + (poweredSpeed - coastingSpeed) * coupling, acceleration: car.vehicle.acceleration,
    coupling, gearSpeed: top };
}

export function manualRpm(car, input) {
  if (!car.engineOn) return 0;
  const gear = LIMITS[car.gear];
  if (!gear || car.clutch > 0.82) return input.throttle && !input.brake ? 4800 : 800;
  const coupledRpm = 780 + Math.abs(car.speed) * gear.rpmPerSpeed + (input.throttle ? 560 : 0);
  return Math.max(650, coupledRpm);
}
