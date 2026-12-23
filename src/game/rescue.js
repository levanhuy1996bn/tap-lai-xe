import {workProgress} from './site-operations.js';

const plans={
  tow:[['hook','Móc cáp cứu hộ',2000],['winch','Tời xe gặp nạn',4100]],
  flatbed:[['ramp','Hạ sàn trượt',2000],['loadCar','Tời xe lên sàn',4400],['secure','Thu sàn và khóa bánh',2600]],
  ladder:[['extinguish','Phun nước dập lửa',4200],['raise','Nâng thang cứu hộ',2700],['rescue','Đưa người xuống',5400]],
  refuse:[['collect','Nâng thùng rác',2800],['compact','Ép rác và hạ thùng',3200]],
  sweep:[['brush','Quét mặt đường',3400],['wash','Tưới rửa mặt đường',3000]]
};
export function serviceAt(active,cursor,vehicle){
  if(active?.status!=='picked_up')return null;
  const {kind,id,completed}=active;
  const site=kind==='sweep'||kind==='refuse';
  if(site&&!(completed>=0&&completed<2))return null;
  const group=site?kind:kind==='assist'&&['pro-tow','pro-flatbed'].includes(vehicle)?vehicle.slice(4):
    kind==='fire'&&vehicle==='pro-ladder'?'ladder':null;
  if(!group)return null;
  const key=site?completed:'deliver';
  const index=cursor?.id===id&&cursor.site===key&&cursor.group===group?cursor.index:0;
  const steps=plans[group], [type,label,duration]=steps[index];
  const next=index+1<steps.length?{id,site:key,group,index:index+1}:null;
  return {group,type,label,duration,index,count:steps.length,next,action:site?'work_site':'deliver'};
}

const clamp=x=>Math.min(1,Math.max(0,x));
export function ease(t){
  const v=clamp(t);
  return v*v*(3-2*v);
}
export function equipmentPosition(car,now){
  const t=workProgress(car,now);
  switch(car.operation?.type){
    case 'haul':return car.operation.group==='tow'?.08:0;
    case 'hook':return .5*ease(t);
    case 'ramp':case 'raise':return ease(t);
    case 'winch':return .5-.42*ease((t-.76)/.24);
    case 'loadCar':return 1;
    case 'secure':return 1-ease(t);
    case 'extinguish':return 0;
    case 'rescue':return 1-ease((t-.72)/.28);
    case 'collect':return ease((t-.2)/.8);
    case 'compact':return 1-ease((t-.45)/.55);
    case 'brush':case 'wash':return Number(t>0&&t<1);
    default:return null;
  }
}

// Local axes match the bed pivot in special-body.js. Work in bed coordinates
// once both axles are on the deck, so they follow its rotation and retraction.
export function recoveryPose(car,now){
  const t=workProgress(car,now),op=car.operation.type;
  const rear=car.vehicle.body.rear,amount=equipmentPosition(car,now);
  if(car.operation.group==='tow'){
    const pull=op==='haul'?1:op==='winch'?ease(t):0;
    const angle=.19*ease((pull-.77)/.23);
    return {z:rear+7-4.35*pull,y:1.2*Math.sin(angle),angle,hook:ease(t*1.8)};
  }
  const u=op==='haul'||op==='secure'?1:op==='loadCar'?ease(t):0;
  const floor=Math.max(.81,car.vehicle.wheelRadius*2+.08);
  const angle=.15*amount,local=-1.93;
  const z=rear-.62+1.26*amount+local*Math.cos(angle)+.09*Math.sin(angle);
  const y=floor-.45*amount-local*Math.sin(angle)+.09*Math.cos(angle);
  return {z:rear+6+(z-rear-6)*u,y:y*ease((u-.36)/.64),angle:angle*ease((u-.25)/.25),hook:1};
}
