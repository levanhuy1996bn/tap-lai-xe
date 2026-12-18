import { datRandom } from '../dat-geometry.js';

// The clock advances only during active play. Keep fronts stable across chunk changes.
export function localWeather(seed, region, seconds) {
  const front = Math.floor(seconds / 90);
  if (front % 2 === 0) return 'clear';
  const roll = datRandom(seed + ':weather:' + front)();
  if (region === 'desert') return 'fog';
  if (region === 'highlands' && roll < .45) return 'snow';
  if (region === 'coast') return roll < .31 ? 'fog' : 'rain';
  if (region === 'steppe' && roll < .38) return 'clear';
  if (region === 'industry' && roll < .28) return 'fog';
  if (region === 'plains' && roll < .18) return 'fog';
  return roll > .78 ? 'fog' : 'rain';
}

export function transitKind(vehicle) {
  if (['dat-bus','dat-minibus','dat-coach'].includes(vehicle.id)) return 'station';
  if (vehicle.id === 'dat-mpv') return 'parking';
  return null;
}

// Return a distance constraint for the normal car-following controller.
// Store IDs rather than stations, which move when the world window slides.
export function passengerGap(bot, places, clock) {
  const kind = transitKind(bot.vehicle);
  if (!kind || !places) return Infinity;
  if (clock < bot.boardUntil) return 0;
  let gap = Infinity, next;
  for (const p of places) {
    if (p.kind !== kind || p.direction !== bot.direction || p.id === bot.lastStop) continue;
    const d = (p.stop.at - bot.at) * bot.direction - bot.vehicle.wheelbase / 2;
    if (d >= -.05 && d < gap && d < 55) {
      next = p;
      gap = Math.max(0,d);
    }
  }
  if (next && gap < .12 && bot.speed < .6) {
    bot.lastStop = next.id;
    bot.boardUntil = clock + (kind === 'station' ? 5 : 3);
    return 0;
  }
  return gap;
}

export function rushLevel(hour) {
  // Half-hour shoulders avoid a sudden jump in density at the start of a shift.
  return Math.max(0,Math.min(1,4-2*Math.min(Math.abs(hour-7.5),Math.abs(hour-17.5))));
}

export function streetHours(kind,hour) {
  if(kind==='market')return {open:hour>=5&&hour<12 || hour>=15&&hour<19,hours:'05–12h · 15–19h'};
  if(kind==='shop')return {open:hour>=6&&hour<23,hours:'06–23h'};
  return {open:true,hours:'24/24'};
}

export function passengerMotion(elapsed,duration,leaving) {
  const fraction=elapsed/duration;
  const progress=Math.max(0,Math.min(1,leaving ? fraction/.44 : (fraction-.45)/.5));
  return {visible:leaving ? fraction>=0 && fraction<.45 : fraction<.95,
    moving:progress>0&&progress<1, progress:leaving?1-progress:progress};
}

// Project the body rectangle onto the two axes of the central 2.5 × 5.55 m bay.
export function parkedInLot(car,place) {
  if(place?.kind!=='lot' || Math.abs(car.speed)>.1)return false;
  const {front,rear,halfWidth}=car.vehicle.body;
  const mid=(front+rear)/2,halfLength=(rear-front)/2;
  const x=car.x+mid*Math.sin(car.yaw)-place.x;
  const z=car.z+mid*Math.cos(car.yaw)-place.z;
  const cos=Math.cos(place.angle),sin=Math.sin(place.angle);
  const c=Math.abs(Math.cos(car.yaw+place.angle)),s=Math.abs(Math.sin(car.yaw+place.angle));
  return Math.abs(x*cos+z*sin)+halfWidth*c+halfLength*s<=1.25
    && Math.abs(z*cos-x*sin)+halfLength*c+halfWidth*s<=2.775;
}
