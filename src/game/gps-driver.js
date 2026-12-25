import {datSignal,railsByCar,stopLine} from '../dat-streets.js';
import {datPoint,DAT_TRUNK_LANES} from '../dat-geometry.js';
import {locationOnPath} from '../exam-layout.js';
import {overlapsFootprint,rectangleFootprint} from '../driving.js';
import {churchSolids} from './churches.js';
import {followingSpeed,mergeClear} from './traffic-decisions.js';
import {isManual} from '../manual-driving.js';
import {clearForPlayer} from './on-foot.js';
import {bikeBox} from './bicycle.js';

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
  // Keep the GPS pin fixed while approaching the right edge of the last lane.
  const pullOver=!!goal.cityId&&!goal.stop&&path.length>1&&dist(path.at(-1),goal)<1;
  if(pullOver){
    const last=path.at(-1),prev=path.at(-2);
    const dx=(last.x-prev.x)/(last.at-prev.at),dz=(last.z-prev.z)/(last.at-prev.at);
    // A long final edge must not move the lane towards the rail hundreds
    // of metres early. Start the lateral blend only in the final 18 m.
    if(last.at-prev.at>18.1)path.splice(-1,0,{x:last.x-18*dx,z:last.z-18*dz,at:last.at-18});
    const offset=goal.cityId==='bn'||goal.cityId==='hn'?2.15:2.6;
    for(let i=path.length-1;i>0&&last.at-path[i].at<18;i--){
      const q=path[i],k=offset*(1-(last.at-q.at)/18);
      q.x-=dz*k;q.z+=dx*k;
    }
    for(let i=1;i<path.length;i++)path[i].at=path[i-1].at+dist(path[i],path[i-1]);
  }
  // Leave the parking apron straight before steering into the first lane.
  if(plan.origin&&dist(plan.origin,path[0])>5){
    const gap=dist(plan.origin,path[0]);
    for(const p of path)p.at+=gap;
    path.unshift({...plan.origin,at:0});
  }
  for(let i=1;i<path.length-1;i++){
    const a=path[i-1],b=path[i],c=path[i+1];
    b.corner=(b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z)<.75*dist(a,b)*dist(b,c);
  }
  return {path,pullOver,detour:plan.detour,goal:{x:goal.x,z:goal.z,bay:!!goal.stop},index:0,lane:null,outerEnd:Infinity,checkedTo:0,indicator:null,pass:null,bypass:null,yieldLane:false,checkIn:0};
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
  }else if(driver.routeBlocked||roadGps.detour!==driver.detour||
    (roadGps!==driver.lastPlan&&driver.path.length>1&&roadGps.points?.length>1&&
      // A GPS refresh can lag multiple physics steps. Never steer back to
      // a stale starting point after crossing a streaming boundary.
      (!driver.car||dist(driver.car,roadGps.points[0])<12)&&
      locationOnPath({points:driver.path.slice(Math.max(0,driver.index-1),driver.index+5)},driver.car??roadGps.points[0]).distance>9)){
    Object.assign(driver,gpsDriver(roadGps,waypoint),{routeBlocked:false,reverse:null});
    if(driver.bike)driver.apron=false;
  }
  driver.lastPlan=roadGps;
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
    if(!bypass&&(a.corner||b.corner))lane*=clamp(Math.min(a.corner?at-a.at:Infinity,b.corner?b.at-at:Infinity)/10,0,1);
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
  let gap=Infinity,blocker=null,leader=null;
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
          leader=!blocker&&item.vehicle&&Math.cos(item.yaw-car.yaw)>.94?item:null;
        }
      }else if(moving&&Math.abs(x*c-z*s)<box.halfWidth+.45){
        const ahead=-sign*(s*x+c*z);
        if(ahead>0&&ahead-nose-margin-.35<gap){
          gap=ahead-nose-margin-.35;
          blocker=leader=null;
        }
      }
    }
  }
  scanScene(run,reach+nose+16,scan);
  return {gap,blocker,leader};
}

// A moving pass needs a moving merge point. Never commit to the return
// ramp until the rear bumper is clear and the original lane is available.
function passingRoad(run,driver,at,length){
  const {route,car}=run;
  if(at+length+20>driver.path.at(-1).at||at+length+16>driver.outerEnd)return false;
  const pos=locationOnPath(route.main,car);
  const road=datPoint(route.main,pos.at);
  const dir=-Math.sign(Math.sin(car.yaw+road.angle));
  const near=(site,margin)=>{
    const d=(site.at-pos.at)*dir;
    return d>=-margin&&d<=length+margin;
  };
  if(route.junctions?.some(j=>near(j,14))||route.railway?.some(r=>near(r,15))||
    route.infrastructure?.some(o=>o.kind!=='limit'&&near(o,22))||
    route.noPassing?.some(o=>near(o,o.radius??20)))return false;
  let lastHeight;
  for(let d=0;d<=length;d+=4){
    const station=pos.at+dir*d;
    const section=route.sectorAt?.(station);
    if((section?.route??route).bridges?.some(b=>Math.abs(b.at+(section?.at??0)-station)<16))return false;
    const q=datPoint(route.main,station,dir*outerLane);
    if(Math.cos(q.angle-road.angle)<.965||dist(q,sample(driver,at+d,null))>2||
      !route.pavement(q,{surface:'paved',margin:-car.vehicle.body.halfWidth-.25}))return false;
    const height=route.heightAt?.(q.x,q.z)??0;
    if(lastHeight!=null&&Math.abs(height-lastHeight)>.2)return false;
    lastHeight=height;
  }
  return true;
}

function laneFree({car,route},lane,wet,passed=null){
  const station=car.rules?.at??locationOnPath(route.main,car).at;
  const dir=-Math.sign(Math.sin(car.yaw+datPoint(route.main,station).angle));
  for(const list of [car.datTraffic,car.blockCars]){
    for(const v of list??[]){
      if(!v.footprint||v.visible===false)continue;
      const p=v.footprint;
      if(dist(p,car)>85)continue;
      const pos=locationOnPath(route.main,p);
      const center=datPoint(route.main,pos.at,dir*lane);
      if(dist(p,center)>p.halfWidth+car.vehicle.body.halfWidth+.55)continue;
      const along=(pos.at-station)*dir;
      const length=p.halfLength+(along<0?car.vehicle.body.rear:-car.vehicle.body.front);
      if(v===passed&&along<0&&-along-length>5+v.speed*(wet?1.8:1.2)+3*Math.max(0,v.speed-car.speed))continue;
      const separation=Math.sign(along)*Math.max(0,Math.abs(along)-length);
      if(!mergeClear(separation,car.speed,(v.speed??0)*Math.cos(v.yaw-car.yaw),wet))return false;
    }
  }
  return true;
}

function updatePass(driver,run,at,obstacle,dt,weather){
  const {car}=run;
  const wet=weather==='rain'||car.roadWet>.3;
  const top=Math.min(wet?8:10,(car.roadLimit||40)/3.6-.5);
  const state=driver.pass;
  if(state?.committed){
    const plan=driver.bypass;
    if(!plan){driver.pass=null;return}
    if(state.returning){
      // A car can enter the gap between signalling and turning the wheel.
      if(plan.end-at<=plan.ramp+3.8||laneFree(run,outerLane,wet,state.leader))return;
      state.returning=false;
      state.mergeTime=0;
    }
    // Hold the passing lane while abreast, including if the other car speeds up.
    plan.end=at+plan.ramp+10;
    if(at<plan.start+plan.ramp)return;
    if((at>state.latest&&!passingRoad(run,driver,at,26))||driver.outerEnd<at+36){
      driver.lane=innerLane;
      driver.bypass=driver.pass=null;
      driver.cooldown=5;
      return;
    }
    if(at>state.latest)state.latest=at+2;
    const lead=state.leader,p=lead.footprint;
    const behind=p?(p.x-car.x)*Math.sin(car.yaw)+(p.z-car.z)*Math.cos(car.yaw):Infinity;
    const clear=behind>(p?.halfLength??0)+car.vehicle.body.rear+5;
    const aborted=behind< -20&&lead.speed>=car.speed;
    if((!clear&&!aborted)||!laneFree(run,outerLane,wet,lead)){state.mergeTime=0;return}
    const merge={...plan,end:at+plan.ramp+4.9};
    if(!clearBypass(run,driver,at,merge)){state.mergeTime=0;return}
    state.mergeTime+=dt;
    if(state.mergeTime>=.7){
      plan.end=merge.end;
      state.returning=true;
      driver.cooldown=5;
    }
    return;
  }
  const lead=obstacle.leader;
  driver.cooldown=Math.max(0,(driver.cooldown??0)-dt);
  if(driver.bypass||driver.reverse||driver.routeBlocked||driver.stop||driver.cooldown||
    driver.lane!==outerLane||car.semi||weather==='fog'||weather==='snow'||
    !lead||!Number.isFinite(lead.speed)||lead.inQueue||lead.intent||lead.indicator||lead.braking||lead.passing||
    lead.speed<.7||top-lead.speed<3||obstacle.gap<7||obstacle.gap>23||
    car.speed<lead.speed-.5||car.vehicle.body.halfWidth>1.4){
    driver.pass=null;
    return;
  }
  if(state?.leader!==lead){driver.pass={leader:lead,time:0,signal:0,mergeTime:0};return}
  state.time+=dt;
  if(state.time<.5)return;
  // Check the road and swept path periodically while following, and again
  // on the exact frame that commits the lane change.
  state.nextCheck=(state.nextCheck??0)-dt;
  if(state.nextCheck>0&&state.signal+dt<.75){
    if(state.signal>0)state.signal+=dt;
    return;
  }
  state.nextCheck=.1;
  const body=car.vehicle.body;
  const distance=obstacle.gap+2*lead.footprint.halfLength+body.rear-body.front+7;
  const length=22+distance*top/(top-lead.speed)+(wet||car.freight?10:0);
  const plan={start:at+3,ramp:14,shift:innerLane-outerLane,end:at+length};
  if(!laneFree(run,innerLane,wet)||!passingRoad(run,driver,at,length)||
     !clearBypass(run,driver,at,plan)){
    state.signal=0;
    return;
  }
  state.signal+=dt;
  if(state.signal>=.75){
    state.committed=true;
    state.latest=at+length-15;
    driver.bypass=plan;
    driver.yieldLane=false;
  }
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
  updatePass(driver,run,at,obstacle,dt,input.weather);
  if(!driver.pass?.committed&&!driver.reverse&&!driver.stop&&!driver.routeBlocked&&!driver.checkIn){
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
    driver.pass?.committed&&!driver.pass.returning?
      (at<driver.bypass.start+driver.bypass.ramp?'left':driver.pass.mergeTime?'right':null):
      driver.pass?.signal&&!driver.pass.committed?'left':bypassIndicator(driver.bypass,at)??(merging?'left':null);
  if(driver.pullOver&&remaining<18&&!driver.indicator&&!driver.arrived)driver.indicator='right';
  const aim=sample(driver,at+(driver.bypass?3.8:clamp(4+speed*.52,4,10)));
  const dx=aim.x-car.x,dz=aim.z-car.z;
  const angle=Math.atan2(dx*c-dz*s,-dx*s-dz*c);
  const far=sample(driver,at+9+speed*1.45);
  const bend=Math.abs(Math.atan2((far.x-car.x)*c-(far.z-car.z)*s,-(far.x-car.x)*s-(far.z-car.z)*c));
  const {wheelbase,steerLimit}=car.vehicle;
  let steer=clamp(Math.atan2(2*wheelbase*Math.sin(angle),Math.max(2,dist(aim,car)))/steerLimit,-1,1);
  let target=Math.min(12,(car.roadLimit||40)/3.6,Math.sqrt(Math.max(0,4*(remaining-.8))),12/(1+4*bend));
  if(remaining<(driver.goal.bay||driver.pullOver?1.45:3.8))driver.arrived=true;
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
  if(driver.bypass){
    const passLimit=input.weather==='rain'||car.roadWet>.3?8:10;
    target=Math.min(target,driver.pass?.committed?Math.min(passLimit,(car.roadLimit||40)/3.6-.5):5);
  }
  if(!reverse&&obstacle.leader&&Number.isFinite(obstacle.leader.speed)){
    const reserve=driver.lane===outerLane&&!driver.bypass&&obstacle.leader.speed>=.7?8:1;
    target=Math.min(target,followingSpeed(obstacle.gap-reserve,obstacle.leader.speed,input.weather==='rain'?.75:1));
  }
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

// Two-wheelers keep to the right of the lane, or use the motorcycle lane on a
// wide road. They share route tracking and signals with the car controller.
const bikeLane=2.35,wideLane=DAT_TRUNK_LANES.motorcycleCentre-.45,bikeOptions=[0,-1.1,.8,-2.1,-3.2];
export function bikeDriver(plan,goal,bike){
  const driver=gpsDriver(plan,{x:goal.x,z:goal.z});
  return {...driver,apron:!!plan.origin&&dist(plan.origin,plan.points[0])>5,
    bike,car:bike,shift:0,want:0,bias:0,scan:0,gap:Infinity,stuck:0,back:0,halt:0};
}
// Offset the whole route once and join the offset lines at each junction. A
// right turn then stays in the near corner instead of visiting the centre line.
export function rideLine(path,route,apron=false){
  const edges=[];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],length=dist(a,b);
    if(length<.05)continue;
    const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length,n=Math.max(1,Math.round(length/14));
    for(let k=0;k<n;k++){
      const p={x:a.x+dx*length*k/n,z:a.z+dz*length*k/n},q={x:a.x+dx*length*(k+1)/n,z:a.z+dz*length*(k+1)/n};
      const mid={x:(p.x+q.x)/2,z:(p.z+q.z)/2};
      const wide=[wideLane+.5,wideLane-1.6].every(l=>route.pavement?.({x:mid.x-dz*l,z:mid.z+dx*l},{surface:'paved',margin:-.35}))&&
        route.main&&locationOnPath(route.main,mid).distance<4&&Math.abs(Math.sin(datPoint(route.main,locationOnPath(route.main,mid).at).angle)*dx-Math.cos(datPoint(route.main,locationOnPath(route.main,mid).at).angle)*dz)<.4;
      edges.push({p,q,dx,dz,length:length/n,lane:apron&&i===1?0:wide?wideLane:bikeLane});
    }
  }
  if(!edges.length)return path;
  let left=0;
  for(let i=edges.length-1;i>=0;i--){edges[i].lane=Math.min(edges[i].lane,left*.3);left+=edges[i].length}
  const points=[{x:path[0].x,z:path[0].z}],side=(e,p,l=e.lane)=>({x:p.x-e.dz*l,z:p.z+e.dx*l});
  for(let i=0;i<edges.length;i++){
    const e=edges[i],f=edges[i+1];
    if(!f){points.push({x:e.q.x,z:e.q.z});break}
    const cross=e.dx*f.dz-e.dz*f.dx,dot=e.dx*f.dx+e.dz*f.dz;
    if(Math.abs(cross)>.25){
      const a=side(e,e.p),b=side(f,f.p);
      const t=((b.x-a.x)*f.dz-(b.z-a.z)*f.dx)/cross;
      const hit={x:a.x+e.dx*t,z:a.z+e.dz*t};
      if(dist(hit,e.q)<1.7*Math.max(e.lane,f.lane,.5)+.5){points.push(hit);continue}
    }
    if(dot<.2){points.push(side(e,e.q),side(f,f.p));continue}
    points.push(side({dx:(e.dx+f.dx)/Math.hypot(e.dx+f.dx,e.dz+f.dz),dz:(e.dz+f.dz)/Math.hypot(e.dx+f.dx,e.dz+f.dz)},e.q,(e.lane+f.lane)/2));
  }
  // Drop the short backward pieces left where two junctions nearly touch.
  const line=[];
  for(const p of points){
    const last=line.at(-1);
    if(last&&dist(last,p)<.3)continue;
    line.push({...p,at:last?last.at+dist(last,p):0});
  }
  return line.length>1?line:path;
}
function bikePoint(driver,at,lane=0){
  const {path,index}=driver,end=path.at(-1).at;
  at=Math.min(at,end);
  for(let i=index;i<path.length-1;i++){
    const a=path[i],b=path[i+1];
    if(at>b.at||b.at===a.at)continue;
    const dx=(b.x-a.x)/(b.at-a.at),dz=(b.z-a.z)/(b.at-a.at),t=at-a.at;
    lane*=clamp((end-at)/8,0,1);
    return {x:a.x+dx*t-dz*lane,z:a.z+dz*t+dx*lane,dx,dz};
  }
  const p=path.at(-1),q=path.at(-2)??p,l=dist(p,q)||1;
  return {x:p.x,z:p.z,dx:(p.x-q.x)/l,dz:(p.z-q.z)/l};
}
function scanBike(run,driver,at,speed){
  const {car,route}=run,p=driver.bike,boxes=[];
  scanScene({car:{...car,x:p.x,z:p.z},route},24,(items,moving)=>{
    for(const item of items??[]){
      if(item.visible===false)continue;
      const f=item.footprint??item.pose??item;
      if(!Number.isFinite(f.x)||!Number.isFinite(f.z)||Math.abs(f.x-p.x)>26||Math.abs(f.z-p.z)>26)continue;
      const box=f.halfLength!=null?f:moving?rectangleFootprint(f.x,f.z,0,.7,.7):null;
      if(!box)continue;
      boxes.push(box);
      if(moving&&item.speed>.6&&Number.isFinite(item.yaw)){
        // Vehicles crossing our line also occupy where they will be next.
        const d=Math.min(9,item.speed*1.1),same=Math.cos(item.yaw-p.yaw)>.8;
        if(!same)boxes.push({...box,x:box.x-Math.sin(item.yaw)*d/2,z:box.z-Math.cos(item.yaw)*d/2,halfLength:box.halfLength+d/2});
      }
    }
  });
  const {body}=car.vehicle;
  if(!car.careerCycle)boxes.push(rectangleFootprint(car.x,car.z,-car.yaw-Math.PI/2,body.rear-body.front,2*body.halfWidth));
  const reach=clamp(6+speed*2.1,7,20);
  const free=shift=>{
    for(let d=.6;d<=reach;d+=.8){
      const u=clamp(d/5,0,1),lateral=driver.shift-driver.bias+(shift-driver.shift)*u*u*(3-2*u);
      const q=bikePoint(driver,at+d,lateral);
      if(d>3&&route.pavement&&!route.pavement(q,{surface:'paved',margin:.35})&&shift!==0)return d;
      const box=rectangleFootprint(q.x,q.z,Math.atan2(q.dz,q.dx),1.5,d<1.5?.55:.9);
      if(boxes.some(o=>overlapsFootprint(box,o)))return d;
    }
    return Infinity;
  };
  let best=free(0);
  driver.want=0;
  if(best<Infinity)for(const option of bikeOptions.slice(1)){
    const gap=free(option);
    if(gap>best+1.5){best=gap;driver.want=option}
    if(gap===Infinity)break;
  }
  driver.gap=best;
}
export function driveBikeGPS(driver,run,input,dt){
  const {car,route}=run,p=car.onFoot,b=p?.bike;
  if(!b||b.side||p!==driver.bike||input.throttle||input.brake||input.pushBack||input.left||input.right||
    input.frontBrake||input.bothBrakes||input.sprint){
    if(b?.vehicle.motor)b.signal=0;
    driver.done=true;
    return;
  }
  if(driver.lined!==driver.path){
    driver.path=driver.lined=rideLine(driver.path,route,driver.apron);
    driver.index=0;
  }
  const at=progress(driver,p),end=driver.path.at(-1),speed=Math.max(0,b.speed);
  const remaining=Math.max(end.at-at,dist(p,end)),motor=b.vehicle.motor;
  driver.scan-=dt;
  if(driver.scan<=0){
    driver.scan=.12;
    scanBike(run,driver,at,speed);
  }
  const ease=(value,target,rate)=>value+clamp(target-value,-rate*dt,rate*dt);
  driver.shift=ease(driver.shift,driver.want,driver.want?1.7:.8);
  const lateral=driver.shift-driver.bias;
  const aim=bikePoint(driver,at+clamp(1.9+speed*.5,2.2,8),lateral);
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  const bearing=q=>Math.atan2((q.x-p.x)*c-(q.z-p.z)*s,-(q.x-p.x)*s-(q.z-p.z)*c);
  const angle=bearing(aim),bend=Math.abs(bearing(bikePoint(driver,at+5+speed*1.4,lateral)));
  const light=signalGap(route,{x:p.x,z:p.z,yaw:p.yaw,vehicle:b.vehicle,datClock:car.datClock});
  const gap=Math.min(light,driver.gap===Infinity?Infinity:driver.gap-2.1);
  const cruise=motor?Math.min(b.vehicle.limit,11,(car.roadLimit||50)/3.6-.4):b.stamina<18?4:5.8;
  let target=Math.min(cruise/(1+2.1*bend),Math.sqrt(Math.max(0,2.6*(remaining-1.2))),Math.sqrt(Math.max(0,3*gap)));
  if(input.weather==='rain'||input.weather==='snow')target*=.8;
  if(Math.abs(angle)>1.1)target=Math.min(target,1.5);
  if(remaining<2.2)driver.arrived=true;
  if(motor&&!b.energy)driver.stop=true;
  if(driver.routeBlocked)target=0;
  // Turning authority shrinks with speed in the bicycle model.
  const grip=['rain','snow'].includes(input.weather)?.68:1;
  const limit=Math.atan(b.vehicle.wheelbase*4.7*grip/Math.max(8,speed**2));
  const steer=Math.atan(2*b.vehicle.wheelbase*Math.sin(angle)/Math.max(2,dist(aim,p)));
  const turn=Math.abs(angle)>1.6?Math.sign(angle):clamp(steer/limit,-1,1);
  // Back out when the wheel is pinned against something the scan let through.
  driver.stuck=target>.8&&speed<.15&&!driver.back?driver.stuck+dt:0;
  // Do not wait forever beside something that never moves.
  driver.halt=speed<.1&&!driver.back&&gap<.6&&light>1&&!driver.routeBlocked&&!driver.arrived?driver.halt+dt:0;
  // Each repeated contact at the same spot moves the line towards the centre.
  if(driver.stuck>1.1||driver.halt>(car.roads?.obstacles?.length?24:7)){
    driver.tries=driver.contactAt&&dist(driver.contactAt,p)<14?driver.tries+1:1;
    driver.bias=[0,.8,1.8,-.7][driver.tries%4];
    driver.contactAt={x:p.x,z:p.z};
    driver.back=1.3+driver.tries%3*.7;
    driver.stuck=driver.halt=0;
  }
  if(driver.contactAt&&dist(driver.contactAt,p)>16){driver.contactAt=null;driver.bias=0}
  driver.back=Math.max(0,driver.back-dt);
  const waiting=!driver.arrived&&!driver.stop&&target<.35&&(gap<.6||driver.routeBlocked);
  const notice=driver.routeBlocked?'Tự lái · Chờ mở đường':light<=gap+.01?'Tự lái · Chờ đèn xanh':'Tự lái · Chờ đường trống';
  if(waiting)car.notice=notice;
  else if(driver.waiting&&car.notice===driver.waiting)car.notice='';
  driver.waiting=waiting?notice:null;
  driver.indicator=bend>.55||Math.abs(driver.want-driver.shift)>.5?
    Math.sign(bend>.55?bearing(bikePoint(driver,at+5+speed*1.4,lateral)):driver.want-driver.shift):0;
  if(motor)b.signal=driver.indicator;
  if(driver.arrived||driver.stop){
    Object.assign(input,{throttle:false,bothBrakes:true,left:0,right:0});
    if(speed<.1){
      if(motor)b.signal=0;
      driver.done=true;
      car.notice=driver.arrived?'Đã tới điểm GPS':'Tự lái đã dừng · Hết năng lượng';
    }
    return;
  }
  // Turn a stopped bike on the spot when there is no room to steer or reverse.
  if((driver.stuck>.3||driver.back&&speed<.05)&&Math.abs(angle)>.2){
    const yaw=p.yaw-Math.sign(angle)*Math.min(Math.abs(angle),1.2*dt);
    const box=bikeBox({x:p.x,z:p.z,yaw},b.vehicle,0);
    if(clearForPlayer(route,car,p,false,box)){
      p.yaw=p.facing=yaw;
      p.footprint=box;
      if(!driver.back)driver.stuck=Math.min(driver.stuck,.9);
    }
  }
  if(driver.back){
    Object.assign(input,{throttle:false,pushBack:true,left:0,right:0});
    return;
  }
  if(b.vehicle.ratios)b.gear=speed<5.5?1:speed<9.5?2:speed<14?3:4;
  Object.assign(input,{left:Math.max(0,-turn),right:Math.max(0,turn),
    throttle:speed<target-.1,bothBrakes:speed>target+.7||target<.2});
}
