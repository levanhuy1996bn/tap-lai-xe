import {worldPoint} from '../driving.js';

// Local -Z points from the courier towards the customer. Never move the live player.
export function deliveryScene(person,customer,bay){
  const bike=person.bike;
  if(!bike){
    // Stage the pair along the kerb, clear of the shop counter and parked car.
    const yaw=bay.yaw;
    const center={x:(customer.x+bay.x)/2,z:(customer.z+bay.z)/2,yaw};
    const side=(bay.x-center.x)*Math.cos(yaw)-(bay.z-center.z)*Math.sin(yaw);
    return {...worldPoint(center,0,.58),yaw,cameraSide:side<0?-1:1,duration:2400};
  }
  const basket=['dat-city-bike','dat-ebike'].includes(bike.vehicle.id);
  const side=worldPoint(person,1,0);
  const sign=(side.x-person.x)*(customer.x-person.x)+(side.z-person.z)*(customer.z-person.z)<0?-1:1;
  const rack=basket?-bike.vehicle.wheelbase/2-.1:bike.vehicle.wheelbase/2+.115;
  return {...worldPoint(person,.58*sign,rack),yaw:person.yaw-sign*Math.PI/2,
    cameraSide:basket?sign:-sign,collect:basket||!!bike.vehicle.motor,duration:3350};
}

export function deliveryPose(t,collect){
  function smooth(a,b){
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  const lift=collect?smooth(0,.15):1;
  const turn=collect?Math.PI*(1-smooth(.12,.39)):0;
  const give=smooth(.4,.6),take=smooth(.59,.78);
  const arm=.43+.15*(1-lift)+.15*give+.15*take;
  return {turn,x:-Math.sin(turn)*arm,z:-Math.cos(turn)*arm,
    y:1.07+.13*Math.sin(lift*Math.PI)+.12*lift+.09*(give-take),
    reach:1-lift+give-take,receive:smooth(.38,.59)-take,
    nod:.32*Math.sin(Math.PI*smooth(.78,.97))};
}
