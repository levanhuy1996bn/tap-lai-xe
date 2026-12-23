import {VIETNAM_OFFSET} from '../dat-clock.js';
export const dayMs=86400000,hourMs=3600000;
export const seasons=['Xuân','Hạ','Thu','Đông'];
export const labels={clear:'Nắng',cloud:'Nhiều mây',rain:'Mưa',fog:'Sương mù',snow:'Tuyết'};
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
const random=(d,s)=>{
  let h=Math.imul(d^Math.imul(s,374761393),0x45d9f3b);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/4294967296;
};
// Daily probabilities. Fog is a separate dawn window, showers may clear before sunset.
export const odds=[
  {rain:.39,cloud:.24,fog:.37,snow:0},
  {rain:.51,cloud:.14,fog:.08,snow:0},
  {rain:.26,cloud:.19,fog:.24,snow:0},
  {rain:.18,cloud:.26,fog:.32,snow:.46}
];
export function calendar(ms){
  const date=new Date(ms+VIETNAM_OFFSET);
  const month=date.getUTCMonth();
  return {season:Math.floor(((month+10)%12)/3),month:month+1+date.getUTCDate()/32,
    date:date.toISOString().slice(0,10),hour:date.getUTCHours()};
}
function plan(day,region,globalSnow){
  const season=calendar(day*dayMs).season;
  const {rain,cloud,fog,snow}=odds[season];
  const cold=region==='highlands',dry=region==='desert',coast=region==='coast';
  const choice=random(day,11);
  const snowy=choice<((globalSnow||cold)?snow:0);
  const rainy=!snowy&&random(day,12)<rain*(dry?.22:coast?1.18:1);
  const cloudy=random(day,13)<cloud;
  const foggy=random(day,14)<fog*(cold?1.9:dry?.25:1);
  const start=season===1?11+random(day,15)*5:4+random(day,15)*8;
  const length=snowy?4:season===1?1.4:2.4;
  return {season,snowy,rainy,cloudy,foggy,start,length};
}
export function climateAtTime(ms,region='city',globalSnow=false){
  const local=(ms+VIETNAM_OFFSET)/dayMs,day=Math.floor(local),h=(local-day)*24;
  const {season,snowy,rainy,cloudy,foggy,start,length}=plan(day,region,globalSnow);
  let front=0,precip=0,wet=0,cover=0;
  for(let age=0;age<=1;age++){
    const p=age?plan(day-1,region,globalSnow):{rainy,snowy,start,length};
    if(!p.rainy&&!p.snowy)continue;
    for(const begin of [p.start,p.start+p.length+1.6]){
      const a=h+24*age-begin,b=a-p.length;
      const pulse=smooth(a/.35)*smooth(-b/.45);
      front=Math.max(front,smooth((a+1.6)/1.5)*smooth((1.4-b)/1.4));
      precip=Math.max(precip,pulse);
      if(p.snowy)cover=Math.max(cover,smooth(a/2)*smooth((10-b)/10));
      else wet=Math.max(wet,smooth(a/.45)*smooth((3-b)/3));
    }
  }
  const fog=foggy?smooth((h-3)/2)*smooth((9-h)/2):0;
  const clouds=Math.max(front,cloudy?smooth(h/3)*smooth((24-h)/3)*.68:0);
  const kind=precip>.01?(snowy?'snow':'rain'):fog>.52?'fog':clouds>.48?'cloud':'clear';
  const strength=precip*[.38,1,.69,.63][season];
  return {ms,region,season,kind,weather:kind==='cloud'?'clear':kind,clouds,fog,cover,wet,
    gust:front*(season===1?1:.58),strength,storm:season===1&&kind==='rain'};
}
export function forecast(ms,region,globalSnow){
  return Array.from({length:7},(_,d)=>{
    const time=Math.floor((ms+VIETNAM_OFFSET)/dayMs)*dayMs-VIETNAM_OFFSET+d*dayMs;
    const hours=Array.from({length:24},(_,i)=>climateAtTime(time+i*hourMs,region,globalSnow).kind);
    return {...calendar(time),hours};
  });
}
export function sheltered(car,actor){
  return !!(actor.interior||actor.ride?.inside||car.roads?.shade>.55||
    car.parish&&Math.abs(actor.x-car.parish.x)<car.parish.width&&actor.z<car.parish.z&&actor.z>car.parish.z-22);
}
export function beneathCanopy(site,x,z){
  const c=Math.cos(site.angle),s=Math.sin(site.angle),dx=x-site.x,dz=z-site.z;
  return Math.abs(dx*c+dz*s)<8.5&&Math.abs((dz*c-dx*s)*site.direction-3.8)<5.4;
}
export function flightDensity(height,passenger){
  // The passenger panorama and pilot circuit use different vertical scales.
  return 1-smooth(passenger?(height-135)/135:(height-28)/32);
}
