// Stadium centreline in metres. Positive lane displacement is to the driver's right.
const radius=42, straight=150, half=straight+Math.PI*radius;
export const lap=2*half;
export function pose(distance,lane=0){
  const d=((distance%lap)+lap)%lap;
  const s=d%half, sign=d<half?1:-1;
  const angle=Math.max(0,s-straight)/radius;
  return {
    x:sign*(lane-radius)*Math.cos(angle),
    z:sign*(straight/2-Math.min(s,straight)+(lane-radius)*Math.sin(angle)),
    yaw:-angle-(sign<0?Math.PI:0),bend:s>=straight
  };
}
export const gates=[85,half-52,half+85,lap-52];
export const gateLane=i=>[-3,3,3,-3][i%4];
export const raceState=laps=>({laps,d:0,lane:0,speed:0,time:-3,penalty:0,index:0,done:false});
export function stepRace(r,keys,dt){
  if(r.done)return;
  r.time+=dt;
  if(r.time<=0)return;
  dt=Math.min(dt,r.time);
  const curve=pose(r.d).bend;
  const acceleration=keys.has('s')?-15:keys.has('w')?8-r.speed*.15:-3;
  r.speed=Math.max(0,Math.min(42,r.speed+dt*acceleration));
  const steering=Number(keys.has('d'))-Number(keys.has('a'));
  const slip=curve?Math.max(0,r.speed-24)*.42:0;
  r.lane+=dt*(steering*Math.min(9,r.speed*.6)-slip);
  if(Math.abs(r.lane)>6){
    r.lane=Math.sign(r.lane)*6;
    r.speed=Math.max(0,r.speed-dt*24);
  }
  r.d+=r.speed*dt;
  if(r.d>=Math.floor(r.index/4)*lap+gates[r.index%4]){
    if(Math.abs(r.lane-gateLane(r.index))>2.5)r.penalty+=3;
    r.index++;
  }
  if(r.d>=lap*r.laps){
    r.time-=(r.d-lap*r.laps)/r.speed;
    r.done=true;
  }
}
