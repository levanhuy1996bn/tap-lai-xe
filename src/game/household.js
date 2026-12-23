import {residents} from './regulars.js';
import {homes} from './homes.js';
import {parkPoint} from './parks.js';
import {SIMULATION_RATE,VIETNAM_OFFSET} from '../dat-clock.js';

export const hour=3600000/SIMULATION_RATE,day=hour*24;
export const places={home:'Nhà',hospital:'Hòa An',mart:'Siêu thị',market:'Chợ Hoa Nắng',walk:'Phố đi bộ',cafe:'Vòm Lá',school:'Ban Mai',library:'Ánh Dương',mall:'Vịnh Sao',flats:'An Bình',night:'Chợ đêm'};
export const outings=['Ăn cùng nhau','Xem phim','Đi dạo','Sinh nhật','Họp mặt','Chuyến đi gia đình'];
export const stops=['cafe','mall','walk','home','home','walk'];
export const relations=['Bạn cùng nhà','Anh chị em','Họ hàng'];
export const rights=['Vào nhà','Dùng xe','Sửa nội thất','Chi quỹ'];
export const tasks=['Dọn nhà','Mua nhu yếu phẩm','Đưa đón đi học','Sắp xếp nội thất'];
export const actions={hello:'Làm quen',visit:'Thăm hỏi',help:'Giúp hàng xóm',decline:'Từ chối lời nhờ',meet:'Gặp mặt',leave:'Rời hộ',join:'Về ở chung'};
export const people=residents.map((r,i)=>({...r,house:Math.floor(i/2),job:['hospital','flats','mart','market','library','cafe','school','walk'][i],
  hobby:['Đọc sách','Xe cổ','Phim','Câu cá','Vẽ','Nấu ăn','Hoa','Nhiếp ảnh'][i],vehicle:['Xe buýt','Xe máy','Xe đạp','Ô tô'][i%4]}));
// Anchor to Vietnam time once. Continue at DAT speed across reloads and area changes.
export const epoch=now=>Math.floor((now+VIETNAM_OFFSET+3*86400000)/SIMULATION_RATE)-now;
export function calendar(h,now){
  const t=now+(h?.epoch??epoch(now));
  const date=Math.floor(t/day);
  return {date,weekday:date%7,time:t%day/hour};
}
export function working(h,i,now){
  const {weekday,time}=calendar(h,now);
  const start=(h?.late?.[i]??(i%2===1))?12:8;
  return weekday!==6&&weekday!==(i+5)%7&&time>=start&&time<start+8;
}
export function occupiedByPlan(h,i,now){
  const b=h?.plan;
  return b&&b.guests.includes(i)&&now>=b.at&&now<b.at+hour;
}
export function location(h,i,now){
  if(occupiedByPlan(h,i,now))return stops[h.plan.kind];
  const chore=h?.members?.[i]?.chore;
  if(chore?.until>now&&permission(h,i,[0,3,1,2][chore.task]))return ['home','mart','school','home'][chore.task];
  if(working(h,i,now))return people[i].job;
  const {time,weekday}=calendar(h,now);
  if(time>=20&&time<21)return 'mart';
  if(time>=16&&time<17)return 'market';
  if(time>=9&&time<16)return weekday===6?'walk':'library';
  return 'home';
}
export function spot(route,p,i,now){
  const h=p.driver_life?.household;
  const type=location(h,i,now);
  if(type==='home'&&(h?.members?.[i]||occupiedByPlan(h,i,now))){
    const house=homes[p.home]??homes.tile;
    const label=p.home==='room'?'Khu nhà trọ':house.label;
    const room=route.residences?.find(r=>r.key===p.home);
    if(room&&permission(h,i,0)){
      const seat=Object.keys(h.members).indexOf(String(i));
      const [x,z]=[[.26,-1.42],[-.38,-.04],[.61,.66],[-.34,1.61]][seat];
      return {x:room.x+x*room.sign,z:room.z+z*room.sign,angle:seat%2?Math.PI:0,label};
    }
    return {x:house.x+(i%4-1.5)*1.25,z:house.z-house.side*(6+Math.floor(i/4)*1.3),angle:0,label:'Trước cửa · '+label};
  }
  const sites=route.cityLots??[];
  const atHome=type==='home',destination=atHome?'flats':type;
  const remote=!occupiedByPlan(h,i,now)&&(atHome?(h?.moves?.[i]||0)%2===1:i===3||i===7);
  const site=(remote&&sites.find(s=>s.type===destination&&s.x>2000))||sites.find(s=>s.type===destination);
  if(!site)return null;
  const [x,z,turn]=[[-3,4.9,.4],[-1.84,5.36,3.46],[1.27,5.55,-.45],[2.68,4.98,2.84],[-2.47,6.67,-.18],[-1.05,6.41,2.93],[2.12,6.94,-2.82],[.72,6.59,.26]][i];
  const pose=parkPoint(site,x,z);
  return {...pose,angle:site.angle+turn,label:type==='home'?site.label+' · Căn '+(1+(people[i].house+(h?.moves?.[i]||0))%4):site.label};
}
export const canView=(h,photo,i)=>i===undefined||!!(photo.shared&&photo.guests.includes(i)&&h.members?.[i]&&photo.joined[i]===h.members[i].joined);
export const permission=(h,i,bit)=>!!(h?.members?.[i]?.mask&(1<<bit));
export function available(h,ids,at){
  return ids.every(i=>!working(h,i,at)&&!working(h,i,at+hour-1));
}
export function nextFree(h,ids,now,delay=0){
  let at=Math.ceil((now+5000+delay)/10000)*10000;
  for(let n=0;n<96;n++,at+=10000)if(available(h,ids,at))return at;
  return null;
}
export function householdAction(p,key,id,now=Date.now()){
  const fail=()=>{throw Error('Invalid household action')};
  if(!id||typeof key!=='string'||!/^([a-z]+):[0-7](:[0-9]{1,2})?$/.test(key))fail();
  const [op,index,arg]=key.split(':'),i=+index,n=+arg;
  const life={...p.driver_life},h=structuredClone(life.household??{});
  h.epoch??=epoch(now);
  const {date}=calendar(h,now);
  const links=h.links??={},members=h.members??={},m=members[i],b=h.plan;
  const link=links[i]??{score:0,memories:[]};
  const log=what=>{
    if(link.memories.some(e=>e.date===date&&e.what===what))fail();
    if(!['decline','leave'].includes(what))link.score=Math.min(100,link.score+5);
    link.memories=[{what,date,at:now},...link.memories].slice(0,24);links[i]=link;
  };
  let delta=0;
  if(op==='hello'&&!links[i]&&h.ended?.[i]!==date)log('hello');
  else if(!links[i])fail();
  else if(['visit','help','decline'].includes(op)){
    if(op!=='visit'&&link.memories.some(e=>e.date===date&&['help','decline'].includes(e.what)))fail();
    log(op);
  }else if(op==='create'&&!h.id){h.id=id;h.fund=0}
  else if(op==='invite'&&h.id&&!m&&n<=2&&link.score>=10&&!h.invite&&Object.keys(members).length<4){
    h.invite={i,relation:n,at:now+3000};
  }else if(op==='cancelinvite'&&h.invite?.i===i)delete h.invite;
  else if(op==='join'&&h.invite?.i===i&&now>=h.invite.at){
    members[i]={relation:h.invite.relation,joined:id,mask:0};delete h.invite;log('join');
  }else if(op==='right'&&m&&n<=3){
    m.mask^=1<<n;
  }else if(op==='give'&&h.id&&p.balance>=1000){
    delta=-1000;h.fund+=1000;h.mine=(h.mine||0)+1000;
  }else if(op==='share'&&m&&m.donated!==date){
    m.donated=date;h.contributions??={};h.contributions[i]=(h.contributions[i]||0)+500;h.fund+=500;
  }else if(op==='task'&&m&&n<=3){
    if(h.tasks?.[n]?.date===date||!permission(h,i,[0,3,1,2][n])||n===1&&h.fund<500||n===2&&!p.vehicle)fail();
    if(n===1)h.fund-=500;
    (h.tasks??={})[n]={date,i};m.chore={task:n,until:now+hour/2};
  }else if(op==='shift'&&(!b||!b.guests.includes(i)||now>=b.at+hour)){
    (h.late??={})[i]=!(h.late[i]??(i%2===1));
  }else if(op==='move'&&!m){
    (h.moves??={})[i]=((h.moves[i]||0)+1)%4;
  }else if(op==='book'&&n<=5&&(!b||now>=b.at+hour)&&(n<3||m)){
    const at=nextFree(h,[i],now);
    if(!at)fail();
    h.plan={id,kind:n,guests:[i],at};
  }else if(op==='add'&&b?.kind>=3&&now<b.at&&m&&!b.guests.includes(i)&&b.guests.length<3&&available(h,[i],b.at)){
    b.guests.push(i);
  }else if(op==='later'&&b&&b.guests.includes(i)){
    const at=nextFree(h,b.guests,Math.max(now,b.at),hour);
    if(!at)fail();b.at=at;
  }else if(op==='cancel'&&b?.guests.includes(i))delete h.plan;
  else if(op==='meet'&&b?.guests.includes(i)&&now>=b.at&&now<b.at+hour){
    const joined=Object.fromEntries(b.guests.map(j=>[j,members[j]?.joined??null]));
    h.album=[{id:b.id,kind:b.kind,at:now,guests:b.guests,joined,shared:false,late:now>=b.at+10000},...h.album??[]].slice(0,12);
    for(const j of b.guests){
      const friend=links[j];
      if(!friend.memories.some(e=>e.date===date&&e.what==='meet')){
        friend.score=Math.min(100,friend.score+5);
        friend.memories=[{date,what:'meet',at:now},...friend.memories].slice(0,24);
      }
    }
    delete h.plan;
  }else if(op==='privacy'&&h.album?.[n])h.album[n].shared=!h.album[n].shared;
  else if(op==='end'||op==='leave'&&m){
    delete members[i];if(h.invite?.i===i)delete h.invite;
    if(b?.guests.includes(i))delete h.plan;
    if(op==='end'){delete links[i];(h.ended??={})[i]=date}else log('leave');
  }else fail();
  return {...p,balance:p.balance+delta,revision:p.revision+1,driver_life:{...life,household:h}};
}
