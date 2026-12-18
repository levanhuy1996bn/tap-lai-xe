import {datPoint} from '../dat-geometry.js';
import {DAT_CARS} from '../dat-vehicle-types.js';
import {carFootprint,moveTowards} from '../driving.js';

export const shipments=[
  {label:'Chè Đỉnh Mây',kg:85,from:2,to:1,light:true},
  {label:'Cam Đồi Thông',kg:360,from:3,to:5},
  {label:'Gạo ven suối',kg:240,from:4,to:5}
];
export function loadShipment(car,id,stage=0,damage=car.damage??0){
  const job=shipments[id];
  if(!Number.isInteger(id)||!job||job.light&&(car.vehicle.commercial||car.vehicle.licence==='C1'))return;
  car.shipment={id,stage:stage===1?1:0,damage:Number.isFinite(damage)?damage:0};
  car.freight=car.shipment.stage?{kg:job.kg,limit:40}:null;
}
export function shipmentStop(pass,car){
  const s=car.shipment;
  if(!s||s.stage===2)return null;
  const j=shipments[s.id];
  return pass.sites[s.stage?j.to:j.from];
}
export function exchangeShipment(pass,car){
  const site=shipmentStop(pass,car);
  if(!site||car.onFoot||Math.abs(car.speed)>=.1||Math.hypot(site.x-car.x,site.z-car.z)>10)return false;
  const s=car.shipment;
  if(s.stage===0)loadShipment(car,s.id,1,car.damage);
  else{
    s.stage=2;
    s.stars=car.damage<=s.damage?3:car.damage<=s.damage+5?2:1;
    car.freight=null;
  }
  return true;
}

export function passCars(pass){
  return [.13,.31,.465,.68,.86].map((f,i)=>({
    id:'pass-'+i,passCar:true,vehicle:DAT_CARS.find(v=>v.id===(i%2?'dat-mpv':'dat-van')),
    at:f*pass.summit.length,travel:0,speed:0,direction:-1,visible:false
  }));
}

// Downhill traffic uses the outside lane. Stop for a driver straddling the
// centre line, then move out into the extra space provided by passing bays.
export function advancePassCars(pass,car,dt){
  const driver=car.onFoot??car;
  const player=pass.near(driver.x,driver.z);
  const parked=car.onFoot&&pass.near(car.x,car.z);
  for(const bot of car.blockCars){
    const gap=player?bot.at-player.at:Infinity;
    const offset=1.09+Math.min(1.2,(pass.width(bot.at)-2.25)*.85);
    const clearance=bot.vehicle.body.halfWidth+car.vehicle.body.halfWidth+.21;
    const blocked=gap>-1&&gap<13&&Math.abs(player.distance*player.side+offset)<clearance
      ||parked&&bot.at>parked.at-1&&bot.at<parked.at+13&&Math.abs(parked.distance*parked.side+offset)<clearance
      ||car.blockCars.some(other=>other!==bot&&bot.at>other.at&&bot.at-other.at<12);
    const stop=blocked||bot.yieldUntil>car.datClock;
    bot.braking=stop;
    bot.speed=moveTowards(bot.speed,stop?0:5.5,dt*(stop?5:1.6));
    bot.at-=bot.speed*dt;
    bot.travel+=bot.speed*dt;
    if(bot.at<8){
      bot.at=pass.summit.length-8;
      bot.visible=false;bot.footprint=null;
      continue;
    }
    bot.visible=car.trafficQuality!=='off'&&!!player&&Math.abs(gap)<210;
    if(!bot.visible){bot.footprint=null;continue}
    const p=datPoint(pass.summit,bot.at,-offset);
    bot.x=p.x;bot.z=p.z;bot.yaw=Math.PI/2-p.angle;
    bot.footprint=carFootprint(bot);
    if(bot.bump&&(bot.bump.remaining-=dt)<=0)bot.bump=null;
    bot.recoil=null;
  }
}
