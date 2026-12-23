// The cursor points to the next required operation. Each completed move is saved.
export const freightSteps=[
  'dispatch','unlock','lower','lock','raise','right','lower','release','lash',
  'east-4','south-10','east-2','moor','unlash','lower','lock','raise','left','lower','release','sign'
];
export const legSeconds={9:6,10:12,11:6};
export const freightPay=320000;
export const freightCode=id=>'CT-'+String(id).replaceAll('-','').slice(0,12).toUpperCase();
export function freightAction(profile,key,id,now=Date.now()){
  const life={...profile.driver_life},t=life.seaFreight;
  const fail=()=>{throw Error('Invalid freight operation')};
  if(profile.active||life.arrival!==3||!life.visit||life.ticket||life.captain||life.bayTrip||life.work?.shift||life.mallOps?.shift)fail();
  let delta=0;
  if(!t){
    if(!['start','start:hazard','start:storm','start:tide'].includes(key)||!id)fail();
    const [truck,...rest]=life.freightQueue??[];
    life.freightQueue=rest;
    life.seaFreight={id:truck??id,truck:!!truck,step:0,started:now};
    if(key!=='start')life.seaFreight.mode=key.slice(6);
    delete life.freightReturn;
  }else if(!marineOrder(life,t,key,now,fail)){
    const op=freightSteps[t.step];
    const expected=['dispatch','sign'].includes(op)?op+':'+t.id:op;
    if(!op||key!==expected||now-t.started<(legSeconds[t.step-1]??0)*1000)fail();
    if(op==='sign'){
      if(life.factory?.batch?.id===t.id)life.factory={...life.factory,batch:{...life.factory.batch,signedSea:true}};
      delta=freightPay;
      life.freightReceipt={id:t.id,truck:t.truck,berth:t.diverted?'VN02':'VN01',hazard:t.mode==='hazard',paid:delta,at:now};
      delete life.seaFreight;
    }else life.seaFreight={...t,step:t.step+1,started:now};
  }
  return {...profile,driver_life:life,revision:profile.revision+1,balance:profile.balance+delta};
}

// One simulated tide per 24 seconds at the junction. Draft is six metres.
export function seaReport(t,now){
  const elapsed=Math.max(0,(t.paused??now)-t.started);
  const phase=elapsed%24000;
  const junction=t.step===10&&!!t.mode;
  const depth=!junction?9:t.diverted?8:5+Math.abs(phase-12000)/3000;
  return {elapsed,depth,traffic:junction&&elapsed<10000,
    shallow:depth<6,storm:t.mode==='storm'&&junction&&elapsed>=6000};
}
function marineOrder(life,t,key,now,fail){
  const {elapsed,shallow,traffic,storm}=seaReport(t,now);
  const next=life.seaFreight={...t};
  if(t.paused!=null){
    if(key!=='resume')fail();
    next.started+=now-t.paused;
    delete next.paused;
  }else if(key==='save'&&t.step>=10&&t.step<=12)next.paused=now;
  else if(key==='return'&&t.step>=9&&t.step<=12){
    if(t.truck)life.freightQueue=[t.id,...(life.freightQueue??[])];
    life.freightReturn={id:t.id,reason:storm?'storm':t.grounded?'grounded':'rescue'};
    delete life.seaFreight;
  }else if(t.mode==='hazard'&&t.step===1&&!t.checked&&key==='inspect')next.checked=true;
  else if(t.mode==='hazard'&&!t.checked&&t.step===1)fail();
  else if(t.step===10&&t.mode){
    if(elapsed<6000||storm||traffic||t.grounded)fail();
    if(key==='divert'&&shallow)next.diverted=true;
    else if(key==='south-10'&&shallow)next.grounded=true;
    else return false;
  }else return false;
  return true;
}
