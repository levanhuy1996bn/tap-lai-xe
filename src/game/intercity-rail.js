import {datHour} from '../dat-clock.js';

// Chainage is local to the rail corridor. Zero is the existing rail-0 crossing.
// Two hours per crossing, four hours per round trip at DAT's 90x rate.
export const railTime=car=>Number.isFinite(car.datStartedAt)?datHour(car)*40:car.datClock;
export const cycle=t=>((t+10)%160+160)%160-10;
export const stations=[
  {s:-83.5,name:'Bắc Thành'}, {s:280,name:'Đồng An'}, {s:643.5,name:'Hải Minh'}
];
export const boundaries=[42,504];
export const works={bridge:[86,154],tunnel:[414,478]};
export const zone=s=>s<42?'Bắc Thành':s<504?'Đồng An':'Hải Minh';
export const siding=s=>6*Math.max(0,Math.min(1,(s-190)/40,(370-s)/40));
const blocks=[
  ['Bắc Thành',-100,42],['Cầu',42,190],['Chính',190,370,0],
  ['Tránh',190,370,1],['Hầm',370,504],['Hải Minh',504,660]
];
// Both consists dwell for four seconds clear of the points, then exchange
// single-track sections. Keep the original 7 m/s through the level crossing.
function position(t){
  if(t<26)return 7*t-13.5;
  if(t<38)return 168.5+(t-26)*111.5/12;
  if(t<=42)return 280;
  if(t<54)return 280+(t-42)*84.5/12;
  return Math.min(643.5,364.5+7*(t-54));
}
export function dispatch(time){
  const t=cycle(time),center=position(t),reverse=t>=120;
  const trains=[0,1].map(index=>{
    const i=index^((Math.floor((time+10)/160))&1);
    const s=i?560-center:center;
    const dir=(i?-1:1)*(reverse?-1:1);
    const branch=Number(dir<0);
    return {id:index?'HM02':'BT01',s,dir,branch,zone:zone(s),stopped:t>=94||t>=38&&t<=42};
  });
  const sections=blocks.map(([name,start,end,lane])=>{
    const occupants=trains.filter(p=>(lane==null||lane===p.branch)&&p.s+13.5>=start&&p.s-13.5<end);
    return {name,start,end,lane,owner:occupants[0]?.id,conflict:occupants.length>1};
  });
  // Lock the switch before the leading axle enters and until the tail clears.
  const switches=[190,370].map((s,i)=>{
    const point=trains.find(p=>p.s+14>=s-i*40&&p.s-14<=s+(1-i)*40);
    const branch=point?.branch??(center<280?i:1-i);
    return {s,branch,locked:!!point};
  });
  return {trains,sections,switches,t};
}
