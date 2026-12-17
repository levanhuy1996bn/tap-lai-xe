import {careerBike,careerRun,market,compatibleJob,jobs} from './career.js';
import {energyBudget} from './delivery-plan.js';
import {serviceCost} from './garage.js';
import {drivingRange} from './living-world.js';

export function ownershipCosts(profile,id,now=Date.now()){
  const {prices,fleet}=market(profile);
  const model=fleet.find(v=>v.id===id);
  if(!model)throw Error('Xe không có trong gara');
  const p={...profile,vehicle:id,active:null,garage:{[id]:{damage:10}}};
  const bike=careerBike(p);
  return {
    price:prices[id],energy:energyBudget(p,10000,now),
    range:bike?(bike.motor?bike.range/1000:null):drivingRange(model),
    repair:bike?null:serviceCost(p,'repair'),
    jobs:Object.keys(jobs).filter(kind=>compatibleJob(p,kind)).length
  };
}

export function testDrive(profile,id){
  const model=market(profile).fleet.find(v=>v.id===id);
  if(!model||profile.active)throw Error('Không thể lái thử');
  const run=careerRun({owned:[...profile.owned],vehicle:id,station:0,revision:0,
    active:null,garage:{},paints:{},homes:[]},null,true);
  return {run,label:model.label};
}
