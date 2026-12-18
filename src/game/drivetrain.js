import {payloadRatio} from './special-career.js';
// Speeds in m/s. Separate up/down thresholds prevent hunting near a shift.
const shifts=[6,11,17,24,30];
const ratios=[335,210,151,114,93,78];
const manualTops=[0,8,15,22,29,35];

export function roadGear(car,throttle,dt){
  if(car.gear!=='D'||!car.engineOn||car.vehicle.motor==='electric'){
    car.driveGear=0;
    car.shiftTime=0;
    return 1;
  }
  const speed=Math.max(0,car.speed);
  let gear=car.driveGear||1;
  const offset=throttle*1.6+(car.vehicle.shiftOffset??0);
  if(!car.driveGear){
    while(gear<=shifts.length&&speed>=shifts[gear-1]+offset)gear++;
  }else if(!car.shiftTime){
    if(gear<=shifts.length&&speed>=shifts[gear-1]+offset)gear++;
    else if(gear>1&&speed<shifts[gear-2]-2+(car.vehicle.shiftOffset??0))gear--;
    if(gear!==car.driveGear)car.shiftTime=.24;
  }
  car.driveGear=gear;
  car.shiftTime=Math.max(0,(car.shiftTime||0)-dt);
  // Keep torque through the shift instead of cutting the accelerator.
  return (1.08-.05*(gear-1))*(1-.22*Math.sin(Math.PI*car.shiftTime/.24));
}

export function roadRpm(car,throttle){
  const revs=Math.abs(car.speed)*ratios[car.driveGear-1]+throttle*680;
  const limit=car.vehicle.redline;
  return limit?Math.min(limit,880+revs*(limit-880)/3700):800+revs;
}

export function manualTop(gear,trainingTop){
  return manualTops[gear]||trainingTop;
}

export function brakeDemand(car,pressure,truck){
  return pressure/(1+.52*payloadRatio(car))*(truck?6.63:8.5)*(car.vehicle.brakeFactor??1)*(1-.0015*(car.condition?.pads??0));
}

// Modulate hydraulic pressure only when the requested tyre force would
// exceed the available contact patch. Handbrake stays mechanically separate.
export function roadBrakes(car,demand,grip,lateral,dt,handbrake){
  // Under emergency braking prioritize stopping over a full-lock turn.
  const emergency=handbrake?0:Math.min(1,Math.max(0,(demand/grip-.55)/.45));
  const side=Math.min((.86-.38*emergency)*grip,lateral);
  const available=Math.sqrt(grip*grip-side*side);
  const active=!handbrake&&Math.abs(car.speed)>1.6&&demand>available;
  car.absActive=active;
  if(!active){
    car.absPressure=1;
    return available;
  }
  const target=available/demand*.97;
  const rate=target<(car.absPressure??1)?60:16;
  car.absPressure=target+((car.absPressure??1)-target)*Math.exp(-rate*dt);
  return Math.min(available,demand*car.absPressure);
}
