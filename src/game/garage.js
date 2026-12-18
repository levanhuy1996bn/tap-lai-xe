import {fillAmount,tankSize} from './fuel.js';
import {isCareerBike,isElectric} from './special-career.js';
export const unlockXP = {xforce:0,vf3:50,minibus:150,'truck-c1':200,tipper:250,coach:300,'bmw-330i':400,'strale-82':4200,'corsa-6s':5000,'falco-r':6000};
export const parts = {
  engine: {label:'Động cơ',price:35000,effect:'+8% gia tốc'},
  tyres: {label:'Lốp',price:25000,effect:'+5% độ bám'},
  brakes: {label:'Phanh',price:20000,effect:'+6% lực phanh'},
  springs: {label:'Giảm xóc',price:20000,effect:'−12% dao động thân xe'},
};
export const rims = {stock:undefined,bronze:'#db985a',black:'#272b32',silver:'#ecf2fc'};
export const styles = ['stock','gold','ice'];
export function equipment(p,id=p.vehicle){
  return {energy:100,damage:0,rim:'stock',stripe:'stock',...p.garage?.[id]};
}
export function tuned(model,p){
  const kit=equipment(p,model.id);
  return {...model,paint:p.paints?.[model.id]??model.paint,rim:rims[kit.rim],stripe:kit.stripe,
    acceleration:model.acceleration*(1+.08*(kit.engine??0)),
    gripFactor:1+.05*(kit.tyres??0),brakeFactor:1+.06*(kit.brakes??0),
    swayFactor:1-.12*(kit.springs??0)};
}
export function upgradeOffer(p,key){
  const stage=(equipment(p)[key]??0)+1;
  return {stage,price:parts[key].price*stage,level:stage*2-1};
}
export function serviceCost(p,key){
  const kit=equipment(p);
  if(key==='energy'&&tankSize(p.vehicle))return fillAmount(p.vehicle,kit.energy).cost;
  const amount=key==='repair'?kit.damage:100-kit.energy;
  const scale=p.owned?.includes('dat-city-bike')&&!isCareerBike(p.vehicle)?9:1;
  return scale*Math.ceil(amount)*(key==='repair'?500:isElectric(p.vehicle)?120:200);
}
export function recordWear(p,car){
  if(!car)return p;
  const kit=equipment(p);
  const energy=Math.min(kit.energy,car.energy??100);
  const damage=Math.max(kit.damage,car.damage??0);
  if(!(energy>=0 && damage<=100))throw Error('Invalid vehicle state');
  return {...p,garage:{...p.garage,[p.vehicle]:{...kit,energy,damage}}};
}
export function garageAction(p,action,key){
  const kit=equipment(p);
  let cost=0;
  if(action==='service' && ['repair','energy'].includes(key)){
    cost=serviceCost(p,key);
    if(!cost)throw Error('Already serviced');
    if(key==='repair')kit.damage=0;
    else kit.energy=100;
  }else if(action==='rescue' && (kit.energy<=0 || kit.damage>=100)){
    // Basic recovery keeps a driver with an empty wallet able to earn again.
    if(kit.energy<=0)kit.energy=10;
    if(kit.damage>=100)kit.damage=85;
  }else if(!p.active && action==='upgrade' && Object.hasOwn(parts,key)){
    const {stage,price,level}=upgradeOffer(p,key);
    if(stage>3 || p.xp<(level-1)*100)throw Error('Locked');
    cost=price;
    kit[key]=stage;
  }else if(!p.active && ((action==='rim' && Object.hasOwn(rims,key)) ||
    (action==='stripe' && styles.includes(key)))){
    kit[action]=key;
  }else throw Error('Invalid garage action');
  if(cost>p.balance)throw Error('Insufficient funds');
  return {...p,balance:p.balance-cost,garage:{...p.garage,[p.vehicle]:kit}};
}

export const liveries=[
  {label:'Hoàng hôn',paint:'#ad353f',rim:'bronze',stripe:'gold'},
  {label:'Băng lam',paint:'#246b84',rim:'silver',stripe:'ice'},
  {label:'Đêm phố',paint:'#171b22',rim:'black',stripe:'stock'}
];

// Each change goes through the existing single-part transaction and revision check.
export function finishChanges(model,profile,preview){
  if(!preview)return [];
  const kit=equipment(profile,model.id);
  const current={paint:profile.paints?.[model.id]??model.paint,rim:kit.rim,stripe:kit.stripe};
  return Object.keys(current).filter(k=>(k==='paint'||!model.transitId)&&current[k]!==preview[k]);
}
