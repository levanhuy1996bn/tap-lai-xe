import {frontageSites} from './towns.js';
import {people,spot} from './household.js';
import {rainDetour} from './avatar-expression.js';
import {weekend} from './neighborhood.js';
import {lakeActivities,lakeSites} from './lake-life.js';
import {datHour} from '../dat-clock.js';
import {advanceWalkerReaction,walkerFootprint} from '../dat-impact.js';
import {carFootprint,overlapsFootprint} from '../driving.js';
import {parkPoint} from './parks.js';
import {carts,tables,cityOpen} from './city-lots.js';

const half=Math.PI/2;
export const crowdLimit={low:12,normal:28,high:40,ultra:52,off:0};

const streets=new WeakMap();
function streetSites(route){
  if(!route.exploration)return [];
  if(!streets.has(route))streets.set(route,[...(route.townSites??[]),...frontageSites(route)]);
  return streets.get(route);
}
export function activities(site,hour,weather,dayOff=false){
  const wet=weather==='rain'||weather==='snow';
  if(site.lake)return lakeActivities(site,hour,wet);
  const roles=[];
  if(site.street){
    // Shopfront pavements are busiest at opening, lunch and after work.
    if(hour<5||hour>=23)return roles;
    const out=(role,x,z,angle)=>roles.push({role,x,z,angle}),rank=site.rank??0;
    const peak=hour>=6.5&&hour<9||hour>=11&&hour<13||hour>=16&&hour<21;
    if(!wet||rank%2===0)out('commuter',0,rank%3===0?.45:-.3,0);
    if(wet)return roles;
    if(peak||rank%2===0)out('shopper',rank%2?2.6:-2.6,-.9,-half);
    if(peak&&rank%3===0){out('chat',-.8,-.95,0);out('chat',.35,-.95,Math.PI)}
    return roles;
  }
  const add=(role,x,z,angle)=>roles.push({role,x,z,angle});
  const commute=dayOff?hour>=8&&hour<11||hour>=17&&hour<20:hour>=6&&hour<9||hour>=16&&hour<19;
  if(site.kind==='station'){
    if(hour>=5&&hour<22){
      add('waiting',-1.6,0,-half*site.direction);
      if(commute&&!wet)add('waiting',1.6,0,-half*site.direction);
    }
    return roles;
  }
  if(!wet){
    if(site.type==='flats'&&commute)add('commuter',0,4,0);
    if(site.type==='mart'&&hour>=7&&hour<23)add('shopper',1.2,3.6,Math.PI);
    if((site.type==='cafe'&&hour>=11&&hour<13) || (['walk','night'].includes(site.type)&&hour>=20&&hour<23)){
      add('chat',-1,4.6,0);
      add('chat',1,4.6,Math.PI);
    }
  }
  if(site.kind==='lot'){
    // Keep the playable centre bay clear.
    if(!wet && hour>=6 && hour<21){
      add('driver',-2.5,2.86,-half);
      if(hour<9||hour>=16)add('driver',2.5,2.86,-half);
    }
    return roles;
  }
  if(!dayOff&&site.type==='school' && ((hour>=6.5&&hour<8)||(hour>=11&&hour<12)||(hour>=16&&hour<17.5))){
    for(const side of [-1,1]){
      add('waiting',side*2.5,3.35,-half);
      if(!wet)add('waiting',side*3.6,4.65,-half);
    }
  }
  if(site.type==='library'&&hour>=8&&hour<20){
    add('reader',-1.8,3.3,0);
    if(hour<12||hour>=14)add('reader',-.7,3.3,Math.PI);
  }
  if(!site.type && !wet && hour>=5 && hour<21){
    add('jog',.12,0,half);
    add('rest',-6,4,-half);
    if(hour<10||hour>=16)add('dogWalker',-1,0,half);
    if(dayOff&&hour>=8&&hour<18)add('reader',-6,-4,half);
    if(hour>=7&&hour<19){
      add('child',3,-4.5,0);
      add('child',7,-4.5,Math.PI);
    }
    if(site.court&&hour>=6)add('basketball',4,0,0);
    if(hour<9||hour>=16)add('exercise',-3,-5,-half);
  }
  if(site.type==='hospital'||(site.type==='mall'&&cityOpen('mall',hour))){
    add('waiting',-2,3.4,0);
    if(hour>=8&&hour<21)add('shopper',2,3.5,Math.PI);
  }
  if(['market','night'].includes(site.type)&&cityOpen(site.type,hour)){
    for(const side of [-1,1]){
      add('seller',side*3.25,-2,side>0?Math.PI:0);
      if(dayOff&&site.type==='market'&&hour>=6&&hour<12&&!wet)
        add('shopper',side*2.35,2,side>0?0:Math.PI);
      if(hour<12||hour>=15)add('shopper',side*2.35,-1.65,side>0?0:Math.PI);
      add('seller',side*3.25,2,side>0?Math.PI:0);
    }
  }
  if(site.type==='walk'&&hour>=15&&hour<23&&!wet){
    for(const [x,z] of carts){
      add('vendor',x,z-1.06,half);
      add('shopper',x,z+1.16,-half);
    }
    add('stroll',0,0,half);
  }
  if(site.type==='cafe'&&hour>=6&&hour<22){
    for(const [x,z] of tables){
      add('coffee',x-1,z,0);
      if(x>0&&(hour<11||hour>=15))add('coffee',x+1,z,Math.PI); // Leave the inside stool for the player.
    }
  }
  return roles;
}

function location(site,job,clock){
  if(site.lake && (job.role==='jog'||job.role==='commuter')){
    const run=job.role==='jog',duration=run?7:10;
    const u=clock%(2*duration),leg=u%duration;
    const progress=Math.min(1,leg/(duration-.6));
    const sign=u<duration?1:-1;
    const x=sign*(progress*2-1)*(run?8:5);
    const turn=Math.max(0,(leg-duration+.6)/.6);
    return {x:site.x+x,z:site.z,angle:(sign<0?Math.PI:0)+Math.PI*turn};
  }
  if(job.role==='commuter'){
    const t=clock%22;
    return {...parkPoint(site,(Math.min(t,22-t)-5.5)*.88,job.z),angle:site.angle+(t<11?0:Math.PI)};
  }
  const running=job.role==='jog';
  const speed=running?2.6:1.13;
  const end=running?6:5;
  const leg=end*2/speed;
  const time=clock%(2*(leg+.6));
  const sign=time<leg+.6?1:-1;
  const phase=time%(leg+.6);
  const turn=Math.max(0,(phase-leg)/.6);
  const z=sign*(Math.min(leg,phase)*speed-end);
  const angle=site.angle+sign*half+Math.PI*turn;
  return {...parkPoint(site,job.x,z),angle};
}

function refresh(route,car,limit){
  const focus=car.onFoot??car;
  const hour=datHour(car),dayOff=weekend(car);
  const old=new Map(car.neighbors?.map(n=>[n.id,n]));
  const next=[];
  const radius=limit<=8?48:76;
  const distance=p=>(focus.x-p.x)**2+(focus.z-p.z)**2;
  // Preserve nearby crossings before spending a small crowd budget on distant venues.
  const priority=p=>distance(p)*(limit<=8&&p.lake&&p.type==='promenade'?.72:1);
  const sites=[...(route.district?lakeSites:[]),...streetSites(route),...(route.parks??[]),...(route.cityLots??[]),...(route.places??[]).filter(p=>p.kind==='lot'||p.kind==='station')].filter(p=>distance(p)<radius**2)
    .sort((a,b)=>priority(a)-priority(b));
  const profile=car.residentContext;
  if(profile){
    const now=Date.now();
    for(const resident of people){
      if(next.length>=limit)break;
      if(profile.passenger===resident.id)continue;
      const pose=spot(route,profile,resident.id,now);
      if(!pose||distance(pose)>=radius**2||occupied(car,pose))continue;
      const id='resident/'+resident.id,prior=old.get(id);
      if(prior&&prior.pose.x===pose.x&&prior.pose.z===pose.z&&prior.pose.angle===pose.angle){next.push(prior);continue}
      next.push({id,resident,site:pose,job:{role:resident.id%2?'chat':'waiting'},style:resident.id+40,pose,
        mobile:false,distance:0,clock:car.datClock,person:{cross:false},ground:route.heightAt(pose.x,pose.z)+.04});
    }
  }
  for(const site of sites){
    const jobs=activities(site,hour,car.drivingWeather,dayOff);
    for(const job of jobs){
      if(next.length>=limit)break;
      const id=[site.id,job.role,job.x,job.z].join('/');
      const prior=old.get(id);
      if(prior&&prior.site===site){next.push(prior);continue}
      const style=Math.abs(Math.floor(site.x*13+site.z*3+job.x*7+job.z));
      const clock=car.datClock+style%13;
      const mobile=job.role==='commuter'||job.role==='jog'||job.role==='stroll'||job.role==='dogWalker';
      const pose=mobile?location(site,job,clock):{...parkPoint(site,job.x,job.z),angle:site.angle+job.angle};
      if(occupied(car,pose))continue;
      next.push({id,site,job,style,clock,mobile,pose,distance:0,person:{cross:false},
        ground:route.heightAt(site.x,site.z)+(site.lake ? (site.type==='garden'?.1:.15) : site.type ? .04:.05)});
    }
  }
  car.neighbors=next;
}

function occupied(car,pose){
  const foot=car.onFoot;
  const seat=foot?.activity?.seat;
  if(seat&&Math.hypot(seat.x-pose.x,seat.z-pose.z)<.72)return true;
  if(foot&&Math.hypot(foot.x-pose.x,foot.z-pose.z)<.72)return true;
  return !car.careerCycle&&Math.abs(car.x-pose.x)<12&&Math.abs(car.z-pose.z)<12&&
    overlapsFootprint(carFootprint(car),walkerFootprint(pose));
}

export function advanceNeighbors(route,car,dt,online){
  const limit=online?0:crowdLimit[car.trafficQuality]??16;
  if(!limit||!route.district&&!route.townSites?.length&&!route.parks?.length&&!route.cityLots?.length&&!route.places?.length){
    if(car.neighbors?.length)car.neighbors=[];
    car.nextNeighbors=0;
    return;
  }
  if(!car.nextNeighbors||car.datClock>=car.nextNeighbors||car.neighborSites!==route.parks){
    refresh(route,car,limit);
    car.nextNeighbors=car.datClock+.5;
    car.neighborSites=route.parks;
  }
  for(const n of car.neighbors){
    if(n.reaction){
      advanceWalkerReaction(route,car,n,car.datTraffic,dt,()=>null);
      continue;
    }
    if(!n.mobile)continue;
    const pose=location(n.site,n.job,n.clock+dt);
    n.moving=false;
    if(n.site.type==='promenade'){
      const offset=rainDetour(pose.x-n.site.x,car.drivingWeather==='rain');
      n.detour=(n.detour??0)+(offset-(n.detour??0))*(1-Math.exp(-dt*12));
      pose.z+=n.detour;
    }
    avoidBystanders(n,pose,car.neighbors);
    if(occupied(car,pose))continue;
    const step=Math.hypot(n.pose.x-pose.x,n.pose.z-pose.z);
    n.distance+=step;
    n.moving=step>1e-6;
    n.pose=pose;
    n.clock+=dt;
  }
}

// Use the route axis, independent of the direction of travel on the return leg.
export function avoidBystanders(n,pose,neighbors){
  const alongX=n.job.role==='commuter'||(n.site.lake&&n.job.role==='jog');
  const axis=(alongX&&n.site.lake?0:n.site.angle)+(alongX?0:half);
  const c=Math.cos(axis),s=Math.sin(axis);
  let shift=0;
  for(const other of neighbors){
    if(other===n||other.mobile)continue;
    const x=pose.x-other.pose.x,z=pose.z-other.pose.z;
    const lateral=z*c-x*s,forward=Math.abs(x*c+z*s);
    if(forward>=1.7||Math.abs(lateral)>=.7)continue;
    const u=Math.min(1,(1.7-forward)/1.1);
    const offset=(.7-Math.abs(lateral))*u*u*(3-2*u);
    if(offset>Math.abs(shift))shift=lateral<0?-offset:offset;
  }
  pose.x-=shift*s;
  pose.z+=shift*c;
}
