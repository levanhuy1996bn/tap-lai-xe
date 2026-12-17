import {overlapsFootprint,rectangleFootprint} from '../driving.js';
import {passengerPath} from './boarding.js';
import {canStop,careerPosition,parkingHint,recipient} from './career.js';

export function appointmentLabel(at){
  return new Date(at).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',second:'2-digit'});
}

export function boardingHint(car,bay,at,now=Date.now()){
  const position=careerPosition(car);
  if(position.onFoot||position.pushing)return 'Lên xe để đón khách';
  const hint=parkingHint(position,bay);
  if(hint)return hint;
  if(!canStop(car,bay.stop))return 'Tiến gần điểm đón';
  if(at>now)return 'Khách đến sau '+Math.ceil((at-now)/1000)+' giây';
  const guest=recipient(bay);
  const points=car.careerCycle?[guest,position]:passengerPath(position,guest).points;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    const box=rectangleFootprint((a.x+b.x)/2,(a.z+b.z)/2,Math.atan2(b.z-a.z,b.x-a.x),
      Math.hypot(b.x-a.x,b.z-a.z)+.6,.6);
    const blocks=o=>o.footprint&&overlapsFootprint(box,o.footprint);
    if(car.datTraffic?.some(blocks)||car.blockCars?.some(blocks))return 'Chờ xe bên phải đi qua';
  }
  return '';
}

export function passengerReview(review){
  if(!review)return '';
  return [review.precise?'Đúng điểm trả':'Lệch điểm trả (−1★)',
    review.timely?'Đúng giờ':'Trễ giờ (−1★)',
    review.safe?'Xe không hỏng thêm':'Xe hỏng thêm (−2★)'].join(' · ');
}
