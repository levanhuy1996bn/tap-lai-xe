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
    const boxes = [];
    const add = box => {
      if (box && distance(box, point) < 20 + box.halfLength + box.halfWidth) boxes.push(box);
    };
    for (const o of route.objects) add(o.footprint);
    for (const o of route.branchRails) add(o.footprint);
    for (const place of route.places ?? []) if(!place.home||!route.homeSites)(place.walkBoxes??place.obstacles)?.forEach(o=>add(o.footprint??o));
    cache = {x:point.x, z:point.z, boxes};
    scenery.set(route, cache);
  }
  return cache.boxes;
}

export function clearForPlayer(route, car, point, door = false, box = bodyAt(point)) {
  const {left,right,top,bottom} = route.bounds;
  if (point.x<left+.3 || point.x>right-.3 || point.z<top+.3 || point.z>bottom-.3) return false;
  if (offDeck(route,car,point))return false;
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
  if(hits(car.parkedCycle?.footprint))return false;
  if(route.personalGarage?.obstacles.some(o=>hits(o.footprint)))return false;
  if(car.onFoot?.bike&&route.showroom?.obstacles.some(o=>hits(o.footprint)))return false;
  if(car.semi&&hits(trailerBox(car.semi)))return false;
  if(car.roads?.obstacles.some(o=>hits(o.footprint))||car.rail?.obstacles.some(o=>hits(o.footprint))||car.streetEvents?.some(e=>hits(e.footprint)))return false;
  if ((!door && !car.careerCycle && hits(carFootprint(car))) || nearby(route, point).some(hits)) return false;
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
  car.doorStep={edge:door.edge,at:performance.now(),entering:!!car.onFoot,person:car.onFoot};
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
    bend:toward*.22,stride:Math.sin(t*Math.PI),done:t===1};
}

export function walk(route,car,input,dt) {
  const p = car.onFoot;
  p.yaw += (Number(!!input.lookLeft)-Number(!!input.lookRight))*dt*2.4;
  const x = Number(input.right || 0)-Number(input.left || 0);
  const z = Number(input.brake || 0)-Number(input.throttle || 0);
  p.moving = false;
  p.running = false;
  // A short burst above the original sprint speed. Never penalise normal movement.
  const sprinting=input.sprint&&(x||z)&&!p.carrying;
  const burst=sprinting&&car.sprintReserve>0;
  if(car.sprintReserve!=null)car.sprintReserve=Math.max(0,Math.min(100,car.sprintReserve+(sprinting?-8:6)*dt));
  if (!x && !z) return;
  delete p.activity;
  const boosted=car.boostUntil>car.datClock||car.coffeeUntil>Date.now();
  const speed=!input.sprint?1.65:p.carrying?2.8:(boosted?5.4:4.65)+(burst?.25:0);
  const scale=speed*dt/Math.max(1,Math.hypot(x,z));
  const next = worldPoint(p,x*scale,z*scale);
  if(car.convoy&&distance(next,car)>40&&distance(next,car)>=distance(p,car)){
    car.notice='Trong đoàn, hãy ở trong vòng 40 m quanh xe.';
    return;
  }
  const start = {x:p.x,z:p.z};
  for (const axis of ['x','z']) {
    const candidate = {x:p.x,z:p.z,[axis]:next[axis]};
    if (clearForPlayer(route,car,candidate)) p[axis] = next[axis];
  }
  const step = distance(start,p);
  if (step < 1e-7) return;
  const angle = Math.atan2(start.x-p.x,start.z-p.z)-p.facing;
  p.facing += Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*16);
  p.footprint = bodyAt(p);
  p.distance += step;
  p.stride = (p.stride ?? 0) + step * (input.sprint ? 3.9 : 5.3);
  p.moving = true;
  p.running = !!input.sprint;
  car.notice = '';
}

export function footCamera(route,car) {
  const p = car.onFoot;
  const eyePose = p.bike ? {x:p.x,z:p.z,yaw:p.yaw+p.bike.look} : p;
  const boxes = [...nearby(route,p)];
  for(const o of route.personalGarage?.obstacles??[])boxes.push(o.footprint);
  for(const site of route.homeSites??[]){
    if(Math.hypot(site.x-p.x,site.z-p.z)<12)
      for(const obstacle of site.obstacles??[])boxes.push(obstacle.footprint??obstacle);
  }
  const vehicle = carFootprint(car);
  let eye = worldPoint(eyePose,0,.42);
  for (let d=.6;d<=4.6;d+=.18) {
    const q = worldPoint(eyePose,0,d);
    const probe = bodyAt(q);
    if (boxes.some(box=>overlapsFootprint(probe,box)) || overlapsFootprint(probe,vehicle)) break;
    eye = q;
  }
  return eye;
}
