import { shift, toggleEngine } from './driving.js';
import { CLUTCH_SHIFT_POINT, isManual } from './manual-driving.js';

export const START_PROMPT = 'Giữ phanh chân rồi bấm Nổ máy.';
const STOPPED_SPEED = .025;
const WAITING_SHIFT = 'Đang phanh · Sẽ vào số ';
const WAITING_CLUTCH = 'Đang đạp côn · Chờ vào số ';

export const DRIVE_PEDALS = {
  ArrowUp: 'throttle', KeyW: 'throttle', KeyS: 'brake', Space: 'brake',
  ArrowLeft: 'left', ArrowRight: 'right', KeyC: 'clutch', KeyV: 'slowClutch',
};

export function moveTouchSteering(drag, clientX, clientY) {
  const x = clientX - drag.x;
  const y = clientY - drag.y;
  if (Math.hypot(x, y) < drag.deadZone) {
    drag.previous = null;
    return drag.value;
  }
  const previous = drag.previous;
  drag.previous = { x, y };
  if (!previous) return drag.value;
  // The signed angle between consecutive positions is continuous across the bottom of the wheel.
  const turn = Math.atan2(previous.x * y - previous.y * x, previous.x * x + previous.y * y);
  if (Math.abs(turn) > Math.PI * .64) return drag.value;
  drag.value = Math.max(-1, Math.min(1, drag.value + turn / drag.halfRange));
  return drag.value;
}

export function driveShortcut({ code, shiftKey }, manual) {
  const digit = /^(Digit|Numpad)[1-5]$/.test(code) ? code.at(-1) : null;
  if ((digit === '1' || digit === '2') && !shiftKey) return { signal: digit === '1' ? 'left' : 'right' };

  const pedal = DRIVE_PEDALS[code];
  if (pedal && (manual || (pedal !== 'clutch' && pedal !== 'slowClutch'))) return { pedal };
  if (manual && digit) return { gear: digit };
  const gears = manual ? ['R', 'N'] : ['P', 'R', 'N', 'D'];
  const gear = code.slice(3);
  if (code.startsWith('Key') && gears.includes(gear)) return { gear };
  const action = { KeyI: 'engine', KeyF: 'parking', KeyB: 'belt', KeyH: 'hazards', KeyX: 'view' }[code];
  return action ? { action } : {};
}

// A gear is a discrete command. Repeating a held key must never undo a
// newer selection, including one queued while the car is braking.
export function acceptsDriveGearKey({ repeat }, gear, pending) {
  return Boolean(gear) && !repeat && gear !== pending;
}

export function coldStart(car) {
  car.engineOn = false;
  car.handbrake = true;
  return car;
}

function needsStop(car, gear) {
  return isManual(car.vehicle) ? gear === 'R' || (car.gear === 'R' && gear !== 'N')
    : gear !== 'N' || car.gear === 'P' || car.gear === 'R';
}

export function shiftDriveGear(car, gear, input) {
  if (car.done || car.gear === gear) return;
  const manual = isManual(car.vehicle);
  if (!manual && !car.engineOn) {
    car.notice = 'Giữ phanh chân và nổ máy trước khi vào số.';
  } else if (needsStop(car, gear) && (!input.brake || Math.abs(car.speed) > STOPPED_SPEED)) {
    car.notice = 'Giữ phanh chân và dừng hẳn xe trước khi chuyển số.';
  } else if (manual && (input.clutch ?? 0) < CLUTCH_SHIFT_POINT) {
    car.notice = 'Đạp hết côn trước khi chuyển số.';
  } else {
    shift(car, gear);
  }
}

export function toggleDriveEngine(car, input) {
  if (car.done) return;
  const manual = isManual(car.vehicle);
  if (Math.abs(car.speed) > STOPPED_SPEED) {
    car.notice = 'Phanh cho xe dừng hẳn trước khi bật hoặc tắt máy.';
  } else if (car.engineOn && (!car.handbrake || car.gear !== (manual ? 'N' : 'P'))) {
    car.notice = manual ? 'Về số N và kéo phanh tay trước khi tắt máy.'
      : 'Về số P và kéo phanh tay trước khi tắt máy.';
  } else if (!car.engineOn && !input.brake) {
    car.notice = START_PROMPT;
  } else if (!car.engineOn && car.gear !== 'N' && (manual || car.gear !== 'P')) {
    car.notice = manual ? 'Về số N, giữ phanh và đạp hết côn để nổ máy.'
      : 'Về số P hoặc N và giữ phanh chân để nổ máy.';
  } else if (!car.engineOn && manual && ((input.clutch ?? 0) < CLUTCH_SHIFT_POINT || car.clutch < CLUTCH_SHIFT_POINT)) {
    car.notice = 'Giữ phanh chân và đạp hết côn để nổ máy.';
  } else {
    toggleEngine(car);
  }
}

export function toggleDriveHandbrake(car, input) {
  if (car.done) return;
  if (car.handbrake && !isManual(car.vehicle) && !input.brake) {
    car.notice = 'Giữ phanh chân trước khi hạ phanh tay.';
    return;
  }
  car.handbrake = !car.handbrake;
  car.notice = '';
}

export function cancelDriveShift(car) {
  if (car.notice.startsWith(WAITING_SHIFT) || car.notice.startsWith(WAITING_CLUTCH)) car.notice = '';
}

export function requestDriveShift(car, gear, input) {
  cancelDriveShift(car);
  if (car.done || car.gear === gear) return null;
  const manual = isManual(car.vehicle);
  if ((manual || car.engineOn) && needsStop(car, gear) && input.brake && Math.abs(car.speed) > STOPPED_SPEED
    && (!manual || input.clutch >= CLUTCH_SHIFT_POINT)) {
    car.notice = WAITING_SHIFT + gear + ' khi xe dừng.';
    return gear;
  }
  if (manual && (!needsStop(car, gear) || input.brake)
    && input.clutch >= CLUTCH_SHIFT_POINT && car.clutch < CLUTCH_SHIFT_POINT) {
    car.notice = WAITING_CLUTCH + gear + '.';
    return gear;
  }
  shiftDriveGear(car, gear, input);
  return null;
}

export function continueDriveShift(car, gear, input) {
  if (!gear) return null;
  const manual = isManual(car.vehicle);
  if (car.done || (manual && input.clutch < CLUTCH_SHIFT_POINT) || (needsStop(car, gear) && !input.brake)) {
    cancelDriveShift(car);
    return null;
  }
  if ((manual && car.clutch < CLUTCH_SHIFT_POINT) || (needsStop(car, gear) && Math.abs(car.speed) > STOPPED_SPEED)) return gear;
  shiftDriveGear(car, gear, input);
  return null;
}
