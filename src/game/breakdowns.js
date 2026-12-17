import {worldPoint} from '../driving.js';

export const failures={
 puncture:['Thủng lốp trước phải','Thay lốp dự phòng'],
 battery:['Hết ắc quy 12 V','Kích bình'],
 heat:['Động cơ quá nhiệt','Làm mát']
};

export function startFailure(car,kind){
  if(car.failure||!Object.hasOwn(failures,kind)||car.careerCycle||car.onFoot||car.ferry||
    (kind==='heat'&&car.vehicle.motor==='electric'))return false;
  car.failure={kind,hood:false,checked:false,elapsed:0};
  return true;
}

export function repairPoint(car){
  const v=car.vehicle;
  return car.failure.kind==='puncture'?worldPoint(car,v.body.halfWidth+.62,-v.wheelbase)
    :worldPoint(car,0,v.body.front-.72);
}
export function repairHint(car){
  const f=car.failure;
  if(Math.abs(car.speed)>.05)return 'Tấp vào lề và dừng xe';
  if(!car.onFoot)return 'Xuống xe để kiểm tra';
  if(car.onFoot.bike)return 'Rời xe hai bánh';
  const point=repairPoint(car);
  const d=Math.hypot(car.onFoot.x-point.x,car.onFoot.z-point.z);
  if(!(d<=1.9))return (f.kind==='puncture'?'Tới bánh trước phải':'Tới đầu xe')+' · '+Math.ceil(d)+' m';
}
export function repairAction(car){
  const f=car.failure;
  if(!f||repairHint(car)||f.duration)return;
  car.engineOn=false;
  if(f.kind!=='puncture'&&!f.hood){f.hood=true;return}
  if(!f.checked){f.checked=true;return}
  f.duration=f.kind==='heat'?6:3;
}

export function breakdownStep(car,enabled,metres,dt){
  if(!enabled){
    delete car.failure;
    delete car.serviceDistance;
    return;
  }
  if(car.ferry||car.onFoot?.bike)return;
  const f=car.failure;
  if(!f){
    if(car.onFoot||!car.engineOn)return;
    car.serviceDistance=(car.serviceDistance??0)+Math.max(0,metres);
    if(car.serviceDistance>=3000){
      const kinds=car.vehicle.motor==='electric'?['puncture','battery']:Object.keys(failures);
      startFailure(car,kinds[Math.floor(Math.random()*kinds.length)]);
    }
    return;
  }
  if(Math.abs(car.speed)<=.05&&(car.onFoot||f.kind!=='puncture'))car.engineOn=false;
  if(!f.duration)return;
  if(repairHint(car)){f.duration=0;f.elapsed=0;return}
  f.elapsed+=dt;
  if(f.elapsed>=f.duration){
    car.notice='Đã xử lý sự cố · Lên xe và khởi động lại.';
    car.serviceDistance=0;
    delete car.failure;
  }
}
