import {carFootprint,overlapsFootprint,rectangleFootprint} from '../driving.js';

export const floors=[343,315].map((z,index)=>{
  const id='P'+(index+1);
  const bays=Array.from({length:22},(_,i)=>{
    const x=-298.25+i%11*3.5,side=i<11?-1:1;
    return {...rectangleFootprint(x,z+side*4,Math.PI/2,4.8,3.5),
      id:id+'-'+String(i+1).padStart(2,'0'),side};
  });
  return {id,z,y:index*4.2,bays};
});

export function occupied(floor,car){
  if(car.careerCycle||Math.abs(car.z-floor.z)>15||Math.abs(car.x+280)>35)return [];
  const body=carFootprint(car);
  return floor.bays.filter(b=>overlapsFootprint(body,b));
}

export function parkingBay(car){
  if(car.careerCycle||!(Math.abs(car.speed)<.1))return;
  const floor=floors.find(f=>Math.abs(f.z-car.z)<9&&Math.abs(car.x+280)<26);
  if(!floor)return;
  const b=carFootprint(car),c=Math.abs(b.sin),s=Math.abs(b.cos);
  return floor.bays.find(p=>Math.abs(p.x-b.x)+c*b.halfWidth+s*b.halfLength<=1.75&&
    Math.abs(p.z-b.z)+c*b.halfLength+s*b.halfWidth<=2.55);
}

export function parkingFee(ticket,now=Date.now()){
  return Math.min(5000,1000+500*Math.max(0,Math.ceil((now-ticket.start)/60000)-1));
}

export function parkingAction(p,action,key,car,now=Date.now()){
  const road={...p.road},ticket=road.parking;
  if(action==='parking_start'){
    if(ticket||!key||parkingBay(car)?.id!==key||p.balance<1000)throw Error('Invalid parking');
    road.parking={id:key,start:now};
    return {...p,road};
  }
  if(!ticket||ticket.id!==key)throw Error('Invalid ticket');
  const fee=parkingFee(ticket,now);
  if(p.balance<fee)throw Error('Insufficient balance');
  delete road.parking;
  return {...p,road,balance:p.balance-fee};
}
