export const bayPlaces=['A1','A2','B1','B2','C1','C2'];
export const passageMs=32000,gangwayMs=4500;
export const cabin=seat=>seat.startsWith('C');
export const bayFare=seat=>cabin(seat)?4000:2000;
export const bayProgress=(t,now)=>Math.min(1,Math.max(0,(now-t.started)/(t.stage==='crossing'?passageMs:gangwayMs)));

export function bayAction(profile,key,now=Date.now()){
  const life={...profile.driver_life},t=life.bayTrip;
  const fail=()=>{throw Error('Invalid bay passage')};
  if(profile.active||life.arrival!==3||!life.visit||life.ticket||life.captain||life.work?.shift||life.mallOps?.shift)fail();
  let delta=0;
  if(!t||t.stage==='island'){
    const back=!!t;
    if(!bayPlaces.includes(key))fail();
    delta=-bayFare(key);
    if(profile.balance+delta<(back?0:2000))fail();
    life.bayTrip={stage:'booked',seat:key,back,bags:t?.bags??0};
  }else if(key==='cancel'&&t.stage==='booked'){
    delta=bayFare(t.seat);
    if(t.back)life.bayTrip={stage:'island',bags:t.bags};
    else delete life.bayTrip;
  }else if(t.stage==='booked'&&/^bags:[012]$/.test(key)){
    const bags=Number(key.slice(-1));
    if(t.back&&t.bags!==bags)fail();
    life.bayTrip={...t,bags,stage:'checked'};
  }else if(t.stage==='checked'&&key==='board'){
    life.bayTrip={...t,stage:'gangway',started:now};
  }else if(t.stage==='gangway'&&key==='sail'&&bayProgress(t,now)===1){
    life.bayTrip={...t,stage:'crossing',started:now};
  }else if(t.stage==='crossing'&&key==='land'&&bayProgress(t,now)===1){
    life.bayTrip={...t,stage:'landing',started:now};
  }else if(t.stage==='landing'&&key==='claim'&&bayProgress(t,now)===1){
    if(t.back){
      delete life.bayTrip;
      life.bayReturns=(life.bayReturns??0)+1;
    }else life.bayTrip={stage:'island',bags:t.bags};
  }else fail();
  return {...profile,driver_life:life,balance:profile.balance+delta,revision:profile.revision+1};
}

// Local coordinates keep the observer inside the bow rail during turns.
export function deckStep(p,dx,dz){
  return {x:Math.max(-2.25,Math.min(2.25,p.x+dx)),z:Math.max(-9.45,Math.min(-5.8,p.z+dz))};
}
