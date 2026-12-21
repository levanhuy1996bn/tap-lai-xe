import {rectangleFootprint} from '../driving.js';
import {layout,themes} from './homes.js';

// House coordinates are relative to the middle of the floor. +Z faces the street.
export function residence(site,profile){
  const id=site.home;
  const owns=key=>profile.homes?.includes(key)&&!profile.estate?.leases?.[key];
  const key=owns(id)?id:id==='tile'&&owns('room')?'room':null;
  if(!key||profile.estate?.leases?.[id]||profile.active||(site.plot&&!site.design))return null;
  const sign=-site.direction,x=site.x-2*sign,z=site.z;
  const room=layout(profile,key),theme=themes[profile.estate?.themes?.[key]]??themes.oak;
  const walls=[
    [-1.78,0,.14,5.5],[0,-2.68,3.7,.14],
    [-1.25,2.68,1.2,.14],[1.25,2.68,1.2,.14],
    [1.78,-1.425,.14,2.65],[1.78,1.975,.14,1.55]
  ];
  const furniture=[
    ['bed',-1.05,-1.55,1.22,1.94],['kitchen',.91,-2.34,1.53,.54],
    ['bench',-1.34,1.04,.61,1.49],['shelf',1.4,2.29,.48,.58]
  ];
  if(room.desk!=null)furniture.push(['desk',1.439,-1.084,.5,1.08]);
  if(room.plant!=null)furniture.push(['plant',-1.4,-.145,.41,.41]);
  const solids=[...walls,...furniture.map(f=>f.slice(1))].map(([a,b,w,d])=>
    rectangleFootprint(x+a*sign,z+b*sign,0,w,d));
  return {key,x,z,sign,walls,furniture,solids,room,theme,gifts:profile.driver_life?.gifts};
}

export function localPoint(h,p){
  return {x:(p.x-h.x)*h.sign,z:(p.z-h.z)*h.sign};
}
export function atHome(route,p,margin=0){
  if(!p||p.bike)return null;
  return route.residences?.find(h=>Math.abs(p.x-h.x)<1.85+margin&&Math.abs(p.z-h.z)<2.75+margin);
}
export function prepareHomes(route,profile){
  route.residences=[];
  route.homeSites=route.places.filter(site=>site.home);
  for(const site of route.homeSites){
    site.residence=residence(site,profile);
    if(site.residence)route.residences.push(site.residence);
  }
}
