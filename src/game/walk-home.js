import {rectangleFootprint} from '../driving.js';
import {layout,themes} from './homes.js';

// House coordinates are relative to the middle of the floor. +Z faces the street.
export function residence(site,profile){
  const id=site.home;
  const owns=key=>profile.homes?.includes(key)&&!profile.estate?.leases?.[key];
  const key=owns(id)||profile.estate?.properties?.[id]?.stay?.due>Date.now()?id:id==='tile'&&owns('room')?'room':null;
  if(!key||profile.estate?.leases?.[id]||profile.active||(site.plot&&!site.design))return null;
  const sign=-site.direction,x=site.x-2*sign,z=site.z;
  const room=layout(profile,key),theme=themes[profile.estate?.themes?.[key]]??themes.oak;
  const walls=[
    [-1.78,0,.14,5.5],[0,-2.68,3.7,.14],
    [-1.25,2.68,1.2,.14],[1.25,2.68,1.2,.14],
    [1.78,-1.425,.14,2.65],[1.78,1.975,.14,1.55]
  ];
  const grid=profile.estate?.properties?.[key]?.finished&&profile.estate.properties[key].plan.grid;
  const furniture=[
    ['bed',-1.05,-1.55,1.22,1.94],['kitchen',.91,-2.34,1.53,.54],
    ['bench',-1.34,1.04,.61,1.49],['shelf',1.4,2.29,.48,.58]
  ];
  if(room.desk!=null)furniture.push(['desk',1.439,-1.084,.5,1.08]);
  if(room.plant!=null)furniture.push(['plant',-1.4,-.145,.41,.41]);
  if(grid){
    furniture.length=0;
    for(const [i,k] of Array.from(grid).entries()){
      const a=(i%5-2)*.68,b=(Math.floor(i/5)-2)*1.03;
      if(k==='W')walls.push([a,b,.64,.98]);
      if('EPF'.includes(k))furniture.push([k,a,b,.52,.78]);
    }
  }
  const i=grid?grid.indexOf('S'):-1;
  const stair=site.design==='duplex'&&i>=0?{x:(i%5-2)*.68,z:(Math.floor(i/5)-2)*1.03}:null;
  const solids=[...walls,...furniture.map(f=>f.slice(1))].map(([a,b,w,d])=>
    rectangleFootprint(x+a*sign,z+b*sign,0,w,d));
  return {key,x,z,sign,grid,stair,walls,furniture,solids,room,theme,gifts:profile.driver_life?.gifts};
}

export function localPoint(h,p){
  return {x:(p.x-h.x)*h.sign,z:(p.z-h.z)*h.sign};
}
// Keep the collision body on the clear floor next to the bed. Only the visible
// rig moves onto the bedding, so standing up never puts the player in a wall.
export function nearbyBed(h,p){
  if(!h||!p||p.homeFloor||p.climbHome||p.bike||p.ride||p.carrying||p.activity)return null;
  const bed=h.furniture.find(([id])=>id==='bed');
  if(!bed)return null;
  const [,x,z,w,d]=bed,q=localPoint(h,p);
  const dx=Math.max(0,Math.abs(q.x-x)-w/2),dz=Math.max(0,Math.abs(q.z-z)-d/2);
  if(Math.hypot(dx,dz)>1.05)return null;
  return {key:h.key,x:h.x+(x+.17)*h.sign,z:h.z+z*h.sign,sign:h.sign};
}

export function atHome(route,p,margin=0){
  if(!p||p.bike)return null;
  return route.residences?.find(h=>Math.abs(p.x-h.x)<1.85+margin&&Math.abs(p.z-h.z)<2.75+margin);
}
export function prepareHomes(route,profile){
  route.housingVersion=(route.housingVersion??0)+1;
  route.residences=[];
  route.homeSites=route.places.filter(site=>site.home);
  for(const site of route.homeSites){
    site.residence=residence(site,profile);
    if(site.residence)route.residences.push(site.residence);
  }
}

export const homeRise=3.34;
export function atStair(h,p){
  if(!h?.stair||!p||p.climbHome||p.bike||p.ride)return false;
  const q=localPoint(h,p);
  return Math.abs(q.x-h.stair.x)<=.32&&Math.abs(q.z-h.stair.z)<=.5;
}
export function climbHome(h,p){
  if(!atStair(h,p))return;
  p.climbHome={key:h.key,down:p.homeFloor===h.key,t:0,x:p.x,z:p.z};
}
export function homeLift(p){
  const c=p?.climbHome;
  return homeRise*(c?(c.down?1-c.t:c.t):p?.homeFloor?1:0);
}
export function stepHome(route,p,dt){
  const h=atHome(route,p),c=p.climbHome;
  if(!h?.stair||h.key!==(c?.key??p.homeFloor)){
    delete p.climbHome;delete p.homeFloor;
    return false;
  }
  if(!c)return false;
  c.t=Math.min(1,c.t+dt/2.6);
  const f=Math.min(1,c.t*7);
  const z=h.stair.z+.27-.54*(c.down?1-c.t:c.t);
  p.x=c.x+(h.x+h.stair.x*h.sign-c.x)*f;
  p.z=c.z+(h.z+z*h.sign-c.z)*f;
  p.moving=true;p.running=false;p.stride=(p.stride??0)+dt*14;
  p.facing=h.sign===1?0:Math.PI;
  if(c.t===1){
    if(c.down)delete p.homeFloor;else p.homeFloor=h.key;
    delete p.climbHome;
    p.moving=false;
  }
  return true;
}
