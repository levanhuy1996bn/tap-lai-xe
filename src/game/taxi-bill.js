export function taxiTransaction(profile,action,key,id,car){
  const life={...profile.driver_life};
  const fail=()=>{throw Error('Invalid taxi receipt')};
  let amount=0;
  if(action==='taxi_pay'){
    const t=car?.taxiPickup;
    if(t?.status!=='payment'||key!==billKey(t)||life.taxi?.trip===t.code||
      !Number.isInteger(t.fare)||t.fare<7000||profile.balance<t.fare)fail();
    amount=t.fare;
    life.taxi={trip:t.code,plate:t.plate,driver:t.driver,amount,destination:t.to.name,id};
  }else{
    const [bill,stars]=key.split(':');
    if(bill!==life.taxi?.id||life.taxi.stars||!/^[1-5]$/.test(stars))fail();
    life.taxi={...life.taxi,stars:+stars};
  }
  return {...profile,driver_life:life,balance:profile.balance-amount,revision:profile.revision+1};
}
export const billKey=t=>[t.code,t.driver,t.plate,t.fare,t.to.name].join('|');
