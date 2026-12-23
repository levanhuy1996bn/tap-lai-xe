// Distances and times here use the compressed game route.
export const delayMs=12000,lateBagMs=15000;
export function airportWait(t,now){
  return Math.max(0,(t.waitUntil??0)-now);
}
export function airspace(x){
  return x<900?'Hải Minh':x<1100?'Vùng chuyển tiếp':'Bắc Thành';
}
export function cabinPose(f,back){
  const p=f*f*(3-2*f);
  return {x:-1790+3580*p,y:3+310*Math.pow(Math.sin(Math.PI*p),1.5),
    region:airspace((back?p:1-p)*2000),p};
}
export function pilotWorld(b){
  const dir=b.step===6?b.dir:1;
  const x=(b.step>=6&&!b.diverted?2000:0)+dir*b.x;
  return {x,z:dir*b.z,y:b.y+.1,angle:b.yaw+(dir<0?Math.PI:0),region:airspace(x)};
}
export function crossingTruck(b){
  return b.rain&&b.step===4&&b.elapsed<12?{x:-148,z:36-6*b.elapsed}:null;
}
// Test both the fuselage and the wings against a moving service vehicle.
export function runwayStrike(b){
  const truck=crossingTruck(b);
  if(!truck||b.y>2.7)return false;
  const dx=truck.x-b.x,dz=truck.z-b.z;
  const along=dx*Math.cos(b.yaw)-dz*Math.sin(b.yaw);
  const across=dx*Math.sin(b.yaw)+dz*Math.cos(b.yaw);
  return (Math.abs(along)<13&&Math.abs(across)<4.6)||
    (Math.abs(along+1)<5&&Math.abs(across)<13.5);
}

const dynamic=['x','y','z','speed','vertical','yaw','roll','pitch','throttle','elapsed','index','segment','airborne','touched','assist','windNow','lift','drag'];
export const checkpointKey=t=>[t.cargo??'TX246',t.started,t.step,t.retries,t.maneuver,t.diverted,t.rain].join('/');
export function snapshot(t,b){
  return JSON.stringify({key:checkpointKey(t),turn:!!b.turn,
    state:Object.fromEntries(dynamic.filter(k=>k in b).map(k=>[k,b[k]]))});
}
export function resumePlane(t,b,raw){
  if(!raw||t.step<3)return b;
  try{
    const {key,state:s,turn}=JSON.parse(raw);
    if(key!==checkpointKey(t)||!s||dynamic.some(k=>k in b&&
      (typeof b[k]==='boolean'?typeof s[k]!=='boolean':!Number.isFinite(s[k]))))return b;
    if(!Number.isInteger(s.index)||s.index<0||s.index>19||s.speed<0||s.speed>63||
      s.y<0||s.y>350||Math.hypot(s.x,s.z)>2000||s.elapsed<0||s.throttle<0||s.throttle>1||
      (turn&&(!b.turn||s.index>=b.turn.length))||
      (b.route&&(!Number.isInteger(s.segment)||s.segment<1||s.segment>b.route.length)))return b;
    const next={...b};
    for(const k of dynamic)if(k in b)next[k]=s[k];
    if(!turn)delete next.turn;
    return {...next,paused:true,resumed:true};
  }catch{return b}
}
