import {lots as homeLots} from './game/courtyard.js';
import {streetGrid} from './game/street-lights.js';
import {inTown,nearbyTowns,townLots,townSites} from './game/towns.js';
import {installLandscapes,bankBlocked,landscape} from './game/landscapes.js';
import {layByServices,corridorAt,installCorridors,localStrips,outsideCity} from './game/intercity.js';
import {installMill} from './game/mill-map.js';
import {installContainerYard} from './game/container-yard.js';
import {advanceDeck} from './game/deck-duty.js';
import {advanceRiver} from './game/river-bus.js';
import {steerSkiff} from './game/skipper.js';
import {advanceSkiff} from './game/skiff.js';
import {installNorthCenter} from './game/north-center.js';
import {checkParkVisit} from './game/winter-tickets.js';
import {stepParish} from './game/parish.js';
import {installChurches,churchSolids,stepChurchDoors,inChurchLot} from './game/churches.js';
import {recordDent} from './game/body-damage.js';
import {installHaiVan,haiVanZone} from './game/hai-van.js';
import {stepShutter} from './game/garage-lot.js';
import {inForecourt,pumpPosition} from './game/fuel.js';
import {passCars,advancePassCars,loadShipment} from './game/highland.js';
import {installPass,passSeed,passStart,passEdge} from './game/cloud-pass.js';
import {trailerStep} from './game/semi.js';
import {tollStep} from './game/expressway.js';
import {advanceFerry,offDeck} from './game/ferry.js';
import {installVillage} from './game/village-map.js';
import {farmStops} from './game/agriculture.js';
import {airportRoad,airportGrade,airportLot,installAirport} from './game/airport.js';
import {installInfrastructure,updateInfrastructure} from './game/infrastructure.js';
import {installRailway,nearbyRail} from './game/railway.js';
import {advanceNeighbors} from './game/neighbors.js';
import {installDistrict} from './lake-district.js';
import {addCityLots} from './game/city-lots.js';
import {addParks} from './game/parks.js';
import {newId} from './uuid.js';
import {rainStrength,rainLevel,floodDepth,waterDrag,crosswind,drift} from './game/storm.js';
import {inFlood} from './game/region-events.js';
import {cycle} from './game/bicycle.js';
import { walk } from './game/on-foot.js';
import { advanceBlockCars, blockCars } from './game/block-traffic.js';
import {monitorRoad,crashSide} from './game/road-care.js';
import { rangeScale, consumeEnergy, impactDamage, servicePoints, servicePointSteps } from './game/living-world.js';
import { mountainRelief, mountainWeight, passHeight } from './dat-landscape.js';
import { advance, blockingFootprintContact, carFootprint, moveTowards, newSession, overlapsFootprint, rectangleFootprint, worldPoint } from './driving.js';
import { locationOnPath, path, pathPoint } from './exam-layout.js';
import { isManual } from './manual-driving.js';
import { START_PROMPT } from './drive-controls.js';
import { datPoint, datRandom } from './dat-geometry.js';
import { BUI_XA_LANES, projectBuiXa } from './dat-bui-xa.js';
import { DAT_REGIONS, frontierName, WORLD_STEP, frontierBiome, frontierCenter, frontierRoads, worldLinks } from './dat-frontier.js';
import { roadLabDistricts } from './dat-road-lab.js';
import { cityBlockNetwork, explorationBranches, explorationRegion, explorationVertices, mountainPass, regionalRingRoads, ruralLoopRoads } from './world-road-generator.js';
import {parkingSurface,rampKerbs,smoothJoin} from './game/road-joins.js';
import { railsByCar, branchRailSteps, datBranchRails, datJunctions, kerbSteps, datPavementIndex, datSidewalkClear, DAT_SIGNAL_POST, planDatWalkingPaths, villageWalkingAreas } from './dat-streets.js';
import { datHour, quietDatTraffic } from './dat-clock.js';
import { advanceDatTraffic, datTrafficPlan, datWalkers, newDatTraffic } from './dat-traffic.js';
import { contactResponse, bumpWalker, walkerFootprint, bumpDatTraffic, trafficImpactNotice, trafficImpactSpeed } from './dat-impact.js';
import {maintain} from './game/maintenance.js';
import { suspensionImpulse, datGlancingMotion, datGrip, updateDatBody } from './dat-physics.js';
import { DELIVERY_APRON, DELIVERY_DEPOT, DELIVERY_MARKET, newDeliveryId, updateDeliveryParking } from './dat-delivery.js';

export { shiftDriveGear as shiftDatGear, toggleDriveEngine as toggleDatEngine, toggleDriveHandbrake as toggleDatHandbrake } from './drive-controls.js';
export { datPoint } from './dat-geometry.js';
export { DAT_TARGETS, formatDatDistance } from './dat-distance.js';

const START = 7;
const END_BUFFER = 10;
const CHECKPOINT_SPACING = 2;
export const DAT_PREFIX = 'dat:trip:';
export const DAT_LANE = 1.8;
const MOUNTAIN_STOP = 'Đã chạm sườn núi. Lùi xe để quay lại đường.';
const KERB_NOTICE = 'Xe vừa leo lên vỉa hè. Giảm ga và trở lại phần đường.';
const DRIVE_PROMPTS = {
  parking: 'Hạ phanh tay trước khi tăng ga.',
  gear: 'Vào số tiến hoặc số lùi trước khi tăng ga.',
};

export const DAT_SAVE_INTERVAL = 10;
export const DAT_BUILDING_WIDTH = 8.5;
export const DAT_BUILDING_DEPTH = 7;
export const DAT_POLE_WIDTH = .16;
export const DAT_RAIL_LENGTH = 5.1;
export const DAT_RAIL_WIDTH = .15;
export const DAT_TRUNK_HALF_WIDTH = 8.6;

export function datTrunkAt(route, at) {
  const sector = route.sectorAt?.(at);
  const section = sector?.route ?? route;
  const local = at - (sector?.at ?? 0);
  return Boolean(section.wideRoad && (section.id !== 'bui-xa' || local >= 205));
}

export function datRoadWidth(route, at) {
  if (route.sectors) {
    const sector = route.sectorAt(at);
    const local = at - sector.at;
    const width = datRoadWidth(sector.route, local);
    const remaining = sector.route.main.length - local;
    if (!sector.next || remaining >= 24) return width;
    return width + (datRoadWidth(sector.next, 0) - width) * (1 - remaining / 24);
  }
  if (route.wideRoad) {
    if (route.id !== 'bui-xa') return DAT_TRUNK_HALF_WIDTH;
    return 3.35 + (DAT_TRUNK_HALF_WIDTH - 3.35) * Math.max(0, Math.min(1, (at - 145) / 60));
  }
  if (route.id === 'bui-xa' && at < 175) return 2.85 + (route.width - 2.85) * Math.max(0, (at - 145) / 30);
  if (route.highwayAt === undefined) return route.width;
  const exit = route.highwayEnd === undefined ? 1 : (route.highwayEnd - at) / 27;
  return route.width + (7.2 - route.width) * Math.max(0, Math.min(1, (at - route.highwayAt) / 28, exit));
}

export function datMainSpeedLimit(route, at) {
  const sector = route.sectorAt?.(at);
  const section = sector?.route ?? route;
  const local = at - (sector?.at ?? 0);
  const settled = (section.townSections ?? []).some(({ from, to }) => local >= from && local <= to)
    || (section.villageSidewalks ?? []).some(({ from, to }) => local >= from - 12 && local <= to + 18)
    || section.id === 'bui-xa' && local < 205;
  return settled ? 50 : 80;
}

// A junction can move the post several metres away from the mapped town
// edge. Apply the change at the visible sign in the driver's direction.
export function postedSpeedLimit(route,at,yaw){
  for(const sign of route.townSigns??[]){
    if(at<Math.min(sign.boundary,sign.at)||at>Math.max(sign.boundary,sign.at))continue;
    if(Math.cos(yaw+sign.angle)<=0)continue;
    const passed=(at-sign.at)*sign.direction>=0;
    return passed===(sign.style==='R.420')?50:80;
  }
  return datMainSpeedLimit(route,at);
}
function solid(kind, name, point, length, width, extra = {}) {
  const { x, z, angle, at } = point;
  return { kind, name, x, z, angle, at, ...extra, footprint: rectangleFootprint(x, z, angle, length, width) };
}

// Fill only unoccupied city lots after reserving the original services and GPS points.
function preparePumps(stations){
  for(const site of stations){
    site.obstacles=[-4,4].map(dx=>{
      const {x,z}=pumpPosition(site,dx);
      return {kind:'pump',name:'Trụ xăng',x,z,footprint:rectangleFootprint(x,z,site.angle,4,1.35)};
    });
    if(site.layBy){
      const booth=pumpPosition(site,0,8.65);
      site.obstacles.push({...booth,name:'Nhà nghỉ chân',kind:'kiosk',footprint:rectangleFootprint(booth.x,booth.z,site.angle,9,2.4)});
    }
    const sign=pumpPosition(site,-9.6*site.direction,9.3);
    site.obstacles.push({...sign,name:'Biển giá',kind:'pump',footprint:rectangleFootprint(sign.x,sign.z,site.angle,1.5,.4)});
  }
}

// The city lot checks the path inside its boundary. A curved roadside rail
// can still cross the short stretch between the boundary and the carriageway.
function openCityGates(route){
  const gates=(route.cityLots??[]).filter(l=>l.stop.street&&l.entry).map(l=>{
    const {x,z}=l.stop.street;
    return rectangleFootprint(x-Math.sin(l.angle),z+Math.cos(l.angle),l.angle,2.2,3.2);
  });
  if(gates.length)route.branchRails=route.branchRails.filter(r=>!gates.some(g=>
    Math.abs(r.x-g.x)<5&&Math.abs(r.z-g.z)<5&&overlapsFootprint(g,r.footprint)));
}

// Keep the same gaps in the rendered guardrail and the physics index.
// Index short sections only, and leave the protective rails on bridges intact.
function openHomeFrontages(route){
  if(!route.national)return;
  const cells=new Map(),cell=v=>Math.floor(v/16);
  for(const rail of route.branchRails){
    if(rail.kind!=='branch-rail'||route.inBay?.(rail))continue;
    const key=cell(rail.x)+','+cell(rail.z);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(rail);
  }
  const gaps=new Set();
  for(const o of route.objects){
    if(o.kind!=='building'||!(o.town||o.villageHouse||((o.name==='nhà'||o.frontage)&&o.height<7)))continue;
    const c=Math.cos(o.angle),s=Math.sin(o.angle);
    for(let i=cell(o.x)-1;i<=cell(o.x)+1;i++)for(let j=cell(o.z)-1;j<=cell(o.z)+1;j++){
      const rails=cells.get(i+','+j);
      if(!rails)continue;
      for(const r of rails){
        const dx=r.x-o.x,dz=r.z-o.z;
        if(Math.abs(dx*c+dz*s)>r.length/2+.7||Math.abs(dx*s-dz*c)>15.8)continue;
        if(Math.abs(Math.cos(r.angle-o.angle))<.95||Math.abs(route.heightAt(r.x,r.z)-route.heightAt(o.x,o.z))>.45)continue;
        gaps.add(r);
      }
    }
  }
  if(gaps.size)route.branchRails=route.branchRails.filter(r=>!gaps.has(r));
}

function openDriveways(route) {
  // Frontier copies already include fixed lots and the Hồ Sen bridge profile.
  const lots=route.corridor ? route.places.filter(p=>p.kind==='lot' &&
    !route.corridor.places.some(q=>q.id===p.id && q.x===p.x && q.z===p.z)) : route.places;
  if(lots.some(p=>p.kind==='lot'))route.heightAt=parkingSurface(route.heightAt,lots);
  const entrances=route.places.filter(p=>p.home || ['lot', 'garage', 'parking'].includes(p.kind));
  const stations=route.places.filter(p=>p.kind==='energy');
  preparePumps(stations);
  const court=point=>stations.some(site=>Math.abs(site.x-point.x)<20&&Math.abs(site.z-point.z)<20&&inForecourt(site,point,1));
  const entrance = point => court(point)||entrances.some(p => Math.abs(point.x-p.x)<10 && Math.abs(point.z-p.z)<10 &&
    Math.abs((point.x-p.x)*Math.cos(p.angle)+(point.z-p.z)*Math.sin(p.angle)) < 3.8);
  route.objects = route.objects.filter(o=>!court(o)||o.boundary!=null).filter(o => o.kind !== 'sign' ||
    (!entrance(o) && !route.pavement(o.footprint, {margin: .8})));
  route.townSigns=route.objects.filter(o=>o.boundary!=null);
  route.kerbs = rampKerbs(route.kerbs.map(k => entrance(k) ? {...k, lowered:true} : k));
  route.branchRails=route.branchRails.filter(rail=>!court(rail)&&!entrances.some(p=>
    Math.abs(rail.x-p.x)<10 && Math.abs(rail.z-p.z)<10 &&
    Math.abs((rail.x-p.x)*Math.cos(p.angle)+(rail.z-p.z)*Math.sin(p.angle))<5));
}

function fillCityFrontage(world) {
  const {main,objects,places}=world;
  for(const [i,sector] of world.sectors.entries()){
    if(sector.route.biome!=='city')continue;
    const random=datRandom(world.seed+'/frontage/'+(world.firstSector+i));
    for(let local=18;local<sector.route.main.length-15;local+=12){
      const at=sector.at+local;
      if(world.junctions.some(j=>Math.abs(j.at-at)<20))continue;
      for(const side of [-1,1]){
        const index=Math.floor(random()*48);
        const point=datPoint(main,at,side*(datRoadWidth(world,at)+6.8));
        if(world.pavement(point,{margin:5.9}) || world.inBay?.(point)
          || places.some(p=>Math.hypot(p.x-point.x,p.z-point.z)<11))continue;
        if(objects.some(o=>Math.abs(o.x-point.x)<15 && Math.abs(o.z-point.z)<15 &&
          Math.hypot(o.x-point.x,o.z-point.z)<6+(o.footprint?Math.hypot(o.footprint.halfLength,o.footprint.halfWidth):2)))continue;
        objects.push(solid('building','nhà phố',point,DAT_BUILDING_WIDTH,DAT_BUILDING_DEPTH,
          {city:true,index,height:6.2+index%4*2.85,frontage:true}));
      }
    }
    for(let local=12;local<sector.route.main.length-12;local+=16){
      const at=sector.at+local;
      if(world.junctions.some(j=>Math.abs(j.at-at)<18))continue;
      for(const side of [-1,1]){
        const point=datPoint(main,at,side*(datRoadWidth(world,at)+3.1));
        if(world.pavement(point,{margin:2}) || world.inBay?.(point)
          || places.some(p=>Math.hypot(p.x-point.x,p.z-point.z)<8))continue;
        if(objects.some(o=>Math.abs(o.x-point.x)<12 && Math.abs(o.z-point.z)<12 &&
          Math.hypot(o.x-point.x,o.z-point.z)<1.8+(o.footprint?Math.hypot(o.footprint.halfLength,o.footprint.halfWidth):2)))continue;
        const seed=Math.floor(random()*500);
        objects.push(solid('tree','cây đường phố',point,.32,.32,{seed,scale:.87+.12*random(),streetTree:true}));
      }
    }
  }
}

function sign(point, name, extra) {
  // Sign's post is set back 6 cm from the centre of its panel.
  const post = { ...point, x: point.x + Math.sin(point.angle) * .06, z: point.z - Math.cos(point.angle) * .06 };
  return { ...solid('sign', 'biển báo', post, .085, .085, extra), ...point, text: name };
}

function sceneryObjects(route, jitter) {
  const { main, scenery, highwayAt, sideRoads } = route;
  const city = scenery === 'city';
  const objects = [];
  for (const pole of route.powerPoles) objects.push(solid('utility-pole', 'cột điện', pole, .34, .34));
  const clearOfBranches = (point, clearance) => sideRoads.every(branch =>
    locationOnPath(branch, point).distance > branch.width + clearance);
  const clearOfMain = (object, clearance) => {
    if (!route.wideRoad) return true;
    const point = locationOnPath(main, object);
    return point.distance > datRoadWidth(route, point.at) + clearance;
  };
  const addBuilding = (point, height, index, city) => {
    if (clearOfMain(point, 5.6) && clearOfBranches(point, 5.6) && objects.every(object => object.kind !== 'building'
      || Math.hypot(object.x - point.x, object.z - point.z) > 10)) {
      objects.push(solid('building', 'nhà', point, DAT_BUILDING_WIDTH, DAT_BUILDING_DEPTH, { height, index, city }));
    }
  };
  for (let i = 0; i < (city ? 30 : 49); i++) {
    const at = 7 + (i * 17.6) % (main.length - 12) + jitter(4);
    const offset = (i % 2 ? 1 : -1) * (11 + (i % 7) * 3 + jitter(2));
    const point = { ...datPoint(main, at, offset), angle: 0 };
    if (city && at < 250 && i % 4 !== 0) {
      addBuilding(point, 6.3 + (i % 5) * 2.5 + jitter(1), i, true);
    } else if ((!route.placeNames || locationOnPath(main, point).distance > route.width + 1.5)
      && clearOfBranches(point, .5) && !route.fields.some(field => {
      const tree = rectangleFootprint(point.x, point.z, 0, 1.4, 1.4);
      return overlapsFootprint(tree, rectangleFootprint(field.x, field.z, field.angle, field.length, field.width));
    })) {
      const scale = .78 + (i % 4) * .19 + jitter(.12);
      objects.push(solid('tree', 'thân cây', point, .34 * scale, .34 * scale, { scale, seed: 26 + i }));
    }
  }
  if (scenery === 'highlands') {
    [25, 305, 358].forEach((at, i) => addBuilding(datPoint(main, at, 16), 3.2, i, false));
    for (const [i, at] of [42, 117, 205, 282, 381].entries()) {
      const point = datPoint(main, at + jitter(7), (i % 2 ? 1 : -1) * (31 + jitter(4)));
      if (clearOfBranches(point, 15)) {
        objects.push(solid('terrace', 'bờ ruộng bậc thang', point, 22, 17, { tiers: 4 + i % 2, rise: .78 + jitter(.12) }));
      }
    }
  }
  if (city && route.generated) {
    const end = route.highwayAt - 20;
    for (const side of [-1, 1]) {
      for (let at = 30, index = 0; at < end; at += 15, index++) {
        const point = datPoint(main, at + jitter(2), side * (datRoadWidth(route, at) + 6.4 + jitter(1)));
        addBuilding(point, 5.2 + (index % 5) * 2.25 + jitter(1.4), index + (side + 1) * 2, true);
      }
    }
    for (const branch of sideRoads) {
      const isBlock = branch.kind === 'connector';
      const spacing = isBlock ? 23 : 17;
      for (const side of [-1, 1]) {
        for (let at = 15 + (side > 0 ? 6 : 0); at < branch.length - 12; at += spacing) {
          const point = datPoint(branch, at, side * 10.5);
          if (locationOnPath(main, point).distance > 13) {
            addBuilding({ ...point, angle: point.angle + (side > 0 ? Math.PI : 0) },
              5.5 + jitter(1.7), Math.round(at + branch.at + side), true);
          }
        }
      }
    }
  }
  if (city) {
    for (let i = 0; i < 12; i++) {
      const at = 14 + i * 19;
      const point = datPoint(main, at, (i % 2 ? -1 : 1) * (datRoadWidth(route, at) + 1.6));
      if (clearOfBranches(point, .35)) objects.push(solid('pole', 'cột đèn', { ...point, angle: 0 }, DAT_POLE_WIDTH, DAT_POLE_WIDTH));
    }
  }
  if (route.placeNames) {
    const addLandmark = (kind, name, radius, candidates) => {
      const point = candidates.find(point => locationOnPath(main, point).distance > route.width + radius + 2
        && clearOfBranches(point, radius + 2)
        && objects.every(object => Math.hypot(object.x - point.x, object.z - point.z) > radius + 3));
      if (point) objects.push(solid(kind, name, point, radius * 2, radius * 2, { radius }));
    };
    const locations = (stations, offsets) => stations.flatMap(at => offsets.map(offset => datPoint(main, at, offset)));
    addLandmark('village-pond', 'bờ ao', 11, locations([23, 58, 93, 127], [25, -26, 34, -34]));
    addLandmark('village-well', 'giếng làng', 2.3, locations([12, 28, 48, 62], [12, -12, 17, -17]));
    addLandmark('village-banyan', 'cây đa', 1.2, locations([22, 38, 59, 76], [13, -13, 18, -18]));
    let index = 0;
    for (const road of [main, ...sideRoads]) {
      const end = road === main ? 145 : road.length;
      for (let at = 10; at < end - 6; at += 12.5) {
        for (const side of [-1, 1]) {
          const point = datPoint(road, at + jitter(1), side * (9.8 + jitter(1.1)));
          const width = 6.4 + jitter(.6);
          const depth = 5.8 + jitter(.6);
          const clearance = Math.hypot(width, depth) / 2 + .7;
          const center = locationOnPath(main, point);
          if (center.distance < datRoadWidth(route, center.at) + clearance || !clearOfBranches(point, clearance)) continue;
          if (objects.some(object => Math.hypot(object.x - point.x, object.z - point.z)
            < clearance + (object.villageHouse ? Math.hypot(object.width, object.depth) / 2 : object.radius ?? 0))) continue;
          const facing = point.angle + (side > 0 ? Math.PI : 0);
          objects.push(solid('building', 'nhà dân', { ...point, angle: facing }, width, depth, {
            villageHouse: true, width, depth, height: (index % 5 === 0 ? 5.2 : 3) + jitter(.25), index: index++,
          }));
        }
      }
    }
  }
  if (scenery === 'plains' && !route.placeNames) {
    for (const road of sideRoads.filter(branch => branch.kind !== 'trail')) {
      for (let at = 18; at < road.length - 14; at += 18) {
        const point = datPoint(road, at, 11);
        if (locationOnPath(main, point).distance > 12) addBuilding(point, 3.3 + jitter(.65), Math.round(at), false);
      }
    }
  }
  if (route.destinationAt !== undefined) {
    for (let i = 0; i < 7; i++) {
      const at = route.destinationAt + 6 + Math.floor(i / 2) * 18 + jitter(3);
      const p = datPoint(main, at, (i % 2 ? 1 : -1) * (12 + jitter(2)));
      addBuilding(p, 4.9 + i % 4 + jitter(.85), i + 2, true);
    }
  }
  if (highwayAt !== undefined) {
    for (let at = highwayAt + 30; at + 2.5 < (route.highwayEnd ?? main.length) - (route.highwayEnd ? 27 : 0); at += 5) {
      const edge = datRoadWidth(route, at) + .4;
      for (const side of [-edge, edge]) {
        objects.push(solid('rail', 'lan can', datPoint(main, at, side), DAT_RAIL_LENGTH, DAT_RAIL_WIDTH));
      }
    }
  }
  for (const bridge of route.bridges) {
    for (const side of [-1, 1]) {
      const point = datPoint(main, bridge.at, side * (datRoadWidth(route, bridge.at) + .22));
      objects.push(solid('bridge-rail', 'lan can cầu', point, 17, .24));
    }
  }
  if (route.village) {
    for (const side of [-1, 1]) {
      const point = datPoint(main, route.village.at, side * (datRoadWidth(route, route.village.at) + .65));
      objects.push(solid('village-post', 'cổng làng', point, .57, .57));
      for (let i = 0; i < 3; i++) addBuilding(datPoint(main, route.village.at + 9 + i * 10, side * 11), 3 + i * .35, i, false);
    }
  }
  const buildings = objects.filter(object => object.kind === 'building');
  return objects.filter(object => object.kind !== 'tree' || (
    clearOfMain(object, 1.4) &&
    route.bridges.every(bridge => Math.hypot(object.x - bridge.x, object.z - bridge.z) > 52
      || route.terrainAt(object.x, object.z) > bridge.waterY + .15)
    && buildings.every(building => Math.hypot(object.x - building.x, object.z - building.z) > 6)));
}

function routeSigns(route, obstacles) {
  const sectors = route.sectors ?? [{ at: 0, route }];
  const signs = [];
  function place(at, offset, text, extra, direction=1) {
    const wide = extra.style !== 'speed';
    const shifts=extra.boundary!=null?[0,-2,2,-4,4,-6,6,-9,9,-12,12,-15,15,-18,18]:[0,-2,2,-4,4,-6,6,-9,9,-12];
    for (const shift of shifts) {
      const station = at + shift;
      if (station <= START + 3 || station >= route.finishAt - 3) continue;
      if (route.junctions.some(j => station >= j.crossingAt - 2 && station <= j.reverseCrossingAt + 2)) continue;
      if(extra.boundary!=null && Math.abs(shift)>1 &&
        datMainSpeedLimit(route,station)!==datMainSpeedLimit(route,at+Math.sign(shift)*.01))continue;
      const point = datPoint(route.main, station, direction*(datRoadWidth(route, station) + offset));
      const panel = sign({ ...point, angle: point.angle + direction*Math.PI / 2 }, text, extra);
      if (route.pavement(panel.footprint, { margin: wide ? 1.48 : .85 })
        || signs.some(o => Math.hypot(o.x-point.x, o.z-point.z) < 4)
        || obstacles.some(o => Math.abs(o.x-point.x) < 10 && Math.abs(o.z-point.z) < 10
          && Math.hypot(o.x-point.x, o.z-point.z) < (extra.boundary!=null && o.kind==='traffic' ? 8 : wide ? 1.5 : .8)
            + (o.footprint ? Math.hypot(o.footprint.halfLength, o.footprint.halfWidth) : .5))) continue;
      if (!wide && !route.delivery) panel.text = String(datMainSpeedLimit(route, station));
      signs.push(panel);
      break;
    }
  }
  if(!route.delivery){
    // Test both sides of a boundary to skip overlapping villages and sector seams.
    const borders=new Set();
    for(const {at,route:section} of sectors){
      borders.add(at);
      if(section.id==='bui-xa')borders.add(at+205);
      for(const {from,to} of section.townSections??[]){borders.add(at+from);borders.add(at+to)}
      for(const {from,to} of section.villageSidewalks??[]){borders.add(at+from-12);borders.add(at+to+18)}
    }
    const town=(at,direction,entering)=>place(at,1.85,entering?'Khu đông dân cư':'Hết khu đông dân cư',
      {height:1.95,style:entering?'R.420':'R.421',direction,boundary:at},direction);
    for(const at of borders){
      if(at<=START+3||at>=route.finishAt-3)continue;
      const enter=datMainSpeedLimit(route,at+.01)===50;
      if(enter===(datMainSpeedLimit(route,at-.01)===50))continue;
      town(at,1,enter);
      town(at,-1,!enter);
    }
    if(datMainSpeedLimit(route,START+12)===50)town(START+12,1,true);
  }
  // W.209 is conditional on poor visibility. Only flag a bend hiding the approach.
  for (const j of route.junctions) {
    const at = j.at - 55;
    if (at < START || !j.lights.some(l => l.axis === 'main')) continue;
    const a = datPoint(route.main, at), b = datPoint(route.main, j.at);
    const heading = Math.atan2(b.z-a.z, b.x-a.x);
    if (Math.cos(heading-a.angle) < .85) place(at, 1.35, '', {height: 1.6, style: 'W.209'});
  }
  for (const {at, route: section} of sectors) {
    const stations = [24];
    if (section.highwayAt !== undefined) stations.push(section.highwayAt + 39);
    if (section.destinationAt !== undefined) stations.push(section.destinationAt + 15);
    if (section.id === 'bui-xa' && section.wideRoad) stations.push(211);
    for (const local of stations) place(at + local, 1.3, route.delivery ? '40' : '', {height: 1.6, style: 'speed'});
  }
  for (const sector of sectors) {
    const { route: section, at } = sector;
    for (const [name, local] of section.placeNames ?? []) {
      const station = at + local;
      place(station, 2, name, {height: 2.15, style: 'place-name'});
    }
    const names = section.scenery === 'city'
      ? ['NGỌC HÂN CÔNG CHÚA', 'PHẠM LƯƠNG', 'NGUYỄN CAO', 'LƯU HỮU PHƯỚC']
      : section.scenery === 'plains' ? ['QUỐC LỘ 38', 'QUỐC LỘ 39'] : [];
    if (!names.length) continue;
    const crossings = section.townCrossings;
    for (const [index, local] of crossings.entries()) {
      const station = at + local - 11;
      const road = names[(index * 2) % names.length];
      const branch = names[(index * 2 + 1) % names.length];
      place(station, 1.65, road, { height: 2.25, style: 'street-name', secondary: branch });
    }
  }
  return signs;
}

function placeRidges(main, sideRoads, width, jitter) {
  return Array.from({ length: 14 }, (_, i) => {
    const at = i * main.length / 13;
    const side = i % 2 ? -1 : 1;
    const radiusX = 36 + jitter(4);
    const radiusZ = 29 + jitter(4);
    let offset = 57 + i % 3 * 8 + jitter(5);
    let center = datPoint(main, at, side * offset);
    while (sideRoads.some(road =>
      locationOnPath(road, center).distance < Math.max(radiusX, radiusZ) + road.width + 3) ||
      locationOnPath(main, center).distance < Math.max(radiusX, radiusZ) + width + 3) {
      offset += 5;
      center = datPoint(main, at, side * offset);
    }
    return { x: center.x, z: center.z, radiusX, radiusZ, height: 15 + i % 4 * 5 + jitter(4) };
  });
}

function finishSteps(steps) {
  let step;
  do { step = steps.next(); } while (!step.done);
  return step.value;
}

function* decorateSteps(route, scenery, random, seed) {
  const pavement = datPavementIndex(route, datRoadWidth);
  const junctions = datJunctions(route, datRoadWidth, random, pavement);
  const lamps = junctions.flatMap(junction => junction.lights.map(light =>
    solid('traffic', 'cột đèn giao thông', light, DAT_SIGNAL_POST, DAT_SIGNAL_POST)));
  const kerbs = yield* kerbSteps({ ...route, junctions }, [...route.townSections, ...route.villageSidewalks], datRoadWidth, pavement);
  const villageWalking = villageWalkingAreas(kerbs);
  const branchRails = route.exploration ? yield* branchRailSteps(route, pavement) : [];
  const objects = [...scenery.filter(object => object.kind !== 'rail'
    || datSidewalkClear(pavement, object, DAT_RAIL_LENGTH, DAT_RAIL_WIDTH)),
  ...routeSigns({ ...route, junctions, pavement }, [...scenery, ...lamps]), ...lamps];
  junctions.forEach(junction => planDatWalkingPaths(route, junction, objects));
  return { ...route, townSigns:objects.filter(o=>o.boundary!=null), pavement, kerbs, junctions, villageWalking, branchRails, sceneryObjects: scenery, objects,
    trafficPlan: seed ? datTrafficPlan(route, random) : [] };
}

function fieldPlots(route, jitter) {
  if (route.scenery !== 'plains') return [];
  const fields = [];
  const start = route.placeNames ? 178 : 17;
  const end = route.destinationAt ?? route.main.length - 35;
  const step = route.placeNames ? 48 : 37;
  for (let at = start; at < end - 22; at += step) {
    for (const side of [-1, 1]) {
      for (const offset of [20, 43, 67, 91]) {
        const point = datPoint(route.main, at + jitter(5), side * (offset + jitter(1.5)));
        if (route.sideRoads.some(branch => locationOnPath(branch, point).distance < branch.width + 19)) continue;
        if (locationOnPath(route.main, point).distance < 18) continue;
        fields.push({ ...point, length: 27 + jitter(3), width: 13 + jitter(2),
          hue: Math.floor(3 + jitter(3)), corn: (Math.round(at / step) + offset) % 3 === 0 });
      }
    }
  }
  return fields;
}

function defineRoute(spec, seed) {
  const { id, vertices, grades, branches, ...options } = spec;
  const main = path('dat', null, vertices, { radius: spec.radius });
  const random = datRandom(`dat-v1:${seed ?? 'template'}:${id}`);
  const jitter = amount => seed ? (random() * 2 - 1) * amount : 0;
  const destinationAt = id === 'dong-bang' ? main.length - 82 : undefined;
  const arrivalJunction = destinationAt === undefined ? [] : [destinationAt + 38];
  const townCrossings = id === 'do-thi' ? [...new Set(branches.filter(branch => branch.kind === 'street').map(branch => branch.at))] : arrivalJunction;
  const townSections = id === 'do-thi' ? [{ from: 0, to: spec.highwayAt - 11 }]
    : arrivalJunction.map(() => ({ from: destinationAt, to: main.length }));
  const sideSpecs = [...branches, ...arrivalJunction.flatMap(at => [-1, 1].map(side =>
    ({ at, kind: 'street', ends: [[at, side * 24], [at + 10, side * 43], [at + 21, side * 26]],
      rejoins: Math.min(main.length - 9, at + 29) })))];
  const sideRoads = sideSpecs.map(({ at, ends, kind, rejoins }) => {
    const varied = ends.map(([along, across], i) => i === 0 || kind !== 'trail'
      ? [along, across] : [along + jitter(3), across + jitter(5)]);
    const branch = path('dat-branch', null, [[at, 0], ...varied, ...(rejoins ? [[rejoins, 0]] : [])].map(([along, across]) => {
      // Use world-space offsets on switchbacks so broad branches do not fold
      // across the inside radius of the next bend.
      if (spec.biome === 'highlands') {
        const point = datPoint(main, along);
        return [point.x, point.z + across];
      }
      const point = datPoint(main, along, across);
      return [point.x, point.z];
    }), { radius: 8 });
    return { ...branch, at, rejoins, kind, width: kind === 'trail' ? 1.75 : spec.width >= 4.8 ? 4.3 : 3.4 };
  });
  if (id === 'bui-xa') {
    const anchor = ([x, z]) => datPoint(main, locationOnPath(main, { x, z }).at);
    for (const { from, via, to } of BUI_XA_LANES) {
      const start = anchor(from), end = anchor(to);
      const lane = path('dat-branch', null, [[start.x, start.z], ...via, [end.x, end.z]], { radius: 5 });
      sideRoads.push({ ...lane, at: start.at, rejoins: end.at, kind: 'village-lane', width: 2.5 });
    }
  }
  if (id === 'do-thi' || (spec.generated && spec.scenery === 'plains')) {
    for (const side of [-1, 1]) {
      const streets = sideRoads.filter(road => road.kind === 'street'
        && Math.sign(road.points.at(-1).z - datPoint(main, road.at).z) === side)
        .sort((a, b) => a.points.at(-1).x - b.points.at(-1).x);
      for (let index = 1; index < streets.length; index++) {
        const first = streets[index - 1], second = streets[index];
        const a = first.points.at(-1), b = second.points.at(-1);
        if (Math.hypot(a.x - b.x, a.z - b.z) < .01) continue;
        const loop = path('dat-branch', null, [[a.x, a.z], [b.x, b.z]]);
        sideRoads.push({ ...loop, at: first.at, kind: 'connector', width: first.width });
      }
    }
  }
  const networkRandom = datRandom(`dat-network-v4:${seed ?? 'template'}:${id}`);
  if (id === 'do-thi') {
    sideRoads.push(...cityBlockNetwork(main, sideRoads.filter(road => road.kind === 'street'), datPoint, path, networkRandom));
  } else if (spec.generated) {
    sideRoads.push(...ruralLoopRoads(main, sideRoads, datPoint, path, networkRandom));
  }
  const orphanStreets = sideRoads.filter(branch => branch.kind === 'street' && !branch.rejoins
    && !sideRoads.some(other => other !== branch && other.points.some(point =>
      Math.hypot(point.x - branch.points.at(-1).x, point.z - branch.points.at(-1).z) < .01)));
  for (const street of orphanStreets) {
    const a = street.points.at(-1);
    const middle = datPoint(main, street.at + 24);
    const offset = a.z > middle.z ? 16 : -16;
    const b = datPoint(main, street.at + 22, offset);
    const c = datPoint(main, street.at + 32);
    sideRoads.push({ ...path('dat-branch', null, [[a.x, a.z], [b.x, b.z], [c.x, c.z]], { radius: 13 }),
      at: street.at, rejoins: c.at, kind: 'connector', width: street.width });
  }
  const finishAt = main.length - END_BUFFER;
  const pass = spec.scenery === 'highlands' && spec.wideRoad && spec.biome !== 'desert';
  const span = main.points.at(-1).x;
  function elevation(at) {
    if (pass) return passHeight(pathPoint(main, at).x, span);
    return grades.reduce((height, [start, end, peak]) => {
      const fraction = Math.max(0, Math.min(1, (at - start) / (end - start)));
      return height + peak * Math.sin(Math.PI * fraction) ** 2;
    }, 0);
  }
  const plains = spec.scenery === 'plains';
  const highlands = spec.scenery === 'highlands';
  const placeNames = spec.markers?.map(([name, [x, z]]) => [name, Math.max(18, locationOnPath(main, { x, z }).at)]);
  const bridgeStations = placeNames
    ? placeNames.filter(([name]) => name === 'CẦU GÁY').map(([, at]) => at - 4)
    : (plains ? [.113] : highlands ? [.625] : []).map(fraction => main.length * fraction);
  const bridges = bridgeStations.map(at => {
    return { ...datPoint(main, at), at, waterY: elevation(at) - 1.12 };
  });
  const village = plains && spec.biome !== 'coast' ? datPoint(main, placeNames ? 147 : main.length * .265) : null;
  const villageSidewalks = village ? (placeNames
    ? [{ from: 5, to: 143, village: true }]
    : [{ from: village.at - 23, to: village.at + 30, village: true }]) : [];
  const powerPoles = villageSidewalks.flatMap(({ from, to }) => {
    const poles = [];
    for (let at = from + 12; at <= to + 8; at += 23) {
      const edge = datRoadWidth({ ...spec, main }, at);
      const point = datPoint(main, at, edge + 2.55);
      if (sideRoads.every(branch => locationOnPath(branch, point).distance > branch.width + 1)
        && locationOnPath(main, point).distance > edge + 1.85) poles.push(point);
    }
    return poles;
  });

  const leveeAt = plains && spec.biome !== 'coast' && !placeNames ? main.length * .442 : null;
  const envelope = (at, center, radius) => center === null ? 0 : Math.max(0, 1 - ((at - center) / radius) ** 2) ** 2;
  const baseHeightAt = (x, z) => elevation(locationOnPath(main, { x, z }).at);
  // Generated sectors run west to east. Away from the main carriageway,
  // nearest-point projection can jump between bends. Interpolate station by
  // longitude instead, keeping the original cross section on the main road.
  const points=main.points;
  const urban=spec.scenery==='city';
  const monotone=spec.generated&&!pass&&grades.length>0&&points.every((p,i)=>!i||p.x>points[i-1].x);
  const heightAt = (x, z) => {
    if (pass) return passHeight(x, span);
    if (!grades.length && leveeAt === null) return 0;
    let farHeight,blend=0;
    if(monotone){
      let lo=0,hi=points.length-1;
      while(hi-lo>1){
        const mid=(lo+hi)>>1;
        if(points[mid].x<=x)lo=mid;
        else hi=mid;
      }
      const a=points[lo],b=points[hi];
      const t=Math.max(0,Math.min(1,(x-a.x)/(b.x-a.x)));
      const offset=Math.abs(z-(a.z+t*(b.z-a.z)));
      if(offset>8){
        // Urban side streets return to a level district outside the raised
        // arterial. A smooth shoulder leaves room for level building lots.
        if(urban&&offset>=72)return 0;
        const fade=urban?Math.max(0,(offset-12)/60):0;
        farHeight=elevation(a.at+t*(b.at-a.at))*(1-fade*fade*(3-2*fade));
        if(offset>=28)return farHeight;
        const u=(offset-8)/20;
        blend=u*u*(3-2*u);
      }
    }
    const { at, distance } = locationOnPath(main, { x, z });
    const taper = Math.max(0, 1 - Math.max(0, distance - spec.width - .9) / 7);
    const local=elevation(at) + taper * 1.28 * envelope(at, leveeAt, 25);
    return blend?local+(farHeight-local)*blend:local;
  };
  // A sheltered bay behind the beach. Roads spanning it keep the deck elevation.
  const bay = spec.biome === 'coast' ? (x,z) => {
    const shore = 35 + 8*Math.sin(x/37) + 5*Math.sin(x/19);
    return Math.min(x-20,span-x-20,z-shore,208-z);
  } : null;
  const terrainAt = (x, z) => {
    if (bay && bay(x,z)>0) return -Math.min(2,bay(x,z)*.29);
    const ground = heightAt(x, z);
    for (const bridge of bridges) {
      const dx = x - bridge.x, dz = z - bridge.z;
      const along = dx * Math.cos(bridge.angle) + dz * Math.sin(bridge.angle);
      const across = -dx * Math.sin(bridge.angle) + dz * Math.cos(bridge.angle);
      const bend = Math.sin(across * .10) * Math.min(2.2, Math.max(0, Math.abs(across) - 5) * .18);
      const bank = Math.max(0, Math.min(1, (Math.abs(along - bend) - 5) / 5));
      const end = Math.max(0, Math.min(1, (51 - Math.abs(across)) / 7));
      return ground + (Math.min(ground, bridge.waterY - .85) - ground) * (1 - bank) * end;
    }
    return ground;
  };
  let metres = 0;
  for (let at = START; at < finishAt; at++) {
    const next = Math.min(at + 1, finishAt);
    metres += Math.hypot(next - at, elevation(next) - elevation(at));
  }
  const checkpoints = Array.from({ length: Math.ceil((finishAt - START) / CHECKPOINT_SPACING) }, (_, i) =>
    Math.min(finishAt, START + (i + 1) * CHECKPOINT_SPACING));
  const bounds = {
    left: Math.min(...main.points.map(p => p.x)) - 45, right: Math.max(...main.points.map(p => p.x)) + 45,
    top: Math.min(...main.points.map(p => p.z - 110), ...sideRoads.flatMap(road => road.points.map(p => p.z - 35))),
    bottom: Math.max(...main.points.map(p => p.z + 110), ...sideRoads.flatMap(road => road.points.map(p => p.z + 35))),
  };
  const ridges = spec.scenery === 'highlands' ? placeRidges(main, sideRoads, spec.width, jitter) : [];
  const route = { ...options, id, main, sideRoads, ridges, startAt: START, finishAt, metres: Math.round(metres), bounds,
    heightAt, baseHeightAt, terrainAt, bay, bridges, village, leveeAt, checkpoints, destinationAt, highwayEnd: destinationAt,
    townCrossings, townSections, placeNames, villageSidewalks, powerPoles };
  route.fields = fieldPlots(route, jitter).filter(field => bridges.every(bridge => {
    const along = (field.x - bridge.x) * Math.cos(bridge.angle) + (field.z - bridge.z) * Math.sin(bridge.angle);
    return Math.abs(along) > 12 + field.length / 2;
  }));
  let scenery = sceneryObjects(route, jitter);
  if (route.biome === 'desert') {
    route.ridges = ridges.map(ridge => ({ ...ridge, desert: true }));
    scenery = scenery.filter(item => item.kind !== 'terrace' && (item.kind !== 'tree' || item.seed % 3 === 0))
      .map(item => item.kind === 'tree' ? { ...item, cactus: true, label: 'xương rồng' } : item);
  } else if (route.biome === 'steppe' || route.biome === 'coast') {
    route.fields = [];
    scenery = scenery.filter(item => item.kind !== 'tree' || item.seed % 4 === 0);
  }
  return finishSteps(decorateSteps(route, scenery, random, seed));
}

const DAT_SPECS = [
  {
    id: 'do-thi', title: 'Qua khu đô thị', scenery: 'city', detail: 'Phố có vạch sang đường, giao lộ và lối nhập cao tốc.',
    width: 3.8, radius: 21, highwayAt: 260, vertices: [[0, 0], [105, 0], [158, -16], [222, -16], [268, -3], [375, -3]],
    grades: [[194, 295, 1.8]], branches: [
      { at: 58, kind: 'street', ends: [[58, -54], [78, -77]] },
      { at: 58, kind: 'street', ends: [[58, 62]] },
      { at: 237, kind: 'street', ends: [[235, 25], [219, 66]] },
      { at: 237, kind: 'street', ends: [[237, -27], [226, -57]] },
    ],
  },
  {
    id: 'cao-nguyen', title: 'Đèo cao nguyên', scenery: 'highlands', detail: 'Dốc lên xuống, cua liên tiếp, làng ven đèo và đường mòn.',
    width: 3.65, radius: 33, vertices: [[0, 0], [75, 0], [130, -43], [173, -45], [220, -9], [275, 19], [332, 7], [395, 7]],
    grades: [[20, 226, 8.2], [220, 387, 5.7]], branches: [
      { at: 76, kind: 'connector', ends: [[89, -22], [127, -42], [174, -43], [207, -22]], rejoins: 230 },
      { at: 64, kind: 'trail', ends: [[83, 24], [107, 36], [128, 60], [178, 58], [209, 31]], rejoins: 227 },
      { at: 329, kind: 'trail', ends: [[344, -23], [361, -46], [384, -52], [402, -26]], rejoins: 417 },
    ],
  },
  {
    id: 'dong-bang', title: 'Qua đồng bằng', scenery: 'plains', detail: 'Đường làng, ruộng và kênh ven đường, rồi nhập đoạn cao tốc.',
    width: 3.65, radius: 26, highwayAt: 222, vertices: [[0, 0], [113, 0], [169, 22], [211, 22], [255, 3], [438, 3]],
    grades: [[114, 186, 1.3]], branches: [
      { at: 87, kind: 'trail', ends: [[100, 29], [128, 44], [153, 44], [180, 45], [201, 31]], rejoins: 218 },
      { at: 87, kind: 'street', ends: [[87, -35], [106, -54], [160, -58], [201, -34]], rejoins: 216 },
    ],
  },
];
export const DAT_ROUTES = DAT_SPECS.map(spec => defineRoute(spec));

function connectRoutes(...args) {
  return finishSteps(connectSteps(...args));
}

// Both initial loads and incremental streaming consume the same seeded sequence.
function* connectSteps(routes, seed, exploration = null) {
  const points = [], sectors = [], sideRoads = [], ridges = [], townCrossings = [], townSections = [], villageSidewalks = [];
  let { x, z } = exploration?.origin ?? { x: 0, z: 0 };
  const left = x - 45;
  let at = 0;
  for (const [index, route] of routes.entries()) {
    const translate = point => ({ ...point, x: point.x + x, z: point.z + z });
    sectors.push({ route, x, z, at, next: routes[index + 1] });
    points.push(...route.main.points.slice(index ? 1 : 0).map(p => ({ ...translate(p), at: p.at + at })));
    sideRoads.push(...route.sideRoads.map(branch => ({
      ...branch, at: branch.at + at, rejoins: branch.rejoins === undefined ? undefined : branch.rejoins + at,
      points: branch.points.map(translate),
    })));
    townCrossings.push(...route.townCrossings.map(crossing => crossing + at));
    townSections.push(...route.townSections.map(section => ({ from: section.from + at, to: section.to + at })));
    villageSidewalks.push(...route.villageSidewalks.map(section => ({ ...section, from: section.from + at, to: section.to + at })));
    ridges.push(...route.ridges.map(translate));
    ({ x, z, at } = points.at(-1));
  }
  const main = { ...routes[0].main, points, length: at };
  if (exploration?.firstSector === 0 && !routes[0].placeNames) {
    const start = points[0];
    const join = datPoint(main, 45);
    const loop = path('dat-branch', null, [[start.x, start.z], [start.x - 19, start.z - 3],
      [start.x - 22, start.z - 22], [join.x + 3, join.z - 22], [join.x, join.z]], { radius: 9 });
    sideRoads.push({ ...loop, at: 0, rejoins: join.at, kind: 'connector', width: 3.25 });
  }
  const finishAt = main.length - END_BUFFER;
  const sectorAt = at => sectors.findLast(sector => at >= sector.at) ?? sectors[0];
  const reliefAt = exploration ? (x, z) => mountainWeight(seed, exploration.regions, x, z) : null;
  const airportEnabled=exploration?.firstSector===0;
  const sampleSector = name => (x, z) => {
    const weight = reliefAt && name !== 'baseHeightAt' ? reliefAt(x, z) : 0;
    const relief = weight ? weight * mountainRelief(x, z) : 0;
    const outside = exploration ? Math.max(0, -400 - x, -400 - z, z - 1060) : 0;
    const rolling = 2 * Math.sin(x / 125) * Math.cos(z / 136);
    if (outside >= 110) return (rolling + relief)*(airportEnabled?1-smoothJoin(airportGrade(x,z)):1);
    const sector = sectors.findLast(item => x >= item.x) ?? sectors[0];
    const base = sector.route[name](x - sector.x, z - sector.z);
    return base + (rolling - base) * smoothJoin(outside / 110) + relief;
  };
  const heightAt = sampleSector('heightAt');
  const terrainAt = sampleSector('terrainAt');
  const baseHeightAt = sampleSector('baseHeightAt');
  const checkpoints = Array.from({ length: Math.ceil((finishAt - START) / CHECKPOINT_SPACING) }, (_, i) =>
    Math.min(finishAt, START + (i + 1) * CHECKPOINT_SPACING));
  let metres = 0;
  const startPoint = pathPoint(main, START);
  let previousHeight = baseHeightAt(startPoint.x, startPoint.z);
  for (let at = START; at < finishAt; at++) {
    if ((at - START) % 64 === 0) yield;
    const next = Math.min(at + 1, finishAt);
    const b = pathPoint(main, next);
    const height = baseHeightAt(b.x, b.z);
    metres += Math.hypot(next - at, height - previousHeight);
    previousHeight = height;
  }
  const bounds = { left: Math.min(left, ...sectors.map(sector => sector.x + sector.route.bounds.left)),
    right: Math.max(x + 45, ...sectors.map(sector => sector.x + sector.route.bounds.right)),
    top: Math.min(...sectors.map(sector => sector.z + sector.route.bounds.top)),
    bottom: Math.max(...sectors.map(sector => sector.z + sector.route.bounds.bottom)) };
  const ring = exploration ? regionalRingRoads(main, sectors, seed, exploration.firstSector) : [];
  const labRoads = exploration ? roadLabDistricts(sectors, ring, seed, exploration.firstSector) : [];
  const links = exploration ? worldLinks(sectors, ring, seed, exploration.firstSector) : [];
  const gateway=seed==='vdo3'&&exploration?.firstSector===0&&links.find(r=>r.worldId==='-2/0/z');
  if(gateway)gateway.residential=true;
  const outerRoads = [...ring, ...labRoads, ...links];
  const airport=airportEnabled&&airportRoad(links);
  if(airport)outerRoads.push(airport);
  if (outerRoads.length) {
    sideRoads.push(...outerRoads);
    for (const road of outerRoads) {
      for (const point of road.points) {
        bounds.left = Math.min(bounds.left, point.x - 24);
        bounds.right = Math.max(bounds.right, point.x + 24);
        bounds.top = Math.min(bounds.top, point.z - 44);
        bounds.bottom = Math.max(bounds.bottom, point.z + 44);
      }
    }
  }
  yield;
  const clearance = Math.max(6, ...ridges.map(r => Math.max(r.radiusX, r.radiusZ) + 4));
  const nearOuter = datPavementIndex({ sideRoads: outerRoads }, null, Math.max(32, clearance));
  const route = {
    id: 'lien-tuyen', title: 'Liên tuyến DAT', detail: 'Phố trung tâm → Cao nguyên → Đồng bằng → Phố ven sông.',
    main, sideRoads, sectors, sectorAt, heightAt, terrainAt, reliefAt, checkpoints, townCrossings, townSections, villageSidewalks,
    ridges: ridges.filter(ridge => !nearOuter(ridge, { margin: Math.max(ridge.radiusX, ridge.radiusZ) + 3 + 1e-9 })),
    startAt: START, finishAt, metres: Math.round(metres),
    bounds,
    ...(exploration && { id: 'kham-pha', title: 'Khám phá liên vùng',
      detail: exploration.regions ? exploration.regions.map(frontierName).join(' · ') : 'Lái qua phố, cao nguyên và đồng bằng. Các khu mới nối tiếp theo đường bạn chạy.',
      regions: exploration.regions, exploration: true, firstSector: exploration.firstSector, seed }),
  };
  yield;

  const objects = sectors.flatMap(({ route: sector, x, z, next }) => sector.sceneryObjects.filter(object =>
    !next || object.kind !== 'rail' || object.at < sector.main.length - 27).map(object => ({
    ...object, x: object.x + x, z: object.z + z,
    footprint: { ...object.footprint, x: object.footprint.x + x, z: object.footprint.z + z },
  }))).filter(object => !nearOuter(object, { margin: Math.hypot(object.footprint.halfLength, object.footprint.halfWidth) + 1e-9 }));
  const roadsideRoads = [...ring.filter(road => road.rejoins !== undefined), ...labRoads];
  const nearRoad = datPavementIndex(route, () => 13 - 5.8, 6);
  for (const road of roadsideRoads) {
    yield;
    const section = sectorAt(road.at).route;
    if (section.scenery === 'highlands' || section.biome === 'steppe') continue;
    const random = datRandom(`dat-ring-houses:${seed}:${road.points[0].x.toFixed(1)}:${road.points[0].z.toFixed(1)}`);
    const city = section.scenery === 'city';
    for (let at = 24; at < road.length - 18; at += city ? 26 : 43) {
      for (const side of [-1, 1]) {
        const point = datPoint(road, at + random() * 7, side * (10 + random() * 2));
        if (nearRoad(point, { margin: 5.8 })
          || objects.some(object => Math.abs(object.x - point.x) < 10 && Math.hypot(object.x - point.x, object.z - point.z) < 10)) continue;
        const angle = point.angle + (side > 0 ? Math.PI : 0);
        objects.push(solid('building', 'nhà', { ...point, angle }, DAT_BUILDING_WIDTH, DAT_BUILDING_DEPTH,
          { height: city ? 5.6 + random() * 4.4 : 3.1 + random(), city, index: Math.floor(random() * 24) }));
      }
    }
  }
  if (links.length) objects.push(...frontierScenery(links, seed, datPavementIndex(route, datRoadWidth), route.regions));
  const shores = sectors.filter(s=>s.route.bay);
  if (shores.length) {
    route.inBay = p => shores.some(s=>s.route.bay(p.x-s.x,p.z-s.z)>2);
    for (let i=objects.length-1;i>=0;i--) if (route.inBay(objects[i])) objects.splice(i,1);
  }
  yield;
  const world = yield* decorateSteps(route, objects, datRandom(`dat-v1:${seed ?? 'template'}:junctions`), seed);
  if (exploration) {
    yield;
    world.places = servicePoints(world, datRoadWidth);
    yield;
    openDriveways(world);
    fillCityFrontage(world);
    yield;
    addParks(world);
    yield;
    yield* addCityLots(world);
    openCityGates(world);
    if(world.firstSector===0 && (!world.regions||world.regions.includes('city')))installDistrict(world,datRoadWidth);
    installRailway(world,datRoadWidth);
    installInfrastructure(world,datRoadWidth);
    installAirport(world);
    if(seed==='vdo3'&&world.firstSector===0){
      world.branchRails=world.branchRails.filter(o=>!(Math.abs(o.x-402.21)<4&&Math.abs(o.z+107.66)<.8));
      installHaiVan(world,datRoadWidth);
      installChurches(world,datRoadWidth);
      installNorthCenter(world);
      // Dress the existing western spine after service points have stable IDs.
      if(gateway){
        // Use the same offset normals, swept clearance and collision footprint as city kerbs.
        const strips=yield* kerbSteps({main:gateway},[{from:9,to:gateway.length-9}],()=>gateway.width,world.pavement);
        for(const k of strips){
          k.roadId=gateway.worldId;
          k.lowered=k.at<13||k.at>gateway.length-13;
        }
        for(let at=55;at<gateway.length-36;at+=24){
          for(const side of [-1,1]){
            const lot=datPoint(gateway,at,side*14),tree=datPoint(gateway,at+8,side*7);
            for(const o of [
              solid('building','nhà',lot,DAT_BUILDING_WIDTH,DAT_BUILDING_DEPTH,{city:true,height:4+(at%5)*.6,index:at%23}),
              solid('tree','thân cây',tree,.4,.4,{scale:1+side*.12,seed:at})
            ]){
              const margin=o.kind==='tree'?2:6;
              if((o.x> -632&&(o.kind==='building'||o.z>260))||world.inBay?.(o)||world.pavement(o,{margin})||
                world.objects.some(b=>Math.hypot(o.x-b.x,o.z-b.z)<margin+6))continue;
              world.objects.push(o);
            }
          }
        }
        const entrances=world.objects.filter(o=>o.kind==='building'&&o.name==='nhà'&&o.height<7&&
          Math.abs(o.x+650)<40&&o.z>10&&o.z<310).map(o=>locationOnPath(gateway,o)).filter(p=>p.distance<19);
        for(const k of strips)if(entrances.some(p=>Math.abs(p.at-k.at)<2))k.lowered=true;
        world.kerbs.push(...rampKerbs(strips));
      }
    }
    if(seed===passSeed && world.firstSector===0){
      installPass(world);
      world.places.push(...world.pass.stations);
      preparePumps(world.pass.stations);
      world.pavement=datPavementIndex(world,datRoadWidth);
    }
    if(seed==='vdo3')installContainerYard(world,datRoadWidth);
    if(world.seed==='vdo3'&&world.sideRoads.some(r=>r.worldId==='access/2/4')){world.farms=farmStops;installVillage(world,datRoadWidth);installMill(world,datRoadWidth);}
  }
  if(gateway){
    installCorridors(world);
    const services=layByServices();
    preparePumps(services);
    world.places.push(...services);
    installLandscapes(world);
    openHomeFrontages(world);
    world.pavement=datPavementIndex(world,datRoadWidth);
  }
  return world;
}

export const DAT_LONG_ROUTE = connectRoutes(DAT_ROUTES);

export function createDeliveryRoute() {
  const approach = [[0, 0], [45, 0], [82, -12], [115, -12], [149, 0], [186, 0]];
  const route = defineRoute({
    id: 'giao-hang-c1', title: 'Giao hàng C1', detail: 'Chở hàng từ kho đến chợ ven sông, sau đó lùi vào ô giao hàng.',
    scenery: 'city', width: 4.8, radius: 12,
    vertices: [...approach, [186, 34], [198, 48], [245, 48]],
    grades: [], branches: [], seed: 'delivery-c1-v1', delivery: true,
  });
  const apron = DELIVERY_APRON;
  const deliveryObjects = [DELIVERY_DEPOT, DELIVERY_MARKET].flatMap(site => [
    solid('delivery-building', site.name, { ...site, angle: 0 }, 9, 7, { market: site === DELIVERY_MARKET }),
    sign({ x: site.x + 6, z: site.z - 4, angle: Math.PI / 2 }, site.text, { height: 1.6 }),
  ]);
  const cornerAt = (x, z) => locationOnPath(route.main, { x, z }).at;
  const street = { ...path('dat-branch', null, [[171, 0], [259, 0]]), kind: 'connector', width: route.width, at: cornerAt(186, 0) };
  const trafficRoad = path('dat', null, [...approach, [259, 0]], { radius: 12 });
  const delivery = {
    ...route,
    bounds: { ...route.bounds, right: 304 },
    sideRoads: [street],
    trafficRoad,
    objects: [...route.objects.filter(object => (object.at ?? 0) > 26
      && !(object.x > apron.left - 8 && object.z > apron.top - 7)
      && !(object.x > 169 && Math.abs(object.z) < 9)),
      ...deliveryObjects],
    deliverySteps: [
      { at: cornerAt(186, 0), direction: 'right', text: 'Rẽ phải vào đường chợ' },
      { at: cornerAt(190, 40), direction: 'left', text: 'Theo cua trái vào sân giao hàng' },
      { at: route.finishAt, direction: 'straight', text: 'Tiến tới vạch căn lùi' },
    ],
  };
  return { ...delivery, pavement: datPavementIndex(delivery, datRoadWidth),
    trafficPlan: datTrafficPlan(delivery, datRandom('c1-market-traffic-v1')) };
}

const EXPLORATION_SECTORS = 6;
const EXPLORATION_STRIDE = 4;
const EXPLORATION_LOOKAHEAD = 220;
function explorationSector(seed, index, regions) {
  const random = datRandom(`dat-explore-v3:${seed}:${index}`);
  const selected = regions?.[index % regions.length];
  const template = selected ? { city: 0, highlands: 1, desert: 1, plains: 2, steppe: 2, coast: 2, industry: 0 }[selected]
    : explorationRegion(seed, index);
  // Keep the seeded road profile stable across upgrades and vary its landscape.
  const base = DAT_SPECS[template];
  const dry = Math.floor(index / 3) % 2 === 1;
  const biome = selected ?? (dry && template === 1 ? 'desert' : dry && template === 2 ? 'steppe' : base.scenery);
  const title = selected ? frontierName(selected) : biome === 'desert' ? 'Sa mạc đá đỏ' : biome === 'steppe' ? 'Thảo nguyên' : base.title;
  const spec = { ...base, biome, title };
  const original = explorationVertices(random, spec.scenery);
  const vertices = biome === 'highlands'
    ? mountainPass(original.at(-1)[0], datRandom(`pass:${seed}:${index}`)) : original;
  const radius = 19 + random() * 16;
  const length = path('dat', null, vertices, { radius }).length;
  const stationScale = length / DAT_ROUTES[template].main.length;
  return defineRoute({ ...spec, generated: true, wideRoad: true, width: 4.8, radius, vertices,
    highwayAt: spec.highwayAt === undefined ? undefined : spec.highwayAt * stationScale,
    grades: biome === 'coast' ? [] : spec.grades.map(([from, to, peak]) => [from * stationScale, to * stationScale, peak * (.85 + random() * .3)]),
    branches: explorationBranches(random, spec.scenery, length),
  }, `${seed}:${index}`);
}

export function generateDatExploration(seed, selection = [], { firstSector = 0, origin } = {}) {
  const valid = [...new Set(selection.filter(id => DAT_REGIONS.includes(id)))];
  const regions = valid.length ? valid : undefined;
  const sectors = Array.from({ length: EXPLORATION_SECTORS }, (_, index) => explorationSector(seed, firstSector + index, regions));
  return connectRoutes(sectors, seed, { firstSector, origin, regions });
}

export function resumeExploration(saved, vehicle) {
  const world = generateDatExploration(saved.seed, saved.regions, saved);
  const run = newDatRun(world, vehicle);
  Object.assign(run.car, { x:saved.x, z:saved.z, yaw:saved.yaw });
  if(world.pass&&saved.shipment&&!saved.bike)loadShipment(run.car,saved.shipment.id,saved.shipment.stage,saved.shipment.damage);
  run.car.energy = saved.energy ?? 100;
  run.car.damage = saved.damage ?? 0;
  run.car.dust=Number.isFinite(saved.dust)?Math.min(100,Math.max(0,saved.dust)):0;
  run.progress = locationOnPath(world.main, saved).at;
  run.car.datTraffic = newDatTraffic(world, run.progress, quietDatTraffic(datHour(run.car)));
  streamFrontier(run);
  return run;
}

// Keep speculative geometry out of checkpoints and release it with the run.
const pendingWindows = new WeakMap();

function windowDirection(run, distance) {
  const { route, car } = run;
  if(route.national&&(Math.abs(car.z)>1300||car.x>3000&&corridorAt(car,130)))return 0;
  if (car.x >= route.main.points.at(-1).x - distance) return 1;
  if (route.firstSector > 0 && car.x <= route.main.points[0].x + distance) return -1;
  return 0;
}

function nextWindow(run, direction) {
  const { route } = run;
  const cached = pendingWindows.get(run);
  if (cached?.source === route.sectors && cached.direction === direction) return cached;
  const firstSector = Math.max(0, route.firstSector + direction * EXPLORATION_STRIDE);
  const oldIndex = Math.max(0, firstSector - route.firstSector);
  const shared = route.sectors[oldIndex];
  const sharedIndex = route.firstSector + oldIndex - firstSector;
  const sectors = Array.from({ length: EXPLORATION_SECTORS }, (_, i) =>
    route.sectors[firstSector + i - route.firstSector]?.route);
  const pending = { source: route.sectors, direction, sectors, firstSector, shared, sharedIndex };
  pendingWindows.set(run, pending);
  return pending;
}

function buildWindowStep(run, pending) {
  const { sectors, firstSector, shared, sharedIndex, direction } = pending;
  const index = direction > 0 ? sectors.indexOf(undefined) : sectors.lastIndexOf(undefined);
  if (index >= 0) {
    const absolute = firstSector + index;
    sectors[index] = run.sectorFactory?.(absolute) ?? explorationSector(run.route.seed, absolute, run.route.regions);
    return;
  }
  const origin = { x: shared.x, z: shared.z };
  for (const sector of sectors.slice(0, sharedIndex)) {
    const end = sector.main.points.at(-1);
    origin.x -= end.x;
    origin.z -= end.z;
  }
  pending.steps ??= connectSteps(sectors, run.route.seed, { firstSector, origin, regions: run.route.regions });
  const until = performance.now() + 4;
  do {
    const step = pending.steps.next();
    if (step.done) {
      pending.next = step.value;
      break;
    }
  } while (performance.now() < until);
}

export function prepareDatAhead(run) {
  const { route } = run;
  if (run.completed || !(route.exploration || route.continuous) || !route.sectors) return;
  if (prepareFrontier(run)) return true;
  const direction = windowDirection(run, 650);
  if (!direction) {
    pendingWindows.delete(run);
    return;
  }
  const pending = nextWindow(run, direction);
  if (!pending.next) buildWindowStep(run, pending);
  return !pending.next;
}

function frontierScenery(roads, seed, pavement, regions) {
  const objects = [];
  for (const road of roads) {
    const random = datRandom(seed + '/lots/' + road.worldId);
    for (let at = 26; at < road.length - 22; at += 26) {
      const point = datPoint(road, at, (random() < .5 ? -1 : 1) * (12 + random() * 6));
      const biome = frontierBiome(seed, point.x, point.z, regions);
      if (!biome || pavement(point, { margin: 6 })) continue;
      const city = biome === 'city' || biome === 'industry';
      const village=road.national&&!road.rest&&road.category!=='express'&&at%78===26;
      if (village || city || (biome === 'plains' && random() < .55)) {
        const height=city ? 6 + random() * 13 : 3.5;
        objects.push(solid('building', 'nhà', point, DAT_BUILDING_WIDTH, DAT_BUILDING_DEPTH,
          { city, villageHouse:!!village, region:village?road.from:undefined, height:village||road.residential&&at%78===26?5.6:height, index: Math.floor(random() * 24) }));
      } else if (biome !== 'steppe' || random() < .25) {
        const cactus = biome === 'desert';
        objects.push(solid('tree', cactus ? 'xương rồng' : 'thân cây', point, .4, .4,
          { cactus, scale: .8 + random() * .6, seed: Math.floor(random() * 500) }));
      }
    }
  }
  return objects;
}

// Keep rated checkpoints and traffic on the original spine. Only the nearby
// exterior grid moves, and it is always derived from the unmodified corridor.
function* frontierSteps(core, exploration, center) {
  const extra = center.national?[]:frontierRoads(core.seed, center, core.sideRoads);
  const x = center.i * WORLD_STEP, z = center.j * WORLD_STEP;
  const bounds = { left: x - 780, right: x + 780, top: z - 780, bottom: z + 780 };
  const sideRoads = core.national?[...new Set([...core.sideRoads,...extra,...localStrips({x,z})])]:[...core.sideRoads,...extra];
  const local = { ...core, exploration, corridor: core, frontier: center, bounds, sideRoads };
  yield;
  local.pavement = datPavementIndex(local, datRoadWidth);
  yield;
  const towns = center.national ? nearbyTowns({x,z}).flatMap(hub=>townLots(hub.id)).filter(t=>Math.abs(t.x-x)<760&&Math.abs(t.z-z)<760&&!local.pavement(t,{margin:4.4}))
    .map(({x,z,angle,at,...lot})=>solid('building','nhà phố',{x,z,angle,at},DAT_BUILDING_WIDTH,DAT_BUILDING_DEPTH,{...lot,city:true,frontage:true,region:lot.town})) : [];
  local.townSites = townSites(towns);
  towns.push(...towns.filter(o=>o.index%3!==1).map(o=>{
    const out=-o.side*4.3,along=(o.index%5-2)*1.5;
    const p={x:o.x+Math.cos(o.angle)*along-Math.sin(o.angle)*out,z:o.z+Math.sin(o.angle)*along+Math.cos(o.angle)*out,angle:o.angle+Math.PI/2,at:o.at};
    return solid('city-prop','xe máy đỗ',p,1.8,.7,{parkedBike:true,yaw:-o.angle+(o.side>0?0:Math.PI)});
  }));
  local.objects = [...core.objects, ...frontierScenery(center.national?localStrips({x,z},430):extra, core.seed, local.pavement, core.regions).filter(o=>!(core.national&&landscape(o,300))&&!inChurchLot(core.churches,o)&&(!core.airport||!airportLot(o.x,o.z))&&!towns.some(t=>Math.abs(t.x-o.x)<13&&Math.abs(t.z-o.z)<13)), ...towns];
  yield;
  const rails = core.branchRails.filter(rail => Math.abs(rail.x - x) < 700 && Math.abs(rail.z - z) < 700
    && !local.pavement(rail, { margin: .14 }));
  local.branchRails = rails.concat(datBranchRails({ ...local, sideRoads: extra }, datRoadWidth, local.pavement));
  yield;
  local.places = (yield* servicePointSteps(local, datRoadWidth)).filter(p=>!core.national||!landscape(p,125));
  if(core.national){
    const stops=core.places.filter(p=>p.layBy);
    local.places=local.places.filter(p=>!stops.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<24));
    local.places.push(...stops);
    local.objects=local.objects.filter(o=>!stops.some(s=>Math.abs(o.x-s.x)<24&&inForecourt(s,o,5)));
  }
  yield;
  openDriveways(local);
  yield;
  openCityGates(local);
  openHomeFrontages(local);
  return local;
}

function frontierAt(route, rider) {
  const current = route.frontier;
  const remote = route.national && outsideCity(rider) && corridorAt(rider, 180);
  return remote ? (current?.national && Math.abs(current.i*WORLD_STEP-rider.x) < 240 && Math.abs(current.j*WORLD_STEP-rider.z) < 240
    ? current : { i: Math.round(rider.x/WORLD_STEP), j: Math.round(rider.z/WORLD_STEP), national: true })
    : route.haiVan&&haiVanZone(rider)||route.pass && rider.z < -450 && rider.x > -100 && rider.x < 2350
    ? null : frontierCenter(rider, current?.national ? null : current);
}

// The next window is prepared in short slices while the rider approaches it.
const upcomingFrontiers = new WeakMap();
const sameFrontier = (a, b) => a.i === b.i && a.j === b.j && !a.national === !b.national;
function runFrontier(pending, until = Infinity) {
  while (!pending.local) {
    const step = pending.steps.next();
    if (step.done) pending.local = step.value;
    else if (performance.now() >= until) return false;
  }
  return true;
}
function prepareFrontier(run) {
  const { car, route } = run;
  if (!route.national || !(route.exploration || route.continuous)) return false;
  const rider = car.onFoot?.bike ? car.onFoot : car;
  const speed = Math.abs(car.onFoot?.bike?.speed ?? car.speed);
  if (speed < .5) return false;
  let center = null;
  for (let ahead = 20; ahead <= 60 + speed * 6; ahead += 20) {
    const next = frontierAt(route, { x: rider.x - Math.sin(rider.yaw) * ahead, z: rider.z - Math.cos(rider.yaw) * ahead });
    if (!next || next === route.frontier) continue;
    center = next;
    break;
  }
  if (!center) return false;
  const core = route.corridor ?? route;
  let pending = upcomingFrontiers.get(run);
  if (!pending || pending.core !== core || pending.exploration !== route.exploration || !sameFrontier(pending.center, center)) {
    pending = { core, center, exploration: route.exploration, steps: frontierSteps(core, route.exploration, center) };
    upcomingFrontiers.set(run, pending);
  }
  if (!runFrontier(pending, performance.now() + 3)) return true;
  // The renderer needs these two lists in the frame that enters the window.
  if (!pending.homes) { pending.homes = homeLots(pending.local); return true; }
  if (!pending.lights) { pending.lights = streetGrid(pending.local, datRoadWidth); return true; }
  return false;
}

function streamFrontier(run) {
  const { car, route } = run;
  // The parked car stays behind when the player borrows a two-wheeler.
  const rider = car.onFoot?.bike ? car.onFoot : car;
  const center = frontierAt(route, rider);
  if (center === (route.frontier ?? null)) {
    if (!center && !route.pass && car.blockCars?.length) car.blockCars = [];
    return;
  }
  const core = route.corridor ?? route;
  if (!center) {
    run.route = { ...core, exploration: route.exploration };
  } else {
    let pending = upcomingFrontiers.get(run);
    if (!pending || pending.core !== core || pending.exploration !== route.exploration || !sameFrontier(pending.center, center))
      pending = { center, steps: frontierSteps(core, route.exploration, center) };
    runFrontier(pending);
    upcomingFrontiers.delete(run);
    run.route = pending.local;
  }
  car.course.heightAt=run.route.heightAt;
  car.blockCars = !center&&route.pass?passCars(route.pass):blockCars(run.route,car.blockCars);
  car.examBounds = run.route.bounds;
}

function streamExploration(run) {
  const { route, car } = run;
  const direction = windowDirection(run, EXPLORATION_LOOKAHEAD);
  if (!direction) return;
  const pending = nextWindow(run, direction);
  // Teleports and background tabs can reach the boundary before idle work runs.
  while (!pending.next) buildWindowStep(run, pending);
  pendingWindows.delete(run);
  const { next, sharedIndex, shared } = pending;
  const shift = next.sectors[sharedIndex].at - shared.at;
  const at = locationOnPath(next.main, car).at;
  const quiet = quietDatTraffic(datHour(car));
  const nearby = car.datTraffic.filter(bot => bot.visible && Math.hypot(bot.x - car.x, bot.z - car.z) < 180);
  nearby.forEach(bot => { bot.at += shift; if(bot.detour){bot.detour.from+=shift;bot.detour.exit+=shift} });
  car.datTraffic = [...nearby, ...newDatTraffic(next, at, quiet).filter(bot => Math.abs(bot.at - at) > 190)];

  const walkerKey = (walker, offset) =>
    `${Math.round((walker.junction.at + offset) * 100)}:${walker.person.side}:${walker.junction.people.indexOf(walker.person)}`;
  const oldWalkers = new Map([...car.datWalkers.values()].map(walker => [walkerKey(walker, shift), walker]));
  car.datWalkers = datWalkers(next);
  for (const walker of car.datWalkers.values()) {
    const prior = oldWalkers.get(walkerKey(walker, 0));
    if (!prior) continue;
    const { junction, person } = walker;
    Object.assign(walker, prior, { junction, person });
    junction.phaseOffset = prior.junction.phaseOffset;
  }
  if (route.continuous) {
    run.route = { ...next, title: route.title, detail: route.detail, continuous: true,
      ratedOffset: route.ratedOffset, exploration: route.exploration, metres: route.metres,
      startAt: route.startAt + shift, finishAt: route.finishAt + shift,
      checkpoints: route.checkpoints.map(checkpoint => checkpoint + shift) };
  } else run.route = next;
  run.progress = at;
  car.examBounds = next.bounds;
  car.course.heightAt = next.heightAt;
}

const BUI_XA_DETAIL = 'Từ Bùi Xá qua Quốc lộ 38, ĐT.281 và Cầu Gáy, rồi nối tiếp vào các khu tự sinh.';

export function prepareContinuousDat(run, { startInBuiXa = false } = {}) {
  const registered = run.route;
  run.registeredRouteId = registered.id;
  // Keep the rated spine and checkpoints. Add cross streets to the first city on that spine.
  const prelude = (registered.sectors?.map(sector => sector.route) ?? [registered]).map(section => {
    if (section.id !== 'do-thi') {
      const spec = DAT_SPECS.find(candidate => candidate.id === section.id);
      return spec ? defineRoute({ ...spec, wideRoad: true }, run.id) : section;
    }
    const city = DAT_SPECS[0];
    const localStreets = [111, 173].flatMap(at => [-1, 1].map(side => ({
      at, kind: 'street', ends: [[at, side * 28], [at + 8, side * 57]],
    })));
    return defineRoute({ ...city, wideRoad: true, generated: true, branches: [...city.branches, ...localStreets] }, run.id);
  });
  const origin = startInBuiXa ? defineRoute({
    id: 'bui-xa', title: 'Ninh Xá · Bùi Xá – Cầu Gáy', scenery: 'plains', width: 3.65, radius: 6,
    grades: [], branches: [], wideRoad: true, ...projectBuiXa(),
  }, run.id) : null;
  const ratedOffset = origin?.main.length ?? 0;
  if (origin) prelude.unshift(origin);
  run.sectorFactory = index => prelude[index] ?? explorationSector(run.id, index - prelude.length + 1);
  const sectors = Array.from({ length: EXPLORATION_SECTORS }, (_, index) => run.sectorFactory(index));
  const world = connectRoutes(sectors, run.id, { firstSector: 0 });
  const checkpoints = origin ? registered.checkpoints.map(at => at + ratedOffset) : registered.checkpoints;
  run.route = { ...world, exploration: false, continuous: true, checkpoints,
    finishAt: registered.finishAt + ratedOffset, metres: registered.metres, title: 'Chạy DAT liên vùng',
    detail: origin ? BUI_XA_DETAIL : 'Qua đô thị, đồng bằng và cao nguyên.',
    ...(origin && { ratedOffset }) };
  if (origin) {
    run.progress = run.checkpoint ? checkpoints[run.checkpoint - 1] : world.startAt;
    const point = datPoint(world.main, run.progress, DAT_LANE);
    Object.assign(run.car, { x: point.x, z: point.z, yaw: -point.angle - Math.PI / 2 });
  }
  run.car.examBounds = world.bounds;
  run.car.course.heightAt = world.heightAt;
  run.car.datTraffic = newDatTraffic(run.route, run.progress, quietDatTraffic(datHour(run.car)));
  run.car.datWalkers = datWalkers(world);
  run.distanceDriven = Math.max(0, run.progress - registered.startAt);
  return run;
}

export function restoreDatPosition(run, saved) {
  const { route, car } = run;
  if (!saved || saved.id !== run.id || saved.routeId !== run.registeredRouteId
    || saved.checkpoint < run.checkpoint || saved.checkpoint > route.checkpoints.length) return;

  // Regenerate the saved window from the trip seed and its world-space origin.
  const world = saved.firstSector === 0 ? route : connectRoutes(
    Array.from({ length: EXPLORATION_SECTORS }, (_, index) => run.sectorFactory(saved.firstSector + index)),
    run.id, { firstSector: saved.firstSector, origin: { x: saved.originX, z: saved.originZ } },
  );
  const { left, right } = world.bounds;
  if (saved.x > right || (saved.firstSector > 0 && saved.x < left)
    || !Number.isSafeInteger(Math.floor(saved.z)) || !Number.isSafeInteger(Math.floor(saved.x))) return;

  const shift = saved.startAt - route.startAt;
  run.route = { ...world, title: route.title, detail: route.detail, continuous: true,
    ratedOffset: route.ratedOffset, exploration: route.exploration, metres: route.metres,
    startAt: saved.startAt, finishAt: route.finishAt + shift,
    checkpoints: route.checkpoints.map(at => at + shift) };
  run.progress = locationOnPath(world.main, saved).at;
  run.checkpoint = saved.checkpoint;
  run.creditReached = !route.exploration && saved.checkpoint === route.checkpoints.length;
  run.distanceDriven = saved.distanceDriven;
  run.elapsed = Math.max(run.elapsed, saved.elapsed);
  Object.assign(car, { x: saved.x, z: saved.z, yaw: saved.yaw,
    datClock: Math.max(car.datClock, saved.clock), examBounds: world.bounds });
  car.course.heightAt = world.heightAt;
  car.datTraffic = newDatTraffic(run.route, run.progress, quietDatTraffic(datHour(car)));
  car.datWalkers = datWalkers(world);
  streamFrontier(run);
}

export function continueDatAfterCredit(run) {
  run.route = { ...run.route, exploration: true };
  run.creditReached = false;
}

export function generateDatRoute(routeId, tripId) {
  if (routeId === DAT_LONG_ROUTE.id) return connectRoutes(DAT_SPECS.map(spec => defineRoute(spec, tripId)), tripId);
  return defineRoute(DAT_SPECS.find(spec => spec.id === routeId), tripId);
}

export function datHighway(route, at, distancePastEntry = 28) {
  const sector = route.sectors?.length ? route.sectorAt(at) : null;
  const road = sector?.route ?? route;
  const local = at - (sector?.at ?? 0);
  return road.highwayAt !== undefined && local >= road.highwayAt + distancePastEntry
    && local < (road.highwayEnd === undefined ? sector?.next ? road.main.length - 24 : Infinity : road.highwayEnd - 27);
}

export function newDatRun(route, vehicle, saved) {
  const checkpoint = Math.min((saved?.milestone ?? 0) * DAT_SAVE_INTERVAL, route.checkpoints.length);
  const progress = route.checkpoints[checkpoint - 1] ?? route.startAt;
  const start = datPoint(route.main, progress, route.exploration ? route.sectors[0].route.width / 2 : DAT_LANE);
  const car = newSession({
    id: 'chay-dat', title: route.title, lines: [], heightAt: route.heightAt,
    start: { ...start, yaw: -start.angle - Math.PI / 2 },
  }, route.bounds, vehicle);
  if(route.pass)Object.assign(car,passStart(route.pass,vehicle),{blockCars:passCars(route.pass)});
  if (route.exploration) Object.assign(car, {energy:100,damage:0});
  car.datClock = saved?.seconds ?? 0;
  car.datStartedAt = saved?.started_at ? Date.parse(saved.started_at) : Date.now();
  car.datTraffic = newDatTraffic(route, progress, quietDatTraffic(datHour(car)));
  car.datWalkers = datWalkers(route);
  return { id: saved?.id ?? (route.delivery ? newDeliveryId() : route.seed ?? newId()), route, car, checkpoint, progress, elapsed: saved?.seconds ?? 0,
    savedMilestone: saved?.milestone ?? 0, pedalPressure: { throttle: 0, brake: 0 }, completed: false,
    ...(route.exploration && { distanceDriven: 0 }),
    ...(route.delivery && { delivery: { phase: 'drive', reversedIn: false, line: false, contact: false } }) };
}

// Passengers follow an authoritative pose without simulating a second driver.
export function followRide(run,s){
  const car=run.car;
  Object.assign(car,{x:s.x,z:s.z,speed:s.speed,yaw:s.yaw,steer:s.steer,datClock:s.clock});
  car.travel+=s.speed*.05;
  streamExploration(run);
  streamFrontier(run);
  car.datTraffic.length=0;
  car.datWalkers.clear();
  if(car.blockCars?.length)car.blockCars=[];
  run.progress=locationOnPath(run.route.main,car).at;
}

export function advanceDat(run, input, dt) {
  if (run.completed) return;
  if ((run.route.exploration || run.route.continuous) && run.route.sectors) {
    streamExploration(run);
    streamFrontier(run);
  }
  const { route, car } = run;
  car.datClock += dt;
  checkParkVisit(car);
  if(route.churches)stepParish(route,car,dt);
  stepChurchDoors(route,car.onFoot,dt,car);
  stepShutter(route.personalGarage,car,dt);
  car.rail=nearbyRail(route,car);
  if(!run.race&&!run.tutorial)updateInfrastructure(run,dt);
  if (run.trafficNotice && car.datClock >= run.trafficNotice.until) {
    if (car.notice === run.trafficNotice.text) car.notice = '';
    run.trafficNotice = null;
  }
  if (!car.onFoot && car.datClock < run.walkerBrakeUntil && car.gear === run.walkerBrakeGear) {
    input = {...input, throttle:false, brake:true, brakeLevel:1};
  }
  const before = locationOnPath(route.main, car);
  if (run.online) {
    if(car.datTraffic.length) car.datTraffic=[];
    if(car.blockCars?.length) car.blockCars=[];
    car.datWalkers.clear();
  } else advanceDatTraffic(route, car, before.at, dt);
  if(car.blockCars?.[0]?.passCar)advancePassCars(route.pass,car,dt);
  else if (car.blockCars?.length) advanceBlockCars(route,car,dt,quietDatTraffic(datHour(car)));
  if(advanceDeck(car,dt,input.weather)||advanceRiver(car,dt)||steerSkiff(car,dt)||advanceSkiff(car,dt)||advanceFerry(car,dt))return;
  const wet=car.climate?.auto?Math.max(car.climate.wet,car.climate.cover*.45):input.weather==='rain'?1:0;
  car.roadWet=wet+((car.roadWet??wet)-wet)*Math.exp(-dt/(wet?2:12));
  advanceNeighbors(route,car,dt,run.online);
  const flooded=car.streetEvents?.some(e=>inFlood(car.onFoot??car,e));
  car.rainLevel=route.exploration&&!run.race?rainLevel(car.rainLevel??0,input.weather==='rain'?(car.climate?.auto?car.climate.strength:rainStrength(car.datClock)):0,dt):0;
  car.waterDepth=flooded?floodDepth(car.rainLevel):0;
  car.crosswind=crosswind(car);
  if (car.onFoot) {
    if(flooded&&car.onFoot.bike)car.onFoot.bike.speed*=Math.exp(-waterDrag(car.waterDepth,car.onFoot.bike.vehicle,true)*dt);
    if(route.exploration&&!run.tutorial&&car.onFoot.bike?.vehicle.motor&&!car.onFoot.bike.side){
      const pos=locationOnPath(route.main,car.onFoot);
      const onMain=pos.distance<datRoadWidth(route,pos.at)+.15;
      car.roadLimit=onMain?postedSpeedLimit(route,pos.at,car.onFoot.yaw):50;
      monitorRoad(car,route,pos.at,onMain,dt,datRoadWidth(route,pos.at));
    }else if(car.rules){
      car.rules.main=false;
      car.rules.at=null;
      if(car.police?.active&&car.datClock-car.police.started>28)car.police.active=false;
    }
    if(car.taxiPickup?.trip)return;
    if (car.onFoot.bike) cycle(route,car,input,dt);
    else walk(route,car,input,dt);
    return;
  }
  const onRoad = before.distance < datRoadWidth(route, before.at) + 0.15;
  const inDeliveryApron = route.delivery && car.x >= DELIVERY_APRON.left && car.x <= DELIVERY_APRON.right
    && car.z >= DELIVERY_APRON.top && car.z <= DELIVERY_APRON.bottom;
  car.highway=tollStep(route,car);
  const apron=route.ports&&Math.abs(car.z-480)<5&&Math.abs(car.x+325)<60;
  const surface = apron || inDeliveryApron || onRoad || route.pavement?.(car, { surface: 'paved' }) ? 'paved'
    : route.pavement?.(car, { surface: 'trail' }) ? 'trail' : 'grass';
  run.surface = surface;
  const grip = datGrip(surface, input.weather, car.vehicle, car, dt);
  car.roadSurface = surface;
  let speedLimit = onRoad ? postedSpeedLimit(route,before.at,car.yaw) : 50;
  if(route.district && surface==="paved"){
    if(car.highway)speedLimit=car.highway.limit;
    if(car.x>-405 && car.x< -215 && Math.abs(car.z-390)<7.5)speedLimit=90;
    if(car.x>-408 && car.x< -244 && Math.min(Math.abs(car.z-308),Math.abs(car.z-350))<13.5)speedLimit=10;
  }
  if (route.delivery) {
    if (onRoad) speedLimit = 44;
    else if (route.sideRoads.some(branch => locationOnPath(branch, car).distance <= branch.width)) speedLimit = 27;
    else if (inDeliveryApron) speedLimit = 10;
  }
  if(route.national&&surface==="paved"&&!onRoad)speedLimit=Math.min(corridorAt(car,7.2)?.limit??speedLimit,inTown(car)?50:Infinity);
  car.roadLimit = Math.min(speedLimit,car.freight?.limit??Infinity);
  if(route.exploration&&!run.tutorial)monitorRoad(car,route,before.at,onRoad,dt,datRoadWidth(route,before.at));
  // A posted limit informs the player. Only training runs enforce it.
  if(car.toolActive&&!car.vehicle.mobileTool&&(Math.abs(car.speed)>.1||input.throttle))car.toolActive=false;
  const limit = (route.exploration ? (car.vehicle.topSpeed??(grip.truck?100:120)) : speedLimit) / 3.6 * (1 - .006 * (car.damage ?? 0));
  if (car.energy === 0 || car.damage >= 100) {
    car.engineOn = false;
    input = { ...input, throttle:false, brake:true, brakeLevel:1 };
  }
  const previous = { x: car.x, z: car.z, yaw: car.yaw, travel: car.travel, reversed: car.reversed };
  const speedBefore = car.speed;
  const stalls = car.stalls;
  if (input.throttle && !input.brake && !car.notice) {
    if (!car.engineOn) car.notice = isManual(car.vehicle) ? 'Về N, giữ phanh và đạp hết côn để nổ máy.' : START_PROMPT;
    else if (car.handbrake) car.notice = DRIVE_PROMPTS.parking;
    else if (car.gear === 'P' || car.gear === 'N') car.notice = DRIVE_PROMPTS.gear;
  }
  const { pedalPressure } = run;
  const pressingGas = input.throttle && !input.brake && car.engineOn && !car.handbrake && !['N', 'P'].includes(car.gear);
  // Build torque gently in reverse. Braking cuts drive immediately and
  // releases residual throttle before the next parking manoeuvre.
  const gasRate=car.gear==='R'?1.12:1.4;
  const brakeRate=2.4+.5*Math.min(1,Math.abs(car.speed)/18);
  pedalPressure.throttle = moveTowards(pedalPressure.throttle, pressingGas ? (input.gasLevel ?? 1) : 0, dt * (pressingGas ? gasRate : input.brake?6:4));
  pedalPressure.brake = moveTowards(pedalPressure.brake, input.brake ? (input.brakeLevel || 1) : 0, dt * (input.brake ? brakeRate : 6));
  const capForwardSpeed = !!car.vehicle.topSpeed || (!route.exploration && (!route.delivery || speedLimit === 50));
  if (capForwardSpeed && car.speed > limit) car.speed = limit;
  advance(car, { ...input, handbrake: car.handbrake, slowClutch: true, pedalPressure,
    driveSpeed: limit, datGrip: grip, openRoad: !!route.exploration,
  }, dt);
  const toll=car.tollApproach;
  if(toll&&!car.tollPass&&toll.remaining<=-car.vehicle.body.front+1+Math.max(0,car.speed*dt)){
    Object.assign(car,previous,{speed:Math.min(0,car.speed)});
    pedalPressure.throttle=0;
  }
  if (capForwardSpeed && car.speed > limit) car.speed = limit;
  if(flooded)car.speed*=Math.exp(-waterDrag(car.waterDepth,car.vehicle)*dt);
  drift(car,car.crosswind,dt);
  maintain(car,surface,input.weather,dt,input.brake||input.handbrake||input.pedalPressure?.brake>0);
  updateDatBody(car, grip, speedBefore, dt);
  if (run.recoil) {
    const { x, z, speed } = run.recoil;
    car.x += x * speed * dt;
    car.z += z * speed * dt;
    run.recoil.speed = moveTowards(speed, 0, dt * 5.5);
    if (!run.recoil.speed) run.recoil = null;
  }
  if (car.stalls > stalls) car.notice = 'Chết máy. Về N, giữ phanh và đạp hết côn để nổ máy lại.';
  if (car.started && !route.exploration) run.elapsed += dt;
  if (car.x !== previous.x || car.z !== previous.z) {
    const { halfWidth, front, rear } = car.vehicle.body;
    const reach = Math.max(Math.abs(front), rear) + 16;
    const hitRidge = (route.pass && passEdge(route.pass,car) && !passEdge(route.pass,previous)) || route.ridges.some(ridge => {
      // Skip distant ridges before calculating the positions of the vehicle corners.
      if (Math.abs(car.x - ridge.x) > ridge.radiusX + reach || Math.abs(car.z - ridge.z) > ridge.radiusZ + reach) return false;
      return [-halfWidth, halfWidth].some(side => [front, rear].some(end => {
        const { x, z } = worldPoint(car, side, end);
        return ((x - ridge.x) / ridge.radiusX) ** 2 + ((z - ridge.z) / ridge.radiusZ) ** 2 <= .94 ** 2;
      }));
    });
    const footprint = carFootprint(car);
    const previousFootprint = carFootprint({ ...previous, vehicle: car.vehicle });
    const blocking = other => other && blockingFootprintContact(previousFootprint, footprint, other);
    const blocksObject = object => Math.abs(object.x - car.x) <= reach
      && Math.abs(object.z - car.z) <= reach && blocking(object.footprint);
    const rails = railsByCar(route.branchRails, car);
    let obstacle = car.roads?.obstacles.find(o=>blocking(o.footprint)) ?? car.rail?.obstacles.find(o=>blocking(o.footprint)) ?? car.streetEvents?.find(blocksObject) ?? route.pass?.obstacles.find(blocksObject) ?? route.objects.find(blocksObject) ?? rails.find(blocksObject);
    const region=route.national&&landscape(car);
    if(!obstacle&&region?.pass){
      const q=region.point(11,32);
      const rail=rectangleFootprint(q.x,q.z,region.angle,120,.24);
      if(blocking(rail))obstacle={...q,footprint:rail,name:'lan can '+region.name,kind:'rail'};
    }
    if(!obstacle&&region)for(const b of region.solids){
      const q=region.point(b.x,b.f);
      const footprint=rectangleFootprint(q.x,q.z,region.angle,2*b.d,2*b.w);
      if(blocking(footprint))obstacle={...q,footprint,name:'công trình '+region.name,kind:'building'};
    }
    if(!obstacle)obstacle=churchSolids(route,car)?.find(o=>blocking(o.footprint));
    if(!obstacle)obstacle=route.personalGarage?.obstacles.find(o=>blocking(o.footprint));
    if (!obstacle && route.places) {
      for (const place of route.places) {
        if (!place.obstacles || Math.abs(place.x-car.x)>reach) continue;
        obstacle=place.obstacles.find(blocksObject);
        if (obstacle) break;
      }
    }
    let traffic;
    let normal;
    const vehicles = car.blockCars?.length ? car.datTraffic.concat(car.blockCars) : car.datTraffic;
    for (const bot of vehicles) {
      normal = blocking(bot.footprint);
      if (normal) {
        traffic = bot;
        break;
      }
    }
    const nearbyPeople = [...car.datWalkers.values(), ...(car.neighbors ?? [])];
    let walkerNormal;
    const pedestrian = car.datTraffic.find(bot => blocking(bot.crash?.riderFootprint))?.crash
      ?? nearbyPeople.find(({ pose }) => {
        if (!pose || Math.abs(pose.x - car.x) > 6 || Math.abs(pose.z - car.z) > 6) return false;
        walkerNormal = blocking(walkerFootprint(pose));
        return walkerNormal;
      });
    const inStream=route.pass && car.z < -950 && car.z > -1400 &&
      route.pass.water(car.x,car.z)?.distance < 5 && !route.pavement(car,{margin:.3});
    const water = bankBlocked(route,car) || inStream || offDeck(route,car,car) || route.inBay?.(car) && !route.pavement(car,{margin:.35}) &&
      !(route.inBay(previous) && !route.pavement(previous,{margin:.35}));
    if (water || hitRidge || obstacle || traffic || pedestrian) {
      if (run.delivery) run.delivery.contact = true;
      const fixed = obstacle || hitRidge || water;
      const contact = water ? 'water' : obstacle ?? (hitRidge ? 'mountain' : traffic ?? pedestrian);
      const notice = water ? 'Xe chạm bờ nước. Hãy quay lại đường.' : obstacle ? `Xe chạm ${obstacle.name}. Lùi lại hoặc đổi hướng.`
        : hitRidge ? MOUNTAIN_STOP : traffic ? trafficImpactNotice(traffic.vehicle)
          : 'Dừng xe và nhường đường cho người đi bộ.';
      run.recoil = null;
      const solidNormal = obstacle && !water && !hitRidge && blocking(obstacle.footprint);
      const contactNormal = fixed ? solidNormal : normal ?? walkerNormal;
      let slide = !car.semi && contactNormal && !pedestrian && datGlancingMotion(previous, car, contactNormal);
      if (slide) {
        const candidate = carFootprint({ ...slide, vehicle: car.vehicle });
        const blocksSlide = other => other && blockingFootprintContact(previousFootprint, candidate, other);
        if (vehicles.some(bot => blocksSlide(bot.footprint) || blocksSlide(bot.crash?.riderFootprint))
          || car.roads?.obstacles.some(o=>blocksSlide(o.footprint))
          || car.rail?.obstacles.some(o=>blocksSlide(o.footprint))
          || car.streetEvents?.some(e=>blocksSlide(e.footprint))
          || route.pass?.obstacles.some(o=>blocksSlide(o.footprint))
          || route.objects.some(object => blocksSlide(object.footprint))
          || churchSolids(route,car)?.some(o=>blocksSlide(o.footprint))
          || route.personalGarage?.obstacles.some(o=>blocksSlide(o.footprint))
          || route.places?.some(p=>p.obstacles?.some(o=>blocksSlide(o.footprint)))
          || rails.some(object => blocksSlide(object.footprint))
          || nearbyPeople.some(({ pose }) => pose && Math.hypot(pose.x - slide.x, pose.z - slide.z) < 5
            && blocksSlide(rectangleFootprint(pose.x, pose.z, pose.angle, .48, .48)))) slide = null;
      }
      const damageBefore=car.damage;
      let rebound = 0;
      if (run.blockedBy !== contact && !(walkerNormal && pedestrian.reaction && !fixed && !traffic)) {
        if (walkerNormal && !fixed && !traffic && !pedestrian.reaction) {
          const closing = Math.max(0, ((car.x-previous.x)*walkerNormal.x +
            (car.z-previous.z)*walkerNormal.z) / dt);
          bumpWalker(pedestrian, walkerNormal, closing);
          car.impact = {kind:'collision', strength: Math.min(.7, .06 + closing / 16)};
          run.trafficNotice = {text:notice, until:car.datClock + 2.4};
          run.walkerBrakeGear = car.gear;
          run.walkerBrakeUntil = car.datClock + .7;
          // Keep rolling briefly under braking, never faster than the separating walker.
          rebound = Math.sign(car.speed) * Math.min(2.8, closing * .32);
        } else if (traffic && !fixed) {
          const closing = trafficImpactSpeed(traffic, normal, (car.x - previous.x) / dt, (car.z - previous.z) / dt);
          const response=contactResponse(car.vehicle,traffic.vehicle,closing);
          if (route.exploration) impactDamage(car,response.damageSpeed);
          car.impact = { kind: 'collision', strength: response.strength };
          run.trafficNotice = { text: notice, until: car.datClock + .9 };
          traffic.yieldUntil = car.datClock + 1.45;
          bumpDatTraffic(traffic, normal, slide ? Math.min(closing, 1.25) : closing,slide?Math.min(.42,response.push):response.push);
          if (!slide && closing > 1.25) run.recoil = { x: -normal.x, z: -normal.z, speed: response.recoil };
          if (!slide && closing > 1.25 && Math.abs(car.speed) > 1.25) {
            rebound = -Math.sign(car.speed) * Math.min(.65, Math.abs(car.speed) * .1, response.recoil*.45);
          }
        } else {
          const closing = solidNormal ? Math.max(0, ((car.x-previous.x)*solidNormal.x +
            (car.z-previous.z)*solidNormal.z) / dt) : Math.abs(speedBefore);
          if (route.exploration) impactDamage(car,closing);
          car.impact = { kind: 'collision', strength: Math.min(1, .08 + closing / 10) };
        }
        if(route.exploration&&car.damage>damageBefore){
          car.hitSide=crashSide(car,contactNormal);
          recordDent(car,contact?.footprint,damageBefore);
          if(car.damage-damageBefore>=8){
            if(car.reports?.length<10)car.reports.push(car.hitSide);
            car.flashCrash=true;
          }
        }
        suspensionImpulse(car, car.impact.strength, contactNormal);
      }
      car.lateralAcceleration = 0;
      run.blockedBy = contact;
      if (slide && (route.continuous || route.exploration)) run.distanceDriven += Math.abs(slide.travel - previous.travel);
      Object.assign(car, previous, slide || { speed: rebound }, { notice });
      return;
    }
    if(car.semi){
      const reason=trailerStep(car,previous,route,vehicles,nearbyPeople);
      if(reason){
        Object.assign(car,previous,{speed:0,notice:reason});
        car.semi.warning=reason;
        return;
      }
      if(car.notice===car.semi.warning)car.notice='';
    }
    if (run.blockedBy && car.notice !== run.trafficNotice?.text
      && (car.notice === MOUNTAIN_STOP || car.notice.startsWith('Xe chạm ') ||
      car.notice.startsWith('Dừng xe và nhường'))) car.notice = '';
    const priorBot = run.blockedBy?.vehicle ? run.blockedBy : null;
    const stillNear = priorBot?.footprint && overlapsFootprint({
      ...footprint, halfLength: footprint.halfLength + .08, halfWidth: footprint.halfWidth + .08,
    }, priorBot.footprint);
    if (!stillNear) run.blockedBy = null;
    const wheelReach=Math.max(-front,rear)+2;
    let wheels;
    const touchingKerb = route.kerbs.some(({ footprint: kerb, lowered }) =>
      !lowered && Math.abs(car.x - kerb.x) < wheelReach && Math.abs(car.z - kerb.z) < wheelReach &&
      (wheels??=car.vehicle.tires.map(tire=>worldPoint(car,tire.x,tire.z))).some(wheel => {
        const dx = wheel.x - kerb.x, dz = wheel.z - kerb.z;
        return Math.abs(dx * kerb.cos + dz * kerb.sin) <= kerb.halfLength + .1
          && Math.abs(-dx * kerb.sin + dz * kerb.cos) <= kerb.halfWidth + .08;
      }));
    if (touchingKerb && !run.touchingKerb && car.datClock >= (run.nextKerbImpact ?? 0)) {
      car.impact = { kind: 'kerb', strength: Math.min(.55, Math.abs(car.speed) / 18) };
      suspensionImpulse(car,car.impact.strength);
      car.speed *= 1-Math.min(.22,.035+car.impact.strength*.34);
      run.nextKerbImpact = car.datClock + .32;
      if (!car.notice) car.notice = KERB_NOTICE;
    }
    if (!touchingKerb && car.notice === KERB_NOTICE) car.notice = '';
    run.touchingKerb = touchingKerb;
  }
  const after = locationOnPath(route.main, car);
  if (route.continuous || route.exploration) run.distanceDriven += Math.abs(car.travel - previous.travel);
  if (route.exploration) {
    if (car.energy !== undefined && car.travel !== previous.travel) {
      const scale=rangeScale(route,car);
      consumeEnergy(car, Math.abs(car.travel-previous.travel)*scale,
        (route.heightAt(car.x,car.z)-route.heightAt(previous.x,previous.z))*scale);
    }
    run.progress = after.at;
    return;
  }
  if (run.creditReached) {
    run.progress = after.at;
    return;
  }
  // Count the checkpoints in order, based on actual movement along the road.
  if (route.continuous) run.progress = after.at;
  const next = route.checkpoints[run.checkpoint];
  if (onRoad && after.distance <= datRoadWidth(route, after.at) && before.at <= next && after.at >= next
    && after.at > before.at && after.at - before.at < CHECKPOINT_SPACING && car.speed > 0) {
    run.checkpoint++;
    run.progress = next;
    if (next === route.finishAt) {
      if (run.delivery) run.delivery.phase = 'parking';
      else if (route.continuous) run.creditReached = true;
      else {
        run.completed = true;
        car.done = true;
        car.speed = 0;
      }
    }
  }
  if (run.delivery) updateDeliveryParking(run, previous);
}

export function datHistory(records) {
  const trips = Object.entries(records).filter(([key, { value }]) => key.startsWith(DAT_PREFIX)
    && value && Number.isFinite(value.metres) && value.metres > 0)
    .map(([id, { value }]) => ({ ...value, id })).sort((a, b) => b.date.localeCompare(a.date));
  return { trips, metres: trips.reduce((total, trip) => total + trip.metres, 0) };
}
