import { FLEET_GALLERY, WORK_VEHICLES } from './vehicles.js';

function body(halfWidth, front, rear) {
  return { halfWidth, front, rear };
}

const roadCar = (id, label, width, front, rear, wheelbase, wheelRadius, paint) =>
  ({ id, label, kind: 'car', body: body(width / 2, -front, rear), wheelbase, wheelRadius, paint });

export const DAT_CARS = [
  ...FLEET_GALLERY.filter(vehicle => vehicle.design !== 'volvo')
    .map(vehicle => ({ ...vehicle, kind: 'car', existing: true })),
  roadCar('dat-mpv', 'MPV', 1.8, 3.6, 1.08, 2.7, .32, '#c7cbd2'),
  roadCar('dat-pickup', 'Bán tải', 1.91, 4.2, 1.23, 3.2, .36, '#426660'),
  roadCar('dat-van', 'Van giao hàng', 1.74, 3.31, 1.08, 2.6, .32, '#e2d3a3'),
  roadCar('dat-truck', 'Xe tải nhẹ', 1.98, 4.12, 2.05, 3.35, .38, '#677f94'),
  roadCar('dat-bus', 'Xe buýt', 2.24, 5.85, 2.1, 4.5, .46, '#397e61'),
  ...WORK_VEHICLES.map(({transitId:id,label,body,wheelbase,wheelRadius,paint})=>
    ({id,label,kind:'car',body,wheelbase,wheelRadius,paint})),
];

const twoWheeler = (id, label, kind, radius, wheelbase, width, paint) => ({
  id, label, kind, wheelRadius: radius, wheelbase,
  body: body(width / 2, -(wheelbase + radius + .06), radius + .08), paint,
});

export const DAT_MOTORCYCLES = [
  twoWheeler('dat-underbone', 'Xe số', 'motorcycle', .28, 1.24, .64, '#c24347'),
  twoWheeler('dat-scooter', 'Xe tay ga', 'motorcycle', .23, 1.3, .66, '#e8cab2'),
  twoWheeler('dat-sport', 'Xe côn tay', 'motorcycle', .29, 1.33, .74, '#32548c'),
  twoWheeler('dat-electric-moto', 'Xe máy điện', 'motorcycle', .24, 1.25, .62, '#6ba3a2'),
];

export const DAT_BICYCLES = [
  twoWheeler('dat-city-bike', 'Xe đạp phố', 'bicycle', .33, 1.04, .59, '#628974'),
  twoWheeler('dat-road-bike', 'Xe đạp đường trường', 'bicycle', .34, 1.01, .5, '#e6b64e'),
  twoWheeler('dat-mtb', 'Xe đạp địa hình', 'bicycle', .365, 1.09, .68, '#4293ab'),
  twoWheeler('dat-ebike', 'Xe đạp điện', 'bicycle', .29, 1.08, .60, '#a44d62'),
];

export function datPedalPosition(angle, side, crankY, crankZ) {
  return [side * .128, crankY + Math.cos(angle) * .142, crankZ + Math.sin(angle) * .142];
}

export const ambulance={...DAT_CARS.find(v=>v.id==='dat-van'),paint:'#f5faf9',label:'Xe cấp cứu',emergency:true};
