import {manualRpm,isManual} from '../manual-driving.js';
import {automaticSoundRpm} from '../dat-physics.js';
import {roadRpm} from './drivetrain.js';

// Synthesised timbres. Orders are multiples of crankshaft speed, not recordings.
const voice=(order,harmonics,cutoff,level,response,accent=2,electric=false)=>
  ({order,harmonics,cutoff,level,response,accent,electric});
const voices={
  xforce:voice(2,[1,.48,.28,.09,.06],320,.058,.09),
  manual:voice(2,[1,.63,.14,.17],375,.055,.075),
  'bmw-330i':voice(2,[1,.46,.56,.23,.16],560,.061,.045,3),
  'mercedes-glc':voice(2,[1,.31,.24,.08],260,.048,.1),
  'truck-c1':voice(2,[1,.75,.51,.37,.27,.16],230,.057,.16,1.5),
  'isuzu-nqr':voice(2,[1,.81,.38,.43,.17],270,.06,.15,1.5),
  'volvo-fh-container':voice(3,[1,.5,.42,.23,.22],205,.064,.2,1.5),
  minibus:voice(2,[1,.55,.37,.24],280,.056,.12,1.5),
  coach:voice(3,[1,.68,.27,.14],210,.055,.18,1.5),
  tipper:voice(3,[1,.76,.65,.33,.23,.16],290,.064,.17,1.5),
  bus:voice(3,[1,.57,.41,.17,.11],240,.058,.16,1.5),
  vf3:voice(9,[1,.08],1250,.021,.045,2.02,true),
  vf5:voice(7,[1,.13],1100,.022,.06,2.01,true),
  'dat-ebike':voice(12,[1,.06],1350,.018,.045,2.04,true),
  'dat-underbone':voice(1,[1,.71,.55,.4,.34,.15],620,.052,.055,2.5),
  'dat-scooter':voice(1,[1,.56,.27,.19,.12],480,.05,.08)
};

export function engineFrame(car,input,examRpm){
  const bike=car.onFoot?.bike;
  const vehicle=bike?.vehicle??car.vehicle;
  if(bike ? !vehicle.motor||bike.side||bike.energy<=0 : car.onFoot||!car.engineOn)return null;
  const voice=vehicle.serviceBus?voices.bus:voices[vehicle.id]??
    (vehicle.motor==='electric'?voices.vf5:vehicle.commercial?voices['truck-c1']:voices.xforce);
  const speed=Math.abs(bike?.speed??car.speed);
  const load=input.throttle&&!input.brake&&!(bike?bike.braking||bike.held:car.handbrake)?1:0;
  let rpm;
  if(voice.electric){
    if(speed<.08)return null;
    rpm=speed*250;
  }else if(bike){
    const gearLimit=vehicle.ratios?.[bike.gear-1]??vehicle.limit;
    rpm=1450+4800*Math.min(1,speed/gearLimit)+load*1050;
  }else if(isManual(vehicle))rpm=examRpm||manualRpm(car,input);
  else if(car.gear==='D'&&car.driveGear)rpm=roadRpm(car,load);
  else rpm=automaticSoundRpm(speed,car.gear,load,false);
  const hz=Math.max(26,Math.min(voice.electric?1450:320,rpm*voice.order/60));
  const level=voice.level*(voice.electric?Math.min(1,speed/4):1)*(1+.38*load);
  return {voice,hz,level,cutoff:voice.cutoff+load*220+hz*.6,blend:voice.electric ? .08 : .12+load*.23};
}
