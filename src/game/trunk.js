import {worldPoint} from '../driving.js';

const clamp=x=>Math.max(0,Math.min(1,x));
export function trunkPose(car,pickup,t){
  const {vehicle}=car;
  const rear=vehicle.body.rear;
  const truck=vehicle.licence==='C1';
  const floor=truck?1.08:vehicle.design==='bmw' ? .58 : .65;
  const open=Math.min(clamp((t-.36)/.17),clamp((1-t)/.14));
  const transfer=clamp((t-.58)/.23);
  const inside=pickup?transfer:1-transfer;
  return {
    pivot:worldPoint(car,0,rear+(truck ? .13 : .075)),
    position:worldPoint(car,0,rear-.32),
    floor,inside,open
  };
}
