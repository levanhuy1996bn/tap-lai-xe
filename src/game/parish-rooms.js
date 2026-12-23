import {updateVisit,pianoNote} from './parish-activities.js';
import {datHour} from '../dat-clock.js';
import {nearbyHouse} from './parish-houses.js';

// Slots are in local game hours. A parish's courtyard and rooms share an offset.
export function activity(room,h,home){
  const during=(a,b)=>h>=a&&h<b;
  switch(room.type){
    case 'office':return (during(7.5,11.5)||during(13.5,17))&&(home?'Sắp xếp hồ sơ':'Tiếp nhận hồ sơ');
    case 'class':return (room.side<0?during(8,9.5)||during(15,16.5):during(9,10.5)||during(16,17.5))&&
      (room.side<0?'Giáo lý Khai tâm':'Giáo lý Thêm sức');
    case 'lounge':return (during(8,11)||during(14,17))&&'Tiếp khách';
    case 'hall':return (during(9,11)||during(18,20))&&'Sinh hoạt cộng đoàn';
    case 'meeting':return (during(10,11.5)||during(14,16))&&'Họp ban phục vụ';
    case 'choir':return (during(9,10)||during(16,17.5)||during(19,20.5))&&'Tập hát';
    case 'library':return (during(8,11)||during(14,17)||during(19,21))&&'Đọc sách';
    case 'dining':return (during(6,7)||during(11.5,12.5)||during(18,19))&&'Bữa cơm chung';
    case 'kitchen':return (during(5,6)||during(10,11.5)||during(16.5,18))&&'Chuẩn bị bữa ăn';
    case 'chapel':return (during(5,6)||during(12,13)||during(20,21))&&'Cầu nguyện';
    case 'bed':return during(8,9)||during(14,15)?'Dọn phòng':false;
  }
}

function populate(h,r,list,variant){
  const s=r.side,front=-s*Math.PI/2;
  // u is measured inward from the outer wall, as in furnish().
  function add(job,u,v,yaw=front,seated=true){
    const i=variant+9*h.rooms.indexOf(r)+list.filter(a=>a.room===r).length;
    const a={job,i,room:r,x:s*(h.half-u),z:r.z+v,yaw,sit:+seated,gait:0,stride:0};
    a.baseZ=a.z;
    list.push(a);
    return a;
  }
  switch(r.type){
    case 'office':
      add('clerk',1.59,0,-front);
      if(h.side<0)add('guest',4.04,.71);
      break;
    case 'class':
      add('teacher',1.15,0,-front,false);
      for(const u of [3.36,5.36])for(const v of [-2.25,-1.19,1.19,2.25])
        add('student',u,v).size=s<0?.79:.9;
      break;
    case 'hall':case 'choir':case 'chapel':
      if(r.type==='choir')add('piano',1.92,0,front,false);
      if(r.type==='hall')add('speaker',1.87,0,-front,false);
      for(const v of [-2.25,-1.19,1.19,2.25])
        add(r.type==='choir'?'singer':r.type==='chapel'?'pray':'guest',3.36,v);
      break;
    case 'lounge':
      add('guest',2,2,0);add('guest',2.9,-2,Math.PI);break;
    case 'meeting':case 'dining':
      for(const d of [-1,1])for(const v of [-1.45,1.45])
        add(r.type==='meeting'?'guest':'eat',2.67+d*1.32,v,d*front);
      break;
    case 'kitchen':add('cook',1.88,-.6,front,false);break;
    case 'library':add('read',4,1.7);break;
    case 'bed':add('tidy',3.18,-1.1,front,false);break;
  }
}

export function updateRooms(route,site,car,dt){
  const p=car.onFoot??car,h=nearbyHouse(route,p);
  car.roomActivity=null;
  if(!h){car.rehearsal=null;return updateVisit(car,null)}
  const hour=(24+datHour(car)-site.life.delay/60)%24;
  const slot=Math.floor(hour*2);
  if(h.slot!==slot){
    h.slot=slot;
    const previous=h.occupants??[];
    h.occupants=[];
    for(const room of h.rooms){
      const next=activity(room,hour,h.side>0);
      if(next&&room.activity===next){
        h.occupants.push(...previous.filter(a=>a.room===room));
        continue;
      }
      room.activity=next;
      if(room.activity)populate(h,room,h.occupants,site.life.i);
    }
    const piano=h.occupants.find(a=>a.job==='piano');
    h.piano=piano?{x:h.x+piano.x,z:h.z+piano.z,room:piano.room}:null;
  }
  const x=p.x-h.x,z=p.z-h.z,level=Number(p.upperHouse===h.key);
  const room=h.rooms.find(r=>r.level===level&&r.side*x>4&&Math.abs(x)<h.half&&Math.abs(z-r.z)<3.5);
  updateVisit(car,room);
  car.rehearsal=h.piano;
  if(h.piano){
    h.piano.level=level;
    h.piano.inside=room===h.piano.room;
    h.piano.room.note=pianoNote(car);
  }
  h.clock=car.datClock;
  const t=h.clock;
  if(room&&car.onFoot){
    car.roomActivity=room.name+' · '+(room.activity||'Ngoài giờ sinh hoạt');
    if(room.type==='office'&&h.side<0){
      const time=n=>Math.floor(n/60)+'h'+String(n%60).padStart(2,'0');
      const hours=[450,690,810,1020].map(n=>time(n+site.life.delay));
      car.roomActivity=room.activity?(Math.abs(x)>h.half-5.3?
        'Nhân viên · Chào bạn, bạn cần xem lịch học giáo lý phải không?':'Văn phòng · Mời bạn đến bàn tiếp nhận.'):
        'Giờ tiếp nhận · '+hours[0]+'–'+hours[1]+' và '+hours[2]+'–'+hours[3];
    }
  }
  if(room?.activity&&car.onFoot){
    if(room.type==='class'){
      const lesson=room.side<0?['Khi thấy bạn buồn, con có thể làm gì?','Con sẽ ngồi bên bạn và lắng nghe.']:
        ['Chúng ta có thể phục vụ cộng đoàn thế nào?','Chúng con có thể cùng dọn sân nhà thờ.'];
      const phase=t%14;
      if(phase<5)car.roomActivity='Giáo lý viên · '+lesson[0];
      else if(phase>6&&phase<11)car.roomActivity='Học viên · '+lesson[1];
    }else if(room.type==='office'&&h.side<0&&Math.abs(x)>h.half-5.3&&t%12>5){
      car.roomActivity='Nhân viên · Hai lớp ở tầng trên, ngay hai bên hành lang phía ban công.';
    }
  }
  for(const a of h.occupants){
    const dx=x-a.x,dz=z-a.z;
    a.answer=a.job==='student'&&a.i%9===(1+Math.floor(t/14)%8+site.life.i)%9;
    const close=room===a.room&&Math.hypot(dx,dz)<3.6;
    const focus=close&&['clerk','teacher','cook','tidy'].includes(a.job);
    const angle=focus?Math.atan2(-dx,-dz)-a.yaw:0;
    a.look=(a.look??0)+(Math.max(-.82,Math.min(.82,Math.atan2(Math.sin(angle),Math.cos(angle))))-(a.look??0))*(1-Math.exp(-dt*5));
    if(a.sit||a.job==='piano')continue;
    const target=a.baseZ+Math.sin(.64*t+a.i)*(a.job==='teacher'?1.54:.57);
    const step=focus?0:Math.max(-dt*.79,Math.min(dt*.79,target-a.z));
    if(room===a.room&&Math.hypot(dx,dz-step)<.61&&Math.hypot(dx,dz-step)<Math.hypot(dx,dz)){
      a.gait=0;
      continue;
    }
    a.z+=step;
    a.stride+=Math.abs(step)*7;
    a.gait=Math.min(1,Math.abs(step)/Math.max(.001,dt));
  }
}
