import {tunnelLight} from './hai-van.js';
import {datPoint} from '../dat-geometry.js';
import {datHour,roadSeconds} from '../dat-clock.js';
import {operatingMass} from './ride.js';
import {railBox} from './railway.js';

const clamp=n=>Math.max(0,Math.min(1,n));
const names={lift:'Cầu nâng',works:'Thi công luân phiên',tunnel:'Hầm đường bộ',limit:'Đường hạn chế tải trọng'};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function installInfrastructure(route,widthAt){
  const sites=route.infrastructure=[];
  function add(kind,road,at,width){
    const p=datPoint(road,at);
    const id=kind+'-'+Math.round(p.x)+'-'+Math.round(p.z);
    const label=names[kind];
    const site={...p,id,kind,label,width,icon:kind==='limit'?'3,5t':'CT',color:'#165a61',
      stop:datPoint(road,at-36,Math.min(2,width/2)),y:route.heightAt(p.x,p.z)};
    site.gates=[-1,1].map(d=>{
      const q=datPoint(road,at-d*18);
      return {...railBox(q,0,0,.35,width*2,label),direction:d,angle:q.angle,local:localPosition(site,q)};
    });
    if(kind==='lift')site.deck=railBox(site,0,0,16,width*2,'cầu đang nâng');
    if(kind==='tunnel')site.walls=[-1,1].map(d=>railBox(site,0,d*(width+.64),44,.68,'vách hầm'));
    sites.push(site);
  }
  const free=(at,p)=>![...route.railway,...route.junctions,...sites].some(o=>Math.abs(o.at-at)<37)
    && !route.places.some(o=>distance(o.stop,p)<23)
    && !route.sideRoads.some(o=>Math.abs(o.at-at)<19||Math.abs(o.rejoins-at)<19);
  for(const s of route.sectors){
    for(const bridge of s.route.bridges){
      const at=s.at+bridge.at;
      if(free(at,datPoint(route.main,at))){
        add('lift',route.main,at,widthAt(route,at));
        break;
      }
    }
  }
  for(const [i,s] of route.sectors.entries()){
    const kind=(route.firstSector+i)%2?'tunnel':'works';
    for(let at=s.at+105;at<s.at+s.route.main.length-70;at+=5){
      const p=datPoint(route.main,at),w=widthAt(route,at),y=route.heightAt(p.x,p.z);
      if(!free(at,p)||s.route.bridges.some(b=>Math.abs(s.at+b.at-at)<48))continue;
      if([-19,-10,10,19].some(d=>{
        const q=datPoint(route.main,at+d);
        return Math.cos(q.angle-p.angle)<.993||Math.abs(route.heightAt(q.x,q.z)-y)>.75||Math.abs(widthAt(route,at+d)-w)>.15;
      }))continue;
      add(kind,route.main,at,w);
      break;
    }
  }
  for(const road of route.sideRoads){
    if(road.kind!=='regional-road'||road.rejoins==null||road.length<130)continue;
    const at=road.length*.68,p=datPoint(road,at);
    if(route.places.some(o=>distance(p,o.stop)<40)||sites.some(o=>distance(p,o)<75))continue;
    if(Math.cos(datPoint(road,at-22).angle-datPoint(road,at+22).angle)<.998)continue;
    add('limit',road,at,road.width);
  }
}

export function overTruckLimit(vehicle,freight){
  const kg=Number.isFinite(freight?.kg)?Math.max(0,freight.kg):0;
  return operatingMass(vehicle)+kg>3500;
}
export function restricted(hour,vehicle,freight){
  return overTruckLimit(vehicle,freight)&&((hour>=6&&hour<9)||(hour>=16&&hour<19));
}
export function localPosition(s,p){
  const x=p.x-s.x,z=p.z-s.z,c=Math.cos(s.angle),d=Math.sin(s.angle);
  return {along:x*c+z*d,across:z*c-x*d};
}
export function tunnelShade(s,p){
  const {along,across}=localPosition(s,p);
  const k=clamp((31-Math.abs(along))/14)*clamp(s.width+1-Math.abs(across));
  return k*k*(3-2*k);
}
export function workDirection(time){
  const phase=time%48;
  return phase<16?1:phase>=24&&phase<40?-1:0;
}
export function liftAngle(phase){
  return Math.min(clamp((phase-5)/4),clamp((25-phase)/4))*1.18;
}
function onDeck(s,p,trailer=false){
  if(!p||distance(s,p)>39)return false;
  const {along,across}=localPosition(s,p);
  if(Math.abs(across)>s.width+1)return false;
  const heading=Math.cos(p.yaw+s.angle+Math.PI/2);
  const nose=along-heading*(p.vehicle?.body.front??0);
  const tail=along-heading*(trailer?6.55:p.vehicle?.body.rear??0);
  return Math.min(nose,tail)<17.8&&Math.max(nose,tail)>-17.8;
}
export function peerNearRoad(car,check){
  const net=car.convoy;
  if(!net?.team)return false;
  for(const member of net.team.members){
    if(member.id===net.room.sessionId||member.riding||member.away)continue;
    const peer=net.peers.get(member.id)??member;
    if(check(peer)||peer.foot&&check(peer.foot))return true;
  }
  return false;
}

export function updateInfrastructure(run,dt){
  const {route,car}=run;
  if(!route.infrastructure?.length&&!route.haiVan)return;
  const state=car.roads??={signals:new Map(),obstacles:[]};
  const {signals,obstacles}=state;
  if(state.source!==route.infrastructure){
    for(const key of signals.keys())if(!route.infrastructure.some(s=>s.id===key))signals.delete(key);
    state.source=route.infrastructure;
  }
  obstacles.length=0;
  state.shade=0;
  state.alert=null;
  const focus=car.onFoot??car;
  const hour=datHour(car),clock=roadSeconds(car);
  if(route.haiVan&&focus.z< -740){
    state.shade=tunnelLight(focus.x,focus.z);
    for(const wall of route.haiVan.walls){
      if(Math.abs(focus.x-wall.x)<wall.w/2+28&&Math.abs(focus.z-wall.z)<28)obstacles.push(wall);
    }
  }
  for(const s of route.infrastructure){
    if(s.kind==='tunnel'){
      if(distance(s,focus)<48){
        state.shade=Math.max(state.shade,tunnelShade(s,focus));
        obstacles.push(...s.walls);
      }
      continue;
    }
    let light=signals.get(s.id);
    if(!light){
      light={phase:(hour*40+Math.abs(Math.round(s.x)))%80};
      signals.set(s.id,light);
    }
    if(s.kind==='lift'){
      // Close entrances first. Never raise a deck under a vehicle, trailer or walker.
      const occupied=onDeck(s,car)||onDeck(s,car.onFoot)||onDeck(s,car.semi,true)||
        car.datTraffic.some(o=>o.visible&&onDeck(s,o));
      if(car.convoy?.team){
        const time=clock+Math.abs(Math.round(s.x));
        const phase=time%80,cycle=Math.floor(time/80);
        // Skip the lift for this cycle if a peer is still crossing at the end
        // of the warning. Do not jump to a raised deck when the tail clears.
        const busy=occupied||peerNearRoad(car,p=>{
          const {along,across}=localPosition(s,p);
          return Math.abs(along)<(p.facing!=null?18:21)&&Math.abs(across)<s.width+1;
        });
        if(busy&&phase>=4&&phase<26)light.skip=cycle;
        light.phase=phase<26&&(busy||light.skip===cycle)?Math.min(phase,4):phase;
      }else light.phase=occupied&&light.phase<26?Math.min(4,light.phase+dt):(light.phase+dt)%80;
      light.closed=light.phase<26;
    }else if(s.kind==='works'){
      light.direction=workDirection(clock+Math.abs(Math.round(s.x)));
    }else light.closed=restricted(hour,car.vehicle,car.freight);
    if(distance(s,focus)>75)continue;
    if(s.kind==='lift'&&liftAngle(light.phase)>0)obstacles.push(s.deck);
    for(const gate of s.gates){
      if(s.kind==='limit'&&car.onFoot)continue;
      if(s.kind==='works'?light.direction===gate.direction:!light.closed)continue;
      // Do not drop the barrier across a vehicle already crossing the line.
      const {along,across}=localPosition(gate,focus);
      const front=car.onFoot?car.onFoot.bike?.vehicle.body.front??0:car.vehicle.body.front;
      const heading=Math.cos(focus.yaw+gate.angle+Math.PI/2)*gate.direction;
      const remaining=-along*gate.direction-Math.max(0,-front*heading);
      if(remaining>-.3)obstacles.push(gate);
      if(heading>.6&&Math.abs(across)<s.width+1&&remaining>=-.3&&remaining<54){
        state.alert=s.kind==='limit'?'Cấm xe trên 3,5 t · Đi vòng':s.label+' · Dừng';
      }
    }
  }
}
export function controlGap(car,bot,front){
  if(!car.roads)return Infinity;
  let gap=Infinity;
  for(const s of car.roads.source){
    if(s.kind!=='lift'&&s.kind!=='works')continue;
    const d=(s.at-bot.at)*bot.direction-18-front;
    if(d<-.2||d>100)continue;
    const light=car.roads.signals.get(s.id);
    if(s.kind==='lift'?light.closed:light.direction!==bot.direction)gap=Math.min(gap,Math.max(0,d-.9));
  }
  return gap;
}
