import {waterAt,aquaX,riverZ} from './aqua.js';

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=u=>{const t=clamp(u,0,1);return t*t*(3-2*t)};
// The inner ellipse is convex. Use its tangent plane to shorten the boom
// before a grazing ray can switch abruptly from open water to the bank.
function innerBankLimit(p,dx,dz){
  const a=(p.x-aquaX)/17,b=(p.z-riverZ)/25;
  const nx=a/17,nz=b/25,norm=Math.hypot(nx,nz);
  const gap=(Math.hypot(a,b)-.78)*Math.hypot(a,b)/norm;
  const inward=clamp(-(nx*dx+nz*dz)/norm,-1,1);
  const near=clamp(gap-.28,.1,4.3);
  const away=(1-inward)/2;
  return near+(4.3-near)*away*away;
}

export function diveView(p,orbit=0,tilt=0,time){
  const dive=p?.dive;
  const rising=dive?.riseDepth!=null&&time!=null&&p.water?.id==='river';
  const elapsed=rising?time-dive.up:0;
  const depth=rising?dive.riseDepth:dive?.depth;
  if(!depth||!p.water||p.bank)return;
  // Depth already eases with the swimmer. Use elapsed time for the camera
  // so a second easing curve does not compress the descent into a few frames.
  const entering=p.water.id==='river'&&time!=null&&dive.start!=null;
  const age=(dive.up??time)-dive.start;
  const entry=entering?smooth(age/.86):smooth(depth/.43);
  const retract=entering?smooth(age/.4):entry;
  const sea=p.water.id==='sea',yaw=p.yaw+orbit;
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  // Clip the boom against both banks of the lazy river and the four pool rims.
  let length=4.3;
  if(!sea)for(let r=.15;r<=4.6;r+=.15){
    if(waterAt(p.x+r*dx,p.z+r*dz,0)?.id!==p.water.id){
      let lo=r-.15,hi=r;
      for(let i=0;i<5;i++){
        const mid=(lo+hi)/2;
        if(waterAt(p.x+mid*dx,p.z+mid*dz,0)?.id===p.water.id)lo=mid;
        else hi=mid;
      }
      length=Math.max(.1,lo-.28);
      break;
    }
  }
  if(p.water.id==='river')length=Math.min(length,innerBankLimit(p,dx,dz));
  const submerge=clamp((depth-.35)/.65,0,1);
  const surface=p.water.surface;
  const elevation=clamp(.19+tilt,-.32,1.1);
  const rise=clamp(4.3*Math.sin(elevation)+(4.3-length)*.36,-.72,1.66);
  const arm=Math.min(length,4.3*Math.cos(elevation));
  // Clear the swimmer vertically when the river wall leaves no room behind them.
  const tight=p.water.id==='river'?clamp((2.2-arm)/1.55,0,1):0;
  const lift=clamp((.73-depth)/.3,0,1);
  const clearance=2.65*tight*tight*(3-2*tight)*lift*lift*(3-2*lift);
  const y=surface+(.43-depth)*2.2*(1-submerge)+(-2.12+rise)*submerge+clearance;
  // Lift through the surface first. Only extend over the bank once clear.
  const liftMix=smooth(elapsed/.85);
  // Keep a low drag from pulling the eye back below the rim mid-transition.
  // Finish both blends before the dive state is cleared at 1.62 seconds.
  const pullMix=smooth((elapsed-.58)/1.02);
  const settle=smooth((elapsed-.68)/.92);
  return {entry,retract,liftMix,pullMix,settle,x:p.x+arm*dx,z:p.z+arm*dz,y,
    target:surface-.29-depth*1.95,sea,submerge,under:depth>=.43&&y<surface,depth};
}
