import {digActions} from './construction.js';

// Only the last operation at a stop commits work_site. The server continues
// to own the two checkpoints, payment and permanent construction progress.
const plans={
  tipper:[
    [['scoop',digActions[0],1800],['swing',digActions[1],1600],['load',digActions[2],3200]],
    [['dump','Nâng thùng đổ đá',3200],['roll','Lu nền đường',4800]]
  ],
  mixer:[
    [['fill','Nạp bê tông',3200]],
    [['pour','Xả bê tông',3600],['level','Gạt phẳng bê tông',2400]]
  ],
  rice:[
    [['harvest','Chạy máy gặt',4400],['plough','Cày ruộng sau gặt',4200]]
  ]
};

export function operationAt(active,cursor){
  if(active?.status!=='picked_up')return null;
  const actions=plans[active.kind]?.[active.completed];
  if(!actions)return null;
  const index=cursor?.id===active.id&&cursor.site===active.completed?cursor.index:0;
  const [type,label,duration]=actions[index];
  const next=index+1<actions.length?{id:active.id,site:active.completed,index:index+1}:null;
  return {type,label,duration,index,count:actions.length,next};
}
export function workProgress(car,now=performance.now()){
  if(car?.workingAt==null)return 0;
  return Math.min(1,Math.max(0,(now-car.workingAt)/(car.operation?.duration??3200)));
}
export function workFraction(car,type,now){
  return car?.operation?.type===type?workProgress(car,now):0;
}
export function pouringProgress(car,now){
  if(car?.operation?.type==='roll'||car?.operation?.type==='level')return 1;
  return workProgress(car,now);
}

// Visual staging inside the work yard. Keep the parked driving pose untouched
// for checkpoint validation, GPS, physics and the return to driving.
export function workPose(site,loading){
  return loading?{x:site.x-8,z:site.z+13,yaw:-Math.PI/2}
    :{x:site.x+3,z:site.z+14,yaw:-Math.PI/2};
}
