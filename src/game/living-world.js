import {dealerPoint} from './dealer.js';
import {inForecourt} from './fuel.js';
import {homes} from './homes.js';
import { rectangleFootprint, overlapsFootprint } from '../driving.js';
import { frontierBiome } from '../dat-frontier.js';
import { sights } from './discovery.js';
import { datPoint, datRandom } from '../dat-geometry.js';

export const regionalPlaces = {
  city:['Cà phê phố cổ','CF','#995433'],
  plains:['Đình làng','Đ','#a23820'],
  coast:['Chợ cá ven biển','Cá','#167995'],
  industry:['Xưởng cơ khí','CK','#39537c'],
  highlands:['Nhà chè vùng cao','Tr','#376336'],
  steppe:['Trại hoa','H','#9c456f'],
  desert:['Trạm nghỉ đồi cát','N','#b25222'],
};
export const PLACES = {
  ...regionalPlaces,
  shop: ['Cửa hàng tiện lợi', 'S+', '#0c8272'],
  market: ['Chợ làng', 'Ch', '#b74b35'],
  lot: ['Bãi đỗ công cộng', 'P', '#24649c'],
  energy: ['Xăng & sạc', '⚡', '#087457'],
  garage: ['Gara · Rửa xe', 'G', '#b34a28'],
  showroom: ['Phòng trưng bày', 'S', '#6745a0'],
  station: ['Bến xe', 'B', '#2764a5'],
  depot: ['Kho hàng', 'K', '#905635'],
  parking: ['Bãi đỗ', 'P', '#236b95'],
  port: ['Bến cảng', 'C', '#126480'],
  school: ['Trường lái', 'T', '#94527b'],
};
const landmarks = ['showroom','station','depot','parking','school'];

// The same physical road owns the marker across streaming windows.
// Candidate sites only need the objects around them. Scanning the whole window
// for every attempt used to take most of the time spent entering a region.
function objectsNear(objects) {
  const size = 32, cells = new Map();
  let reach = 0;
  for (const [order, o] of objects.entries()) {
    const f = o.footprint, radius = f ? Math.hypot(f.halfLength, f.halfWidth) : 1;
    // A few long walls would widen every query, so keep them in a separate list.
    const key = radius > 14 ? 'large' : Math.floor(o.x / size) + ',' + Math.floor(o.z / size);
    if (radius <= 14) reach = Math.max(reach, radius);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(o, order);
  }
  return (x, z, radius, test) => {
    const large = cells.get('large');
    if (large) for (let i = 0; i < large.length; i += 2) if (test(large[i])) return true;
    const r = radius + reach;
    for (let i = Math.floor((x - r) / size); i <= Math.floor((x + r) / size); i++)
      for (let j = Math.floor((z - r) / size); j <= Math.floor((z + r) / size); j++) {
        const list = cells.get(i + ',' + j);
        if (list) for (let k = 0; k < list.length; k += 2) if (test(list[k])) return true;
      }
    return false;
  };
}

// Split into steps so the next window can be prepared between frames.
export function servicePoints(route, widthAt) {
  const steps = servicePointSteps(route, widthAt);
  let step;
  do step = steps.next(); while (!step.done);
  return step.value;
}
export function* servicePointSteps(route, widthAt) {
  const someObject = objectsNear(route.objects);
  const places = [];
  function add(road, at, width, key, kind, region) {
    const [label, icon, color] = region ? [sights[region][0], '★', sights[region][1]] : PLACES[kind];
    const stop = datPoint(road, at);
    for (const direction of [1,-1]) {
      const site = datPoint(road, at, direction * (width + 1.65));
      if (route.inBay?.(site) || route.pavement(site,{margin:1}) || someObject(site.x,site.z,1,o =>
        Math.hypot(site.x-o.x,site.z-o.z) < (o.footprint ? Math.hypot(o.footprint.halfLength,o.footprint.halfWidth) : 1)+1)) continue;
      // A station entrance can be clear while a pump or price sign lies on
      // the adjacent bypass. Check the entire forecourt, including its ends.
      if(road.national&&kind==='energy'){
        let blocked=false;
        for(let along=-11;along<=11&&!blocked;along+=2){
          for(let out=0;out<=10;out+=2){
            const x=site.x+Math.cos(site.angle)*along-Math.sin(site.angle)*direction*out;
            const z=site.z+Math.sin(site.angle)*along+Math.cos(site.angle)*direction*out;
            if(route.pavement({x,z},{ignore:road,margin:1.5})){blocked=true;break}
          }
        }
        if(blocked)continue;
      }
      if (region && places.some(p=>Math.hypot(p.x-site.x,p.z-site.z)<22)) continue;
      places.push({ ...site, region, stop, direction, id:route.seed+':'+key, kind, label, icon, color, width });
      return true;
    }
    return false;
  }
  for (const [i,sector] of route.sectors.entries()) {
    const index = route.firstSector+i;
    const middle = sector.route.biome === 'coast' ? 'port' : sector.route.biome === 'industry' ? 'depot' : landmarks[index%landmarks.length];
    const kinds = ['energy',middle,'garage'];
    kinds.forEach((kind,j) => {
      const key = index+':'+j;
      const random = datRandom(route.seed+':service:'+key);
      for (let k=0;k<30;k++) {
        const at = sector.at + sector.route.main.length*(j + .12 + random()*.76)/3;
        if (route.junctions.some(p=>Math.abs(p.at-at)<24)) continue;
        if (add(route.main,at,widthAt(route,at),key,kind)) break;
      }
    });
  }
  for (const road of route.sideRoads) {
    yield;
    if (!road.worldId || road.length < 120) continue;
    const random = datRandom(route.seed+':service:'+road.worldId);
    if (random()>.45) continue;
    const kind = random()<.5 ? 'energy' : 'garage';
    for (let i=0;i<6;i++) if (add(road,road.length*(.25+random()*.5),road.width,road.worldId,kind)) break;
  }
  // Reserve services first so adding a viewpoint never displaces a garage.
  function sight(road, start, length, width, key, biome) {
    const random = datRandom(route.seed + ':sight:' + key);
    for (let n=0;n<24;n++) {
      const at = start + length * (.15 + .7 * random());
      const point = datPoint(road,at);
      const region = biome ?? frontierBiome(route.seed,point.x,point.z,route.regions);
      if (!sights[region] || route.junctions.some(j=>Math.hypot(j.x-point.x,j.z-point.z)<24)) continue;
      if (add(road,at,width ?? widthAt(route,at),'sight:'+key,'sight',region)) break;
    }
  }
  for (const [i,sector] of route.sectors.entries()) {
    const index = route.firstSector+i;
    if (['city','plains','coast','industry'].includes(sector.route.biome)) {
      const kind = index%2 ? 'parking' : 'station';
      const random = datRandom(route.seed+':transit:'+index);
      for (let k=0;k<18;k++) {
        const at = sector.at + sector.route.main.length*(.13+.74*random());
        if (route.junctions.some(j=>Math.abs(j.at-at)<35) ||
            places.some(p=>Math.abs(p.stop.at-at)<28)) continue;
        if (add(route.main,at,widthAt(route,at),'transit:'+index,kind)) break;
      }
    }
    sight(route.main,sector.at,sector.route.main.length,null,route.firstSector+i,sector.route.biome ?? 'plains');
  }
  for (const road of route.sideRoads) {
    yield;
    if (road.worldId && road.length>150 && datRandom(route.seed+':vista:'+road.worldId)()<.22)
      sight(road,0,road.length,road.width,road.worldId);
  }
  // Reserve original stops first, including the four career destinations.
  function addLot(road,start,length,key,kind,fixedWidth){
    const random=datRandom(route.seed+':lot:'+key);
    const [label,icon,color]=PLACES[kind];
    for(let n=0;n<24;n++){
      const at=start+length*(.08+.84*random());
      const stop=datPoint(road,at);
      if(places.some(p=>Math.hypot(stop.x-p.stop.x,stop.z-p.stop.z)<30))continue;
      const width=fixedWidth ?? widthAt(route,at);
      for(const direction of [1,-1]){
        const site=datPoint(road,at,direction*(width+4.6));
        const footprint=rectangleFootprint(site.x,site.z,site.angle,8.6,6.4);
        if(someObject(site.x,site.z,18,o=>Math.abs(o.x-site.x)<18 && Math.abs(o.z-site.z)<18 &&
          (o.footprint ? overlapsFootprint(footprint,o.footprint) : Math.hypot(o.x-site.x,o.z-site.z)<5.4)))continue;
        const level=route.heightAt(site.x,site.z);
        let clear=true;
        for(const x of [-4,0,4])for(const z of [-3,0,3]){
          const pt={x:site.x+x*footprint.cos-z*footprint.sin,z:site.z+x*footprint.sin+z*footprint.cos};
          if(route.pavement(pt,{margin:.75}) || route.inBay?.(pt) || Math.abs(route.heightAt(pt.x,pt.z)-level)>.22)clear=false;
        }
        if(!clear)continue;
        const obstacles = kind==='lot' ? [-2.5,2.5].map(offset=>{
          const x=site.x+offset*footprint.cos,z=site.z+offset*footprint.sin;
          return {x,z,name:'xe đang đỗ',footprint:rectangleFootprint(x,z,site.angle,1.85,4.8)};
        }) : [{...site,name:label,footprint:rectangleFootprint(site.x,site.z,site.angle,7.6,3.8)}];
        if(kind==='city'){
          for(const side of [-1,1]){
            const along=side*2.3,across=-direction*2.26;
            const x=site.x+along*footprint.cos-across*footprint.sin;
            const z=site.z+along*footprint.sin+across*footprint.cos;
            obstacles.push({x,z,name:'bàn cà phê',footprint:rectangleFootprint(x,z,site.angle,2.18,.65)});
          }
        }
        places.push({...site,kind,label,icon,color,stop,width,direction,
          ...(Object.hasOwn(regionalPlaces,kind)?{regional:true}:{}),id:route.seed+':lot:'+key,obstacles});
        return;
      }
    }
  }
  for(const [i,sector] of route.sectors.entries()){
    const {biome,main}=sector.route;
    if(!['plains','city','coast','industry'].includes(biome))continue;
    const index=route.firstSector+i;
    addLot(route.main,sector.at,main.length,index,biome==='plains'?'market':'shop');
    addLot(route.main,sector.at,main.length,index+':parking','lot');
  }
  for(const road of route.sideRoads){
    yield;
    if(!road.worldId || road.length<120 || datRandom(route.seed+':shops:'+road.worldId)()>.24)continue;
    const point=datPoint(road,road.length/2);
    const biome=frontierBiome(route.seed,point.x,point.z,route.regions);
    if(biome==='city'||biome==='plains')addLot(road,0,road.length,road.worldId,biome==='city'?'shop':'market',road.width);
  }
  if(route.seed==='vdo3' && route.firstSector===0){
    for(const [key,h] of Object.entries(homes)){
      const x=h.x+2*h.side;
      const walls=[{x,z:h.z,name:h.label,footprint:rectangleFootprint(x,h.z,0,3.7,5.5)}];
      places.push({kind:'home',home:key,plot:!!h.land,label:h.land?'Đất trống · '+h.label:h.label,icon:'⌂',color:'#ae5941',id:'vdo3:home:'+key,
        x:h.x,z:h.z,angle:0,width:3.25,direction:h.side,stop:{x:h.x,z:h.z-h.side*7.85,angle:0},
        walls,obstacles:h.land?[]:walls});
    }
  }
  // Fill service gaps only after the original mission stops have been reserved.
  for (const road of route.sideRoads) {
    yield;
    if (road.parishId || road.expressway || road.kind==='trail' || road.length<95) continue;
    const first=road.points[0];
    const id=road.worldId ?? road.labId ?? [first.x.toFixed(2),first.z.toFixed(2),road.length.toFixed(2)].join('/');
    const random=datRandom(route.seed+':repair:'+id);
    for(let attempt=0;attempt<6;attempt++){
      const at=road.length*(.2+.6*random());
      const stop=datPoint(road,at);
      if(places.some(p=>Math.hypot(p.stop.x-stop.x,p.stop.z-stop.z)<(p.kind==='garage'?260:35)))continue;
      if(route.pavement(stop,{ignore:road,margin:2}))continue;
      if(add(road,at,road.width,'repair:'+id,'garage'))break;
    }
  }
  // Spread local destinations along paved loops and connecting streets.
  for(const road of route.sideRoads){
    yield;
    if(road.parishId||road.expressway||road.kind==='trail'||road.length<115)continue;
    const p=road.points[0];
    const key='district:'+(road.worldId??road.labId??[p.x.toFixed(2),p.z.toFixed(2),road.length.toFixed(2)].join('/'));
    const random=datRandom(route.seed+':district:'+key);
    if(random()>.42)continue;
    const kind=['market','shop','lot','station','sight','energy'][Math.floor(random()*6)];
    const mid=datPoint(road,road.length/2);
    if(places.some(place=>Math.hypot(place.x-mid.x,place.z-mid.z)<55))continue;
    if(kind==='sight')sight(road,0,road.length,road.width,key);
    else if(kind==='station'||kind==='energy')add(road,road.length/2,road.width,key,kind);
    else addLot(road,0,road.length,key,kind,road.width);
  }
  if(route.corridor){
    // Keep original homes and their entrances when the exterior grid is streamed.
    for(const home of route.corridor.places.filter(p=>p.home)){
      if(!places.some(p=>p.id===home.id))places.push(home);
    }
  }
  // Add optional regional lots last. Their seed and GPS stop are tied to
  // the sector, independent of how many other lots fit in this window.
  for(const [i,sector] of route.sectors.entries()){
    const {biome,main}=sector.route;
    if(Object.hasOwn(regionalPlaces,biome))
      addLot(route.main,sector.at,main.length,'local:'+ (route.firstSector+i),biome);
  }
  for(const road of route.sideRoads){
    yield;
    if(!road.worldId||road.kind==='trail'||road.length<160)continue;
    const key='local:branch:'+road.worldId;
    if(datRandom(route.seed+':'+key)()>.14)continue;
    const mid=datPoint(road,road.length/2);
    const biome=frontierBiome(route.seed,mid.x,mid.z,route.regions);
    if(Object.hasOwn(regionalPlaces,biome))addLot(road,0,road.length,key,biome,road.width);
  }
  // Mirrored city branches can share their start and length. Preserve the
  // original stop and give its twin a distinct map and rendering identity.
  const seen=new Set();
  for (const place of places) {
    if (seen.has(place.id) && place.id.includes(':district:')) {
      place.id += '/'+place.stop.x.toFixed(2)+'/'+place.stop.z.toFixed(2);
    }
    if(place.id==='vdo3:0:1'&&place.kind==='showroom'){
      const offset=1.8*place.direction;
      const along=3*place.direction;
      const x=place.x+along*Math.cos(place.angle)-offset*Math.sin(place.angle);
      const z=place.z+along*Math.sin(place.angle)+offset*Math.cos(place.angle);
      place.obstacles=[{x,z,name:place.label,footprint:rectangleFootprint(x,z,place.angle,8.4,4.1)}];
      route.showroom=place;
      place.staff={hand:1,reach:0,socket:{current:null}};
      place.walkBoxes=[
        [0,-3.8,8.4,.18],[-4,-1.7,.23,4.17],[4,-1.7,.23,4.17],
        [1.55,-1.65,4.45,1.84],[1.54,.39,4.6,.12],[-3.84,.39,.27,.12],
        [-2.92,-1.52,.52,.48],[-2.45,-2.98,2.65,.65]
      ].map(([dx,dz,w,d])=>{
        const point=dealerPoint(place,dx,dz);
        return rectangleFootprint(point.x,point.z,place.angle,w,d);
      });
    }
    seen.add(place.id);
  }
  return places;
}

export function nearbyService(car, places) {
  return places.find(p=>p.kind==='energy'&&Math.abs(p.x-car.x)<17&&inForecourt(p,car))??
    places.find(p => Math.hypot(p.stop.x-car.x,p.stop.z-car.z) < p.width+6);
}

export function serviceVehicle(car, place) {
  if (!place || Math.abs(car.speed) > .1 || !nearbyService(car,[place])) return false;
  if (place.kind === 'energy') car.energy = 100;
  else if (place.kind === 'garage') Object.assign(car,{damage:0,dents:null,hitSide:null});
  else return false;
  return true;
}

// Compressed game ranges in km, not real-world specifications.
export function drivingRange(vehicle){
  return vehicle.commercial ? 24 : vehicle.licence==='C1' ? 32 : vehicle.motor==='electric' ? 42 : 48;
}

// The intercity map spans a much larger scale than the compressed city.
export function rangeScale(route,p){
  return route.national&&(p.z>1350||p.z< -1400||p.x< -1100||p.x>3900)?1/3:1;
}

export function tripEnergy(car,metres,climb,speed){
  const effort=1+.32*(speed/22)**2+(car.damage??0)*.003;
  return (metres*effort+Math.max(0,climb)*6)/(10*drivingRange(car.vehicle));
}

export function consumeEnergy(car, metres, climb) {
  if (!car.engineOn || !metres) return;
  car.energy = Math.max(0,car.energy-tripEnergy(car,metres,climb,car.speed));
}

export function impactDamage(car, speed) {
  if (speed < 1 || car.datClock < (car.nextDamage ?? 0)) return;
  car.nextDamage = car.datClock + 1;
  car.damage = Math.min(100,car.damage + Math.min(60,speed*speed*.23));
}
