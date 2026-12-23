import {remember} from './parish-journal.js';
export const shrineZ=-46;
export const shrines={
  'anh-sao':['Sao Mai','star','#203f77','#ffe5a0'],
  'an-binh':['Hang đá bình an','rock','#657570','#ff9991'],
  'thien-an':['Suối ân phúc','water','#358998','#e3ffff'],
  'duc-ba':['Vòm hồng','gothic','#913b4c','#ffad9e'],
  'thanh-giuse':['Giàn hoa tử đằng','vine','#795342','#bc96ec'],
  fatima:['Triều thiên trắng','dome','#52877d','#fff7dd'],
  'la-vang':['Đài sen','lotus','#93462e','#ffa9c3'],
  'man-coi':['Chuỗi Mân Côi','rosary','#6c395e','#ff7397'],
  'thanh-phero':['Hàng cột đá','columns','#567271','#ffbd80'],
  'kito-vua':['Vương miện vàng','crown','#60365a','#ffcc55'],
  'nam-dinh':['Hoa Hồng','star','#244761','#eac682']
};
export const shrineBlocks=[[0,0,4.4,3],[0,-1.9,8,.9]];
for(const s of [-1,1]){
  shrineBlocks.push([s*3,1.9,1.75,.66,true],[s*5.7,4,1.25,9,true],[s*3.6,0,.8,1]);
}
const ease=x=>x*x*(3-2*x);
const ramp=(t,a,b)=>ease(Math.min(1,Math.max(0,(t-a)/(b-a))));
// Local +Z is south. Visitors enter along the outside, return along the inner aisle.
export function devotion(time,i){
  const t=(time+12*i)%48,s=i%2?1:-1;
  const path=[[0,4.4,15],[8,3,2.8],[12,3,2.8],[13,3,2.8],[16,2.55,6],[17,2.55,6],
    [34,2.55,6],[36,2.55,6],[43,.9,15],[48,4.4,15]];
  const j=path.findIndex(([end])=>end>t);
  const [a,x,z]=path[j-1],[b,u,v]=path[j];
  const f=(t-a)/(b-a),walk=x!==u||z!==v;
  const turn=ramp(t,12,13)-ramp(t,16,17)+ramp(t,35,36)+.5*ramp(t,43,44)+.5*ramp(t,47,48);
  return {x:s*(x+(u-x)*f),z:z+(v-z)*f,yaw:-s*Math.PI*turn,
    step:walk?Math.sin(f*Math.PI*Math.round(Math.hypot(u-x,v-z)*2)):0,
    reach:ramp(t,8,9.5)-ramp(t,10.5,12),lit:t>=9.5&&t<45,
    kneel:ramp(t,17,19)-ramp(t,33,35),bow:ramp(t,19,21)-ramp(t,31,33)};
}

// Reserve the inner taper and inner half of each kneeler for the player.
export function shrineAction(route,p){
  if(!p||p.bike||p.carrying||p.activity?.seat)return;
  const a=p.activity?.prayer;
  if(a)return {label:a.kind==='light'?'Đang thắp nến…':a.rising?'Đang đứng dậy…':'Đứng dậy',busy:a.kind==='light'||a.rising};
  for(const site of route.churches??[]){
    const dx=p.x-site.x,z=p.z-site.z-shrineZ,x=Math.abs(dx),side=Math.sign(dx);
    if(z>=2.2&&z<=3.75&&x>=1.42&&x<=3.95){
      const lit=site.votives?.[side];
      return {site,kind:'light',side,x:side*2.14,z:2.62,busy:lit,label:lit?'Nến đã sáng':'Thắp nến'};
    }
    if(Math.abs(z-6)<1.06&&x<3.02){
      return {site,kind:'kneel',x:x<.94?0:side*1.64,z:6,label:'Quỳ cầu nguyện'};
    }
  }
}
export function togglePrayer(route,p){
  const target=shrineAction(route,p);
  if(!target)return false;
  if(target.busy)return true;
  const current=p.activity?.prayer;
  if(current){
    current.rising=true;
    return true;
  }
  const {site,kind,side,x,z}=target;
  p.activity={prayer:{id:site.id,kind,side,elapsed:0,level:0,reach:0,
    fromX:p.x,fromZ:p.z,x:site.x+x,z:site.z+shrineZ+z,
    approach:Math.max(.18,Math.hypot(site.x+x-p.x,site.z+shrineZ+z-p.z)/1.8)}};
  p.moving=p.running=false;
  p.yaw=p.facing=0;
  return true;
}
export function stepPrayer(route,p,dt,car){
  const a=p.activity.prayer;
  const site=route.churches?.find(c=>c.id===a.id);
  if(!site){delete p.activity;return}
  a.elapsed+=dt;
  const t=a.elapsed-a.approach;
  if(t<0&&!a.rising){
    const f=ramp(a.elapsed,0,a.approach);
    p.x=a.fromX+(a.x-a.fromX)*f;
    p.z=a.fromZ+(a.z-a.fromZ)*f;
    p.moving=true;
    p.distance=(p.distance??0)+dt*1.8;
    p.facing=Math.atan2(a.fromX-a.x,a.fromZ-a.z);
    return;
  }
  p.moving=false;
  p.facing=0;
  if(!a.rising){p.x=a.x;p.z=a.z}
  if(a.kind==='light'){
    a.reach=ramp(t,0,.72)-ramp(t,.99,1.72);
    if(t>=.72&&!site.votives?.[a.side]){
      (site.votives??={})[a.side]=true;
      if(car)remember(car,site,'light');
    }
    if(t>=1.72)delete p.activity;
  }else{
    a.level=Math.max(0,Math.min(1,a.level+(a.rising?-dt:dt)/.92));
    a.kneel=ease(a.level);
    if(a.rising&&!a.level)delete p.activity;
  }
}

// Outer rows leave the centre aisle and front kneelers free.
export function pilgrim(time,i){
  const side=i%2?1:-1, lane=Math.floor(i/2);
  const t=(time+i*7.3)%52, x=side*(1.42+lane*1.33),z=lane===1?8.95:7.74;
  const progress=ramp(t,0,9)-ramp(t,40,49);
  const kneel=ramp(t,10,12)-ramp(t,36,38);
  return {x,z:17-(17-z)*progress,yaw:side*Math.PI*(ramp(t,38,40)-ramp(t,49,52)),
    step:Math.sin(progress*14*Math.PI),kneel,reach:0,
    bow:kneel*(.55+.4*Math.sin(t*.61+i))};
}
