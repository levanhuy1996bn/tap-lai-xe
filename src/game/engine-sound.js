import {specialistCatalog,payloadRatio} from './special-career.js';
import {manualRpm,isManual} from '../manual-driving.js';
import {automaticSoundRpm} from '../dat-physics.js';
import {roadRpm} from './drivetrain.js';

// Synthesised timbres. Orders are multiples of crankshaft speed, not recordings.
const voice=(order,harmonics,cutoff,level,response,accent=2,electric=false)=>
  ({order,harmonics,cutoff,level,response,accent,electric});
const premium=new Map([['corsa-6s',0],['falco-r',1],['strale-82',2],['bmw-330i',3],['mercedes-glc',4]]);
export const premiumEngine=vehicle=>!vehicle.serviceBus&&premium.has(vehicle.id);
const voices={
  'corsa-6s':voice(3,[1,.53,.32,.15],530,.059,.05),
  'falco-r':voice(5,[1,.68,.39,.22],760,.059,.04),
  'strale-82':voice(3,[1,.64,.42,.26],420,.061,.06),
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

const families={heavy:'volvo-fh-container',truck:'truck-c1',van:'minibus',plant:'tipper',
  farm:'isuzu-nqr',bus:'bus',electric:'vf5',bike:'dat-scooter'};
for(const [id,{sound,mass}] of specialistCatalog){
  const base=voices[families[sound]];
  const tuning=1.1-.22*mass/15000;
  voices[id]={...base,cutoff:base.cutoff*tuning,response:base.response/tuning,
    harmonics:base.harmonics.map((value,i)=>i?value*tuning:value)};
}

export function engineRpm(car,input,examRpm){
  if(!car.engineOn)return 0;
  const load=Number(!!input.throttle&&!input.brake&&!car.handbrake);
  if(car.vehicle.motor==='electric')return Math.abs(car.speed)*250;
  if(isManual(car.vehicle))return examRpm||manualRpm(car,input);
  if(car.gear==='D'&&car.driveGear)return roadRpm(car,load);
  return automaticSoundRpm(car.speed,car.gear,load,false);
}

export function engineFrame(car,input,examRpm){
  const bike=car.onFoot?.bike;
  const vehicle=bike?.vehicle??car.vehicle;
  if(bike ? !vehicle.motor||bike.side||bike.push||bike.speed<0||bike.energy<=0 : car.onFoot||!car.engineOn)return null;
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
  }else rpm=engineRpm(car,input,examRpm);
  const hz=Math.max(26,Math.min(voice.electric?1450:320,rpm*voice.order/60));
  const rolling=Math.min(1,speed/14);
  const coupled=bike||!['P','N',0].includes(car.gear);
  const overrun=coupled&&!load?rolling:0;
  const diesel=voice.accent===1.5;
  const regen=voice.electric?overrun*(input.brake ? .9:.5):0;
  const shift=car.shiftTime>0&&!voice.electric?Math.sin(Math.PI*Math.min(1,car.shiftTime/.24)):0;
  const level=voice.level*(1+.22*payloadRatio(car)*load)*(voice.electric?Math.min(1,speed/4):1)
    *(1+.38*load-.22*shift-.14*overrun+.18*regen);
  const blend=voice.electric ? .08+.19*regen:.12+load*.23+overrun*(diesel ? .18:.075);
  const profile=!bike&&!vehicle.serviceBus?premium.get(vehicle.id):undefined;
  return {profile,rpm,load,speed,shift,brake:Number(!!input.brake),
    gear:car.gear==='R'?-1:car.gear==='D'?car.driveGear||1:0,voice,hz,level,cutoff:voice.cutoff+load*220+hz*.6+regen*310,blend,
    accentHz:hz*voice.accent*(1+regen*.18)};
}

export function roadSound(car,rain=false){
  const speed=Math.abs(car.onFoot?car.onFoot.bike?.speed??0:car.speed);
  const rough=car.roadSurface==='grass'||car.roadSurface==='trail';
  const wet=rain?1:Math.min(1,car.roadWet??0);
  const rolling=Math.min(1,speed/20)*(rough ? .095 : .035+.04*wet);
  const wind=.055*Math.min(1,speed/32)**2;
  return {rolling,wind,tone:rough?340:800+1400*wet};
}

// Only report completed operations, never a rejected shift or a held key.
export function cabinEvents(){
  let previous;
  return (car,belt,equipment)=>{
    if(!car||car.onFoot){previous=null;return []}
    const state={car,equipment,gear:car.gear,brake:car.handbrake,belt,engine:car.engineOn};
    const last=previous;
    previous=state;
    if(last?.car!==car)return [];
    const cues=[];
    if(last.equipment&&equipment){
      if(last.equipment.lit!==equipment.lit)cues.push('lights');
      if(last.equipment.wiping!==equipment.wiping)cues.push('wipe');
    }
    if(state.engine!==last.engine) cues.push(!state.engine?'off':car.vehicle.motor==='electric'?'ready':'start');
    if(state.gear!==last.gear)cues.push(state.gear==='R'?'reverse':'gear');
    if(state.brake!==last.brake)cues.push(state.brake?'park':'release');
    if(state.belt!==last.belt&&typeof belt==='boolean')cues.push(belt?'buckle':'unbuckle');
    return cues;
  };
}
