import {datPoint} from '../dat-geometry.js';
import {railTime} from './intercity-rail.js';
import {rectangleFootprint,overlapsFootprint} from '../driving.js';

const clamp=x=>Math.max(0,Math.min(1,x));
// The clock advances 90 game seconds per second. A train passes at each even hour.
export function trainState(car){
  const clock=railTime(car)+12;
  const phase=((clock%80)+80)%80;
  const direction=Math.floor(clock/80)%2===0?1:-1;
  const down=Math.min(clamp((phase-2)/3),clamp((21-phase)/3));
  const z=(phase-12)*7;
  return {phase,down,z,direction,warning:phase<21,flash:Math.floor(phase*3)%2,passing:z>=-12&&z<=39};
}

export function railBox(site,x,z,length,width,name){
  const c=Math.cos(site.angle),s=Math.sin(site.angle);
  const center={x:site.x+c*x-s*z,z:site.z+s*x+c*z};
  return {...center,name,footprint:rectangleFootprint(center.x,center.z,site.angle,length,width)};
}

// Reserve a level corridor away from junctions, existing entrances and side roads.
export function installRailway(route,widthAt){
  const sites=[];
  for(let i=0;i<route.sectors.length;i+=2){
    const start=route.sectors[i].at,end=route.sectors[i+2]?.at??route.main.length;
    let best,score=Infinity;
    for(let at=start+85;at<end-75;at+=10){
      if(route.junctions.some(j=>Math.abs(j.at-at)<42))continue;
      const p=datPoint(route.main,at);
      if(Math.abs(datPoint(route.main,at-12).angle-datPoint(route.main,at+12).angle)>.06)continue;
      if(route.places.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<35))continue;
      const y=route.heightAt(p.x,p.z);
      const offsets=[-36,-22,-11,11,22,36].map(z=>datPoint(route.main,at,z));
      if(offsets.some(o=>route.inBay?.(o)||route.pavement(o,{ignore:route.main,margin:3})||Math.abs(route.heightAt(o.x,o.z)-y)>.22))continue;
      const strip=railBox(p,0,0,5,84).footprint;
      const station=railBox(p,5,-21,8,16).footprint;
      const conflicts=route.objects.filter(o=>o.footprint&&Math.abs(o.x-p.x)<45&&Math.abs(o.z-p.z)<45&&
        (overlapsFootprint(strip,o.footprint)||overlapsFootprint(station,o.footprint)));
      if(conflicts.some(o=>o.kind==='sign'||o.kind==='building'))continue;
      const cost=conflicts.length+(at-start)/700;
      if(cost<score){score=cost;best={...p,y,width:widthAt(route,at),conflicts}}
      if(score<.5)break;
    }
    if(!best)continue;
    const {conflicts,...site}=best;
    route.objects=route.objects.filter(o=>!conflicts.includes(o));
    site.station=railBox(site,6,-21,5,12,'nhà ga');
    site.gates=[-1,1].map(side=>railBox(site,-side*4.5,side*site.width/2,.24,site.width+.6,'barie đường sắt'));
    site.id='rail-'+(route.firstSector+i);
    site.label=site.id==='rail-0'?'Ga Bắc Thành':'Ga Liên Vùng '+(1+(route.firstSector+i)/2);
    site.color='#145477';
    if(site.id==='rail-0'){
      site.parking=railBox(site,12,-21,5,10,'Bãi xe ga Bắc Thành');
      site.entrance=railBox(site,6,-13,2,2,'Sảnh ga Bắc Thành');
    }
    site.icon='Ga';
    site.stop=datPoint(route.main,site.at-18,site.width-1.6);
    sites.push(site);
  }
  route.railway=sites;
}

export function railGap(sites,state,bot,front){
  if(!state?.warning)return Infinity;
  let gap=Infinity;
  for(const site of sites){
    const d=(site.at-bot.at)*bot.direction-front-5.6;
    if(d>=-.05)gap=Math.min(gap,d);
  }
  return gap;
}

export function nearbyRail(route,car){
  const ear=car.onFoot??car;
  const site=route.railway?.find(p=>Math.hypot(ear.x-p.x,ear.z-p.z)<110);
  if(!site)return null;
  const state=trainState(car);
  const distance=Math.hypot(ear.x-site.x,ear.z-site.z);
  const obstacles=[site.station];
  if(state.down>.5)obstacles.push(...site.gates);
  const tail=Math.max(-42,state.z-27),head=Math.min(42,state.z);
  if(head>tail)obstacles.push(railBox(site,0,state.direction*(head+tail)/2,2.8,head-tail,'tàu hỏa'));
  return {...state,distance,obstacles};
}
