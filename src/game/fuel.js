// Tank sizes in litres. Xforce follows the VN spec, other capacities are
// gameplay presets. Keep percentage saves compatible with existing worlds.
export const fuelPrice=18000;
export const tanks={
  'corsa-6s':64,'falco-r':80,'strale-82':60,xforce:42,manual:45,sedan:45,hatchback:40,'bmw-330i':59,'mercedes-glc':62,
  'truck-c1':75,'isuzu-nqr':100,'volvo-fh-container':400,minibus:80,coach:250,tipper:150,
  'dat-scooter':5,'dat-underbone':4,'pro-courier':6,
  'pro-ambulance':80,'pro-fire':180,'pro-ladder':220,'pro-tow':100,'pro-flatbed':120,
  'pro-tractor':90,'pro-harvest':160,'pro-farm':35,'pro-digger':200,'pro-roller':120,
  'pro-mixer':200,'pro-refuse':180,'pro-sweeper':80,'pro-spray':120,'pro-reefer':110,
  'pro-tanker':220,'pro-prime':400,'pro-citybus':220,'pro-limo':80,'pro-baggage':45,
  'pro-stairs':60,'pro-van':65
};
export const tankSize=id=>['vf3','vf5','electric','pro-taxi','dat-ebike','dat-city-bike','dat-road-bike'].includes(id)?0:tanks[id]??45;
export function fillAmount(id,energy,requested=Infinity){
  const capacity=tankSize(id);
  const space=Math.max(0,Math.ceil((100-energy)*capacity*10-1e-7));
  const ml=Math.min(space,requested);
  if(!Number.isSafeInteger(ml)||ml<0)throw Error('Invalid fuel quantity');
  return {capacity,ml,space,cost:ml*fuelPrice/1000,after:ml===space?100:energy+ml/(capacity*10)};
}
export const litres=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:3});
export function tankLabel(id,energy){
  const capacity=tankSize(id);
  return capacity?litres(Math.round(energy*capacity)/100)+'/'+capacity+' L':Math.ceil(energy)+'%';
}
export function pumpPosition(site,along=0,out=3.8){
  const c=Math.cos(site.angle),s=Math.sin(site.angle);
  return {x:site.x+c*along-s*site.direction*out,z:site.z+s*along+c*site.direction*out};
}
export function inForecourt(site,p,pad=0){
  const dx=p.x-site.x,dz=p.z-site.z,c=Math.cos(site.angle),s=Math.sin(site.angle);
  const out=(dz*c-dx*s)*site.direction;
  return Math.abs(dx*c+dz*s)<=11+pad&&out>=-1.6-pad&&out<=10+pad;
}
export function atPump(site,p){
  return inForecourt(site,p)&&
    [-4,4].some(d=>{const q=pumpPosition(site,d);return Math.hypot(p.x-q.x,p.z-q.z)<=5.2});
}
