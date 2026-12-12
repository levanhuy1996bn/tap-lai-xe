import { worldPoint } from './driving.js';
import { locationOnPath } from './exam-layout.js';

export const DELIVERY_BAY = { left: 205, right: 217, top: 47.85, bottom: 51.75 };
export const DELIVERY_APRON = { left: 181, right: 250, top: 26, bottom: 69 };
export const DELIVERY_DEPOT = { x: 12, z: 13, name: 'Kho hàng', text: 'KHO HÀNG' };
export const DELIVERY_MARKET = { x: 197, z: 57, name: 'Chợ ven sông', text: 'CHỢ VEN SÔNG' };

export function newDeliveryId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

const bay = DELIVERY_BAY;
const centerZ = (bay.top + bay.bottom) / 2;
const insideBay = ({ x, z }) => x >= bay.left && x <= bay.right && z >= bay.top && z <= bay.bottom;
const stopped = car => Math.abs(car.speed) <= .025;

function bayPose(car) {
  const { front, rear, halfWidth } = car.vehicle.body;
  const corners = [-halfWidth, halfWidth].flatMap(x => [front, rear].map(z => worldPoint(car, x, z)));
  const angle = Math.abs(Math.atan2(Math.sin(car.yaw + Math.PI / 2), Math.cos(car.yaw + Math.PI / 2))) * 180 / Math.PI;
  return { inside: corners.every(insideBay), angle, offset: Math.abs(car.z - centerZ) };
}

export function deliveryCategories({ line_crossed, misaligned, collision }) {
  return [
    { label: 'Lùi vào ô và dừng an toàn', deduction: 0 },
    { label: 'Giữ bánh trong vạch', deduction: line_crossed ? 10 : 0 },
    { label: 'Căn xe thẳng và giữa ô', deduction: misaligned ? 10 : 0 },
    { label: 'Tránh va chạm trên đường giao hàng', deduction: collision ? 15 : 0 },
  ];
}

export function updateDeliveryParking(run, previous) {
  const { car, delivery } = run;
  if (delivery.phase !== 'parking') return;
  const reversing = car.gear === 'R' && car.travel < previous.travel;
  if (reversing) {
    const wheels = car.vehicle.tires.map(tire => worldPoint(car, tire.x, tire.z));
    if (wheels.some(insideBay)) delivery.reversedIn = true;
    // Detect a wheel straddling the painted side or back. The open mouth is the entry.
    if (wheels.some(({ x, z }) =>
      (x >= bay.left - .1 && x < bay.right && (Math.abs(z - bay.top) < .14 || Math.abs(z - bay.bottom) < .14))
      || (Math.abs(x - bay.left) < .14 && z > bay.top && z < bay.bottom))) delivery.line = true;
  }

  const pose = bayPose(car);
  if (!delivery.reversedIn || !pose.inside || pose.angle > 12 || !stopped(car) || car.gear !== 'N' || !car.handbrake) return;
  const flags = { line_crossed: delivery.line, misaligned: pose.angle > 5 || pose.offset > .35, collision: delivery.contact };
  const categories = deliveryCategories(flags);
  delivery.result = { ...flags, score: 100 - categories.reduce((sum, category) => sum + category.deduction, 0) };
  run.completed = true;
  car.done = true;
  car.speed = 0;
}

export function deliveryGuidance(run) {
  const { car, route, delivery } = run;
  if (delivery.phase === 'parking') {
    const pose = bayPose(car);
    return { direction: 'reverse', text: delivery.reversedIn && pose.inside && pose.angle <= 12
      ? 'Dừng hẳn, về N và kéo phanh tay' : 'Lùi vào ô giao hàng phía sau', metres: null };
  }
  const position = locationOnPath(route.main, car);
  if (position.distance > route.width + 1.5) {
    return { direction: 'return', text: 'Quay lại tuyến màu xanh trên GPS', metres: null };
  }
  const step = route.deliverySteps.find(step => run.progress < step.at) ?? route.deliverySteps.at(-1);
  return { direction: step.direction, text: step.text, metres: Math.max(0, Math.round(step.at - position.at)) };
}
