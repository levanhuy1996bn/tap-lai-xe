import {summits,smooth,riverPose,gorgeX} from './pass-profiles.js';
import {corridorAt,corridors} from './intercity.js';
import {places} from './atlas.js';
import {datPoint} from '../dat-geometry.js';

// Local axes are across the road and forward from the approach, both in metres.
import {routes} from './coast.js';
export {routes};
export const regions=Object.entries({
  nb:'karst',pn:'karst',hl:'bay',hp:'bay',sp:'terrace',mp:'terrace',pd:'terrace',kp:'terrace',oq:'terrace',
  vinh:'fields',hue:'imperial',hv:'ridge',dn:'bridge',ha:'lantern',qn:'coast',tn:'coffee',dl:'pine',
  sg:'bridge',mt:'delta',ct:'delta',ag:'fields',rg:'coast',cm:'delta'
}).map(([id,style])=>{
  const road=corridors.find(r=>id==='dn'?r.worldId==='vn/dn/ha':id==='hp'?r.worldId==='vn/hp-access':!r.rest&&(r.from===id||r.to===id));
  const dir=road.to===id?1:-1;
  const p=datPoint(road,dir>0?road.length-155:155);
  const a=p.angle+(dir===1?0:Math.PI),c=Math.cos(a),s=Math.sin(a);
  const sea=['bay','coast','ridge'].includes(style)||id==='sg';
  const bridge=['imperial','bridge','delta'].includes(style)&&id!=='sg';
  const region={id,pass:summits[id],style,sea,bridge,name:places[id].name,road,x:p.x,z:p.z,angle:a,yaw:-a-Math.PI/2,
    solids:['imperial','lantern','karst'].includes(style)?[{x:-25,f:style==='imperial'?108:48,w:10.8,d:5.3}]:[],
    point:(x,f)=>({x:p.x-s*x+c*f,z:p.z+c*x+s*f}),
    local:q=>({x:-(q.x-p.x)*s+(q.z-p.z)*c,f:(q.x-p.x)*c+(q.z-p.z)*s})};
  // Reserve the entire roof and verge, including parallel detours.
  for(const b of region.solids){
    while(b.x>-100&&corridorAt(region.point(b.x,b.f),21))b.x-=5;
  }
  if(id==='ha'){
    const bridge=region.solids[0];
    for(const side of [-1,1])for(let j=0;j<6;j++){
      const x=bridge.x+side*13,f=bridge.f+12+j*9;
      if(!corridorAt(region.point(x,f),21))region.solids.push({x,f,w:3.6,d:4.2});
    }
  }
  return region;
});
export function landscape(p,range=390){
  return regions.find(r=>Math.abs(p.x-r.x)<range&&Math.abs(p.z-r.z)<range&&Math.hypot(p.x-r.x,p.z-r.z)<range);
}
export function bank(r,x,f){
  const edge=Math.max(Math.abs(x),Math.abs(f))-(r.id==='hp'?225:309);
  if(r.id==='mp')return Math.max(edge,-66-f,f-128,Math.abs(x-gorgeX(f))-13);
  if(r.id==='ha')return Math.max(Math.abs(x-r.solids[0].x)-7.2,Math.abs(f-48)-105);
  if(r.sea)return Math.max(edge,14+2.8*Math.sin(f*.047)-x);
  if(r.bridge)return Math.max(edge,Math.abs(f-54-5*Math.sin(x*.048))-31);
  if(r.style==='karst')return Math.max(edge,Math.abs(x-27-5*Math.sin(f*.047))-11);
  return Infinity;
}
export function tide(seconds){return .12*Math.sin(seconds*Math.PI/80)+.035*Math.sin(seconds*1.5)}
export function dockPoint(r){return r.point(11,6)}
export function bankBlocked(route,p,walking=false){
  if(!route.national)return false;
  const r=landscape(p,445);
  if(!r)return false;
  const {x,f}=r.local(p);
  if(r.pass&&x>10.6&&x<12.4&&f>-28&&f<93)return true;
  if(r.id==='ha'&&walking&&Math.abs(f-48)<2.1&&Math.abs(x-r.solids[0].x)<11.6)return false;
  if(r.id==='nb'&&f>=48&&f<=82&&x>9&&x<49)return true;
  if(r.id==='nb'&&walking&&Math.abs(f-6)<1.6&&x>=9&&x<24)return false;
  if(route.pavement(p,{surface:'paved',margin:.15}))return false;
  if(walking&&routes[r.id]&&Math.abs(f-6)<1.6&&x>=155&&x<=166)return false;
  if(walking&&routes[r.id]&&Math.abs(f-6)<1.6&&x>=9&&x<=20)return false;
  if(bank(r,x,f)<.6)return true;
  return walking&&r.solids.some(b=>Math.abs(x-b.x)<b.w&&Math.abs(f-b.f)<b.d);
}
export function installLandscapes(route){
  const terrain=route.terrainAt,ground=route.heightAt;
  const peaks=regions.filter(r=>r.pass);
  const lift=(x,z)=>{
    for(const r of peaks){
      if(Math.abs(x-r.x)>660||Math.abs(z-r.z)>660)continue;
      const d=Math.hypot(x-r.x,z-r.z);
      if(d<660)return r.pass.rise*smooth(1-d/660);
    }
    return 0;
  };
  const hoiAn=regions.find(r=>r.id==='ha'),deck=hoiAn.solids[0];
  const centre=hoiAn.point(deck.x,deck.f),level=ground(centre.x,centre.z);
  const ports=regions.filter(r=>routes[r.id]);
  route.heightAt=(x,z)=>{
    let y=ground(x,z)+lift(x,z);
    // One local datum for the vessel deck, pier and walking surface.
    for(const r of ports){
      if(Math.abs(x-r.x)>360||Math.abs(z-r.z)>360)continue;
      const q=r.local({x,z});
      if(q.x>9&&q.x<230&&Math.abs(q.f)<80){
        const weight=smooth((q.x-9)/11)*smooth((230-q.x)/10)*smooth((80-Math.abs(q.f))/20);
        y+=(ground(r.x,r.z)-y)*weight;
      }
    }
    if(Math.abs(x-centre.x)>18||Math.abs(z-centre.z)>18)return y;
    const p=hoiAn.local({x,z});
    return y+(level-y)*smooth((14-Math.abs(p.x-deck.x))/4)*smooth((6-Math.abs(p.f-deck.f))/3);
  };
  route.terrainAt=(x,z)=>{
    const y=terrain(x,z)+lift(x,z),r=landscape({x,z},445);
    if(!r)return y;
    const q=r.local({x,z}),depth=bank(r,q.x,q.f);
    if(r.id==='mp'&&q.x>10&&q.x<95&&q.f> -80&&q.f<153){
      const cut=smooth((q.x-10)/15)*smooth((95-q.x)/20)*smooth((q.f+80)/21)*smooth((153-q.f)/32);
      return y-23*cut;
    }
    if((r.sea||r.bridge)&&depth<3){
      const bed=ground(r.x,r.z)-1.35-Math.min(5,Math.max(0,-depth)*.36+.32);
      return y+(bed-y)*smooth((3-depth)/3);
    }
    return depth<3?y-Math.min(4,3-depth)*.83:y;
  };
}
export function regionalPhoto(car){
  const trip=car.coastalTrip;
  if(trip?.river){
    const {f}=trip.r.local(car.onFoot);
    return {city:trip.r.name,place:f>79?'Tam Cốc':f>50?'Tràng An · Hang xuyên núi':'Tràng An'};
  }
  if(trip?.phase==="island")return {city:routes[trip.r.id][1],place:routes[trip.r.id][1]+" · "+places[routes[trip.r.id][0]].items[0]};
  if(trip)return {city:trip.r.name,place:trip.r.name+' – '+routes[trip.r.id][1]+' · '+'Tàu khách'};
  const r=landscape(car.onFoot??car);
  if(r){
    const {x}=r.local(car.onFoot??car);
    const place=r.pass?.view??({nb:x< -6?'Bái Đính':'Tràng An',dn:'Cầu Rồng',ha:'Chùa Cầu',hue:x< -10?'Đại Nội':'Cầu Trường Tiền'})[r.id];
    if(place)return {city:r.name,place:r.name+' · '+place};
  }
  if(r)return {city:r.name,place:r.name+' · '+places[r.id].items[0]};
}
export function portNear(car){
  const p=car.onFoot;
  if(!p||p.bike||p.activity||p.carrying||p.ride||car.voyage)return;
  const r=landscape(p);
  if(!r||(!routes[r.id]&&r.id!=='nb'))return;
  const dock=dockPoint(r);
  if(Math.hypot(p.x-dock.x,p.z-dock.z)<5)return r;
}
export function embark(car){
  if(car.coastalTrip)return;
  const r=portNear(car);
  if(!r)return;
  car.coastalTrip={r,river:r.id==='nb',phase:'check',elapsed:0,bags:0,origin:{x:car.onFoot.x,z:car.onFoot.z,yaw:car.onFoot.yaw}};
}
export function sail(car,dt){
  const trip=car.coastalTrip,p=car.onFoot;
  if(!trip||!p)return;
  const {r,phase}=trip;
  p.moving=false;
  if(phase==='check'||phase==='island')return;
  if(trip.river){
    trip.elapsed=Math.min(48,trip.elapsed+dt);
    const pose=riverPose(trip.elapsed/48);
    Object.assign(p,r.point(pose.x,pose.f),{yaw:r.yaw+pose.heading,facing:r.yaw+pose.heading});
    if(trip.elapsed>=48){
      Object.assign(p,trip.origin,{facing:trip.origin.yaw});
      delete car.coastalTrip;
      car.notice='Đã về bến Tràng An';
    }
    return;
  }
  trip.elapsed=Math.min(22,trip.elapsed+dt);
  let t=trip.elapsed/22;
  if(phase==='return')t=1-t;
  const u=t*t*(3-2*t);
  const q=r.point(21+135*u,6+18*Math.sin(u*Math.PI));
  if(trip.elapsed===dt)p.yaw=r.yaw+(phase==='return'?Math.PI/2:-Math.PI/2);
  Object.assign(p,q,{facing:r.yaw+(phase==='return'?Math.PI/2:-Math.PI/2)});
  if(trip.elapsed>=22&&phase==='out'){
    trip.phase='island';
    Object.assign(p,r.point(161,6));
  }
  if(trip.elapsed>=22&&phase==='return'){
    Object.assign(p,trip.origin,{facing:trip.origin.yaw});
    car.notice='Đã về bến · Nhận lại '+trip.bags+' kiện hành lý';
    delete car.coastalTrip;
  }
}
