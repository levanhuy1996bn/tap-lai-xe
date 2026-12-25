import {WORLD_STEP,frontierBiome} from '../dat-frontier.js';
import {patrolRoad} from './expressway.js';
import {blockedHorn,blockPriority,crossingLimit} from './traffic-decisions.js';
import { datPoint, datRandom } from '../dat-geometry.js';
import {datHour} from '../dat-clock.js';
import {lakeLanes,lakeTrafficCount} from './lake-life.js';
import { DAT_CARS, ambulance } from '../dat-vehicle-types.js';
import { carFootprint, rectangleFootprint, overlapsFootprint, moveTowards, blockingFootprintContact } from '../driving.js';
import { advanceTrafficRecoil } from '../dat-impact.js';
import { locationOnPath, pathPoint } from '../exam-layout.js';

// Traverse each complete grid cell clockwise. The turn starts and ends
// on the offset lane, not at the centre of the junction.
export function blockLane(roads) {
  const points = [];
  const append = ({x,z}) => {
    const prev = points.at(-1);
    const step = prev ? Math.hypot(prev.x-x,prev.z-z) : 0;
    if (!prev || step>.0001) points.push({x,z,at:(prev?.at ?? 0)+step});
  };
  for (let i=0;i<4;i++) {
    const road=roads[i], reverse=i>=2;
    const lane = s=>datPoint(road,reverse ? road.length-s : s,reverse ? -1.55 : 1.55);
    const end=lane(road.length-7);
    const next=roads[(i+1)%4];
    const start=i===1 || i===2 ? datPoint(next,next.length-7,-1.55) : datPoint(next,7,1.55);
    append(lane(7));
    for(let s=11;s<road.length-7;s+=4) append(lane(s));
    append(end);
    const control={x:i%2 ? end.x : start.x,z:i%2 ? start.z : end.z};
    for(let k=1;k<=12;k++) {
      const t=k/12, r=1-t;
      append({x:end.x*r*r+2*control.x*r*t+start.x*t*t,z:end.z*r*r+2*control.z*r*t+start.z*t*t});
    }
  }
  return {points,length:points.at(-1).at};
}

const fleet=DAT_CARS.filter(v=>!v.existing && v.wheelbase<3);
// Generate a pair of right-hand lanes once per corridor. The rounded ends
// turn inside the paved apron. Retain existing drivers across streaming cells.
const lanes=new WeakMap();
function corridorLane(edge){
  if(lanes.has(edge))return lanes.get(edge);
  const points=[],turns=[];
  function append(p){
    const last=points.at(-1);
    const d=last?Math.hypot(last.x-p.x,last.z-p.z):0;
    if(!last||d>.001)points.push({x:p.x,z:p.z,at:(last?.at??0)+d});
  }
  for(const dir of [1,-1]){
    for(const p of dir===1?edge.points:[...edge.points].reverse()){
      if(p.at>9&&p.at<edge.length-9)append(datPoint(edge,p.at,dir*2.1));
    }
    for(let j=0;j<=12;j++){
      const a=j*Math.PI/12,d=9-2.1*Math.sin(a);
      append(datPoint(edge,dir>0?edge.length-d:d,dir*2.1*Math.cos(a)));
      if(j===0)turns.push(points.at(-1));
    }
  }
  append(points[0]);
  const lane={points,turns,length:points.at(-1).at};
  lanes.set(edge,lane);
  return lane;
}

export function blockCars(route, previous=[]) {
  if (!route.frontier) return [];
  const edges=new Map(route.sideRoads.filter(r=>r.worldId).map(r=>[r.worldId,r]));
  const known=new Map(previous.map(b=>[b.id,b]));
  const cars=[];
  if(route.frontier.national){
    const centre={x:route.frontier.i*WORLD_STEP,z:route.frontier.j*WORLD_STEP};
    for(const edge of route.national){
      if(edge.rest||edge.worldId.endsWith('/bypass')||edge.length<650||!edge.points.some(p=>Math.hypot(p.x-centre.x,p.z-centre.z)<640))continue;
      const road=corridorLane(edge),n=Math.ceil(road.length/320);
      for(let i=0;i<n;i++){
        const id=edge.worldId+'#'+i;
        const bot=known.get(id)??{id,national:true,road,at:(i+.37)*road.length/n,speed:0,travel:0,visible:false,
          vehicle:fleet[i%fleet.length],direction:1,cruising:9+i%3};
        cars.push(bot);
      }
    }
    return cars;
  }
  for (const [key,top] of edges) {
    if (!/^-?\d+\/-?\d+\/x$/.test(key)) continue;
    const [i,j]=key.split('/').map(Number);
    const roads=[top,edges.get(`${i+1}/${j}/z`),edges.get(`${i}/${j+1}/x`),edges.get(`${i}/${j}/z`)];
    if (!roads.every(Boolean)) continue;
    // Streets around town centres carry several vehicles, countryside lanes one.
    const biome=frontierBiome(route.seed,(i+.5)*WORLD_STEP,(j+.5)*WORLD_STEP,route.regions);
    const count=biome==='city'?4:biome==='industry'?3:biome==='plains'||biome==='coast'?2:1;
    let road=known.get(key)?.road;
    for(let k=0;k<count;k++){
      const id=k?key+'#'+k:key;
      if(known.has(id)){cars.push(known.get(id));continue}
      road??=blockLane(roads);
      const random=datRandom(route.seed+'/block/'+id);
      const start=k?((known.get(key)??cars.find(c=>c.id===key)).at/road.length+k/count+.08*random())%1:random();
      cars.push({id,road,at:start*road.length,speed:0,travel:0,visible:false,
        vehicle:fleet[Math.floor(random()*fleet.length)],direction:1,cruising:7+random()*3});
    }
  }
  const {i,j}=route.frontier;
  if(route.expressway&&i>=-2&&i<=0&&j>=1&&j<=3){
    const id='sen-patrol';
    cars.push(known.get(id)??{id,patrol:true,road:patrolRoad,at:20,speed:0,travel:0,visible:false,
      vehicle:{...DAT_CARS.find(v=>v.existing),paint:'#f8fafc'},direction:1,cruising:14});
  }
  if(route.district && i>=-2 && i<=0 && j>=0 && j<=2){
    for(let rank=0;rank<12;rank++){
      const id='sen-traffic-'+rank;
      if(known.has(id)){cars.push(known.get(id));continue}
      const priority=rank===2;
      const road=lakeLanes[priority?2:rank%2];
      // Distribute the first few vehicles around both loops even at low density.
      const fraction=(.15+Math.floor(rank/2)*.382+(rank%2)*.27)%1;
      cars.push({id,road,rank,at:fraction*road.length,speed:0,travel:0,visible:false,
        vehicle:priority?ambulance:fleet[rank%fleet.length],direction:1,cruising:priority?13:8+rank%3});
    }
  }
  return cars;
}

// Brake along the curved lane, leaving room for both vehicles at rest.
export function followingLimit(bot, player, wet) {
  const { road, at } = bot;
  const decel = wet ? 2.8 : 4;
  const horizon = 10 + bot.speed * .7 + bot.speed ** 2 / (2 * decel);
  for (let d=0;d<=horizon;d+=2) {
    const sample=pathPoint(road,(at+d)%road.length);
    if (Math.hypot(player.x-sample.x,player.z-sample.z) > 2.15) continue;
    return Math.sqrt(2 * decel * Math.max(0,d-6-bot.speed*.5));
  }
  return Infinity;
}

export function advanceBlockCars(route,car,dt,quiet) {
  if (!car.blockCars?.length) return;
  const player=carFootprint(car);
  const rider=car.onFoot?.bike;
  const driver=rider?{...car.onFoot,speed:rider.speed,vehicle:rider.vehicle}:car;
  const walkers=car.onFoot ? [car.onFoot] : [];
  for(const {pose} of car.datWalkers.values()){
    if(pose)walkers.push({...pose,footprint:rectangleFootprint(pose.x,pose.z,pose.angle,.55,.55)});
  }
  for(const event of car.streetEvents??[])if(event.footprint)walkers.push(event);
  const traffic=[...car.datTraffic,...car.blockCars];
  const count=lakeTrafficCount(datHour(car),car.trafficQuality);
  for(const bot of car.blockCars) {
    // Retire surplus traffic out of sight, keeping visible collision bodies intact.
    const retire=bot.rank>=count&&(!bot.visible||Math.hypot(bot.x-car.x,bot.z-car.z)>165);
    if (car.trafficQuality==='off'||retire) {
      bot.speed=0;
      bot.visible=false;
      bot.footprint=null;
      bot.bump=bot.recoil=null;
      bot.queuedAt=null;
      continue;
    }
    if (bot.bump && (bot.bump.remaining-=dt)<=0) bot.bump=null;
    if (bot.recoil) {
      if (!advanceTrafficRecoil(route,bot,car,dt)) {
        bot.recoil=null;
        bot.at=locationOnPath(bot.road,bot).at;
      }
      continue;
    }
    if(bot.speed>.5)bot.queuedAt=null;
    else if(bot.visible&&bot.speed<.08)bot.queuedAt??=car.datClock;
    const {road,at}=bot;
    const here=pathPoint(road,at);
    // Keep distant traffic progressing without running intersection physics
    // against vehicles in unloaded cells.
    if(bot.national&&Math.hypot(here.x-car.x,here.z-car.z)>245){
      bot.visible=false;
      bot.footprint=null;
      bot.speed=bot.cruising*(quiet?.72:1);
      bot.at=(at+bot.speed*dt)%road.length;
      continue;
    }
    const ahead=pathPoint(road,(at+11)%road.length);
    const turn=Math.sin(ahead.angle-here.angle)>.28;
    const slow=quiet || car.roadWet>.25 || ['fog','rain','snow'].includes(car.drivingWeather);
    const near=Math.hypot(here.x-car.x,here.z-car.z)<38;
    if (!bot.visible && Math.hypot(here.x-car.x,here.z-car.z)<24) continue;
    let limit=near ? followingLimit(bot,car,slow) : Infinity;
    // Give the through lane priority before entering a return bend.
    if(bot.national)for(const entry of road.turns){
      const remaining=entry.at-at;
      if(remaining>0&&remaining<45&&Math.cos(driver.yaw+here.angle+Math.PI/2)<.4&&Math.hypot(entry.x-driver.x,entry.z-driver.z)<42)
        limit=Math.min(limit,Math.sqrt(6*Math.max(0,remaining-8)));
    }
    const stoppedBehindPlayer=limit===0&&!quiet&&!car.onFoot&&Math.abs(car.speed)<.25
      &&Math.cos(car.yaw-bot.yaw)>.75&&!turn&&!(bot.yieldUntil>car.datClock);
    if((!car.onFoot||rider)&&Math.abs(driver.x-here.x)<55&&Math.abs(driver.z-here.z)<55){
      limit=Math.min(limit,crossingLimit(bot,here,driver,slow));
    }
    // Only sample the curved route for nearby road users. At a conflict
    // the main road has priority, then the vehicle closer to the crossing.
    const nearby=[];
    for(const other of traffic){
      if(other===bot || !other.footprint || Math.abs(other.x-here.x)>35 || Math.abs(other.z-here.z)>35)continue;
      nearby.push(other);
      const dx=other.x-here.x, dz=other.z-here.z;
      const forward=dx*Math.cos(here.angle)+dz*Math.sin(here.angle);
      if(forward<=0)continue;
      const same=Math.cos(other.yaw+here.angle+Math.PI/2)>.7;
      const approaching=dx*Math.sin(other.yaw)+dz*Math.cos(other.yaw);
      // At perpendicular crossings reserve the exit before both noses reach
      // the collision box. Cars on the main road always have priority.
      const side=-dx*Math.sin(here.angle)+dz*Math.cos(here.angle);
      const heading=other.yaw+here.angle+Math.PI/2;
      const across=-Math.sin(heading);
      if(Math.abs(across)>.85){
        const theirs=-side/across;
        const ours=forward+theirs*Math.cos(heading);
        if(theirs>0&&ours>0&&theirs<18&&ours<18){
          if(other.road&&blockPriority(bot,other,ours,theirs))continue;
          const eta=ours/Math.max(2,bot.speed);
          const otherEta=theirs/Math.max(2,other.speed);
          if(Math.abs(eta-otherEta)<(other.vehicle?.emergency?3.5:2.2)){
            const room=ours+bot.vehicle.body.front-other.vehicle.body.halfWidth-1.4;
            limit=Math.min(limit,Math.sqrt((slow?5.6:8)*Math.max(0,room)));
          }
        }
      }else if(!same && other.road && blockPriority(bot,other,forward,approaching))continue;
      limit=Math.min(limit,followingLimit(bot,other,slow));
    }
    for(const person of walkers){
      if(Math.abs(person.x-here.x)>32 || Math.abs(person.z-here.z)>32)continue;
      nearby.push(person);
      limit=Math.min(limit,followingLimit(bot,person,slow));
    }
    // Give an approaching ambulance the inside lane before the bridge merges.
    if(bot.rank!==undefined&&!bot.vehicle.emergency&&here.z>380&&here.x< -360){
      const priority=nearby.find(o=>o.vehicle?.emergency&&o.x>here.x&&o.z>380&&o.x-here.x<26);
      if(priority&&here.x> -398)limit=Math.min(limit,3);
    }
    blockedHorn(car,bot,stoppedBehindPlayer&&!nearby.some(o=>Math.hypot(o.x-here.x,o.z-here.z)<12));
    const target=bot.yieldUntil>car.datClock ? 0 : Math.min(limit,turn ? 4 : bot.cruising*(slow ? .72 : 1));
    bot.braking=target<bot.speed-.1 || target===0;
    bot.speed=moveTowards(bot.speed,target,dt*(target>bot.speed?2:5));
    const step=bot.speed*dt;
    const next=(at+step)%road.length;
    const pose=pathPoint(road,next);
    pose.yaw=-pose.angle-Math.PI/2;
    const footprint=carFootprint({...pose,vehicle:bot.vehicle});
    const blocks=other=>bot.footprint ? blockingFootprintContact(bot.footprint,footprint,other) : overlapsFootprint(footprint,other);
    if ((car.taxiPickup?.pose&&blocks(car.taxiPickup.pose.footprint)) || (near && blocks(player)) || nearby.some(o=>blocks(o.footprint))) {
      bot.braking=true;
      if(!bot.footprint)bot.visible=false;
      bot.speed=0;
      continue;
    }
    Object.assign(bot,pose,{at:next,travel:bot.travel+step,footprint,visible:true,indicator:turn?1:0});
  }
}
