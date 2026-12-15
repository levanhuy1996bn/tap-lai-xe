// Feed aggregate counters exported or transcribed from provider dashboards, never credentials.
import {readFileSync} from 'node:fs';
const {days,totalDays,metrics}=JSON.parse(readFileSync(0,'utf8'));
const positive=n=>Number.isFinite(n)&&n>0;
if(!positive(days)||!positive(totalDays)||days>totalDays||!Array.isArray(metrics)||!metrics.length)
  throw Error('Invalid reporting period or counters');
const forecast=metrics.map(({name,used,limit,unit,packageSize,packagePrice,currency})=>{
  if(!name||!unit||!Number.isFinite(used)||used<0||!positive(limit))throw Error('Invalid metric');
  const projected=Math.ceil(used*totalDays/days*100)/100;
  const ratio=projected/limit;
  const result={name,unit,used,limit,projected,percent:Math.round(ratio*1000)/10,
    status:ratio>=1?'Đạt hoặc vượt hạn mức':ratio>=.8?'Cần theo dõi':'Trong hạn mức'};
  if(packageSize!=null||packagePrice!=null){
    if(!positive(packageSize)||!positive(packagePrice)||!currency)throw Error('Invalid overage rate');
    result.extraPackages=Math.ceil(Math.max(0,projected-limit)/packageSize);
    result.estimatedOverage=Number((result.extraPackages*packagePrice).toFixed(6));
    result.currency=currency;
  }
  return result;
});
console.log(JSON.stringify(forecast,null,2));
