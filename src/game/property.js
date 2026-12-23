import {homes,designs,housingScale,resale} from './homes.js';

export const cells={'.':'Sàn',W:'Tường',D:'Cửa',S:'Thang',G:'Gara',E:'Điện',P:'Nước',F:'Nội thất'};
export const sample=['EW.PF','.....','WW.WW','G....','..D..'].join('');
export const roofs=['Mái bằng','Mái ngói'];
export const packages=['Nền và móng','Khung và mái','Điện nước','Nội thất và lối vào'];
export const buyers=['Minh An','Hải Vy'];
export const tenants=['Ngọc Lan','Đức Anh'];
export const listingTypes=['Cả căn','Hai phòng'];
export function inspect(grid){
  if(!/^[.WDSGEPF]{25}$/.test(grid))return 'Bản vẽ cần 25 ô.';
  const indices=k=>Array.from(grid,(s,i)=>s===k?i:-1).filter(i=>i>=0);
  if(['D','G','E','P'].some(k=>indices(k).length!==1)||indices('S').length>1||!grid.includes('F')||!grid.includes('W'))return 'Cần tường, nội thất, một cửa, một gara, một ô điện, một ô nước và tối đa một thang.';
  const door=grid.indexOf('D'),garage=grid.indexOf('G');
  if(door!==22||grid[door-5]!=='.')return 'Đặt cửa ở ô giữa hàng sát đường và để trống ô phía trong.';
  for(let j=garage+5;j<25;j+=5)if(grid[j]!=='.')return 'Lối xe ra đường bị chặn.';
  const seen=new Set([door]);
  for(const i of seen){
    if(!'.DS'.includes(grid[i]))continue;
    for(const j of [i-5,i+5,i-1,i+1])if(j>=0&&j<25&&Math.abs(i%5-j%5)<=1&&grid[j]!=='W')seen.add(j);
  }
  if(seen.size!==25-indices('W').length)return 'NPC chưa đi tới được tất cả khu vực.';
  return '';
}
export function estimate(p,grid,roof){
  const scale=housingScale(p),model=grid.includes('S')?'duplex':'modern';
  const materials=(12000+(grid.split('W').length-1)*1000+roof*4000)*scale;
  const crew=(designs[model].cost-48000-2000*(p.construction??0))*scale;
  return {materials,crew,model,total:crew+materials*4};
}
export function listings(prices,route,work='school'){
  const job=route.cityLots?.find(s=>s.type===work);
  const stops=route.places.filter(s=>s.kind==='station').map(s=>s.stop??s);
  return Object.entries(prices).map(([key,h])=>{
    const metres=s=>Math.hypot(s.x-h.x,s.z-h.z);
    const transport=Math.round(Math.min(...stops.map(metres)));
    const price=h.land??h.price,area={creek:100,grove:125,tile:65,garden:150}[key];
    const minutes=job?Math.ceil(metres(job)*1.3/80):0;
    return {key,...h,price,area,minutes,transport,monthly:Math.round(price*.005)+area*500+minutes*1000};
  });
}
export function report(r){
  const units=r?.units??[],live=units.filter(u=>u?.tenant!=null);
  return {occupied:live.length,total:r?.split?2:1,deposit:live.reduce((a,u)=>a+u.deposit,0),
    profit:(r?.rent||0)-(r?.repairs||0)-(r?.utilities||0)};
}
export function propertyAction(p,key,id,prices,now=Date.now()){
  const fail=()=>{throw Error('Invalid property action')};
  if(!id||p.active||typeof key!=='string')fail();
  const [lot,op,a,b,c,d,...extra]=key.split(':');
  if(!Object.hasOwn(homes,lot)||extra.length)fail();
  const estate=structuredClone(p.estate??{}),all=estate.properties??={},r=all[lot]??={};
  if(estate.transfers?.[lot]?.units.some(u=>u?.due>now))fail();
  const owned=p.homes.includes(lot),land=estate.plots?.[lot]==='land',scale=housingScale(p);
  const parcel=prices[lot],parked=Object.values(estate.yard??{}).some(s=>s.startsWith(lot+':'));
  const lease=estate.leases?.[lot],job=r.job,deal=r.deal;
  let delta=0,ownedHomes=p.homes;
  if(op==='rent'&&lot==='garden'&&!owned&&!deal&&r.viewed&&!r.stay){
    delta=-3000;r.stay={key:id,deposit:1000,due:now+60000};
  }else if(op==='extend'&&r.stay&&now>=r.stay.due-15000){
    delta=-2000;r.stay.due=Math.max(now,r.stay.due)+60000;
  }else if(op==='return'&&r.stay){
    delta=r.stay.deposit;delete r.stay;
  }else if(op==='move'&&owned&&!lease&&!deal&&!p.driver_life?.parking){
    return {...p,home:lot,revision:p.revision+1};
  }else if(op==='view'&&/^[01]$/.test(a))r.view=now+(+a?60000:5000);
  else if(op==='tour'&&r.view&&now>=r.view){delete r.view;r.viewed=now}
  else if(op==='mandate'&&!r.stay&&!deal&&(!lease||lease.managed)&&!land&&(!owned||p.home!==lot&&!parked)){
    r.deal={id,owner:owned,start:now,step:0};
  }else if(op==='withdraw'&&deal){delete r.deal}
  else if(op==='show'&&deal?.step===0)deal.step=1;
  else if(op==='offer'&&deal?.step===1&&/^[01]$/.test(a)){
    const price=owned?resale({...p,estate:{...estate,leases:{}}},lot,prices):Math.floor((parcel.land??parcel.price)*.7);
    if(!price)fail();
    deal.price=Math.floor(price*(+a?95:100)/100);deal.step=2;
  }else if(op==='hold'&&deal?.step===2&&/^[01]$/.test(a)&&!(deal.until>now)){
    Object.assign(deal,{buyer:+a,deposit:Math.floor(deal.price/10),until:now+60000});
  }else if(op==='transfer'&&deal?.step===2&&deal.until>now&&now>=deal.start+10000&&deal.owner===owned&&(!lease||lease.managed)){
    if(owned){
      if(p.home===lot||parked)fail();
      const archive=estate.transfers??={};
      archive[lot]={...deal,at:now,model:estate.plots?.[lot]??null,plan:r.plan??null,units:r.units??[],escrow:report(r).deposit,rooms:estate.rooms?.[lot]??{},profit:report(r).profit};
      ownedHomes=p.homes.filter(k=>k!==lot);
      for(const k of ['rooms','plots','capacity','themes','leases','properties'])if(estate[k])delete estate[k][lot];
      delta=deal.price;
    }else{
      if(land)fail();
      delta=2500;r.commission={at:now,buyer:deal.buyer,amount:delta};delete r.deal;
    }
  }else if(land&&!owned&&!deal){
    if(op==='save'&&!job&&/^[.WDSGEPF]{25}$/.test(a)&&/^[01]$/.test(b))r.plan={grid:a,roof:+b};
    else if(op==='hire'&&r.plan&&!job&&!inspect(r.plan.grid)){
      const quote=estimate(p,r.plan.grid,r.plan.roof);
      delta=-quote.crew;r.job={...quote,stage:0,stock:0,paused:false,paid:quote.crew};
    }else if(job&&op==='pause')job.paused=!job.paused;
    else if(job&&!job.paused&&op==='order'&&job.stock+job.stage<4){
      delta=-job.materials;job.stock++;job.paid+=job.materials;job.ready=now+3000;
    }else if(job&&!job.paused&&op==='accept'&&job.stock>0&&now>=job.ready&&job.stage<4){
      job.stock--;job.stage++;job.ready=now+3000;
    }else if(job&&!job.paused&&op==='finish'&&job.stage===4&&!inspect(r.plan.grid)){
      estate.plots[lot]=job.model;ownedHomes=[...p.homes,lot];r.cost=job.paid;r.finished=now;delete r.job;
    }else fail();
  }else if(owned&&!deal&&p.home!==lot&&!parked&&(!lease||lease.managed)){
    const units=r.units??=[null,null],u=units[+a];
    if(op==='split'&&/^[01]$/.test(a)&&!units.some(Boolean)){
      r.split=+a;
    }else if(!/^[01]$/.test(a)||+a>(r.split||0))fail();
    else if(op==='list'&&!u&&/^[1-5]$/.test(b)&&/^[12]$/.test(c)&&/^[01]$/.test(d)){
      const price=+b*1000*scale;
      units[a]={price,term:+c,deposit:price,service:!!+d};
    }else if(op==='unlist'&&u&&u.tenant==null)units[a]=null;
    else if(op==='inspect'&&u&&u.tenant==null)u.seen=true;
    else if(op==='sign'&&u?.seen&&u.tenant==null){
      const rent=u.price*u.term;
      Object.assign(u,{tenant:+a,key:id,due:now+u.term*60000,items:['Va li','Máy tính'],meter:0});
      delta=rent;r.rent=(r.rent||0)+rent;
    }else if(!u||u.tenant==null)fail();
    else if(op==='renew'&&!u.meter&&now>=u.due-15000&&now<=u.due+60000){
      u.due=Math.max(now,u.due)+u.term*60000;delta=u.price*u.term;r.rent+=delta;
    }else if(op==='manage'&&!u.manager)u.manager=id;
    else if(!u.manager)fail();
    else if(op==='report'&&!u.issue)u.issue='open';
    else if(op==='repair'&&u.issue==='open'){
      delta=-200*scale;r.repairs=(r.repairs||0)-delta;u.issue='fixed';
    }else if(op==='meter'&&u.issue!=='open'&&!u.meter&&now>=u.due&&b===String(12+Number(a))){
      u.meter=+b;delta=u.service?-100*scale:0;r.utilities=(r.utilities||0)-delta;
    }else if(op==='out'&&u.meter&&u.issue!=='open'&&now>=u.due){
      r.checkout={tenant:u.tenant,refund:u.deposit,returned:u.items,at:now};units[a]=null;
    }else fail();
    estate.leases??={};
    if(units.some(Boolean))estate.leases[lot]={managed:true,amount:0,due:8640000000000000};
    else delete estate.leases[lot];
  }else fail();
  if(p.balance+delta<0)throw Error('Insufficient funds');
  return {...p,revision:p.revision+1,estate,homes:ownedHomes,balance:p.balance+delta};
}
