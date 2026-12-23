import {datHour} from '../dat-clock.js';

// Rotate overnight inspections. Times belong to the local simulation.
const shifts=[
  ['train','wheel','cups','pumpkin','octopus','lagoon'],
  ['coaster','swing','unicorn','temple','lava','sunburst'],
  ['tower','ship','planes','dolphin','thunder','ribbon'],
  ['ski','balloon','eagle','rocket','orbit','typhoon']
];
const inspections=new Map(shifts.flatMap((ids,i)=>ids.map(id=>[id,{
  shift:i,schedule:'Bảo trì '+i+'h–'+(i+1)+'h',reason:'Bảo trì đến '+(i+1)+'h'
}])));
const weatherStops={
  rain:['coaster','swing','balloon','planes','lava','thunder','rocket'],
  fog:['balloon','planes','tower','rocket','eagle'],
  snow:['lagoon','sunburst','ribbon','typhoon']
};
export function parkHours(id,car){
  const inspection=inspections.get(id);
  if(!inspection||!car)return {};
  const hour=datHour(car);
  const {schedule,shift}=inspection;
  const weather=car.drivingWeather;
  const reason=Math.floor(hour)===shift?inspection.reason:
    weatherStops[weather]?.includes(id)?'Tạm dừng do '+({rain:'mưa',fog:'sương mù',snow:'tuyết'})[weather]:null;
  return {reason,schedule};
}

// Finish a paid trip, including the transfer from the ticket counter.
export function rideParked(id,car){
  const p=car.onFoot,q=p?.admission;
  if(p?.ride?.id===id||p?.slide?.lane?.id===id)return false;
  if(q?.id===id&&!['line','counter'].includes(q.stage))return false;
  const check=inspections.get(id);
  return !!check&&(Math.floor(datHour(car))===check.shift||!!weatherStops[car.drivingWeather]?.includes(id));
}
