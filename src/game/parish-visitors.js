import {choirBreath} from './parish.js';

// Stable across arrivals and departures, including when the old group leaves.
const looks=Array.from({length:120},(_,id)=>({
  gray:id%6===0||id%11===5,
  glasses:id%4===0||id%7===2,
  bun:id%5===1,
  scarf:id%4===2,
  reader:id%3!==1,
  accent:['#eac899','#79b7bd','#b8515b','#8770a5','#628562'][id%5]
}));
export const visitorLook=(index,parish)=>looks[(index+parish*13)%looks.length];
const ease=x=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)};

export function visitorGesture(a,site,look,reduced){
  const free=!(a.kneel||a.receive||a.bow||a.hidden);
  const hymn=free&&!site.mass?.gesture&&a.stage==='seated'&&!site.silent&&!site.mass?.passion&&
    site.phase>=0&&site.phase<23.48;
  const book=hymn&&look.reader?ease(site.phase-.08*a.i)*ease(23.48-site.phase):0;
  const mouth=hymn&&!reduced?choirBreath(site.phase,a.i):0;
  let wave=0,turn=0;
  if(free&&!reduced&&(a.stage==='enter'||a.stage==='exit')&&a.z>2){
    // The two walking lanes are 3.02 m from their respective welcome posts.
    const reach=4.25;
    let distance=reach;
    for(const greeter of site.life?.actors??[]){
      if(greeter.job!=='welcome')continue;
      const dx=greeter.x-a.x,dz=greeter.z-a.z;
      const d=Math.hypot(dx,dz);
      if(d>=distance)continue;
      distance=d;
      const side=Math.sign(dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw));
      wave=side*ease((reach-d)/1.25)*ease(a.z-2);
      turn=-.61*wave;
    }
  }
  return {book,mouth,wave,turn};
}
