import {windAt} from './storm.js';

const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)};
export const noise=n=>{const k=Math.sin(47.73*n+15.71)*43758.54;return k-Math.floor(k)};

// The front travels across the block, not with the camera.
export function airAt(t,x=0,z=0,rain=0,shelter=0,override=null){
  const angle=override?.angle??(-.32+.62*Math.sin(.047*t)+.24*Math.sin(.139*t));
  const dx=Math.cos(angle),dz=Math.sin(angle);
  const pulse=.82+.18*Math.sin(.9*t-.08*x-.035*z);
  const speed=(override?.speed??windAt(t).speed*(1+rain*.85))*pulse*(1-.84*clamp(shelter));
  return {dx,dz,speed,x:dx*speed,z:dz*speed};
}

export function shelterAt(x,z,wind,buildings){
  let cover=0;
  for(const [cx,cz,w,n] of buildings){
    const a=x-cx,b=z-cz;
    if(Math.abs(a)<w*.5&&Math.abs(b)<6.5)return 1;
    const along=a*wind.dx+b*wind.dz;
    const side=Math.abs(a*wind.dz-b*wind.dx);
    if(along>0)cover=Math.max(cover,(1-smooth(along/(12+n*4)))*(1-smooth((side-w*.3)/6)));
  }
  return cover;
}

export function crown(month,seed,evergreen=false){
  const m=month-.64*noise(seed);
  const autumn=smooth((m-8)/2.55);
  const growth=smooth((m-1.9)/1.8);
  const bare=Math.max(1-growth,smooth((m-9.1)/2.4));
  return {tint:evergreen?0:autumn,density:evergreen?1:1-.93*bare,
    buds:smooth((m-1.5)/1.3)*(1-smooth((m-4)/2)),fall:evergreen?0:autumn*(1-smooth(m-11))};
}

export function bendAt(t,x,z,h,wind,kind=0){
  const phase=t*1.46-.16*x-.08*z;
  const stem=h*h*(kind===1?.15:kind===2?.065:.038);
  const branch=Math.sin(phase-h*.85)*.34+Math.sin(2.2*phase-h)*.1;
  return stem*wind.speed*(.75+branch);
}

export function swell(x,z,t,wind,harbor=true){
  const open=harbor?.14+.86*smooth((z-20)/138):1;
  const scale=open*(.38+.18*wind.speed);
  return scale*(.21*Math.sin(.14*x+.23*z-t*1.36)+.115*Math.sin(.3*x-.19*z-t*1.68)+.064*Math.sin(.47*z+.15*x-t*2.12));
}

export const senTrees=Array.from({length:20},(_,i)=>({
  x:-480+(i%2?36:-36),z:276+10*Math.floor(i/2),kind:i%7===0?1:i%5===0?2:0,seed:i+1
})).concat([{x:-477,z:241,kind:0,seed:24},{x:-448,z:241,kind:0,seed:25}]);
