import {personal} from './cloud.js';
import { DAT_REGIONS } from '../dat-frontier.js';

export const sights = {
  city: ['Phố đèn lồng', '#a93553'],
  plains: ['Quán mái ngói', '#8a4928'],
  steppe: ['Vườn hoa gió', '#995097'],
  desert: ['Cột đá đỏ', '#b04821'],
  highlands: ['Trạm thông reo', '#147265'],
  coast: ['Hải đăng', '#11629c'],
  industry: ['Tháp turbine', '#515992'],
};

const key = 'vdo:discovery:';
export function readStamps(storage) {
  try {
    return DAT_REGIONS.filter(region => (storage ?? localStorage).getItem(personal(key + region)) === '1');
  } catch { return []; }
}

export function stampVisit(car, place, storage) {
  if (!DAT_REGIONS.includes(place?.region) || Math.abs(car.speed) > .1 ||
      Math.hypot(car.x-place.stop.x,car.z-place.stop.z) >= place.width+6) return false;
  try {
    (storage ?? localStorage).setItem(personal(key + place.region), '1');
    return true;
  } catch { return false; }
}
