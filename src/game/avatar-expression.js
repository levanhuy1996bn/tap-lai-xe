// Width, height, depth relative to the original standing model.
export const builds=[[1,1,1],[.89,.94,.95],[.97,1.065,1],[1.15,1.015,1.09]];
export const portraits=[
  {skin:0,hair:2,cut:3,face:1,build:1,top:2,pants:0,accessory:0},
  {skin:1,hair:1,cut:1,face:2,build:3,top:1,pants:2,accessory:0},
  {skin:3,hair:0,cut:2,face:3,build:2,top:3,pants:1,accessory:0},
  {skin:2,hair:1,cut:0,face:0,build:0,top:0,pants:3,accessory:0}
];
export const neckLimit=.82;
const clamp=(x,max)=>Math.max(-max,Math.min(max,x));
export function expression(out,time,seed,dt,angle=null){
  const phase=seed*2.39996;
  const period=3.1+1.8*Math.abs(Math.sin(phase));
  const blink=(time+phase)%period;
  const focused=Number.isFinite(angle);
  const target=focused?Math.atan2(Math.sin(angle),Math.cos(angle)):.115*Math.sin(time*.76+phase);
  const gain=1-Math.exp(-8*Math.min(.1,Math.max(0,dt)));
  out.yaw=((out.yaw??0)*(1-gain)+clamp(target,neckLimit)*gain);
  const glance=focused?clamp(target-out.yaw,.32):.15*Math.sin(phase+time*2.1);
  out.eye=(out.eye??0)*(1-gain)+glance*gain;
  out.open=Math.min(1,.06+Math.abs(blink-.085)*12);
  out.smile=(out.smile??0)*(1-gain)+(focused?.95:.22+.18*Math.sin(phase+time*1.62))*gain;
  return out;
}

// Hysteresis keeps a person near the threshold from switching on every frame.
export function actorDetail(meters,previous=0){
  if(meters<(previous===0?20:16))return 0;
  return meters<(previous===2?39:46)?1:2;
}
export function rainDetour(x,wet){
  const d=Math.abs(x-1.8);
  return wet&&d<1.55?.73*Math.cos(d*Math.PI/3.1)**2:0;
}
