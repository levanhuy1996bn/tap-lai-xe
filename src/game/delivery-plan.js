import {careerBike,market,offer,pairs,pairedOffers} from './career.js';
import {drivingRange} from './living-world.js';
import {stationQuote} from './road-care.js';
import {serviceCost} from './garage.js';

// Compare trips on level roads at the same reference pump. Never book this
// estimate to the ledger or deduct a full tank from a single leg's margin.
export function energyBudget(profile,metres,now=Date.now()){
  const bike=careerBike(profile);
  if(bike&&!bike.motor)return 0;
  const vehicle=bike??market(profile).fleet.find(v=>v.id===profile.vehicle);
  const range=bike?bike.range:drivingRange(vehicle)*1000;
  return Math.round(metres*100/range*stationQuote(profile,0,now).unit);
}

export function deliveryPlans(profile,order,now=Date.now()){
  const plans=[];
  for(const key of pairs){
    const legs=pairedOffers(profile,key);
    if(!legs.length)continue;
    const metres=legs.reduce((sum,j)=>sum+j.metres,0);
    const gross=legs.reduce((sum,j)=>sum+j.quoted,0);
    const energy=energyBudget(profile,metres,now);
    const profit=gross-energy;
    plans.push({key,legs,metres,gross,energy,profit,perKm:Math.round(1000*profit/metres)});
  }
  return plans.sort((a,b)=>order==='short'?a.metres-b.metres||b.profit-a.profit:
    order==='rate'?b.perKm-a.perKm:b.profit-a.profit);
}

export function pickupCounter(profile){
  const first=profile.active;
  if(first?.status!=='accepted'||!['bread','food','tea'].includes(first.kind))return null;
  const legs=[first,first.next,first.next?.next].filter(Boolean)
    .map(active=>offer({...profile,active},active.kind));
  return {kind:'counter',color:'#286458',label:'Quầy nhận hàng · '+legs[0].from,legs};
}

export function legSummary(profile,trip,car,reward){
  const {vehicle,active}=profile;
  const energy=energyBudget(profile,trip.metres);
  const damage=Math.max(0,(car.damage??0)-(active.damage??car.damage??0));
  const repair=serviceCost({...profile,garage:{[vehicle]:{damage}}},'repair');
  const fuel=active.fuelPaid??0;
  return {energy,repair,fuel,cash:reward-fuel,profit:reward-energy-repair};
}
