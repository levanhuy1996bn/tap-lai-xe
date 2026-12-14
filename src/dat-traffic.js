import { blockingFootprintContact, carFootprint, moveTowards, overlapsFootprint, rectangleFootprint } from './driving.js';
import { locationOnPath, pathPoint } from './exam-layout.js';
import { datPoint, DAT_TRUNK_LANES } from './dat-geometry.js';
import { datSignal, datWalker } from './dat-streets.js';
import { datHour, quietDatTraffic } from './dat-clock.js';
import { DAT_BICYCLES, DAT_CARS, DAT_MOTORCYCLES } from './dat-vehicle-types.js';
import { DAT_TRUNK_HALF_WIDTH, datHighway, datRoadWidth, datTrunkAt } from './dat.js';
import { advanceCrashedTraffic, advanceTrafficRecoil } from './dat-impact.js';
const SPAWN_GAP = 9;
const SPAWN_BUFFER = 18;
const PED_WIDTH = .48;
const TRAFFIC_ORDER = [DAT_CARS, DAT_MOTORCYCLES, DAT_CARS, DAT_BICYCLES, DAT_CARS, DAT_MOTORCYCLES, DAT_CARS, DAT_BICYCLES];
const DELIVERY_TRAFFIC = [DAT_CARS, DAT_MOTORCYCLES];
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
  return [-1, 1].flatMap((direction, lane) => Array.from({ length: laneCount }, (_, index) => {
    const vehicle = takeVehicle(order[(index + lane * (route.delivery ? 1 : 2)) % order.length], random, decks);
    const riding = vehicle.kind === 'bicycle';
    const cruising = (riding ? 4.2 : 10.4) + random() * (riding ? 1.7 : 3.3);
    return {
      at: 22 + (index + .16 + random() * .3) * (length - 46) / laneCount,
      direction, vehicle, speed: cruising * .81, cruising, outerLane: index % 4 === 0,
      dayOnly: (index + lane) % 3 !== 0,
    };
  }));
}

export function newDatTraffic(route, progress, quiet) {
  return route.trafficPlan.filter(bot => Math.abs(bot.at - progress) > 14).map(spec => {
    const bot = { ...spec, travel: 0, active: !quiet || !spec.dayOnly };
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
  return overlapsFootprint(area, carFootprint(car)) || cars.some(bot =>
    (bot.footprint && overlapsFootprint(area, bot.footprint)) ||
    (bot.crash?.riderFootprint && overlapsFootprint(area, bot.crash.riderFootprint)));
}

function advanceWalkers(car, dt, quiet) {
  for (const walker of car.datWalkers.values()) {
    const { junction, person } = walker;
    walker.moving = false;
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
        // Avoid starting across when a car already covers part of the zebra.
        const occupied = [.1, .3, .5, .7, .9].some(fraction =>
          occupiedByVehicle(car, car.datTraffic, pathPoint(person.path, person.path.length * fraction)));
        if (occupied) continue;
        walker.crossing = 0;
      }
      if (signal.main !== 'red' || signal.side !== 'red') continue;
      const next = walker.crossing + dt;
      const duration = person.path.length / 1.55;
      if (next >= duration) {
        walker.pose = null;
        if (signal.phase >= 16 + person.delay) walker.crossing = null;
        continue;
      }
      const pose = pathPoint(person.path, next * 1.55);
      if (!occupiedByVehicle(car, car.datTraffic, pose)) {
        moveWalker(walker, pose);
        walker.crossing = next;
      }
    } else {
      const next = walker.clock + dt;
      const pose = datWalker(junction, person, next, signal.phase);
      if (pose && !occupiedByVehicle(car, car.datTraffic, pose)) {
        moveWalker(walker, pose);
        walker.clock = next;
      }
    }
  }
}

function passingLane(route, road, bot, leader, car, playerAt, lateral, cars) {
  const { at, direction, vehicle } = bot;
  if (vehicle.kind !== 'car' || route.delivery) return null;
  const remaining = bot.passing && cars.includes(bot.passing) && bot.passing.active ? bot.passing : null;
  const leaderGap = leader ? (leader.at - at) * direction : Infinity;
  const halfLength = -vehicle.body.front;
  const roomToReturn = remaining && (remaining.at - at) * direction < -vehicle.body.rear - 7;
  if (roomToReturn) return null;
  const start = !remaining && !datTrunkAt(route, at) && leader && ['bicycle', 'motorcycle'].includes(leader.vehicle.kind)
    && leaderGap > halfLength + 2 && leaderGap < 28 && leader.speed + 3 < bot.cruising
    && bot.speed > 2 && car.datClock >= (bot.yieldUntil ?? 0);
  if (!remaining && !start) return null;

  const horizon = 90;
  const startAngle = pathPoint(road, at).angle;
  const straight = [0, 18, 42, 68, horizon].every(distance => {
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
  const playerNear = Math.abs(lateral) < datRoadWidth(route, playerAt) + 2
    && ahead(playerAt) > -16 && ahead(playerAt) < horizon + 32;
  const junctionNear = route.junctions.some(junction => ahead(junction.at) > -14 && ahead(junction.at) < horizon + 12)
    || route.sideRoads.some(branch => [branch.at, branch.rejoins].some(station =>
      ahead(station) > -12 && ahead(station) < horizon + 10));
  const bridgeNear = (route.sectors ?? [{ route, at: 0 }]).some(sector =>
    sector.route.bridges.some(bridge => ahead(sector.at + bridge.at) > -14 && ahead(sector.at + bridge.at) < horizon + 14));
  const danger = !straight || occupied || playerNear || junctionNear || bridgeNear;
  if (danger && (!remaining || ahead(remaining.at) > halfLength + 4)) return null;
  return remaining ?? leader;
}

export function advanceDatTraffic(route, car, playerAt, dt) {
  const quiet = quietDatTraffic(datHour(car));
  advanceWalkers(car, dt, quiet);
  const cars = car.datTraffic;
  if (!cars.length) return;
  const road = route.trafficRoad ?? route.main;
  if (route.trafficRoad) playerAt = locationOnPath(road, car).at;
  const lane = datPoint(road, playerAt);
  const lateral = -(car.x - lane.x) * Math.sin(lane.angle) + (car.z - lane.z) * Math.cos(lane.angle);
  const length = road.length;
  const playerBody = carFootprint(car);
  const fallen = cars.filter(bot => bot.crash);
  const pedestrianStations = [...car.datWalkers.values()].filter(walker => walker.pose && walker.person.cross).map(walker =>
    ({ at: locationOnPath(road, walker.pose).at, pose: walker.pose }));
  for (const bot of cars) {
    const { direction, vehicle } = bot;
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
    if (quiet && bot.dayOnly && Math.abs(bot.at - playerAt) > 105) {
      bot.active = false;
      bot.visible = false;
      bot.footprint = null;
    }
    if (!bot.active && quiet && bot.dayOnly) continue;

    const entry = direction === 1 ? -SPAWN_BUFFER : length + SPAWN_BUFFER;
    const exiting = direction === 1 ? bot.at > length + SPAWN_BUFFER : bot.at < -SPAWN_BUFFER;
    if (!bot.active || exiting) {
      if (quiet && bot.dayOnly) {
        bot.active = false;
        bot.visible = false;
        bot.footprint = null;
        continue;
      }
      if (cars.some(other => other !== bot && other.active && other.direction === direction && Math.abs(other.at - entry) < SPAWN_GAP)) continue;
      bot.active = true;
      bot.at = entry;
      bot.laneShift = 0;
      bot.passing = null;
      bot.speed = 0;
    }

    const front = -vehicle.body.front;
    const desiredLane = trafficLane(route, bot, bot.at);
    let leader = null;
    for (const other of cars) {
      const separation = (other.at - bot.at) * direction;
      if (other.active && other.direction === direction && separation > 0
        && (!leader || separation < (leader.at - bot.at) * direction)) leader = other;
    }
    const playerGap = (playerAt - bot.at) * direction;
    const opposing = Math.cos(car.yaw - bot.yaw) < -.45;
    const lateralClearance = vehicle.body.halfWidth + car.vehicle.body.halfWidth + .42;
    const outerEdge = vehicle.kind === 'car' && datTrunkAt(route, bot.at)
      ? DAT_TRUNK_LANES.motorcycleDivider : datRoadWidth(route, bot.at);
    const shoulderRoom = Math.max(0, outerEdge - desiredLane - vehicle.body.halfWidth - .27);
    const alongside = playerGap > -6 && playerGap < 19;
    const laneConflict = Math.abs(lateral - direction * desiredLane) < lateralClearance;
    bot.passing = passingLane(route, road, bot, leader, car, playerAt, lateral, cars);
    const yieldToPlayer = !bot.passing && opposing && alongside && laneConflict;
    const targetShift = bot.passing ? -desiredLane - 1.7 : yieldToPlayer ? shoulderRoom : 0;
    const laneShift = moveTowards(bot.laneShift ?? 0, targetShift, dt * (bot.passing || yieldToPlayer ? 1.45 : .85));
    let gap = Infinity;
    for (const other of cars) {
      const separation = (other.at - bot.at) * direction;
      if (!other.active || other.direction !== direction || separation <= 0) continue;
      const otherLane = trafficLane(route, other, other.at) + (other.laneShift ?? 0);
      if (Math.abs(otherLane - desiredLane - laneShift) < vehicle.body.halfWidth + other.vehicle.body.halfWidth + .5) {
        gap = Math.min(gap, separation - front - other.vehicle.body.rear - 1.5);
      }
    }
    if (Math.abs(lateral - direction * (desiredLane + laneShift)) < lateralClearance && playerGap > 0) {
      const playerEnd = opposing ? -car.vehicle.body.front : car.vehicle.body.rear;
      gap = Math.min(gap, playerGap - front - playerEnd - (opposing ? 1.25 : 1.1));
    }
    if (car.datClock < (bot.yieldUntil ?? 0)) gap = 0;
    for (const junction of route.junctions) {
      const line = direction === 1 ? junction.stopAt ?? junction.crossingAt - 2.2
        : junction.reverseStopAt ?? junction.at + 7.7;
      const separation = (line - bot.at) * direction - front - .24;
      if (separation >= -.05 && datSignal(junction, car.datClock).main !== 'green') gap = Math.min(gap, separation);
    }
    for (const walker of pedestrianStations) {
      const separation = (walker.at - bot.at) * direction - front - .65;
      if (separation < 0 || separation > 24) continue;
      const target = datPoint(road, walker.at, direction * desiredLane);
      if (Math.hypot(walker.pose.x - target.x, walker.pose.z - target.z) < 1.9) gap = Math.min(gap, separation);
    }

    const town = route.townSections.some(section => bot.at >= section.from && bot.at <= section.to);
    const targetSpeed = Math.min(town ? 9.5 : Infinity, bot.cruising, Math.sqrt(2 * 3.65 * Math.max(0, gap)));
    bot.speed = moveTowards(bot.speed, targetSpeed, (bot.speed > targetSpeed ? 4.8 : 1.6) * dt);
    const step = Math.min(bot.speed * dt, Math.max(0, gap));
    const at = bot.at + step * direction;
    const pose = trafficPose(route, bot, at, laneShift);
    if (pose.footprint) {
      const previous = bot.footprint ?? trafficPose(route, bot, bot.at).footprint ?? pose.footprint;
      const blocks = obstacle => obstacle && blockingFootprintContact(previous, pose.footprint, obstacle);
      const steeringAside = laneShift !== (bot.laneShift ?? 0);
      const nearby = other => Math.abs(pose.x - other.x) < 8 && Math.abs(pose.z - other.z) < 8;
      const blockedAside = (steeringAside || bot.passing) && (route.objects.some(object => nearby(object) && blocks(object.footprint))
        || cars.some(other => other !== bot && other.footprint && nearby(other) && blocks(other.footprint))
        || pedestrianStations.some(({ pose: person }) => nearby(person)
          && blocks(rectangleFootprint(person.x, person.z, person.angle, PED_WIDTH, PED_WIDTH))));
      if (blockedAside || blocks(playerBody) || fallen.some(other => blocks(other.footprint) || blocks(other.crash?.riderFootprint))) {
        bot.speed = 0;
        continue;
      }
    }
    bot.travel += step;
    Object.assign(bot, pose, { at, laneShift });
  }
}
