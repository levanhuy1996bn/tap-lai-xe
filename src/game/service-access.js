import {counters,cityOpen,hours,schedule} from './city-lots.js';
import {parkPoint} from './parks.js';
import {gates} from './mill-map.js';
import {lobby,resortStop} from './resort.js';
import {parkDestination,parkPlaces} from './park-guide.js';
import {gateZ} from './church-grounds.js';
import {stops} from './trip-stops.js';

export const cityDoor=site=>parkPoint(site,0,3.2);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=({x,z})=>({x,z});

// Road navigation ends at the curb. Keep pedestrian targets out of the road graph.
export function serviceAccess(route){
  const sites=[];
  function add(site,name,end,via=[],stop=site.stop){
    if(!end||!stop)return;
    const access={name,kind:site.type,steps:[...via,end].map(point)};
    sites.push({...site,stop:{...stop,access}});
  }
  for(const s of route.cityLots??[]){
    if(!Object.hasOwn(counters,s.type))continue;
    if(s.north)add(s,counters.mall,s.stop);
    else add(s,counters[s.type],cityDoor(s),[s.stop]);
  }
  for(const s of route.churches??[]){
    // Pass beside the Fatima monument before turning back towards the nave.
    add(s,'Cửa nhà thờ',{x:s.x,z:s.z+1.5},[{x:s.x,z:s.z+gateZ},{x:s.x+5,z:s.z+49},{x:s.x+5,z:s.z+32},{x:s.x,z:s.z+15}]);
  }
  for(const s of route.railway??[]){
    if(s.entrance)add(s,'Sảnh ga',s.entrance,[{x:(s.stop.x+s.entrance.x)/2,z:s.stop.z},{x:s.entrance.x,z:s.stop.z}]);
    else add(s,'Điểm dừng liên vùng',s.stop);
  }
  for(const s of route.airport??[])add(s,s.stop.verb??s.label,s.stop);
  for(const s of route.ports??[])add(s,'Quầy vé phà',s.stop);
  if(route.containerYard)add(route.containerYard,'Bãi giao container',route.containerYard.stop);
  if(route.mill){
    add(route.mill,'Cầu cân',route.mill.stop);
    for(const [key,label] of [['staff','Cổng nhận ca'],['dock','Kho thành phẩm'],['dispatch','Điều độ']]){
      add({id:'mill/'+key,label:'Đồng Nam · '+label,stop:gates[key]},label,gates[key]);
    }
  }
  if(route.district){
    add({...resortStop,label:'Khách sạn Sen Retreat'},lobby.name,lobby,[{x:-516,z:626},{x:-510,z:628},{x:-501,z:628},{x:lobby.x,z:628}]);
    const gate=parkPlaces.find(p=>p.id==='entrance');
    if(gate)sites.push({id:'park-ticket',label:'Khu vui chơi · '+gate.name,stop:parkDestination(gate)});
    stops.forEach((s,i)=>add({id:'coach/'+i,label:'Vé xe khách · '+s.name,stop:s},'Quầy vé',s));
  }
  return sites;
}

export function accessLabel(access,hour){
  return access.name+(hours[access.kind]?' · '+(cityOpen(access.kind,hour)?schedule(access.kind):'Đã đóng · '+schedule(access.kind)):'');
}
export function nextAccess(access,p){
  const steps=access.steps;
  // Select the nearest path segment, then follow it towards the door.
  let best=Infinity,index=0;
  for(let i=1;i<steps.length;i++){
    const a=steps[i-1],b=steps[i],dx=b.x-a.x,dz=b.z-a.z;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
    const d=gap(p,{x:a.x+t*dx,z:a.z+t*dz});
    if(d<=best){best=d;index=t===0&&gap(a,p)>2?i-1:i;}
  }
  while(index<steps.length-1&&gap(p,steps[index])<=2)index++;
  return steps[index];
}

// Only retrace a venue approach when parking within walking range of its start.
export function returnAccess(access,parked){
  if(!access?.steps?.length||gap(parked,access.steps[0])>24)return;
  return {steps:[...access.steps].reverse().concat(point(parked))};
}
