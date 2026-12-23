import {explorationBikes} from './bicycle.js';
import { DAT_REGIONS } from '../dat-frontier.js';
import { EXPLORATION_MODELS } from '../vehicles.js';
import { DAT_WEATHER } from '../dat-clock.js';

const key = 'vdo:explore';
export const generatorVersion = 1;

export function readWorld(storage) {
  try {
    const data = JSON.parse((storage ?? localStorage).getItem(key));
    if (data?.generatorVersion !== generatorVersion || typeof data.seed !== 'string'
      || !data.seed.trim() || data.seed.length > 64
      || !Number.isSafeInteger(data.firstSector) || data.firstSector < 0 || data.firstSector > 1e6
      || ![data.x,data.z,data.yaw,data.origin.x,data.origin.z].every(n => Number.isFinite(n) && Math.abs(n) < 1e9)
      || ![data.energy ?? 100,data.damage ?? 0].every(n => Number.isFinite(n) && n >= 0 && n <= 100)
      || !Array.isArray(data.regions) || !data.regions.every(r => DAT_REGIONS.includes(r))
      || !EXPLORATION_MODELS.some(v => v.id === data.vehicle)
      || (data.weather !== 'auto' && !Object.hasOwn(DAT_WEATHER,data.weather))) return null;
    const b=data.bike;
    if(b && (!explorationBikes.some(v=>v.id===b.id) ||
      ![b.x,b.z,b.yaw,b.stamina,b.travel].every(n=>Number.isFinite(n)&&Math.abs(n)<1e9)
      || ![b.frontTravel??b.travel,b.metres??0].every(n=>Number.isFinite(n)&&Math.abs(n)<1e9)
      || b.metres<0 || b.stamina<0 || b.stamina>100)) delete data.bike;
    return data;
  } catch { return null; }
}

export function saveWorld({route,car}, weather, storage) {
  const {x,z} = route.sectors[0];
  const data = { generatorVersion, seed:route.seed, regions:route.regions ?? [],
    firstSector:route.firstSector, origin:{x,z}, x:car.x, z:car.z, yaw:car.yaw,
    vehicle:car.vehicle.id, energy:car.energy, damage:car.damage, dust:car.dust, weather };
  if(Number.isFinite(car.datStartedAt+car.datClock*90000))data.calendarMs=car.datStartedAt+car.datClock*90000;
  if(route.pass&&car.shipment?.stage<2)data.shipment=car.shipment;
  const p=car.onFoot;
  const safe=car.ferry?.safe;
  if(safe&&!p?.bike)Object.assign(data,safe);
  if(p?.bike) data.bike={id:p.bike.vehicle.id,x:p.x,z:p.z,yaw:p.yaw,
    energy:p.bike.energy,stamina:p.bike.stamina,travel:p.bike.travel,
    frontTravel:p.bike.frontTravel,metres:p.bike.metres,pushing:!!p.bike.side};
  if(data.bike&&safe)Object.assign(data.bike,safe);
  try {
    (storage ?? localStorage).setItem(key,JSON.stringify(data));
    return true;
  } catch { return false; }
}
