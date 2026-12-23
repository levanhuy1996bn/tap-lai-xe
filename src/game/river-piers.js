import {riverX,dockZ,channel,bank,lowBridge,riverHalfWidth} from './ferry.js';

export const pierZ=499.5,waterY=lowBridge.waterTop;
export {channel,bank,lowBridge};
export const landings=[-1,1].map((side,i)=>({
  id:'sen-pier-'+i,side,label:'Bến đò Hồ Sen · Bờ '+(i?'Đông':'Tây'),
  x:riverX+side*44,z:pierZ,icon:'Đ',color:'#136052',
  stop:{x:riverX+side*55,z:498},first:360+i*15
}));
export function departures(site,hour){
  const now=Math.floor(hour*60);
  const last=site.first+30*28;
  const next=site.first+30*Math.max(0,Math.ceil((now-site.first)/30));
  return {first:site.first,last,next:next<=last?next:null};
}
export const timeLabel=m=>String(Math.floor(m/60)).padStart(2,'0')+'h'+String(m%60).padStart(2,'0');
export function landingAt(p){
  if(!p||p.bike||Math.abs(p.z-pierZ)>2.4)return;
  return landings.find(s=>{
    const x=s.side*(p.x-riverX);
    return x>=30.4&&x<=49;
  });
}
export function onGangway(p){
  const x=Math.abs(p.x-riverX);
  return x>=30.4&&x<=bank&&Math.abs(p.z-pierZ)<=(x<33.7?2.05:1.22);
}
export function pierHeight(x,z){
  const d=Math.abs(x-riverX);
  if(d>=30&&d<bank&&Math.abs(z-pierZ)<=(d<=34?2.4:1.55))
    return -.3*Math.min(1,(bank-d)/6);
}
// Cross-section model, in metres. Positive z follows the existing surface ripples.
export function riverSample(x,z){
  const offset=Math.abs(x-riverX);
  const width=riverHalfWidth(z);
  if(offset>=width)return null;
  const depth=waterY-channel.bed;
  return {depth,flowZ:channel.current*(1-(offset/width)**2),ferry:Math.abs(z-dockZ)<=6.2};
}
// Shared by the survey and the two decorative boats. Angle is in radians.
export function shipPose(i,a){
  const r=i?39:18;
  return {x:23*Math.cos(a),z:(i?70:-39)+r*Math.sin(a),yaw:Math.atan2(-23*Math.sin(a),r*Math.cos(a))};
}
export function shipLimits(i){
  let min=Infinity,max=-Infinity;
  for(let j=0;j<3600;j++){
    const {z,yaw}=shipPose(i,j*Math.PI/1800);
    const radius=Math.abs(Math.cos(yaw))*(i?9.5:4)+Math.abs(Math.sin(yaw))*(i?2.56:2.25);
    min=Math.min(min,dockZ+z-radius);max=Math.max(max,dockZ+z+radius);
  }
  return {min,max};
}
