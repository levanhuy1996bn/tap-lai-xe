import {landscapeAt} from '../dat-landscape.js';
// Haze is visual only. Keep explicit weather and the driving surface independent.
const regions={
  highlands:{cloud:.135,haze:.09,dawn:.28,tint:0xa2c9dc},
  coast:{cloud:.075,haze:.075,dawn:.12,tint:0x97dfeb},
  desert:{cloud:-.12,haze:.11,dawn:.04,tint:0xffcd95},
  steppe:{cloud:-.045,haze:.025,dawn:.1,tint:0xffe5af},
  industry:{cloud:.04,haze:.12,dawn:.06,tint:0xc4b8ab},
  city:{cloud:0,haze:.055,dawn:.065,tint:0xd7c7bd},
  plains:{cloud:.025,haze:.025,dawn:.14,tint:0xdceada}
};
export function regionalLight(biome,hour,x,z,altitude){
  const region=regions[biome]??regions.plains;
  const morning=Math.exp(-(((hour-6.25)/1.65)**2));
  const valley=.5+.25*Math.sin(x*.018+z*.009)+.25*Math.sin(z*.025-x*.003);
  const height=biome==='highlands'?Math.max(0,Math.min(1,(altitude-38)/80)):0;
  const haze=region.haze+region.dawn*morning*(.42+.58*valley)+height*(.065+.16*valley);
  return {haze,cloud:region.cloud+.075*height+.038*(valley-.5),tint:region.tint};
}
export function visibilityDensity(mist,bank,haze){
  return Math.min(.98,Math.max(0,mist+bank+haze*(1-mist)));
}

// The elevated pass crosses several underlying map tiles.
export function climateAt(route,actor){
  if(route.pass&&actor.z< -1450&&route.pass.near(actor.x,actor.z))return 'highlands';
  return landscapeAt(route,actor.x,actor.z);
}
