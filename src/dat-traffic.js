import {nearJunction,stopRows,lowerBound} from './game/traffic-index.js';
import {trailerBox} from './game/semi.js';
import {controlGap} from './game/infrastructure.js';
import {railGap,trainState} from './game/railway.js';
import { queueLimit, blockedHorn, signalPass, mergeSpace, priorityNearby, crossingSpeed, approachingCrosswalk, signalReady, motorcycleOffset, crossesLane, passingDistance, queueSpeed, mergeClear, followingSpeed, exitBlocked } from './game/traffic-decisions.js';
import { passengerGap, rushLevel, transitKind } from './game/street-life.js';
import { blockingFootprintContact, carFootprint, moveTowards, overlapsFootprint, rectangleFootprint } from './driving.js';
import { locationOnPath, pathPoint, path } from './exam-layout.js';
import { datPoint, DAT_TRUNK_LANES } from './dat-geometry.js';
import { datSignal, datWalker, stopLine } from './dat-streets.js';
import { datHour, quietDatTraffic } from './dat-clock.js';
import { ambulance, DAT_BICYCLES, DAT_CARS, DAT_MOTORCYCLES } from './dat-vehicle-types.js';
import { DAT_TRUNK_HALF_WIDTH, datHighway, datRoadWidth, datTrunkAt } from './dat.js';
import { advanceWalkerReaction, advanceCrashedTraffic, advanceTrafficRecoil } from './dat-impact.js';
const SPAWN_GAP = 9;
const SPAWN_BUFFER = 18;
const PED_WIDTH = .48;
const TRAFFIC_ORDER = [DAT_CARS, DAT_MOTORCYCLES, DAT_CARS, DAT_BICYCLES, DAT_CARS, DAT_MOTORCYCLES, DAT_CARS, DAT_BICYCLES];
const DELIVERY_TRAFFIC = [DAT_CARS, DAT_MOTORCYCLES];
const heavyTraffic = vehicle => transitKind(vehicle)==='station' || vehicle.id==='dat-tipper';
const laneOffset = vehicle => vehicle.kind === 'bicycle' ? 2.62 : vehicle.kind === 'motorcycle' ? 2.28 : 1.8;

function takeVehicle(deck, random, decks) {
  if (!decks.get(deck)?.length) {
    const options = [...deck];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    decks.set(deck, options);
  }
  return decks.get(deck).pop();
}

function trafficLane(route, { vehicle, outerLane }, at) {
  const width = datRoadWidth(route, at);
  const base = laneOffset(vehicle) + (route.exploration || route.continuous ? .6 : 0);
  const widening = datTrunkAt(route, at) || datTrunkAt(route, at + 60);
  const factor = widening ? Math.max(0, Math.min(1, (width - 4.55) / (DAT_TRUNK_HALF_WIDTH - 4.55))) : 0;
  const fullWidthLane = vehicle.kind === 'car' ? DAT_TRUNK_LANES.carCentres[Number(Boolean(outerLane))]
    : DAT_TRUNK_LANES.motorcycleCentre;
  return Math.min(base + (fullWidthLane - base) * factor, width - vehicle.body.halfWidth - .15);
}

function trafficPose(route, bot, at, laneShift = bot.laneShift ?? 0) {
  const road = route.trafficRoad ?? route.main;
  const offset = trafficLane(route, bot, at) + laneShift;
  const { x, z, angle } = datPoint(road, at, bot.direction * offset);
  const pose = { x, z, yaw: -angle - bot.direction * Math.PI / 2,
    visible: bot.active && at > 2 && at < road.length - 2 };
  return { ...pose, footprint: pose.visible ? carFootprint({ ...pose, vehicle: bot.vehicle }) : null };
}

export function datTrafficPlan(route, random) {
  const length = (route.trafficRoad ?? route.main).length;
  const laneCount = route.delivery ? 3 : Math.max(4, Math.ceil(length / 98));
  const order = route.delivery ? DELIVERY_TRAFFIC : TRAFFIC_ORDER;
  const decks = new Map();
  const plan = [-1, 1].flatMap((direction, lane) => Array.from({ length: laneCount }, (_, index) => {
    const vehicle = takeVehicle(order[(index + lane * (route.delivery ? 1 : 2)) % order.length], random, decks);
    const riding = vehicle.kind === 'bicycle';
    const heavy = heavyTraffic(vehicle);
    const cruising = (riding ? 4.2 : heavy ? 8.8 : vehicle.kind === 'motorcycle' ? 8 : 10.4)
      + random() * (riding ? 1.7 : 3.3);
    return {
      at: 22 + (index + .16 + random() * .3) * (length - 46) / laneCount,
      direction, vehicle, speed: cruising * .81, cruising, outerLane: Boolean(transitKind(vehicle)) || index % 4 === 0,
      densityRank: ((index*37+lane*19)%100)/100,
      dayOnly: (index + lane) % 3 !== 0,
    };
  }));
  // Town centres carry about twice the through traffic of the open road. Keep
  // the original plan first so saved windows retain their vehicles.
  for (const sector of route.exploration && !route.trafficRoad ? route.sectors ?? [] : []) {
    if (sector.route.biome !== 'city') continue;
    const count = Math.floor(sector.route.main.length / 90);
    for (const direction of [-1, 1]) for (let i = 0; i < count; i++) {
      const at = sector.at + (i + .55 + random() * .25) * sector.route.main.length / count;
      if (at < 22 || at > length - 22 || plan.some(o => o.direction === direction && Math.abs(o.at - at) < SPAWN_GAP + 4)) continue;
      const vehicle = takeVehicle(i % 3 === 1 ? DAT_CARS : DAT_MOTORCYCLES, random, decks);
      const cruising = (heavyTraffic(vehicle) ? 8.8 : vehicle.kind === 'motorcycle' ? 8 : 10.4) + random() * 3;
      plan.push({ at, direction, vehicle, speed: cruising * .81, cruising, outerLane: Boolean(transitKind(vehicle)),
        densityRank: .3 + .65 * ((i * 41 + (direction + 1) * 23) % 100) / 100, dayOnly: i % 2 === 0 });
    }
  }
  return plan;
}

export function newDatTraffic(route, progress, quiet) {
  const responder=route.exploration && route.trafficPlan.find(b=>b.vehicle.id==='dat-van'&&Math.abs(b.at-progress)>14);
  const patrol=route.exploration&&route.trafficPlan.find(b=>b.vehicle.kind==='car'&&b!==responder&&
    !heavyTraffic(b.vehicle)&&Math.abs(b.at-progress)>14&&b.vehicle.existing);
  return route.trafficPlan.filter(bot => Math.abs(bot.at - progress) > 14).map(spec => {
    const bot = { ...spec, travel: 0, active: !quiet || !spec.dayOnly };
    if(spec===patrol)Object.assign(bot,{vehicle:{...spec.vehicle,paint:"#f6f8fb",roof:"#f6f8fb"},patrol:true,dayOnly:false,densityRank:0,active:true});
    if(spec===responder)Object.assign(bot,{vehicle:ambulance,outerLane:false,dayOnly:false,active:true,densityRank:0,cruising:15});
    Object.assign(bot, trafficPose(route, bot, bot.at));
    return bot;
  });
}

export function datWalkers(route) {
  return new Map([...route.junctions, ...(route.villageWalking ?? [])].flatMap(junction => junction.people.map(person => [
    person, { junction, person, clock: 0, crossing: null, pose: null, distance: 0, moving: false },
  ])));
}

function moveWalker(walker, pose) {
  const previous = walker.pose;
  const distance = previous ? Math.hypot(pose.x - previous.x, pose.z - previous.z) : 0;
  walker.pose = pose;
  walker.distance += distance;
  walker.moving = distance > .0005;
}

function occupiedByVehicle(car, cars, pose) {
  const area = rectangleFootprint(pose.x, pose.z, pose.angle, PED_WIDTH, PED_WIDTH);
  return occupiedArea(car,cars,area);
}

function occupiedArea(car,cars,area){
  return (car.onFoot?.footprint && overlapsFootprint(area,car.onFoot.footprint)) || overlapsFootprint(area, carFootprint(car)) || cars.some(bot => Math.abs(bot.x-area.x)<18 && Math.abs(bot.z-area.z)<18 && (
    (bot.footprint && overlapsFootprint(area, bot.footprint)) ||
    (bot.crash?.riderFootprint && overlapsFootprint(area, bot.crash.riderFootprint))));
}

function advanceWalkers(route, car, dt, quiet) {
  const vehicles = car.blockCars?.length ? car.datTraffic.concat(car.blockCars) : car.datTraffic;
  const frameStep = dt, focus = car.onFoot ?? car;
  for (const walker of car.datWalkers.values()) {
    const { junction, person } = walker;
    dt = frameStep;
    // Out of sight, ten steps a second are enough to keep a crossing going.
    const place = walker.pose ?? person.path?.points[0];
    if (route.exploration && !walker.reaction && place && Math.abs(place.x - focus.x) + Math.abs(place.z - focus.z) > 330) {
      walker.lag = (walker.lag ?? 0) + frameStep;
      if (walker.lag < FAR_STEP) continue;
      dt = Math.min(walker.lag, .15);
    }
    walker.lag = 0;
    walker.moving = false;
    if (walker.reaction) {
      advanceWalkerReaction(route, car, walker, vehicles, dt, ahead => {
        if (!person.path) return null;
        if (!person.cross) return datWalker(junction, person, walker.clock + ahead/1.13);
        const at = walker.crossing * 1.55 + ahead;
        return at < person.path.length ? pathPoint(person.path, at) : null;
      });
      continue;
    }
    if (!person.path) continue;
    const dayOnly = person.cross ? person.delay > 0 : person.side < 0;
    const close = walker.pose && Math.hypot(walker.pose.x - car.x, walker.pose.z - car.z) < 14;
    if (quiet && dayOnly && walker.crossing === null && !close) {
      walker.pose = null;
      continue;
    }
    const signal = datSignal(junction, car.datClock);
    if (person.cross) {
      if (walker.crossing === null) {
        if (signal.phase < 14 + person.delay || signal.phase >= 15.9 + person.delay) continue;
        if (signal.main !== 'red' || signal.side !== 'red') continue;
        const start=pathPoint(person.path,0),end=pathPoint(person.path,person.path.length);
        const wet=car.roadWet>.25||['rain','snow'].includes(car.drivingWeather);
        const bike=car.onFoot?.bike;
        const approach=bike?{...car.onFoot,speed:bike.speed,vehicle:bike.vehicle}:car;
        if(approachingCrosswalk(approach,start,end,wet)||
          vehicles.some(v=>v.visible&&approachingCrosswalk(v,start,end,wet)))continue;
        // Cover the whole zebra, including narrow vehicles between samples.
        const dx=end.x-start.x,dz=end.z-start.z;
        const strip=rectangleFootprint((start.x+end.x)/2,(start.z+end.z)/2,
          Math.atan2(dz,dx),Math.hypot(dx,dz)+PED_WIDTH,PED_WIDTH);
        if(occupiedArea(car,vehicles,strip))continue;
        walker.crossing = 0;
      }
      // Once committed, finish crossing even after a delay on the zebra.
      const next = walker.crossing + dt;
      const duration = person.path.length / 1.55;
      if (next >= duration) {
        walker.pose = null;
        walker.crossing = null;
        continue;
      }
      const pose = pathPoint(person.path, next * 1.55);
      if (!occupiedByVehicle(car, vehicles, pose)) {
        moveWalker(walker, pose);
        walker.crossing = next;
      }
    } else {
      const next = walker.clock + dt;
      const pose = datWalker(junction, person, next, signal.phase);
      if (pose && !occupiedByVehicle(car, vehicles, pose)) {
        moveWalker(walker, pose);
        walker.clock = next;
      }
    }
  }
}

function passingLane(route, road, bot, leader, car, playerAt, lateral, cars, walkers) {
  const { at, direction, vehicle } = bot;
  if (vehicle.kind !== 'car' || route.delivery) return null;
  const remaining = bot.passing && cars.includes(bot.passing) && bot.passing.active ? bot.passing : null;
  const leaderGap = leader ? (leader.at - at) * direction : Infinity;
  const halfLength = -vehicle.body.front;
  const roomToReturn = remaining && (remaining.at - at) * direction < -vehicle.body.rear - 7;
  if (roomToReturn) return null;
  const accident=leader?.crash?.age>1.5;
  const start = (!bot.inQueue||accident) && !remaining && !transitKind(vehicle) && !['snow','fog'].includes(car.drivingWeather)
    && !datTrunkAt(route, at) && leader && (accident || ['bicycle', 'motorcycle'].includes(leader.vehicle.kind)
      || (leader.vehicle.kind==='car' && leader.speed>1 && (leader.cruising+4<bot.cruising || bot.slowFor>3)))
    && leaderGap > halfLength + (accident?0:2) && leaderGap < 28 && leader.speed + 3 < bot.cruising
    && (accident||bot.speed > 2) && car.datClock >= (bot.yieldUntil ?? 0);
  if (!remaining && !start) return null;

  const target = remaining ?? leader;
  const horizon = remaining ? (target.vehicle.kind==='car'?135:90)
    : passingDistance(bot,target,car.drivingWeather==='rain');
  if(!remaining&&(horizon>210||(!accident&&target.braking)||walkers.some(w=>{
    const ahead=(w.at-at)*direction;
    return ahead>-5&&ahead<horizon;
  })))return null;
  const startAngle = pathPoint(road, at).angle;
  const straight = [0, horizon*.2, horizon*.4, horizon*.6, horizon*.8, horizon].every(distance => {
    const station = at + direction * distance;
    if (station < 6 || station > road.length - 6 || datRoadWidth(route, station) < 3.6
      || datHighway(route, station, 0) || datTrunkAt(route, station)) return false;
    const section = route.sectorAt?.(station);
    if (section?.route.id === 'bui-xa' && station - section.at < 175) return false;
    return Math.cos(pathPoint(road, station).angle - startAngle) > .982;
  });
  const ahead = station => (station - at) * direction;
  const occupied = cars.some(other => other !== bot && other.active && (
    other.direction !== direction
      ? ahead(other.at) > -8 && ahead(other.at) < horizon + Math.max(20, other.speed * 6)
      : (other.passing || ahead(other.at) > leaderGap && ahead(other.at) < leaderGap + 23)
        && ahead(other.at) > -14 && ahead(other.at) < horizon
  ));
  const playerSpeed = car.speed*Math.cos(car.yaw-bot.yaw);
  const playerNear = Math.abs(lateral) < datRoadWidth(route, playerAt) + 2
    && ahead(playerAt) > -16-Math.max(0,playerSpeed-bot.speed)*3 && ahead(playerAt) < horizon + Math.max(32,-playerSpeed*6);
  const junctionNear = route.junctions.some(junction => ahead(junction.at) > -14 && ahead(junction.at) < horizon + 12)
    || route.sideRoads.some(branch => [branch.at, branch.rejoins].some(station =>
      ahead(station) > -12 && ahead(station) < horizon + 10));
  const bridgeNear = (route.sectors ?? [{ route, at: 0 }]).some(sector =>
    sector.route.bridges.some(bridge => ahead(sector.at + bridge.at) > -14 && ahead(sector.at + bridge.at) < horizon + 14));
  const danger = !straight || occupied || playerNear || junctionNear || bridgeNear;
  if (danger && (!remaining || ahead(remaining.at) > halfLength + 4)) return null;
  return remaining ?? leader;
}

export function trafficDensity(biome, hour, quality) {
  if (quality === 'off') return 0;
  const rush = rushLevel(hour);
  const nightlife=biome==='city'&&hour>=20&&hour<23;
  const activity=nightlife ? .92 : !quietDatTraffic(hour) ? 1 : hour<5 ? .48 : .68;
  const base = (biome === 'city' ? .82+.18*rush : biome === 'industry' ? .67+.24*rush
    : biome === 'plains' ? .7+.12*rush : .48+.05*rush) * activity;
  const multiplier=quality==='low' ? .6 : (quality==='high'||quality==='ultra')?1.1+.1*rush:1;
  return Math.min(1,base*multiplier);
}

// Only take a through street whose endpoints actually touch the main road.
// Regional ring roads also have chainages but may run 146 m away from it.
export function accidentBypass(route,bot,fallen,events){
  const d=bot.direction;
  if(!route.exploration||route.trafficRoad||bot.vehicle.kind!=='car'||heavyTraffic(bot)||
    bot.passing||bot.laneShift||bot.vehicle.emergency||transitKind(bot.vehicle))return;
  for(const branch of route.sideRoads){
    if(!(branch.rejoins>branch.at+24&&branch.width>=3.2))continue;
    const start=d>0?branch.at:branch.rejoins,end=d>0?branch.rejoins:branch.at;
    const approach=(start-bot.at)*d;
    if(approach<6||approach>10||end+10*d<0||end+10*d>route.main.length)continue;
    if(!fallen.some(o=>o.crash.age>1.5&&(o.at-start)*d>9&&(end-o.at)*d>10))continue;
    if(events?.some(e=>e.roadIndex!=null&&route.sideRoads[e.roadIndex]===branch))continue;
    if([start,end].some(at=>nearJunction(route.junctions,at,14)||datTrunkAt(route,at)))continue;
    if(route.infrastructure?.some(s=>s.kind!=='limit'&&Math.min(Math.abs(s.at-end),Math.abs(s.at-start))<28))continue;
    const close=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)<1;
    if(!close(branch.points[0],datPoint(route.main,branch.at))||
       !close(branch.points.at(-1),datPoint(route.main,branch.rejoins)))continue;
    const exit=end+9*d,target=trafficPose(route,bot,exit,0);
    const vertices=[[bot.x,bot.z]];
    for(let at=3;at<branch.length-2;at+=3){
      const q=datPoint(branch,d>0?at:branch.length-at,d*1.52);
      vertices.push([q.x,q.z]);
    }
    vertices.push([target.x,target.z]);
    const line=path('detour',null,vertices,{radius:4});
    const first=datPoint(line,3);
    const turn=(first.z-bot.z)*Math.sin(bot.yaw)-(first.x-bot.x)*Math.cos(bot.yaw);
    return {line,exit,from:bot.at,travel:0,turn:Math.sign(turn),wait:.7};
  }
}

function followBypass(route,car,bot,dt,playerBody,trailer,walkers){
  const trip=bot.detour,{line}=trip;
  bot.indicator=trip.travel<9?trip.turn:trip.travel>line.length-10?-trip.turn:0;
  trip.wait-=dt;
  const speed=moveTowards(bot.speed,trip.wait>0?0:Math.min(5,bot.cruising),dt*(trip.wait>0?5:1.6));
  const at=Math.min(line.length,trip.travel+dt*speed);
  const p=datPoint(line,at),a=datPoint(line,Math.max(0,at-1)),b=datPoint(line,Math.min(line.length,at+1));
  p.yaw=-Math.atan2(b.z-a.z,b.x-a.x)-Math.PI/2;
  if(at===line.length)p.yaw=trafficPose(route,bot,trip.exit,0).yaw;
  const body=carFootprint({...p,vehicle:bot.vehicle});
  const hits=f=>f&&blockingFootprintContact(bot.footprint,body,f);
  const blocked=o=>o!==bot&&Math.abs(o.x-p.x)<12&&Math.abs(o.z-p.z)<12&&(hits(o.footprint)||hits(o.crash?.riderFootprint));
  if(hits(playerBody)||hits(trailer)||hits(car.onFoot?.footprint)||hits(car.taxiPickup?.pose?.footprint)||
     car.datTraffic.some(blocked)||car.blockCars?.some(blocked)||route.objects.some(blocked)||
     car.streetEvents?.some(blocked)||car.roads?.obstacles.some(blocked)||car.rail?.obstacles.some(blocked)||
     walkers.some(w=>hits(rectangleFootprint(w.pose.x,w.pose.z,0,PED_WIDTH,PED_WIDTH)))){
    bot.speed=0;bot.braking=true;return;
  }
  bot.travel+=at-trip.travel;
  trip.travel=at;
  Object.assign(bot,{x:p.x,z:p.z,yaw:p.yaw,speed,braking:speed<bot.speed,footprint:body,
    at:trip.from+(trip.exit-trip.from)*at/line.length});
  if(at===line.length){bot.detour=null;bot.indicator=0}
}

// A crossing walker moves a few metres at most, so search only that stretch
// of a long corridor after the first lookup.
function walkerStation(road, walker) {
  if (walker.road !== road) {
    walker.road = road;
    walker.station = locationOnPath(road, walker.pose).at;
  } else if (walker.stationPose !== walker.pose) {
    const found = locationOnPath(road, walker.pose, walker.station);
    walker.station = Number.isFinite(found.distance) ? found.at : locationOnPath(road, walker.pose).at;
  }
  walker.stationPose = walker.pose;
  return walker.station;
}

// Vehicles beyond this range are hidden by haze and streets. Advance them in
// larger, staggered steps so the visible street keeps the frame budget.
export const TRAFFIC_FULL_RANGE = 230;
const FAR_STEP = .1;

export function advanceDatTraffic(route, car, playerAt, dt) {
  const hour = datHour(car);
  const quiet = quietDatTraffic(hour);
  advanceWalkers(route, car, dt, quiet);
  const cars = car.datTraffic;
  if (!cars.length) return;
  if (car.trafficQuality === 'off') {
    for (const bot of cars) {
      bot.visible = false;
      bot.detour = bot.footprint = bot.crash = bot.recoil = bot.passing = null;
      bot.passTarget=bot.blockedSince=bot.slowLeader=null;
      bot.queueLoad=bot.slowFor=0;
      bot.waitingForSpace=false;
      bot.restartAt=0;
      bot.suspended = true;
    }
    return;
  }
  const road = route.trafficRoad ?? route.main;
  if (route.trafficRoad) playerAt = locationOnPath(road, car).at;
  const lane = datPoint(road, playerAt);
  const lateral = -(car.x - lane.x) * Math.sin(lane.angle) + (car.z - lane.z) * Math.cos(lane.angle);
  const length = road.length;
  const playerBody = carFootprint(car);
  const trailer=car.semi&&trailerBox(car.semi);
  const rail=route.railway?.length?trainState(car):null;
  const responders=cars.filter(o=>o.vehicle.emergency);
  const fallen = cars.filter(bot => bot.crash);
  // The parked car stays behind when the player rides or walks away.
  const focus = car.onFoot ?? car;
  const focusAt = car.onFoot ? locationOnPath(road, car.onFoot).at : playerAt;
  const pedestrianStations = [...car.datWalkers.values()].filter(walker => walker.pose && walker.person.cross &&
    (!route.exploration || Math.abs(walker.pose.x - focus.x) + Math.abs(walker.pose.z - focus.z) < 420)).map(walker =>
    ({ at: walkerStation(road, walker), pose: walker.pose,
      ahead: walker.person.path && pathPoint(walker.person.path, Math.min(walker.person.path.length, (walker.crossing ?? 0)*1.55+1.8)) }));
  if (car.onFoot) pedestrianStations.push({at:focusAt,pose:car.onFoot});
  const frameStep = dt;
  for (const bot of cars) {
    const { direction, vehicle } = bot;
    dt = frameStep;
    if (route.exploration && Math.abs(bot.at - focusAt) > TRAFFIC_FULL_RANGE && !bot.crash && !bot.recoil && !bot.detour && !bot.bump) {
      bot.lag = (bot.lag ?? (bot.densityRank ?? 0) * FAR_STEP) + frameStep;
      if (bot.lag < FAR_STEP) continue;
      dt = Math.min(bot.lag, .15);
      bot.lag = 0;
    } else if (bot.lag) bot.lag = 0;
    if (bot.suspended) {
      bot.suspended = false;
      if (Math.abs(bot.at-playerAt)<16) bot.active = false;
    }
    const biome = route.sectorAt?.(bot.at)?.route.biome;
    const sparse = route.exploration && bot.densityRank >= trafficDensity(biome,hour,car.trafficQuality);
    const suppressed = sparse || (quiet && bot.dayOnly && !(biome==="city"&&hour>=20&&hour<23));
    if (bot.bump) {
      bot.bump.remaining -= dt;
      if (bot.bump.remaining <= 0) bot.bump = null;
    }
    if (bot.crash) {
      advanceCrashedTraffic(route, bot, car, dt);
      continue;
    }
    if (bot.recoil) {
      const sliding = advanceTrafficRecoil(route, bot, car, dt);
      bot.at = locationOnPath(road, bot).at;
      const center = datPoint(road, bot.at);
      bot.laneShift = direction * (-(bot.x - center.x) * Math.sin(center.angle)
        + (bot.z - center.z) * Math.cos(center.angle)) - trafficLane(route, bot, bot.at);
      bot.passing = null;
      if (!sliding) bot.recoil = null;
      continue;
    }
    if(bot.active&&bot.visible&&fallen.length&&!bot.detour){
      bot.detour=accidentBypass(route,bot,fallen,car.streetEvents);
    }
    if(bot.detour){
      followBypass(route,car,bot,dt,playerBody,trailer,pedestrianStations);
      continue;
    }
    if (suppressed && Math.abs(bot.at - playerAt) > 185) {
      bot.active = false;
      bot.visible = false;
      bot.footprint = null;
    }
    if (!bot.active && suppressed) continue;
    if (!bot.active && bot.at >= 0 && bot.at <= length && Math.abs(bot.at-playerAt)>185 &&
      !cars.some(o => o.active && o.direction === direction && Math.abs(o.at-bot.at)<SPAWN_GAP)) {
      bot.active = true;
      bot.speed = 0;
    }

    const entry = direction === 1 ? -SPAWN_BUFFER : length + SPAWN_BUFFER;
    const exiting = direction === 1 ? bot.at > length + SPAWN_BUFFER : bot.at < -SPAWN_BUFFER;
    if (!bot.active || exiting) {
      if (suppressed) {
        bot.active = false;
        bot.visible = false;
        bot.footprint = null;
        continue;
      }
      if (cars.some(other => other !== bot && other.active && other.direction === direction && Math.abs(other.at - entry) < SPAWN_GAP)) continue;
      bot.active = true;
      bot.at = entry;
      bot.lastStop = bot.boardUntil = null;
      bot.laneShift = 0;
      bot.intent=null;
      bot.passTarget=bot.blockedSince=bot.slowLeader=null;
      bot.queueLoad=bot.slowFor=0;
      bot.waitingForSpace=false;
      bot.restartAt=0;
      bot.returnOuter = bot.bypass = null;
      bot.passing = null;
      bot.speed = 0;
    }

    const front = -vehicle.body.front;
    const railStop=Math.min(railGap(route.railway,rail,bot,front),controlGap(car,bot,front));
    const yielding=priorityNearby(bot,responders);
    const crossingNear=pedestrianStations.some(w=>(w.at-bot.at)*direction>=-3&&(w.at-bot.at)*direction<45);
    const stopGap = passengerGap(bot,route.places,car.datClock);
    const visibility = car.drivingWeather === 'fog' ? .55 : car.drivingWeather === 'snow' ? .62 : car.drivingWeather === 'rain' ? .8 : 1;
    const stalledAhead=(playerAt-bot.at)*direction;
    const parkedPlayer=Math.abs(car.speed)<.25&&stalledAhead>9&&stalledAhead<45
      &&Math.abs(lateral-direction*trafficLane(route,bot,bot.at))<1.45;
    const town = route.townSections.some(section => bot.at >= section.from && bot.at <= section.to);
    const rush=route.exploration&&(biome==='city'||town)?rushLevel(hour):0;
    const cautious=visibility<1||car.roadWet>.25;
    let intent=0;
    // On divided roads overtake only inside the same carriageway.
    if (route.exploration && vehicle.kind === 'car' && datTrunkAt(route,bot.at)
      && datTrunkAt(route,bot.at+direction*55) && !bot.passing && !bot.laneShift
      && car.datClock >= (bot.changeAfter ?? 0)
      && (parkedPlayer || Math.abs(playerAt-bot.at)>32 &&
        mergeClear((playerAt-bot.at)*direction,bot.speed,car.speed*Math.cos(car.yaw-bot.yaw),cautious))
      && !nearJunction(route.junctions,bot.at,45)) {
      const same = cars.filter(o=>o!==bot && o.active && o.direction===direction);
      let slow=null,nearest=38;
      for(const o of same){
        const ahead=(o.at-bot.at)*direction;
        if(o.vehicle.kind!=='car'||!!o.outerLane!==!!bot.outerLane||ahead<=0||ahead>=nearest)continue;
        nearest=ahead;
        slow=(o.crash?.age>1.5||ahead>7)&&o.speed+2<bot.cruising?o:null;
      }
      const pullOver = (yielding || Number.isFinite(stopGap)) && !bot.outerLane;
      const returning = bot.returnOuter && !bot.outerLane &&
        (!same.includes(bot.returnOuter) || (bot.at-bot.returnOuter.at)*direction>14);
      // Avoid weaving around a queue if the destination lane also backs up.
      const jammed = same.some(o=>!!o.outerLane!==!!bot.outerLane &&
        (o.at-bot.at)*direction>0 && (o.at-bot.at)*direction<55 && o.speed<4);
      const canPass = railStop>65 && !jammed && !yielding && !Number.isFinite(stopGap) && slow && bot.outerLane && !transitKind(vehicle)
        && visibility>=.8 && (!slow.braking||slow.crash?.age>1.5) && !crossingNear;
      const targetBusy = same.some(o=>o.vehicle.kind!=='bicycle' &&
        (!!o.outerLane!==!!bot.outerLane || o.laneShift) &&
        !mergeSpace(bot,o,(o.at-bot.at)*direction,cautious));
      if ((pullOver || canPass || returning || parkedPlayer && visibility>=.8 && !yielding && !transitKind(vehicle)) && !targetBusy && !crossingNear)intent=bot.outerLane?-1:1;
      if (signalReady(bot,intent,car.datClock,cautious)) {
        bot.intent=null;
        bot.returnOuter = canPass ? slow : null;
        const oldLane = trafficLane(route,bot,bot.at);
        bot.outerLane = !bot.outerLane;
        bot.laneShift = oldLane - trafficLane(route,bot,bot.at);
        bot.changeAfter = car.datClock+8;
      }
    }
    if(!intent)bot.intent=null;
    const desiredLane = trafficLane(route, bot, bot.at);
    let leader = null, slowCount=0;
    for (const other of cars) {
      const separation = (other.at - bot.at) * direction;
      if(!other.active||other.detour||other.direction!==direction||separation<=0||separation>65)continue;
      const offset=trafficLane(route,other,other.at)+(other.laneShift??0);
      if(Math.abs(offset-desiredLane)>vehicle.body.halfWidth+other.vehicle.body.halfWidth+.5&&!other.crash)continue;
      if(other.speed<4&&!other.crash)slowCount++;
      if(!leader||separation<(leader.at-bot.at)*direction)leader=other;
    }
    const nearest=leader?(leader.at-bot.at)*direction:Infinity;
    const flowLimit=route.exploration?queueLimit(bot,slowCount,nearest,dt):Infinity;
    const slower=route.exploration&&leader&&nearest<34&&leader.speed>1&&!leader.braking&&leader.speed+3<bot.cruising?leader:null;
    bot.slowFor=slower&&bot.slowLeader===slower?bot.slowFor+dt:0;
    bot.slowLeader=slower;
    const playerGap = (playerAt - bot.at) * direction;
    const opposing = Math.cos(car.yaw - bot.yaw) < -.45;
    const lateralClearance = vehicle.body.halfWidth + car.vehicle.body.halfWidth + .42;
    const outerEdge = vehicle.kind === 'car' && datTrunkAt(route, bot.at)
      ? DAT_TRUNK_LANES.motorcycleDivider : datRoadWidth(route, bot.at);
    const shoulderRoom = Math.max(0, outerEdge - desiredLane - vehicle.body.halfWidth - .27);
    const alongside = playerGap > -6 && playerGap < 19;
    const laneConflict = Math.abs(lateral - direction * desiredLane) < lateralClearance;
    const candidate=(!yielding||bot.passing)&&railStop>75&&!Number.isFinite(stopGap)
      ? passingLane(route, road, bot, leader, car, playerAt, lateral, cars,pedestrianStations):null;
    bot.passing=route.exploration?signalPass(bot,candidate,car.datClock,cautious):candidate;
    const yieldToPlayer = !bot.passing && opposing && alongside && laneConflict;
    // A motorbike may pass a bicycle within its own half of a narrow road.
    if (vehicle.kind==='motorcycle') {
      const passed = bot.bypass;
      if (passed && (!cars.includes(passed) || !passed.active || (bot.at-passed.at)*direction>5)) bot.bypass=null;
      if (!yielding && !bot.bypass && !crossingNear && leader?.vehicle.kind==='bicycle' && leader.speed+1<bot.cruising
        && (leader.at-bot.at)*direction<21 && visibility>=.8 && !datTrunkAt(route,bot.at)
        && !nearJunction(route.junctions,bot.at,38)
        && !cars.some(o=>o!==bot && o!==leader && o.active && o.direction===direction && Math.abs(o.at-bot.at)<14)
        && Math.abs(playerGap)>16 && mergeClear(playerGap,bot.speed,car.speed*Math.cos(car.yaw-bot.yaw),cautious)) {
        const space = trafficLane(route,leader,leader.at) - leader.vehicle.body.halfWidth - vehicle.body.halfWidth - .85;
        if(space>vehicle.body.halfWidth+.35)bot.bypass=leader;
      }
    }
    const bikeShift = bot.bypass ? Math.min(0,trafficLane(route,bot.bypass,bot.bypass.at)
      - bot.bypass.vehicle.body.halfWidth - vehicle.body.halfWidth - .85 - desiredLane) : 0;
    const edging=vehicle.kind==='motorcycle'&&!bot.bypass&&!crossingNear&&!datTrunkAt(route,bot.at)
      && !alongside && leader && (leader.at-bot.at)*direction<16 && leader.vehicle.kind==='car'
      ? motorcycleOffset(bot,shoulderRoom,visibility<1||car.roadWet>.25) : 0;
    const makeRoom=yielding&&!bot.bypass&&!alongside&&!crossingNear&&!datTrunkAt(route,bot.at)
      && !nearJunction(route.junctions,bot.at,25)
      && !cars.some(o=>o!==bot&&o.active&&o.direction===direction&&Math.abs(o.at-bot.at)<12
        &&trafficLane(route,o,o.at)+(o.laneShift??0)>desiredLane);
    // Keep the emergency corridor on our half of the road.
    const corridor=vehicle.emergency&&!datTrunkAt(route,bot.at)&&!crossingNear&&!alongside
      &&leader&&nearest<36&&!nearJunction(route.junctions,bot.at,26);
    const innerShift=corridor?Math.min(0,vehicle.body.halfWidth+.18-desiredLane):0;
    const targetShift = bot.passing ? -desiredLane - 1.7 : yieldToPlayer || makeRoom ? shoulderRoom : innerShift+bikeShift+edging;
    const laneShift = moveTowards(bot.laneShift ?? 0, targetShift, dt * (bot.passing || yieldToPlayer ? 1.45 : .85));
    const shiftDelta=laneShift-(bot.laneShift??0);
    const leavingStop=transitKind(vehicle)==='station'&&bot.boardUntil&&car.datClock>=bot.boardUntil-1&&car.datClock<bot.boardUntil+2;
    bot.indicator = bot.intent || (bot.passTarget||leavingStop?-1:shiftDelta&&!edging ? Math.sign(shiftDelta) : 0);

    let gap = Math.min(stopGap,railStop);
    let follow = flowLimit;
    let queueDistance = Infinity;
    for (const other of cars) {
      const separation = (other.at - bot.at) * direction;
      if (!other.active || other.direction !== direction || separation <= 0 || separation > 140) continue;
      const otherLane = trafficLane(route, other, other.at) + (other.laneShift ?? 0);
      // Continue leaving space while the signalled vehicle moves across.
      const entering=other.intent && !!other.outerLane!==!!bot.outerLane;
      const merging=other.changeAfter>car.datClock && other.laneShift && !!other.outerLane===!!bot.outerLane;
      if((entering||merging) && separation<35 && separation>front+4){
        follow=Math.min(follow,followingSpeed(separation-front-other.vehicle.body.rear-(cautious?3.5:2),other.speed,visibility));
      }
      if (Math.abs(otherLane - desiredLane - laneShift) < vehicle.body.halfWidth + other.vehicle.body.halfWidth + .5) {
        const room=separation-front-other.vehicle.body.rear-1.5-rush*Math.min(2,bot.speed*.25);
        gap=Math.min(gap,room);
        follow=Math.min(follow,followingSpeed(room,other.speed,visibility));
        if(other.speed<1.5)queueDistance=Math.min(queueDistance,separation-other.vehicle.body.rear);
      }
    }
    if (Math.abs(lateral - direction * (desiredLane + laneShift)) < lateralClearance && playerGap > 0) {
      const playerEnd = opposing ? -car.vehicle.body.front : car.vehicle.body.rear;
      const room=playerGap-front-playerEnd-(opposing ? 1.25 : 1.1);
      gap=Math.min(gap,room);
      const along=car.speed*Math.cos(car.yaw-bot.yaw);
      if(!opposing)follow=Math.min(follow,followingSpeed(room,along,visibility));
      if(Math.abs(along)<1.5)queueDistance=Math.min(queueDistance,playerGap-playerEnd);
    }
    if (car.datClock < (bot.yieldUntil ?? 0)) gap = 0;
    const stops=stopRows(route.junctions,direction);
    const first=stops?lowerBound(stops,bot.at*direction+front+.18):0;
    for(let k=first;k<(stops?.length??route.junctions.length);k++){
      const junction=route.junctions[stops?stops[k][1]:k];
      const line = stopLine(junction,direction);
      const separation = (line - bot.at) * direction - front - .24;
      if(stops && separation>=gap)break;
      if (separation >= -.05 && (datSignal(junction, car.datClock).main !== 'green'
        || exitBlocked(bot,junction,bot.at+direction*queueDistance))) gap = Math.min(gap, separation);
    }

    for (const walker of pedestrianStations) {
      const separation = (walker.at - bot.at) * direction - front - .65;
      if(route.exploration&&walker.ahead)follow=Math.min(follow,crossingSpeed(separation,visibility,rush>.5));
      if (separation < 0 || separation > Math.max(24,bot.speed*.8+bot.speed**2/(7.3*visibility))) continue;
      const target = datPoint(road, walker.at, direction * (desiredLane+laneShift));
      if (crossesLane(walker,target,vehicle.body.halfWidth)) gap = Math.min(gap, separation);
    }

    const obstructed=route.exploration&&!quiet&&!yielding&&!crossingNear&&!opposing&&!bot.inQueue
      && !bot.passing&&!bot.passTarget&&!bot.intent&&laneConflict&&playerGap>0&&playerGap<front+8
      && playerGap<nearest&&Math.abs(car.speed)<.25&&railStop>25&&stopGap>20
      && !nearJunction(route.junctions,bot.at,32)
      && !fallen.some(o=>Math.abs(o.at-bot.at)<24)&&!(bot.yieldUntil>car.datClock);
    blockedHorn(car,bot,obstructed);
    if(makeRoom)follow=Math.min(follow,vehicle.kind==='car'?7:4);
    if(vehicle.emergency&&town)follow=Math.min(follow,11);
    const desiredSpeed = Math.min(follow, Math.min(town && !vehicle.emergency ? 9.5 : Infinity, bot.cruising)*(1-(vehicle.emergency?0:.12*rush))*visibility,
      Math.sqrt(2 * 3.65 * visibility * Math.max(0, gap)));
    // Service stops must be reached exactly, even after a queue clears.
    const targetSpeed=gap===stopGap&&Number.isFinite(stopGap)?desiredSpeed:queueSpeed(bot,desiredSpeed,gap,car.datClock);
    bot.braking = targetSpeed < bot.speed - .1 || gap < .15;
    const pull = heavyTraffic(vehicle) ? 1.1 : vehicle.kind === 'motorcycle' ? 2.25 : 1.6;
    bot.speed = moveTowards(bot.speed, targetSpeed, (bot.speed > targetSpeed ? 4.8 : pull) * dt);
    const step = Math.min(bot.speed * dt, Math.max(0, gap));
    const at = bot.at + step * direction;
    const pose = trafficPose(route, bot, at, laneShift);
    if (pose.footprint) {
      const previous = bot.footprint ?? trafficPose(route, bot, bot.at).footprint ?? pose.footprint;
      const blocks = obstacle => obstacle && blockingFootprintContact(previous, pose.footprint, obstacle);
      const steeringAside = laneShift !== (bot.laneShift ?? 0);
      const nearby = other => Math.abs(pose.x - other.x) < 8 && Math.abs(pose.z - other.z) < 8;
      const blockedAside = ((steeringAside || bot.passing || bot.bypass) && route.objects.some(object => nearby(object) && blocks(object.footprint)))
        || cars.some(other => other !== bot && other.footprint && nearby(other) && blocks(other.footprint))
        || car.blockCars?.some(other=>other.footprint && nearby(other) && blocks(other.footprint))
        || pedestrianStations.some(({ pose: person }) => nearby(person)
          && blocks(rectangleFootprint(person.x, person.z, person.angle, PED_WIDTH, PED_WIDTH)));
      if (blockedAside || blocks(car.taxiPickup?.pose?.footprint) || blocks(car.onFoot?.footprint) || blocks(playerBody) || blocks(trailer) || fallen.some(other => blocks(other.footprint) || blocks(other.crash?.riderFootprint))) {
        bot.speed = 0;
        bot.braking = true;
        continue;
      }
    }
    bot.travel += step;
    Object.assign(bot, pose, { at, laneShift });
  }
}
