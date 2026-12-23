import {places,lengthOf,duration} from './atlas.js';

const profiles={oq:[12,43,13],kp:[10,32,9],pd:[6,51,16],mp:[9,37,11],hv:[7,47,7]};
export function passage(leg){
  const length=lengthOf(leg),type=leg.type??places[leg.to].kind;
  const water=['sea','row'].includes(leg.mode);
  const walking=leg.mode==='walk',bridge=type==='bridge';
  const pass=!water&&leg.mode==='road'&&(profiles[leg.to]??profiles[leg.from]);
  const cable=leg.mode==='cable';
  const trail=walking&&type==='trail',cave=type==='cave'||leg.item==='Hang Sửng Sốt';
  const [amplitude,radius,ascent]=pass||[water?5:bridge?0:3,water?31:38,trail?11:0];
  const width=water?19:walking?3:leg.mode==='rail'?4:9;
  const turn=s=>cable?0:type==='karst'&&leg.mode==='road'?8*Math.sin((s+33)/31)+2*Math.sin(s/17):Math.sin(s/radius)*amplitude+.26*amplitude*Math.sin(2.2*s/radius);
  const height=s=>water?0:ascent*Math.sin(Math.PI*s/(trail?2*length:length))+(bridge?1.4*Math.sin(Math.PI*s/length):0);
  const heading=s=>-Math.atan((turn(s+.25)-turn(s-.25))*2);
  const inside=s=>cave&&((s>length*.19&&s<length*.36)||(s>length*.63&&s<length*.79));
  const scenic=(type==='karst'&&leg.mode==='road')||trail;
  return {scenic,leg,type,length,width,walking,water,pass,bridge,trail,cave,turn,height,heading,inside};
}

export function travelFrame(route,motion,keys,dt,auto,weather){
  const {leg,width,walking,length,trail,water}=route;
  const speed=length/duration(leg);
  const motor=leg.mode==='road',manual=motor||walking||leg.mode==='row';
  const effort=trail?1.7:1;
  const step=Math.min(.08,Math.max(0,dt));
  const moving=auto||keys.KeyW||!manual;
  const braking=keys.KeyS||keys.Space;
  const target=braking||!moving||motion.stamina<=0?0:speed*(weather==='rain'?.8:weather==='fog'?.68:1);
  motion.speed+=(target-motion.speed)*(1-Math.exp(-(braking?11:motor?3:6)*step));
  if(motion.speed<.005)motion.speed=0;
  const side=Number(!!keys.KeyD)-Number(!!keys.KeyA);
  const bound=width/2-(water?3:motor?1.25:.4);
  const lower=leg.item==='Cầu Rồng'?1.72:-bound;
  motion.offset=Math.min(bound,Math.max(lower,motion.offset+side*motion.speed*step*.39));
  if(auto&&!side)motion.offset+=((motor?1.85:0)-motion.offset)*(1-Math.exp(-4*step));
  const dist=motion.speed*step;
  motion.s=Math.min(length,motion.s+dist);
  if(walking)motion.stamina=Math.max(0,motion.stamina-dist*effort);
  if(motion.s===length&&!route.outgoing)motion.speed=0;
  return motion;
}

// Adjacent sections share a straight, level seam in the moving local frame.
export function through(a,b){
  return !!a&&!!b&&!a.item&&!b.item&&a.to===b.from&&a.mode===b.mode;
}
export function corridor(legs,i){
  const r=passage(legs[i]);
  const incoming=through(legs[i-1],legs[i]),outgoing=through(legs[i],legs[i+1]);
  if(!incoming&&!outgoing)return r;
  const ease=d=>{
    const t=Math.max(0,Math.min(1,(d-9)/32));
    return t*t*(3-2*t);
  };
  const weight=s=>(incoming?ease(s):1)*(outgoing?ease(r.length-s):1);
  const turn=s=>weight(s)*r.turn(s);
  return {...r,incoming,outgoing,turn,height:s=>weight(s)*r.height(s),
    heading:s=>-Math.atan((turn(s+.25)-turn(s-.25))*2)};
}
