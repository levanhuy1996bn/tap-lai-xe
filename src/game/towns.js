import {corridors,hubs,junctions,nearbyRoads} from './intercity.js';
import {locationOnPath} from '../exam-layout.js';
import {bank,regions,routes} from './landscapes.js';
import {datPoint,datRandom} from '../dat-geometry.js';

// Each provincial hub gets the same street frontages as the original city.
// Large cities extend further out and build higher than mountain towns.
const large=new Set(['dn','hue','sg','ct','vinh','nb']);
const small=new Set(['hv','mp','pd','kp','oq']);
export const townRange=id=>large.has(id)?300:small.has(id)?130:210;
const spacing=12,setback=6.8;
const cache=new Map();
const span=(road,hub)=>{
  const a=road.points[0],b=road.points.at(-1);
  return Math.hypot(a.x-hub.x,a.z-hub.z)<3?1:Math.hypot(b.x-hub.x,b.z-hub.z)<3?-1:0;
};

function onScenery(region,p){
  if(!region)return false;
  const {x,f}=region.local(p);
  if(Math.hypot(x,f)>440)return false;
  if(bank(region,x,f)<9)return true;
  // Leave viewpoints, heritage buildings, bridges and terraces around the region
  // centre as they were. Coastal towns may line the land side of their beach road.
  const coastal=['coast','bay'].includes(region.style),river=region.bridge;
  if(coastal?Math.abs(f-6)<24:f<96&&f>(river?-8:-150)&&Math.abs(x)<130)return true;
  if(region.solids.some(s=>Math.abs(s.x-x)<s.w+9&&Math.abs(s.f-f)<s.d+9))return true;
  return !!routes[region.id]&&x>0&&Math.abs(f-6)<16;
}

export function townLots(id){
  if(cache.has(id))return cache.get(id);
  const lots=[],hub=hubs.find(h=>h.id===id);
  cache.set(id,lots);
  if(!hub)return lots;
  const region=regions.find(r=>r.id===id),range=townRange(id),random=datRandom('vdo3/town/'+id);
  for(const road of corridors){
    const dir=road.rest?0:span(road,hub);
    if(!dir)continue;
    for(let out=26;out<Math.min(range,road.length*.42);out+=spacing){
      const at=dir===1?out:road.length-out;
      for(const side of [-1,1]){
        const index=Math.floor(random()*48),roll=random();
        // Continuous rows in the centre, gaps for gardens near the edge.
        if(roll<(out/range)**2*.55)continue;
        const p=datPoint(road,at,side*(road.width+setback));
        if(onScenery(region,p))continue;
        // Highways and bypasses near the junction are wider than this street.
        if(nearbyRoads(p,24).some(r=>locationOnPath(r,p).distance<r.width+5.4))continue;
        if(junctions.some(j=>Math.hypot(j.x-p.x,j.z-p.z)<48))continue;
        if(lots.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<11.4))continue;
        const centre=out<range*.45;
        const floors=large.has(id)?(centre?1+index%4:index%3):small.has(id)?index%2*.6:index%3;
        lots.push({x:p.x,z:p.z,angle:p.angle,at,side,road:road.worldId,width:road.width,index,town:id,
          height:floors<1?5.6:6.2+floors*2.85});
      }
    }
  }
  return lots;
}
// Built-up area limit on the streets that carry shopfronts.
export const inTown=p=>nearbyTowns(p,300).some(h=>Math.hypot(h.x-p.x,h.z-p.z)<townRange(h.id));
export function nearbyTowns({x,z},range=1000){
  return hubs.filter(h=>Math.hypot(h.x-x,h.z-z)<range);
}

// Pavement activity in front of the shops. Used by the neighbourhood crowd.
export function townSites(lots){
  return lots.filter((_,i)=>i%2===0).map((o,i)=>{
    const out=-o.side*(setback-1.5);
    return {id:'street/'+o.town+'/'+Math.round(o.x)+'/'+Math.round(o.z),street:true,type:'street',rank:i,
      x:o.x-Math.sin(o.angle)*out,z:o.z+Math.cos(o.angle)*out,angle:o.angle+(o.side>0?Math.PI:0)};
  });
}
// The original city uses the same idea on its own frontage.
export function frontageSites(route){
  const sites=[];
  for(const [i,o] of (route.objects??[]).entries()){
    if(!o.frontage||o.town||!o.city||i%2)continue;
    const main=datPoint(route.main,o.at),side=Math.sign((o.z-main.z)*Math.cos(o.angle)-(o.x-main.x)*Math.sin(o.angle));
    const out=-side*(setback-1.4);
    sites.push({id:'street/'+Math.round(o.x)+'/'+Math.round(o.z),street:true,type:'street',rank:sites.length,
      x:o.x-Math.sin(o.angle)*out,z:o.z+Math.cos(o.angle)*out,angle:o.angle+(side>0?Math.PI:0)});
  }
  return sites;
}
