import {jobs,compatibleJob,canDrive,offer,market} from './career.js';

export function jobList(profile,sort,readyOnly){
  if(profile.active)return [{...offer(profile,profile.active.kind),kind:profile.active.kind}];
  const rows=Object.keys(jobs).filter(k=>compatibleJob(profile,k)&&(!readyOnly||canDrive(profile,k)))
    .map(kind=>({...offer(profile,kind),kind}));
  if(sort==='fare')rows.sort((a,b)=>b.reward-a.reward);
  if(sort==='distance')rows.sort((a,b)=>a.metres-b.metres);
  if(sort==='rate')rows.sort((a,b)=>b.reward*a.metres-a.reward*b.metres);
  if(sort==='xp')rows.sort((a,b)=>b.xp-a.xp);
  return rows;
}

export function purchasePlan(profile,selected){
  const {fleet,prices,unlockXP}=market(profile);
  const targets=fleet.filter(v=>!profile.owned.includes(v.id));
  const target=targets.find(v=>v.id===selected)??targets[0];
  const paid=profile.history.filter(h=>Number.isFinite(h.reward)&&h.reward>=0).slice(0,10);
  const total=paid.reduce((sum,h)=>sum+h.reward,0);
  const average=paid.length?Math.round(total/paid.length):0;
  const stats={total,count:paid.length,average,targets,target};
  if(!target)return stats;
  const price=prices[target.id];
  const missing=Math.max(0,price-profile.balance);
  const xp=Math.max(0,unlockXP[target.id]-profile.xp);
  const trips=average?Math.ceil(missing/average):null;
  return {...stats,price,missing,xp,trips};
}
