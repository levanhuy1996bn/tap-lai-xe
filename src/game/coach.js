export const intercity=t=>t.from===3||t.to===3;
export const nextCoach=now=>(Math.floor(now/10000)+1)*10000;
export function coachSeat(n){
  if(n<=4)return 'Ghế '+n;
  return 'Giường '+(n-4)+(n%2?' · tầng dưới':' · tầng trên');
}
export function coachStage(ticket,now){
  const left=Math.max(0,Math.ceil((ticket.until-now)/1000));
  const elapsed=ticket.seconds-left;
  if(ticket.status==='resting')return 'rest';
  if(!left)return 'arrival';
  if(!intercity(ticket))return 'seated';
  if(elapsed<0)return 'platform';
  if(!ticket.resumed&&elapsed>=9&&elapsed<15)return 'rest';
  return ticket.seat>4?'sleeper':'seated';
}

export const serviceName=t=>intercity(t)?'Xe đò liên tỉnh':t.service==='bus'?'Xe buýt 01':t.service==='van'?'Xe trung chuyển':'Xe khách nội đô';
export function intermediate(t){
  if(intercity(t))return 'rest';
  if(t.service==='bus'||(t.service==='van'&&Math.abs(t.from-t.to)===2))return 3-t.from-t.to;
  return null;
}
export function stopWindow(t,now){
  if(t.status==='resting')return true;
  if(intermediate(t)==null||t.resumed||t.status!=='aboard')return false;
  const left=t.until-now;
  if(intercity(t))return left>9000&&left<=15000;
  return left>t.seconds*500-2500&&left<=t.seconds*500+2500;
}
