import {fleetTotals} from './carrier.js';
import {tradePoints,skillRank} from './service-shift.js';
import {tradeName} from './trades.js';

// Each venue belongs to exactly one business for salary reporting.
// The two drink counters share one skill, but have separate pay records.
export const pathways={
  transport:[10,23],
  flowers:[11,15,16],
  tea:[0,1,20,21],
  cafe:[5,6,7,9],
  shop:[2,3,8,22],
  garage:[12],
  fuel:[13,14],
  delivery:[4,17,18,19]
};
export function companyFor(v){
  return Object.keys(pathways).find(k=>pathways[k].includes(v));
}
export function pathway(p,kind){
  const work=p.driver_life?.work??{};
  const roles=pathways[kind].filter(v=>v!==1).map(v=>({
    v,name:tradeName(v),points:tradePoints(work,v)
  })).sort((a,b)=>b.points-a.points);
  return {roles,qualified:skillRank(roles[0].points)===2,
    salary:pathways[kind].reduce((sum,v)=>sum+(work.earnings?.[v]??0),0)};
}
export function enterpriseReport(p){
  const businesses=p.business??{};
  const rows=Object.keys(pathways).map(kind=>{
    const shop=businesses[kind];
    const fleet=kind==='transport'&&shop?fleetTotals(businesses):null;
    const gross=fleet?.gross??shop?.gross??0;
    const costs=fleet?fleet.gross-fleet.net:shop?.expenses??0;
    const investment=fleet?.investment??shop?.cost??0;
    return {kind,salary:pathway(p,kind).salary,gross,costs,investment,net:gross-costs,profit:gross-costs-investment};
  });
  const total={salary:0,gross:0,costs:0,investment:0,net:0,profit:0};
  for(const row of rows)for(const key of Object.keys(total))total[key]+=row[key];
  return {rows,total};
}
