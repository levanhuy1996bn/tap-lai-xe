export const fleetLimit=12;
export const logos=['truck','compass','anchor','wings'];
export const branches={
  city:{name:'Trung tâm',routes:['local','regional'],cost:900000,runs:3,bonus:30000},
  air:{name:'Bắc Thành',routes:['airport'],cost:1500000,runs:6,bonus:65000},
  port:{name:'Bến Cảng',routes:['port','depot'],cost:2400000,runs:10,bonus:95000}
};
export const fleetDay=now=>Math.floor((now+7*3600000)/86400000);
export const hoursUsed=(job,now)=>job?.day===fleetDay(now)?job.hours:0;
export const branchFor=(company,route)=>Object.keys(branches).find(k=>company?.branches?.[k]&&branches[k].routes.includes(route));
export const validName=name=>typeof name==='string'&&name===name.trim()&&/^[A-Za-z0-9À-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ][A-Za-z0-9À-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ .&-]{2,27}$/u.test(name);

export function fleetTotals(business){
  const jobs=Object.entries(business).filter(([key])=>key.startsWith('fleet_')).map(([,job])=>job);
  const sum=key=>jobs.reduce((n,j)=>n+(j[key]??0),0);
  const company=business.transport;
  const investment=(company.cost??0)+sum('cost')+Object.values(company.branches??{}).reduce((a,b)=>a+b,0);
  const wage=sum('wages'),travel=sum('travel'),gross=sum('gross'),net=gross-sum('expenses');
  return {count:sum('count'),gross,wage,travel,expenses:sum('expenses')-wage-travel,net,investment,profit:net-investment};
}
export function companyAction(p,action,key,mult){
  const company=p.business?.transport;
  if(!company||p.active)throw Error('Unavailable transport');
  let next,cost=0;
  if(action==='brand'){
    const [logo,name,...extra]=key.split(':');
    if(extra.length||!logos.includes(logo)||!validName(name))throw Error('Invalid brand');
    next={...company,name,logo};
  }else{
    const plan=Object.hasOwn(branches,key)&&branches[key];
    if(!plan||company.branches?.[key]||fleetTotals(p.business).count<plan.runs)throw Error('Unavailable branch');
    cost=plan.cost*mult;
    if(p.balance<cost)throw Error('Insufficient funds');
    next={...company,branches:{...company.branches,[key]:cost}};
  }
  return {...p,business:{...p.business,transport:next},balance:p.balance-cost};
}
