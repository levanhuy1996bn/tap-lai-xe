import {strollPace} from './touch-stick.js';
import {islandWalkable} from './coast.js';
import {cityOpen,lobbyPosition} from './city-lots.js';
import {datHour} from '../dat-clock.js';
import {bankBlocked,sail} from './landscapes.js';
import {lots,activeLots,atLot,stepLot,upperClear} from './courtyard.js';
import {stepHome,atHome,nearbyBed} from './walk-home.js';
import {entryGeometry} from './vehicle-pose.js';
import {onGangway} from './river-piers.js';
import {blockedRoom,stepResort} from './resort.js';
import {outsideGate} from './wildlife.js';
import {islandAt,islandWalk} from './islands.js';
import {stepBank,stepDive,tryClimb} from './swimming.js';
import {waterAt,stepSlide} from './aqua.js';
import {stepAdmission} from './winter-tickets.js';
import {stepPair} from './park-pair.js';
import {stepRide} from './winter.js';
import {stepPrayer} from './shrine.js';
import {giftShopAt} from './gift-shop.js';
import {schoolAt} from './preschool.js';
import {nearbyHouse,canEnterHouse,updateLanding,flight,stairWidth} from './parish-houses.js';
import {churchSolids} from './churches.js';
import {trailerBox} from './semi.js';
import {offDeck} from './ferry.js';
import {carFootprint, overlapsFootprint, rectangleFootprint, worldPoint} from '../driving.js';

export {outfits} from './outfits.js';
export const walkKeys = {
  KeyW:'throttle', ArrowUp:'throttle', KeyS:'brake', ArrowDown:'brake',
  KeyA:'left', ArrowLeft:'left', KeyD:'right', ArrowRight:'right',
  ShiftLeft:'sprint', ShiftRight:'sprint', KeyQ:'lookLeft', KeyR:'lookRight',
};

const bodyAt = p => rectangleFootprint(p.x, p.z, 0, .56, .56);
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

// Keep the fixed-step movement and camera queries local to the current block.
const scenery = new WeakMap();
function nearby(route, point) {
  let cache = scenery.get(route);
  if (!cache || distance(cache, point) > 9) {
    const boxes = [], homes=[], lobbies=[];
    const layouts=lots(route);
    const add = box => {
      if (box && distance(box, point) < 20 + box.halfLength + box.halfWidth) boxes.push(box);
    };
    for (const o of route.objects) {
      const lot=layouts.get(o);
      if(o.lobby){if(distance(point,o)<30)lobbies.push(o)}
      else if(!lot)add(o.footprint);
      else if(distance(point,o)<25)homes.push([o.footprint,lot]);
    }
    for (const o of route.branchRails) add(o.footprint);
    for (const place of route.places ?? []) if(!place.home||!route.homeSites)(place.walkBoxes??place.obstacles)?.forEach(o=>add(o.footprint??o));
    cache = {x:point.x, z:point.z, boxes,homes,lobbies};
    scenery.set(route, cache);
  }
  return cache;
}

export function clearForPlayer(route, car, point, door = false, box = bodyAt(point)) {
  if(car.coastalTrip?.phase==='island'){
    const {x,f}=car.coastalTrip.r.local(point);
    return islandWalkable(car.coastalTrip.r,x,f);
  }
  if(bankBlocked(route,point,true))return false;
  if(car.onFoot?.lotUpper){
    const room=atLot(route,car.onFoot);
    if(!room)return false;
    const {lot}=room,dx=point.x-lot.x,dz=point.z-lot.z;
    return upperClear((dx*lot.c+dz*lot.s)/lot.scale[0],(-dx*lot.s+dz*lot.c)/lot.scale[2]);
  }
  if(car.onFoot?.homeFloor){
    const h=atHome(route,car.onFoot);
    if(h?.stair&&h.key===car.onFoot.homeFloor){
      return Math.abs(point.x-h.x)<=1.42&&Math.abs(point.z-h.z)<=2.32;
    }
  }
  if(route.district&&outsideGate(car.onFoot??car,point))return false;
  if(car.voyage){
    const a=islandAt(point.x,point.z);
    return !!a&&islandWalk(a,point.x,point.z);
  }
  const {left,right,top,bottom} = route.bounds;
  if (point.x<left+.3 || point.x>right-.3 || point.z<top+.3 || point.z>bottom-.3) return false;
  if(route.district&&(car.onFoot?.carrying||car.onFoot?.bike)&&waterAt(point.x,point.z,car.datClock))return false;
  if(route.district&&blockedRoom(car,point))return false;
  if (offDeck(route,car,point)&&(car.onFoot?.bike||car.ferry||door||!onGangway(point)))return false;
  if (route.inBay?.(point) && !route.pavement(point)) return false;
  if (route.ridges.some(r => ((point.x-r.x)/r.radiusX)**2 + ((point.z-r.z)/r.radiusZ)**2 < 1)) return false;
  const hits = other => other && overlapsFootprint(box, other);
  // Keep the full vehicle obstacle intact. Only pedestrians can use the openings.
  if(route.homeSites){
    for(const site of route.homeSites){
      if(!site.home||Math.abs(point.x-site.x)>7||Math.abs(point.z-site.z)>7)continue;
      if(site.residence&&!car.onFoot?.bike&&box.halfLength<=.28){
        if(site.residence.solids.some(hits))return false;
      }else if(site.obstacles?.some(o=>hits(o.footprint??o)))return false;
    }
  }
  if(!canEnterHouse(route,car.onFoot,point,box))return false;
  if(box.halfLength<=.28&&hits(car.taxiPickup?.pose?.footprint))return false;
  if(hits(car.parkedCycle?.footprint))return false;
  if(churchSolids(route,point,!car.onFoot?.bike)?.some(o=>hits(o.footprint)))return false;
  if(route.personalGarage?.obstacles.some(o=>hits(o.footprint)))return false;
  if(car.onFoot?.bike&&route.showroom?.obstacles.some(o=>hits(o.footprint)))return false;
  if(car.semi&&hits(trailerBox(car.semi)))return false;
  if(car.roads?.obstacles.some(o=>hits(o.footprint))||car.rail?.obstacles.some(o=>hits(o.footprint))||car.streetEvents?.some(e=>hits(e.footprint)))return false;
  const local=nearby(route,point);
  if ((!door && !car.careerCycle && hits(carFootprint(car))) || local.boxes.some(hits)) return false;
  for(const {lobby:{walls,site,door:leaf},footprint} of local.lobbies){
    if((car.onFoot?.bike||box.halfLength>.28)&&hits(footprint))return false;
    if(walls.some(hits))return false;
    if(hits(leaf)&&!cityOpen(site.type,datHour(car))){
      const inside=lobbyPosition(site,car.onFoot);
      if(!inside||inside.z>=2.5&&lobbyPosition(site,point)?.z<inside.z)return false;
    }
  }
  for(const [outer,lot] of local.homes){
    if(!hits(outer))continue;
    if(!activeLots.has(lot)||car.onFoot?.bike||box.halfLength>.28||lot.walls.some(hits)
      ||(!lot.gate&&hits(lot.gateBox))||(!lot.door&&hits(lot.doorBox)))return false;
  }
  const vehicle = bot => hits(bot.footprint) || hits(bot.crash?.riderFootprint);
  if (car.datTraffic.some(vehicle) || car.blockCars?.some(vehicle)) return false;
  if(car.neighbors?.some(n=>hits(bodyAt(n.pose))))return false;
  for (const w of car.datWalkers.values()) if (w.pose && overlapsFootprint(box,bodyAt(w.pose))) return false;
  return true;
}

export function doors(car) {
  const {halfWidth, front, rear} = car.vehicle.body;
  const z = Math.max(front+.5, Math.min(rear-.5, car.vehicle.eye[2]));
  return [-1,1].map(side => ({
    edge:worldPoint(car,side*halfWidth,z),
    outside:worldPoint(car,side*(halfWidth+.84),z),
  }));
}

function accessible(route,car,door) {
  const end = car.onFoot ?? door.outside;
  if (distance(end,door.outside)>1.55) return false;
  const steps = Math.ceil(distance(end,door.edge)/.14);
  for (let i=0;i<=steps;i++) {
    const t = i / (steps || 1);
    const p = {x:door.edge.x+(end.x-door.edge.x)*t, z:door.edge.z+(end.z-door.edge.z)*t};
    if (!clearForPlayer(route,car,p,true)) return false;
  }
  return true;
}

export function toggleOnFoot(run, outfit, carrying=null) {
  const {route,car} = run;
  if(car.coastalTrip)return false;
  if(car.onFoot&&car.locked){car.notice='Xe đang khóa. Mở khóa trong Tiện ích xe.';return false}
  if (car.onFoot?.bike || (run.online&&!car.convoy) || run.completed) return false;
  if (Math.abs(car.speed)>.05 || run.recoil) {
    car.notice = 'Dừng hẳn xe để xuống.';
    return false;
  }
  const choices=doors(car);
  if(carrying)choices.reverse();
  const door = choices.find(d => accessible(route,car,d));
  if (!door) {
    car.notice = car.onFoot ? 'Đến gần cửa xe và chọn bên không bị chắn.' : 'Hai bên xe đều bị chắn. Hãy đỗ ở chỗ khác.';
    return false;
  }
  // Keep the visual step separate from the collision and mission coordinates.
  car.doorStep={drop:entryGeometry(car.vehicle).drop,edge:door.edge,at:performance.now(),entering:!!car.onFoot,person:car.onFoot};
  if (car.onFoot) {
    car.onFoot = null;
    car.notice = 'Đã lên xe. Nhả phanh tay khi sẵn sàng.';
  } else {
    car.handbrake = true;
    car.speed = 0;
    const point = door.outside;
    car.onFoot = {...point, yaw:car.yaw, facing:car.yaw, distance:0, moving:false,
      outfit, carrying, footprint:bodyAt(point)};
    car.notice = '';
  }
  run.pedalPressure.throttle = run.pedalPressure.brake = 0;
  return true;
}

export function doorPose(step,p,now){
  const t=Math.max(0,Math.min(1,(now-step.at)/520));
  const u=t*t*(3-2*t);
  const toward=step.entering?u:1-u;
  return {x:p.x+(step.edge.x-p.x)*toward,z:p.z+(step.edge.z-p.z)*toward,
    bend:toward*(step.drop??.22),stride:Math.sin(t*Math.PI),done:t===1};
}

// Jumping lifts the body only. Fences and doors stay solid, so nobody can hop into a closed yard.
const busy=p=>p.bike||p.water||p.ride||p.bank||p.slide||p.order||p.resting||p.activity||p.feeding||
  p.lotClimb||p.climbHome||p.admission;
export function jump(car) {
  const p=car.onFoot;
  if(!p||p.hop||busy(p)||car.skiff||car.coastalTrip&&car.coastalTrip.phase!=='island'||car.datClock-p.landed<.12)return false;
  p.hop={y:0,v:p.carrying?2.7:3.7};
  return true;
}
function stepHop(p,car,dt) {
  if(busy(p)){delete p.hop;return}
  p.hop.v-=11.5*dt;
  p.hop.y+=p.hop.v*dt;
  if(p.hop.y>0)return;
  delete p.hop;
  p.landed=car.datClock;
}

export function walk(route,car,input,dt) {
  const p = car.onFoot;
  if(p.hop)stepHop(p,car,dt);
  if(car.coastalTrip&&car.coastalTrip.phase!=='island'){sail(car,dt);p.footprint=bodyAt(p);return}
  if(p.lotClimb){stepLot(atLot(route,p)?.lot,p,dt);p.footprint=bodyAt(p);return}
  if(p.lotUpper&&!atLot(route,p)){delete p.lotUpper;delete p.lotLift}
  if(p.resting){
    const bed=nearbyBed(atHome(route,p),p);
    if(bed?.key===p.resting.key){p.moving=p.running=false;return}
    delete p.resting;
  }
  if((p.homeFloor||p.climbHome)&&stepHome(route,p,dt)){p.footprint=bodyAt(p);return}
  if(p.bank){stepBank(p,car.datClock);p.footprint=bodyAt(p);return}
  if(p.order){stepResort(car,input);p.footprint=bodyAt(p);return}
  if(p.slide){stepSlide(car,dt);p.footprint=bodyAt(p);return}
  if(p.admission?.stage==='counter'&&(input.brake||input.throttle||input.left||input.right)){
    delete p.admission;
    car.notice='';
  }
  if(p.admission){stepAdmission(car,dt);p.footprint=bodyAt(p);return}
  if(p.ride){if(p.ride.park)stepPair(car);else stepRide(car,input,dt);p.footprint=bodyAt(p);return}
  if(p.activity?.prayer)return stepPrayer(route,p,dt,car);
  if(p.feeding){
    p.feeding=Math.max(0,1-(car.datClock-car.feed.start)/1.2);
    if(p.feeding)return;
    delete p.feeding;
  }
  if(p.activity?.seat?.arena||p.activity?.seat?.garden||p.activity?.seat?.church)return;
  const x = Number(input.right || 0)-Number(input.left || 0);
  p.yaw += (Number(!!input.lookLeft)-Number(!!input.lookRight))*dt*2.4;
  // One thumb is enough: the camera swings behind a walker who heads sideways.
  if(input.stick&&!p.looking&&!input.lookLeft&&!input.lookRight)p.yaw-=x*dt*1.7;
  const z = Number(input.brake || 0)-Number(input.throttle || 0);
  p.moving = false;
  p.running = false;
  const water=route.district&&waterAt(p.x,p.z,car.datClock);
  const stroke=p.water?.stroke??0;
  if(water||p.water)p.water=water;
  // A short burst above the original sprint speed. Never penalise normal movement.
  const sprinting=!water&&input.sprint&&(x||z)&&!p.carrying;
  const burst=sprinting&&car.sprintReserve>0;
  if(car.sprintReserve!=null)car.sprintReserve=Math.max(0,Math.min(100,car.sprintReserve+(sprinting?-8:6)*dt));
  if (!x && !z && !water) return;
  delete p.activity;
  const boosted=car.boostUntil>car.datClock||car.coffeeUntil>Date.now();
  const top=p.carrying?2.8:boosted?5.4:4.65,push=input.sprint?0:input.stick;
  const speed=water?(input.sprint||push>.9?2.4:1.52):push?strollPace(push,1.65,top):!input.sprint?1.65:top+(burst?.25:0);
  const running=input.sprint||push>0&&speed>2.5;
  const scale=speed*dt/(input.stick?Math.hypot(x,z)||1:Math.max(1,Math.hypot(x,z)));
  const next = worldPoint(p,x*scale,z*scale);
  if(water){
    next.x+=water.vx*dt;next.z+=water.vz*dt;
    if(p.glideUntil>car.datClock)next.z+=dt*5*(p.glideUntil-car.datClock);
  }
  if(car.convoy&&distance(next,car)>40&&distance(next,car)>=distance(p,car)){
    car.notice='Trong đoàn, hãy ở trong vòng 40 m quanh xe.';
    return;
  }
  if(water&&(x||z)&&tryClimb(p,car.datClock,next.x-p.x,next.z-p.z,q=>clearForPlayer(route,car,q)))return;
  const start = {x:p.x,z:p.z};
  for (const axis of ['x','z']) {
    const candidate = {x:p.x,z:p.z,[axis]:next[axis]};
    if (clearForPlayer(route,car,candidate)) p[axis] = next[axis];
  }
  if(route.district&&(water||car.voyage||p.z>=640&&p.z<=851)){
    p.water=waterAt(p.x,p.z,car.datClock);
    if(p.water)p.water.stroke=stroke+(Number(!!(x||z))-stroke)*Math.min(1,dt*5);
    if(!water&&p.water)p.splash=car.datClock;
  }
  stepDive(p,car.datClock);
  updateLanding(route,p);
  const step = distance(start,p);
  if (step < 1e-7) return;
  const angle = Math.atan2(start.x-p.x,start.z-p.z)-p.facing;
  p.facing += Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*16);
  p.footprint = bodyAt(p);
  p.distance += step;
  p.stride = (p.stride ?? 0) + step * (running ? 3.9 : 5.3);
  p.moving = !!(x||z);
  p.running = !p.water&&!!running;
  car.notice = '';
}

// Clip a horizontal camera ray against the two axes of an oriented wall.
// Use a padded lens instead of sampling the path every 18 cm.
export function cameraClearance(p,dx,dz,box,limit){
  const x=p.x-box.x,z=p.z-box.z,c=box.cos,s=box.sin;
  const u=x*c+z*s,v=z*c-x*s,du=dx*c+dz*s,dv=dz*c-dx*s;
  const w=box.halfLength+.21,h=box.halfWidth+.21;
  let start=0,end=limit;
  if(Math.abs(du)<1e-7){
    if(Math.abs(u)>w)return limit;
  }else{
    const a=(-w-u)/du,b=(w-u)/du;
    start=Math.max(start,Math.min(a,b));
    end=Math.min(end,Math.max(a,b));
  }
  if(Math.abs(dv)<1e-7){
    if(Math.abs(v)>h)return limit;
  }else{
    const a=(-h-v)/dv,b=(h-v)/dv;
    start=Math.max(start,Math.min(a,b));
    end=Math.min(end,Math.max(a,b));
  }
  return start<=end?start:limit;
}

export function footCamera(route,car,rig,dt=0,orbit=0) {
  const p=car.onFoot,yaw=p.yaw+(p.bike?.look??0);
  const dx=Math.sin(yaw+orbit),dz=Math.cos(yaw+orbit);
  let length=4.56;
  const clip=box=>{length=cameraClearance(p,dx,dz,box,length)};
  if(schoolAt(p,route)||giftShopAt(p,route))length=2.67;
  const house=nearbyHouse(route,p);
  if(house){
    const stair=Math.abs(p.x-house.x)<stairWidth&&Math.abs(p.z-house.z)<flight;
    length=stair?2.05:3.1;
    for(const o of house.levels[Number(p.upperHouse===house.key)])if(!o.low)clip(o.footprint);
    // Keep the lens in the open stairwell as the walker passes the slab.
    if(stair&&dz>0&&p.z<house.z+1.5)length=Math.min(length,(house.z+flight-p.z-.22)/dz);
  }
  const local=nearby(route,p);
  for(const box of local.boxes)clip(box);
  for(const {lobby:{walls,site,door}} of local.lobbies){
    walls.forEach(clip);
    if(!cityOpen(site.type,datHour(car))&&!lobbyPosition(site,p))clip(door);
  }
  for(const [outer,lot] of local.homes){
    if(!activeLots.has(lot)){clip(outer);continue}
    lot.walls.forEach(clip);
    if(!lot.door)clip(lot.doorBox);
    if(!lot.gate)clip(lot.gateBox);
  }
  for(const o of churchSolids(route,p,true)??[])if(!o.low)clip(o.footprint);
  for(const o of route.personalGarage?.obstacles??[])clip(o.footprint);
  for(const site of route.homeSites??[]){
    if(Math.abs(site.x-p.x)<12&&Math.abs(site.z-p.z)<12)
      for(const obstacle of site.obstacles??[])clip(obstacle.footprint??obstacle);
  }
  if(p.bike){
    for(const wall of car.roads?.obstacles??[])if(wall.footprint)clip(wall.footprint);
    for(const e of car.streetEvents??[])if(e.footprint)clip(e.footprint);
  }
  if(!car.careerCycle)clip(carFootprint(car));
  // Retract immediately, ease back out only once the obstruction has cleared.
  if(rig){
    if(rig.person===p&&dt>0&&dt<.25&&rig.length<length)
      length+=(rig.length-length)*Math.exp(-7*dt);
    rig.person=p;
    rig.length=length;
  }
  return worldPoint({x:p.x,z:p.z,yaw},0,Math.max(.09,length));
}
