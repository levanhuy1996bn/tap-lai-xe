import {isManual} from '../manual-driving.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));

// Preserve progress through intersections even when the live map re-snaps to a side street.
export function gpsDriver(plan,goal){
  const path=[];
  for(const p of plan.points){
    const last=path.at(-1);
    if(!last||dist(last,p)>.05)path.push({...p,at:last?last.at+dist(last,p):0});
  }
  const end=path.at(-1);
  if(dist(end,goal)<8){
    if(Number.isFinite(goal.yaw)&&goal.stop){
      const approach={x:goal.x+10*Math.sin(goal.yaw),z:goal.z+10*Math.cos(goal.yaw)};
      while(path.length>1&&dist(path.at(-1),goal)<12)path.pop();
      path.push({...approach,at:path.at(-1).at+dist(path.at(-1),approach)});
    }
    if(dist(path.at(-1),goal)>.05)path.push({...goal,at:path.at(-1).at+dist(path.at(-1),goal)});
  }
  return {path,goal:{x:goal.x,z:goal.z,bay:!!goal.stop},index:0,stall:0};
}

function sample(driver,at){
  const {path,index}=driver;
  for(let i=index;i<path.length-1;i++){
    const a=path[i],b=path[i+1];
    if(at>b.at||b.at===a.at)continue;
    const length=b.at-a.at,dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
    const lane=1.55*clamp((path.at(-1).at-at-8)/16,0,1);
    return {x:a.x+dx*(at-a.at)-dz*lane,z:a.z+dz*(at-a.at)+dx*lane};
  }
  return path.at(-1);
}

function progress(driver,car){
  const {path,index}=driver;
  let best=Infinity,at=path[index].at;
  for(let i=index;i<path.length-1&&path[i].at<=path[index+1].at+9;i++){
    const a=path[i],b=path[i+1],len=b.at-a.at;
    if(!len)continue;
    const t=clamp(((car.x-a.x)*(b.x-a.x)+(car.z-a.z)*(b.z-a.z))/(len*len),0,1);
    const d=Math.hypot(car.x-a.x-t*(b.x-a.x),car.z-a.z-t*(b.z-a.z));
    if(d<best){best=d;at=a.at+t*len;driver.index=i}
  }
  return at;
}

export function driveGPS(driver,run,input,dt){
  const {car}=run,manual=isManual(car.vehicle);
  if(input.throttle||input.brake||input.left||input.right||input.clutch||car.onFoot){
    driver.done=true;
    return;
  }
  const speed=Math.abs(car.speed),at=progress(driver,car),end=driver.path.at(-1);
  const remaining=Math.max(end.at-at,dist(car,end));
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  const aim=sample(driver,at+clamp(4+speed*.52,4,10));
  const dx=aim.x-car.x,dz=aim.z-car.z;
  const angle=Math.atan2(dx*c-dz*s,-dx*s-dz*c);
  const far=sample(driver,at+9+speed*1.45);
  const bend=Math.abs(Math.atan2((far.x-car.x)*c-(far.z-car.z)*s,-(far.x-car.x)*s-(far.z-car.z)*c));
  const {wheelbase,steerLimit}=car.vehicle;
  let steer=clamp(Math.atan2(2*wheelbase*Math.sin(angle),Math.max(2,dist(aim,car)))/steerLimit,-1,1);
  let target=Math.min(12,(car.roadLimit||40)/3.6,Math.sqrt(Math.max(0,4*(remaining-.8))),12/(1+4*bend));
  if(remaining<(driver.goal.bay?1.45:3.8))driver.arrived=true;
  if(!driver.arrived&&!driver.stop){
    if(!driver.reverse&&Math.abs(angle)>1.95){
      driver.reverse={x:car.x,z:car.z,sign:Math.sign(angle)};
    }
    if(driver.reverse){
      steer=-driver.reverse.sign;
      if(dist(driver.reverse,car)>3.8||Math.abs(angle)<1.55)driver.reverse.finished=true;
      if(driver.reverse.finished&&speed<.08)driver.reverse=null;
      target=driver.reverse?.finished?0:2;
    }else if(Math.abs(angle)>1)steer=Math.sign(angle);
  }
  const reverse=!!driver.reverse;
  if(reverse?car.speed>.08:car.speed<-.08)target=0;
  for(const list of [car.datTraffic,car.blockCars,car.datWalkers?.values(),car.neighbors]){
    if(!list)continue;
    for(const other of list){
      if(other.visible===false)continue;
      const p=other.footprint??other;
      const x=p.x-car.x,z=p.z-car.z;
      const ahead=(-s*x-c*z)*(reverse?-1:1);
      if(!Number.isFinite(ahead)||ahead<=0||ahead>35||Math.abs(x*c-z*s)>car.vehicle.body.halfWidth+(other.vehicle?1:.48))continue;
      const gap=ahead-(reverse?Math.abs(car.vehicle.body.rear):Math.abs(car.vehicle.body.front))-(other.vehicle?(p.halfLength??2.4)+1:1);
      target=Math.min(target,Math.sqrt(Math.max(0,4*gap)));
    }
  }
  driver.stall=speed<.1?driver.stall+dt:0;
  if(driver.stall>14||run.blockedBy||!car.engineOn&&driver.started||car.energy===0||car.damage>=100)driver.stop=true;
  if(driver.arrived||driver.stop){
    target=0;
    if(speed<.08){
      car.handbrake=true;
      car.gear=manual?'N':'P';
      driver.done=true;
      car.notice=driver.arrived?'Đã tới điểm GPS · Đã kéo phanh tay':'Tự lái đã dừng · Kiểm tra đường và tiếp quản xe';
    }
  }else{
    if(!driver.started){car.engineOn=true;car.started=true;car.handbrake=false;car.notice='';driver.started=true}
    if(speed<.09||!reverse&&car.speed>0)car.gear=reverse?'R':manual?(speed<4?'1':speed<7?'2':'3'):'D';
  }
  Object.assign(input,{progressiveSteering:false,left:Math.max(0,-steer),right:Math.max(0,steer),steeringReturn:true,
    throttle:speed<target,gasLevel:clamp((target-speed)*.5+.24,.25,1),
    brake:target===0||speed>target+.45,brakeLevel:target===0?1:clamp((speed-target)*.46,.25,1),
    clutch:manual&&target===0?1:0});
}
