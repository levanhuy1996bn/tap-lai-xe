import {datSignal,railsByCar,stopLine} from '../dat-streets.js';
import {datPoint,DAT_TRUNK_LANES} from '../dat-geometry.js';
import {locationOnPath} from '../exam-layout.js';
import {overlapsFootprint,rectangleFootprint} from '../driving.js';
import {churchSolids} from './churches.js';
import {isManual} from '../manual-driving.js';

const innerLane=1.55;
const outerLane=DAT_TRUNK_LANES.carCentres[1];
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
  return {path,detour:plan.detour,goal:{x:goal.x,z:goal.z,bay:!!goal.stop},index:0,lane:null,outerEnd:Infinity,checkedTo:0,indicator:null,bypass:null,yieldLane:false,checkIn:0};
}

// A temporary closure is not a cancelled destination. Keep the original
// progress through normal GPS re-snaps, but adopt a newly opened bypass.
export function updateGPSRoute(driver,{waypoint,roadGps}){
  if(waypoint?.x!==driver.goal.x||waypoint?.z!==driver.goal.z){
    driver.stop=true;
    return;
  }
  if(!roadGps||roadGps.blocked){
    driver.routeBlocked=true;
  }else if(driver.routeBlocked||roadGps.detour!==driver.detour){
    Object.assign(driver,gpsDriver(roadGps,waypoint),{routeBlocked:false,reverse:null});
  }
}

function sample(driver,at,bypass=driver.bypass){
  const {path,index}=driver;
  for(let i=index;i<path.length-1;i++){
    const a=path[i],b=path[i+1];
    if(at>b.at||b.at===a.at)continue;
    const length=b.at-a.at,dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
    const remaining=path.at(-1).at-at;
    let lane=driver.lane===outerLane?outerLane*clamp((remaining-3)/17,0,1)
      :innerLane*clamp((remaining-8)/16,0,1);
    if(driver.lane===outerLane&&at>driver.outerEnd-16){
      const outer=clamp((driver.outerEnd-at)/16,0,1);
      lane=innerLane*clamp((remaining-8)/16,0,1)+(lane-innerLane)*outer;
    }
    if(bypass){
      const t=clamp(Math.min((at-bypass.start)/bypass.ramp,(bypass.end-at)/bypass.ramp),0,1);
      lane+=bypass.shift*t*t*(3-2*t);
    }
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

// Use the same stations and front bumper as the traffic violation monitor.
function signalGap(route,car){
  if(!route?.junctions?.length)return Infinity;
  const at=car.rules?.at??locationOnPath(route.main,car).at;
  const point=datPoint(route.main,at);
  const along=-Math.sin(car.yaw+point.angle),cross=-Math.cos(car.yaw+point.angle);
  const side=(car.z-point.z)*Math.cos(point.angle)-(car.x-point.x)*Math.sin(point.angle);
  const nose=-car.vehicle.body.front,dir=Math.sign(along);
  let gap=Infinity;
  for(const j of route.junctions){
    if(Math.abs(j.at-at)>55)continue;
    const signal=datSignal(j,car.datClock);
    const width=j.width??route.width??3.35;
    if(signal.main!=='green'&&Math.abs(along)>.42&&Math.abs(side)<width+.3){
      const distance=(stopLine(j,dir)-at)*dir-nose*Math.abs(along);
      if(distance>=0)gap=Math.min(gap,distance-1.3);
    }
    if(signal.side!=='green'&&Math.abs(cross)>.45&&side*cross<0){
      const distance=(Math.abs(side)-width-1)/Math.abs(cross);
      if(distance>=nose&&Math.abs(at+distance*along-j.at)<5.5)
        gap=Math.min(gap,distance-nose-1.3);
    }
  }
  return gap;
}

function scanScene({car,route},radius,scan){
  scan(car.datTraffic,true);scan(car.blockCars,true);
  scan(car.datWalkers?.values(),true);scan(car.neighbors,true);
  scan(car.roads?.obstacles);scan(car.rail?.obstacles);scan(car.streetEvents);
  if(route){
    scan(route.objects);scan(route.pass?.obstacles);scan(railsByCar(route.branchRails,car));
    scan(route.personalGarage?.obstacles);scan(churchSolids(route,car));
    for(const place of route.places??[])if(Math.abs(place.x-car.x)<radius)scan(place.obstacles);
  }
}

// Check the entire lateral move, including the merge back. Keep a buffer
// behind the adjacent lane for approaching vehicles, not just the blind spot.
function clearBypass(run,driver,at,plan){
  const {car,route}=run,{halfWidth,front,rear}=car.vehicle.body;
  const nearby=[];
  const blindSpot=rectangleFootprint(car.x+Math.cos(car.yaw)*plan.shift,
    car.z-Math.sin(car.yaw)*plan.shift,Math.PI/2-car.yaw,10,2*halfWidth+.7);
  let occupied=false;
  scanScene(run,65,(items,moving)=>{
    for(const item of items??[]){
      if(item.visible===false)continue;
      const p=item.footprint??item.pose??item;
      if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.abs(p.x-car.x)>65||Math.abs(p.z-car.z)>65)continue;
      if(p.halfLength!=null){
        if(moving&&!driver.bypass&&overlapsFootprint(blindSpot,p))occupied=true;
        nearby.push(p);
        if(moving&&item.speed&&Number.isFinite(item.yaw)){
          const d=clamp(item.speed*2,-35,35);
          nearby.push({...p,x:p.x-Math.sin(item.yaw)*d/2,z:p.z-Math.cos(item.yaw)*d/2,
            halfLength:p.halfLength+Math.abs(d)/2});
        }
      }else if(moving)nearby.push(rectangleFootprint(p.x,p.z,0,1,1));
    }
  });
  if(occupied)return false;
  const padding=halfWidth+.32;
  let prev=sample(driver,at,plan);
  for(let i=at+1;i<=plan.end+2;i++){
    const next=sample(driver,i,plan);
    const angle=Math.atan2(next.z-prev.z,next.x-prev.x);
    if(!route.pavement(next,{surface:'paved',margin:-padding}))return false;
    const offset=(front+rear)/2;
    const box=rectangleFootprint(next.x-offset*Math.cos(angle),next.z-offset*Math.sin(angle),
      angle,rear-front+1,padding*2);
    if(nearby.some(p=>overlapsFootprint(box,p)))return false;
    prev=next;
  }
  return true;
}

// GPS points lie on the road centre line. Preserve the outer car lane when
// starting there instead of immediately steering into the inner lane.
function startingLane(driver,run,at){
  const {car,route}=run;
  if(!route?.pavement||!route.main)return innerLane;
  const p=sample(driver,at,null);
  const lateral=(car.x-p.x)*Math.cos(car.yaw)-(car.z-p.z)*Math.sin(car.yaw)+innerLane;
  if(Math.abs(lateral-outerLane)>1.1)return innerLane;
  const pos=locationOnPath(route.main,car);
  if(Math.abs(pos.distance-outerLane)>1.1)return innerLane;
  const road=datPoint(route.main,pos.at);
  if(Math.abs(Math.sin(car.yaw+road.angle))<.95)return innerLane;
  return route.pavement(car,{surface:'paved',margin:-car.vehicle.body.halfWidth-.3})?outerLane:innerLane;
}

// Stop following the outer lane before a wide road narrows or the GPS turns
// onto a different street. Inspect each section once, ahead of the car.
function checkOuterLane(driver,run,at){
  if(driver.lane!==outerLane)return;
  if(at>=driver.outerEnd)driver.lane=innerLane;
  if(Number.isFinite(driver.outerEnd))return;
  const {car,route}=run;
  const limit=Math.min(at+60,driver.path.at(-1).at-20);
  for(let i=Math.max(at,driver.checkedTo);i<limit;i+=3){
    const q=sample(driver,i,null);
    if(!route.pavement(q,{surface:'paved',margin:-car.vehicle.body.halfWidth-.3})){
      driver.outerEnd=i-4;
      break;
    }
    driver.checkedTo=i+3;
  }
}

function bypassIndicator(plan,at){
  if(!plan)return null;
  const right=plan.shift>0;
  if(at<plan.start+plan.ramp)return right?'right':'left';
  // The steering controller looks 3.8 m ahead. Signal before it starts merging.
  if(at>=plan.end-plan.ramp-5&&at<plan.end+1)return right?'left':'right';
  return null;
}

function planBypass(run,driver,at,blocker){
  const {car,route}=run;
  if(!route?.pavement||car.semi||car.rail?.obstacles?.some(o=>o.footprint===blocker))return null;
  const s=Math.sin(car.yaw),c=Math.cos(car.yaw);
  const center=at-s*(blocker.x-car.x)-c*(blocker.z-car.z);
  const half=Math.abs(s*blocker.cos+c*blocker.sin)*blocker.halfLength+
    Math.abs(c*blocker.cos-s*blocker.sin)*blocker.halfWidth;
  const ramp=Math.min(13,center-half-at-5);
  if(ramp<8||half>7||dist(sample(driver,center,null),blocker)>half+2.6)return null;
  const end=center+half+car.vehicle.body.rear+3+ramp;
  if(end+9>driver.path.at(-1).at)return null;
  const start=center-half-5-ramp;
  // Stay on this side of the centre line and out of the motorcycle lane.
  const width=Math.abs(c*blocker.cos-s*blocker.sin)*blocker.halfLength+
    Math.abs(s*blocker.cos+c*blocker.sin)*blocker.halfWidth;
  const clearance=width+car.vehicle.body.halfWidth+.68;
  const shift=driver.lane===outerLane?-Math.max(outerLane-innerLane,clearance)
    :Math.max(outerLane-innerLane,clearance);
  const targetLane=driver.lane+shift;
  if(targetLane-car.vehicle.body.halfWidth<.15||
    targetLane+car.vehicle.body.halfWidth>DAT_TRUNK_LANES.motorcycleDivider)return null;
  if(shift<0&&(end+20>driver.path.at(-1).at||end+16>driver.outerEnd))return null;
  const plan={start,ramp,end,shift};
  for(let i=start;i<=end;i+=2){
    const q=sample(driver,i,null);
    if(Math.abs(c*(q.x-car.x)-s*(q.z-car.z))>3)return null;
    if(route.junctions?.some(j=>dist(q,datPoint(route.main,j.at))<10))return null;
  }
  return plan;
}

// Sweep only the space beyond the leading bumper, including when reversing.
function obstacleGap(run,reverse,speed){
  const {car}=run,body=car.vehicle.body;
  const s=Math.sin(car.yaw),c=Math.cos(car.yaw),sign=reverse?-1:1;
  const nose=reverse?body.rear:-body.front;
  const reach=Math.max(reverse?4:24,speed*speed/4+speed*.7+3);
  const box={cos:s,sin:c,halfWidth:body.halfWidth+.08};
  let gap=Infinity,blocker=null;
  function intersects(p,d){
    box.halfLength=d/2;
    box.x=car.x-sign*s*(nose+d/2);
    box.z=car.z-sign*c*(nose+d/2);
    return overlapsFootprint(box,p);
  }
  function scan(list,moving=false){
    if(!list)return;
    for(const item of list){
      if(item.visible===false)continue;
      const p=item.footprint??item.pose??item;
      const x=p.x-car.x,z=p.z-car.z;
      if(Math.abs(x)>reach+nose+16||Math.abs(z)>reach+nose+16)continue;
      const margin=moving?1.2:.65;
      if(p.halfLength!=null){
        if(!intersects(p,reach))continue;
        let lo=0,hi=reach;
        for(let i=0;i<9;i++){
          const mid=(lo+hi)/2;
          if(intersects(p,mid))hi=mid;else lo=mid;
        }
        if(lo-margin<gap){
          gap=lo-margin;
          blocker=(!moving||item.parked||item.crash)?p:null;
        }
      }else if(moving&&Math.abs(x*c-z*s)<box.halfWidth+.45){
        const ahead=-sign*(s*x+c*z);
        if(ahead>0&&ahead-nose-margin-.35<gap){
          gap=ahead-nose-margin-.35;
          blocker=null;
        }
      }
    }
  }
  scanScene(run,reach+nose+16,scan);
  return {gap,blocker};
}

export function driveGPS(driver,run,input,dt){
  const {car}=run,manual=isManual(car.vehicle);
  if(input.throttle||input.brake||input.left||input.right||input.clutch||car.onFoot){
    driver.indicator=null;
    driver.done=true;
    return;
  }
  const speed=Math.abs(car.speed),at=progress(driver,car),end=driver.path.at(-1);
  driver.lane??=startingLane(driver,run,at);
  checkOuterLane(driver,run,at);
  const remaining=Math.max(end.at-at,dist(car,end));
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  const wasReversing=!!driver.reverse;
  const obstacle=obstacleGap(run,wasReversing,speed);
  if(driver.bypass&&at>=driver.bypass.end+10)driver.bypass=null;
  driver.checkIn=Math.max(0,(driver.checkIn??0)-dt);
  if(!driver.reverse&&!driver.stop&&!driver.routeBlocked&&!driver.checkIn){
    // Reserve room to start the lane change even if we have to stop first.
    const lookAhead=Math.max(20,12+speed*speed/5);
    const plan=driver.bypass??(obstacle.blocker&&obstacle.gap<lookAhead&&planBypass(run,driver,at,obstacle.blocker));
    driver.yieldLane=false;
    if(plan){
      driver.checkIn=.15;
      if(clearBypass(run,driver,at,plan))driver.bypass=plan;
      else driver.yieldLane=true;
    }
  }
  const merging=driver.lane===outerLane&&at>=driver.outerEnd-22;
  driver.indicator=driver.stop||driver.routeBlocked?null:
    bypassIndicator(driver.bypass,at)??(merging?'left':null);
  const aim=sample(driver,at+(driver.bypass?3.8:clamp(4+speed*.52,4,10)));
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
  const light=reverse?Infinity:signalGap(run.route,car);
  if(driver.bypass)target=Math.min(target,5);
  const ahead=reverse!==wasReversing?obstacleGap(run,reverse,speed).gap:obstacle.gap;
  const mergeGap=driver.yieldLane?(driver.bypass?0:ahead-11):Infinity;
  const gap=Math.min(light,ahead,mergeGap);
  target=Math.min(target,Math.sqrt(Math.max(0,4*gap)));
  // A collision flag can persist until the car moves. Recheck actual clearance
  // after braking rather than waiting for the physics engine to clear the flag.
  if(run.blockedBy&&driver.contact!==run.blockedBy)driver.hold=.8;
  driver.contact=run.blockedBy;
  driver.hold=Math.max(0,(driver.hold??0)-dt);
  if(driver.hold||driver.routeBlocked)target=0;
  const waiting=target===0&&(gap<=0||driver.hold>0||driver.routeBlocked)&&!driver.arrived&&!driver.stop;
  const notice=driver.routeBlocked?'Tự lái · Chờ mở đường':light<=0&&light===gap?
    'Tự lái · Chờ đèn xanh':driver.yieldLane?'Tự lái · Chờ làn bên trống':'Tự lái · Chờ đường trống';
  if(!waiting&&driver.waitNotice&&car.notice===driver.waitNotice)car.notice='';
  driver.waitNotice=waiting?notice:null;
  if(!car.engineOn&&driver.started||car.energy===0||car.damage>=100)driver.stop=true;
  if(driver.arrived||driver.stop){
    driver.indicator=null;
    target=0;
    if(speed<.08){
      car.handbrake=true;
      car.gear=manual?'N':'P';
      driver.done=true;
      car.notice=driver.arrived?'Đã tới điểm GPS · Đã kéo phanh tay':'Tự lái đã dừng · Kiểm tra đường và tiếp quản xe';
    }
  }else{
    if(!driver.started){car.engineOn=true;car.started=true;car.handbrake=false;car.notice='';driver.started=true}
    if(waiting)car.notice=notice;
    if(speed<.09||!reverse&&car.speed>0)car.gear=reverse?'R':manual?(speed<4?'1':speed<7?'2':'3'):'D';
  }
  Object.assign(input,{progressiveSteering:false,left:Math.max(0,-steer),right:Math.max(0,steer),steeringReturn:true,
    throttle:speed<target,gasLevel:clamp((target-speed)*.5+.24,.25,1),
    brake:target===0||speed>target+.45,brakeLevel:target===0?1:clamp((speed-target)*.46,.25,1),
    clutch:manual&&target===0?1:0});
}
