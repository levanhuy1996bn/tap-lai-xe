export const supplies={
  coffee:{label:'Cà phê sữa',price:18000},
  bread:{label:'Bánh mì',price:12000},
  water:{label:'Nước suối',price:8000}
};

export function changeSupply(profile,action,key){
  if(!Object.hasOwn(supplies,key)||!['supply','consume'].includes(action))throw Error('Unknown supply');
  const count=profile.supplies?.[key]??0;
  const buy=action==='supply';
  const balance=profile.balance-(buy?supplies[key].price:0);
  if(balance<0||(buy?count>=9:count<=0))throw Error('Unavailable supply');
  return {...profile,balance,supplies:{...profile.supplies,[key]:count+(buy?1:-1)}};
}
