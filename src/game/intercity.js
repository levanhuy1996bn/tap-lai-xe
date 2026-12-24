import {switchbacks} from './pass-profiles.js';
import {edges,places} from './atlas.js';
import {cityStops,worldPoint,cityAt} from './world-map.js';
import {path,locationOnPath} from '../exam-layout.js';
import {datPoint} from '../dat-geometry.js';

// The two original anchors remain on the existing street grid.
const links=edges.filter(e=>e.mode==='road'&&e.from<e.to);
export const destinations={...cityStops};
for(const {from,to} of links)for(const id of [from,to])destinations[id]??=worldPoint(places[id]);
export const hubs=Object.entries(destinations).filter(([,p])=>outsideCity(p)).map(([id,p])=>({...p,id,name:places[id].name}));
export const apronRadius=12;
const pair=(a,b)=>[a,b].sort().join('/');
const express=new Set(['nb/vinh','pn/vinh','hue/pn','ha/qn','mt/sg','ct/mt']);
const passes=new Set(['hue/hv','dn/hv','ha/tn','dl/tn','dl/qn','hn/kp','kp/pd','oq/pd','oq/sp','kp/sp','hn/sp','hn/mp','mp/sp']);
const specs={
  express:['Cao tốc',7.1,100,'#14694f'],
  pass:['Đường đèo',3.8,40,'#844619'],
  trunk:['Quốc lộ',4.4,70,'#155583']
};
export const corridors=[],signs=[],junctions=[];
const coords=p=>[p.x,p.z];
function section(id,vertices,kind,from,to){
  const [label,width,limit,color]=specs[kind];
  const road=path('world-road',null,vertices,{radius:80,width,worldId:'vn/'+id});
  Object.assign(road,{national:true,from,to,label,limit,color,category:kind});
  const dense=[road.points[0]];
  for(const b of road.points.slice(1)){
    const a=dense.at(-1),n=Math.ceil((b.at-a.at)/70);
    for(let i=1;i<n;i++)dense.push({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n,at:a.at+(b.at-a.at)*i/n});
    dense.push(b);
  }
  road.points=dense;
  const xs=dense.map(p=>p.x),zs=dense.map(p=>p.z);
  road.bounds=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  corridors.push(road);
  return road;
}
function board(road,at,dir,text){
  const p=datPoint(road,at,-dir*(road.width+2.7));
  signs.push({...p,text,category:road.label,restricted:road.worldId==='vn/ha/tn',rotation:-p.angle-dir*Math.PI/2,color:road.color,limit:road.limit});
}
for(const {from,to} of links){
  const key=pair(from,to);
  if(['bn/hn','bn/hp','bn/hl','hn/hp'].includes(key))continue;
  const kind=passes.has(key)?'pass':express.has(key)?'express':'trunk';
  // Reuse the original urban approaches so contracts keep their surveyed distances.
  const a=from!=='hn'?destinations[from]:{x:-640,z:to==='nb'?320:0},b=destinations[to];
  const vertices=[coords(a)];
  // Leave the Hà Nội boulevard at the existing junction, clear of Hồ Sen.
  if(key==='hn/nb')vertices.push([-735,320],[-865,540],[-865,1390]);
  else if(key==='hp/nb')vertices.push([2880,1280],[2880,1640]);
  else if(key==='hl/hp')vertices.push([3850,680],[3160,680]);
  else if(from==='hn'){
    // Fan out before the first direction board.
    const bias={kp:0,sp:-155,mp:155}[to];
    vertices.push([-865,bias],[-1120,-540+bias*2]);
  }
  else if(kind==='pass'){
    const dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz);
    for(let i=1;i<6;i++){
      const bend=Math.sin(i*Math.PI/2)*Math.min(105,n*.055);
      vertices.push([a.x+dx*i/6-dz*bend/n,a.z+dz*i/6+dx*bend/n]);
    }
  }
  vertices.push(coords(b));
  if(key==='hl/hp'){
    // Return through the coastal junction without crossing the parish grounds.
    section('hl-ring',[coords(a),[4420,815],[4050,875],[3850,690],[3700,680]],'trunk','hl','hp');
  }
  if(key==='hp/nb'){
    section('hp-access',[coords(a),[2880,1280]],'trunk','hp','nb');
    vertices.shift();
  }
  // Migration 0127 identifies pumps by their surveyed world coordinates.
  // Keep the rest spur fixed when the approach gets longer.
  const survey=kind==='pass'?path('world-road',null,vertices,{radius:80}):null;
  switchbacks(key,vertices);
  const road=section(key,vertices,kind,from,to);
  // A lower-speed parallel national road keeps local traffic moving during closures.
  if(kind==='express'||key==='ha/tn'){
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const offset=kind==="pass"?320:120;
    const side=t=>[a.x+dx*t-dz*offset/len,a.z+dz*t+dx*offset/len];
    section(key+'/bypass',[coords(a),side(.12),side(.88),coords(b)],'trunk',from,to);
    road.bypass=true;
  }
  for(const dir of [1,-1]){
    const name=places[dir===1?to:from].name;
    board(road,dir===1?26:road.length-26,dir,name);
    board(road,dir===1?road.length-90:90,dir,'Sắp đến '+name);
  }
  // Two mouths on the same road form a drive-through lay-by and turning loop.
  if(key==='hn/nb')signs.push({x:-633.35,z:296,text:'NINH BÌNH  →',category:road.label,rotation:Math.PI,color:road.color,limit:70});
  if(road.length>650){
    const alignment=survey??road;
    const station=alignment.length*.5;
    const at=survey?locationOnPath(road,datPoint(alignment,station)).at:station;
    const turn=section(key+'/rest',[[0,0],[22,-17],[68,-17],[90,0]].map(([d,w])=>coords(datPoint(alignment,station+d,w))),'trunk',from,to);
    turn.rest=true;turn.limit=20;
    const p=datPoint(turn,turn.length/2);
    junctions.push({...p,rest:true,id:turn.worldId,label:'Trạm nghỉ · '+places[from].name+' – '+places[to].name,stop:p});
    board(road,at-45,1,'Trạm nghỉ · Quay đầu');
    board(road,at+135,-1,'Trạm nghỉ · Quay đầu');
    board(turn,turn.length/2,1,'P   Dừng nghỉ');
  }
}
// The spur is on the negative normal of the main carriageway. Put pumps
// on its outside edge and keep the full length of the through lane clear.
export function layByServices(){
  return junctions.map(({id,stop,label})=>{
    const width=specs.trunk[1],offset=width+1.65;
    return {...stop,x:stop.x+Math.sin(stop.angle)*offset,z:stop.z-Math.cos(stop.angle)*offset,
      direction:-1,width,id:id+'/energy',kind:'energy',layBy:true,label,stop,icon:'⚡',color:'#087457'};
  });
}
export function nearbyRoads(p,radius){
  return corridors.filter(({bounds:[l,r,t,b]})=>p.x>=l-radius&&p.x<=r+radius&&p.z>=t-radius&&p.z<=b+radius);
}
export function corridorAt(p,radius=12){
  let hit,best=radius;
  for(const road of nearbyRoads(p,radius)){
    const {distance}=locationOnPath(road,p);
    if(distance<best){hit=road;best=distance}
  }
  return hit;
}
export function regionAt(p){
  let id=cityAt(p),best=Math.hypot(p.x-destinations[id].x,p.z-destinations[id].z);
  for(const [key,q] of Object.entries(destinations)){
    const d=Math.hypot(p.x-q.x,p.z-q.z);
    if(d<best){best=d;id=key}
  }
  return id;
}
export function outsideCity(p){
  return p.x< -700||p.x>3350||p.z>1300||p.z< -1250;
}

// Small strips keep the mesh, lane markings and pavement query local.
const strips=[];
for(const road of corridors){
  for(let i=0;i<road.points.length-1;){
    let j=i+1;
    while(j+1<road.points.length&&road.points[j+1].at-road.points[i].at<360)j++;
    const points=road.points.slice(i,j+1).map(p=>({...p,at:p.at-road.points[i].at}));
    strips.push({...road,worldId:road.worldId+'/'+i,points,length:points.at(-1).at});
    i=j;
  }
}
export function localStrips({x,z},range=760){
  return strips.filter(r=>r.points.some(p=>Math.abs(p.x-x)<range&&Math.abs(p.z-z)<range));
}
export function installCorridors(world){
  world.national=corridors;
  world.turnarounds=hubs;
  world.sideRoads=[...world.sideRoads,...strips.filter(r=>r.points.some(p=>
    p.x>=-1050&&p.x<=4000&&p.z>=-1700&&p.z<=1700))];
}

export const truckCuts=corridors.filter(r=>r.worldId==='vn/ha/tn').map(r=>datPoint(r,r.length*.25));
