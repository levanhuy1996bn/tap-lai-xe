import {rectangleFootprint} from '../driving.js';

// Coordinates mark the passenger waiting area. The kiosk stands beside it.
export const stops=[
  {name:'Khu nhà trọ',x:394,z:-113},
  {name:'Showroom',x:386,z:-17},
  {name:'Kho công nghiệp',x:910,z:-17}
];
export const kiosks=stops.map((stop,i)=>{
  const x=stop.x+(i===1?2:0),z=stop.z-(i===1?0:2);
  return {name:'Quầy vé · '+stop.name,x,z,rotation:i===1?-Math.PI/2:0,
    footprint:rectangleFootprint(x,z,0,.94,.94)};
});
