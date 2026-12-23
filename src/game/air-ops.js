import {seats} from './air-passenger.js';

export const roles=['Nhân viên làm thủ tục','Tiếp viên','Điều phối sân đỗ','Phi công hàng hóa'];
export const crewPay=[35000,42000,48000,480000];
export const travelers=[
  {name:'Lan',bags:1,request:'Nước lọc'},
  {name:'Minh',bags:2,request:'Trà'},
  {name:'An',bags:0,request:'Chăn'}
];
export const pallets=[{weight:420,bay:'A'},{weight:360,bay:'B'}];
export const opsCode=t=>'TX246C-'+t.id.slice(0,6).toUpperCase();
export const bagList=t=>t.seats.flatMap((seat,i)=>Array.from({length:travelers[i].bags},(_,j)=>opsCode(t)+'-'+seat+'-'+(j+1)));
export const palletCode=(t,i)=>opsCode(t)+'-P'+(i+1);
export const opsRole=step=>step<3?0:step<10?1:step<17?2:3;
export const starts=[0,3,10,17];
export function airOpsAction(p,key,id,now=Date.now()){
  const life={...p.driver_life},old=life.airOps;
  const fail=()=>{throw Error('Invalid airport duty')};
  if(p.active||life.arrival!==3||!life.visit||life.ticket||life.airTrip||life.pilot||life.bayTrip||life.captain||life.seaFreight||life.work?.shift||life.mallOps?.shift)fail();
  let delta=0;
  if(!old){
    if(!id||!/^start:[0-3]$/.test(key))fail();
    const role=Number(key.at(-1));
    life.airOps={id,step:starts[role],seats:role?['1A','1D','2B']:[],first:role,paid:0,started:now};
  }else if(key==='abort')delete life.airOps;
  else{
    const i=old.step,t=life.airOps={...old,step:i+1};
    const bags=bagList(t);
    if(i<3){
      const seat=key?.split(':')[1];
      if(!seats.includes(seat)||t.seats.includes(seat)||key!=='seat:'+seat+':'+travelers[i].bags)fail();
      t.seats=[...t.seats,seat];
    }else if(i<6){
      if(key!=='board:'+t.seats[i-3])fail();
    }else if(i<9){
      if(key!=='serve:'+t.seats[i-6]+':'+(i-6))fail();
    }else if(i===9){
      if(key!=='secure')fail();
    }else if(i===10){
      if(key!=='stand:H2')fail();
    }else if(i<14){
      if(key!=='load:'+bags[i-11])fail();
    }else if(i<16){
      if(key!==palletCode(t,i-14)+':'+pallets[i-14].bay)fail();
    }else if(i===16){
      if(key!=='clear')fail();
    }else if(i===17){
      if(key!=='weight:780')fail();
      life.pilot={step:0,started:now,diverted:false,retries:0,cargo:t.id};
    }else fail();
    if([3,10,17].includes(t.step)){
      if(now-old.started<5000)fail();
      delta=crewPay[opsRole(i)];
      t.paid+=delta;t.started=now;
    }
  }
  return {...p,balance:p.balance+delta,driver_life:life,revision:p.revision+1};
}
