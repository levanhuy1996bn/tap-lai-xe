const MANUAL_GATES = {
  '1': [-.29, -.34], '2': [-.29, .34], '3': [0, -.34], '4': [0, .34],
  '5': [.29, -.34], R: [.40, .34], N: [0, 0],
};

export const gearMotionDuration = { bmw: .32, glc: .34, vf3: .34, vf5: .26, manual: .29, volvo: .28, automatic: .26 };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);

export function cabinGearPose(kind, before, gear, fraction) {
  const t = ease(Math.min(1, Math.max(0, fraction)));
  const pulse = Math.sin(t * Math.PI);
  if (kind === 'manual') {
    const [oldX, oldZ] = MANUAL_GATES[before] ?? MANUAL_GATES.N;
    const [x, z] = MANUAL_GATES[gear] ?? MANUAL_GATES.N;
    return {
      lateral: lerp(oldX, x, ease(Math.max(0, Math.min(1, (t - .30) / .40)))),
      tilt: t < .30 ? lerp(oldZ, 0, ease(t / .30)) : lerp(0, z, ease(Math.max(0, (t - .70) / .30))),
      press: 0,
    };
  }
  if (kind === 'vf5') {
    const angles = { R: .71, N: 0, D: -.71, P: 0 };
    return { lateral: 0, tilt: lerp(angles[before] ?? 0, angles[gear] ?? 0, t), press: 0 };
  }
  if (kind === 'volvo') {
    const stops = { R: -.35, N: 0, D: .29, M: .43 };
    return { lateral: 0, tilt: lerp(stops[before] ?? 0, stops[gear] ?? 0, t), press: 0 };
  }
  if (kind === 'automatic') {
    const slots = { P: -.050, R: -.015, N: .020, D: .055 };
    return { lateral: 0, tilt: lerp(slots[before] ?? 0, slots[gear] ?? 0, t), press: 0 };
  }
  const direction = gear === 'R' || (gear === 'N' && before !== 'R') ? 1 : -1;
  const travel = gear === 'N' ? .13 : .29;
  return { lateral: 0, tilt: gear === 'P' ? 0 : direction * travel * pulse, press: gear === 'P' ? pulse : 0 };
}
