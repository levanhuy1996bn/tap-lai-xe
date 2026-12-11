import { shift } from '../../src/driving.js';
import { CLUTCH_SHIFT_POINT, isManual } from '../../src/manual-driving.js';
import { ROAD_LANE, ROAD_START, ROAD_STOP, roadPoint, roadPosition } from '../../src/road-layout.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function roadDriver(run, { belt = true, staySlow = false, signalRight = true, pullOver = true } = {}) {
  const { car, startedAt, stageIndex } = run;
  const manual = isManual(car.vehicle);
  const position = roadPosition(car);
  const at = position.at;
  const aimAt = at + 5.8;
  const merge = clamp((aimAt - ROAD_STOP.entry) / 25, 0, 1);
  const startGear = manual ? '1' : 'D';
  const lane = stageIndex < 3 || !pullOver ? ROAD_LANE : ROAD_LANE + (4.4 - ROAD_LANE) * merge * merge * (3 - 2 * merge);
  const aim = roadPoint(aimAt, lane);
  const aimYaw = Math.atan2(car.x - aim.x, car.z - aim.z);
  const error = Math.atan2(Math.sin(aimYaw - car.yaw), Math.cos(aimYaw - car.yaw));
  const steer = -Math.atan(2 * car.vehicle.wheelbase * Math.sin(error) / Math.max(1, Math.hypot(aim.x - car.x, aim.z - car.z)));
  const steering = clamp(steer / car.vehicle.steerLimit, -1, 1);
  const target = staySlow ? 16 : stageIndex === 1 ? 31 : stageIndex === 0 ? 16 : at > ROAD_STOP.start ? 11 : 17;
  const speed = Math.abs(car.speed) * 3.6;
  const stopAt = ROAD_STOP.start + 12;
  const stop = stageIndex === 3 && at >= stopAt - Math.max(0.04, car.speed ** 2 / 15.6 + 0.01);
  const brake = startedAt === null || stop || speed > target + 1.2;
  const input = {
    belt, brake, throttle: !brake && speed < target, handbrake: Boolean(stop && speed < .12),
    left: Math.max(0, -steering), right: Math.max(0, steering),
    signal: stageIndex === 0 && at < ROAD_START + 10 ? 'left' : stageIndex === 3 && signalRight ? 'right' : null,
  };

  const gear = input.handbrake ? manual ? 'N' : 'P' : manual && stageIndex === 1 && !staySlow ? '2' : startGear;
  if (manual) {
    input.clutch = car.gear !== gear || (brake && speed < 4) ? 1 : input.throttle ? 0 : .23;
    if (car.clutch >= CLUTCH_SHIFT_POINT && car.gear !== gear) shift(car, gear);
  } else if (car.gear !== gear) shift(car, gear);
  return input;
}
