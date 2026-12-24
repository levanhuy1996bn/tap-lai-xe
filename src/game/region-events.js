import {peerNearRoad} from './infrastructure.js';
import {roadFeature} from './ride.js';
import {datPoint} from '../dat-geometry.js';
import {rectangleFootprint} from '../driving.js';
import {frontierName} from '../dat-frontier.js';

const names={market:'Chợ sáng',school:'Giờ tan học',night:'Phố đêm',festival:'Lễ hội',
  herd:'Gia súc',broken:'Xe hỏng',works:'Công trường',slide:'Sạt lở',tree:'Cây đổ',flood:'Ngập đường'};
const preferred={plains:'herd',steppe:'herd',city:'broken',desert:'broken',industry:'works',highlands:'tree',coast:'flood'};
const types=['herd','broken','works','tree','flood'];
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function activityAt(hour){
  if(hour>=5&&hour<10)return 'market';
  if((hour>=11&&hour<12)||(hour>=16&&hour<18))return 'school';
  if(hour>=18&&hour<20)return 'festival';
  if(hour>=20||hour<2)return 'night';
  return null;
}
export function incidentAt(biome,hour,weather){
  if(weather==='rain'){
    if(biome==='highlands'||biome==='desert')return 'slide';
    if(biome==='industry'||biome==='steppe')return 'tree';
    return 'flood';
  }
  return types[(types.indexOf(preferred[biome]??'works')+Math.floor(hour/4))%types.length];
}

// The regional ring reconnects to the main route. Frontier streets need a complete block.
export function bypassStreets(route){
  const roads=new Map(route.sideRoads.filter(r=>r.worldId).map(r=>[r.worldId,r]));
  const grid=[...roads].filter(([key])=>{
    if(!/^-?\d+\/-?\d+\/x$/.test(key))return false;
    const [i,j]=key.split('/').map(Number);
    return [1,-1].some(d=>{
      const row=Math.min(j,j+d);
      return roads.has(i+'/'+(j+d)+'/x')&&roads.has(i+'/'+row+'/z')&&roads.has((i+1)+'/'+row+'/z');
    });
  }).map(([,road])=>road);
  return grid.concat(route.sideRoads.filter(r=>r.kind==="regional-road" && r.rejoins!=null));
}
export function regionalEvents(route,anchor,biome,activity,incident,roadWidth){
  const events=[];
  const region=frontierName(biome);
  const clear=p=>!route.places?.some(place=>gap(place.stop,p)<32);
  const roads=(route.frontier?.national?route.sideRoads.filter(r=>r.bypass&&r.length>200):bypassStreets(route)).map(road=>({road,stop:datPoint(road,road.length*.43)}))
    .filter(({stop})=>clear(stop)&&(!route.frontier?.national||gap(anchor,stop)<620)).sort((a,b)=>gap(anchor,a.stop)-gap(anchor,b.stop));
  // A lane remains open next to the signed rockfall zone on the mountain pass.
  const mountain=route.pass&&incident==='slide'&&gap(anchor,route.pass.warning)<650;
  const primary=mountain?null:roads[0];
  if(mountain){
    const road=route.pass.summit,at=1480;
    const pos=datPoint(road,at,route.pass.width(at)-.85);
    events.push({...pos,kind:'slide',region,closed:false,span:2.5,name:'Đá rơi · Đi chậm',
      stop:datPoint(road,at),roadIndex:route.sideRoads.indexOf(road),hazard:true,
      footprint:rectangleFootprint(pos.x,pos.z,pos.angle,5,2.5)});
  }
  if(primary){
    const {road,stop}=primary;
    const closed=incident==='slide'||incident==='tree';
    const span=Math.max(7.2,(road.width??3.6)*2);
    const pos=datPoint(road,stop.at,closed||incident==='flood'?0:1.72);
    const [length,width]={slide:[5,span],tree:[2,span],herd:[5,2.5],works:[7,3.2],broken:[4.5,2.1],flood:[17,7]}[incident];
    events.push({...pos,kind:incident,region,closed,span,name:names[incident]+(closed?' · Đóng đường':''),stop,roadIndex:route.sideRoads.indexOf(road),hazard:true,
      footprint:incident==='flood'?null:rectangleFootprint(pos.x,pos.z,pos.angle,length,width)});
  }
  if(activity){
    let stop,pos;
    if(anchor.at!=null){
      for(const delta of [0,50,105,155,220,285]){
        const at=anchor.at+delta;
        if(at>=route.main.length-15)break;
        const p=datPoint(route.main,at);
        if(!clear(p)||route.junctions?.some(j=>Math.abs(j.at-at)<18))continue;
        const offset=roadWidth(route,at)+1.65;
        const q=datPoint(route.main,at,offset);
        if(route.objects.some(o=>gap(o,q)<4))continue;
        stop=p;pos=q;break;
      }
    }
    if(!stop && roads[1]){
      const road=roads[1].road;
      stop=roads[1].stop;
      pos=datPoint(road,stop.at,road.width+1.65);
    }
    if(stop)events.push({...pos,stop,region,kind:activity,name:names[activity],
      footprint:rectangleFootprint(pos.x,pos.z,pos.angle,7,2.4)});
  }
  for(const e of events)e.feature=roadFeature(e);
  return events;
}

// Keep an existing scene while the driver is alongside it. A new obstruction
// must never materialise under a parked vehicle or a nearby rider.
export function safeEvents(previous,planned,car){
  const near=e=>gap(e,car)<65||car.onFoot&&gap(e,car.onFoot)<65||peerNearRoad(car,p=>gap(e,p)<65);
  const result=[];
  for(const hazard of [true,false]){
    const old=previous?.find(e=>!!e.hazard===hazard);
    const next=planned.find(e=>!!e.hazard===hazard);
    if(old&&near(old))result.push(old);
    else if(next&&!near(next)&&!car.blockCars?.some(bot=>bot.visible&&gap(bot,next)<12))result.push(next);
  }
  return result;
}
export function inFlood(point,event){
  if(event?.kind!=='flood')return false;
  const dx=point.x-event.x,dz=point.z-event.z;
  const c=Math.cos(event.angle),s=Math.sin(event.angle);
  return Math.abs(dx*c+dz*s)<8.5&&Math.abs(dz*c-dx*s)<3.6;
}
