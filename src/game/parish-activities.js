// Indices correspond to the three piano keys in the rehearsal panel.
export const notes=['Đô','Mi','Sol'];
export const phrase=[0,1,2,1,0];
// The pianist demonstrates five notes and leaves three beats of silence.
export function pianoNote(car){
  const v=car.roomVisit;
  if(v?.room===car.rehearsal.room&&v.phase!=='ready'){
    return v.note&&car.datClock-v.note.time<.4?v.note.index:undefined;
  }
  return phrase[Math.floor(car.datClock/.55)%8];
}
const lessons=[
  {title:'Giáo lý Khai tâm',question:'Một bạn mới đến lớp đang ngồi một mình. Em sẽ làm gì?',
    choices:['Chờ bạn tự làm quen','Đến chào và mời bạn ngồi cùng'],answer:1,
    hint:'Bạn mới có thể còn ngại. Thử chủ động bắt chuyện nhé.',done:'Cả lớp đã cùng đón bạn mới.'},
  {title:'Giáo lý Thêm sức',question:'Sau buổi sinh hoạt, nhóm còn nhiều ghế chưa xếp. Em sẽ làm gì?',
    choices:['Cùng các bạn chia việc','Để một bạn ở lại làm hết'],answer:0,
    hint:'Hãy tìm cách để mọi người cùng góp sức.',done:'Cảm ơn em đã cùng nhóm thu dọn hội trường.'}
];
const tasks={
  hall:['Phụ buổi sinh hoạt','Xếp ghế','Phát tài liệu','Đón mọi người'],
  kitchen:['Phụ bếp','Rửa tay','Nhặt rau','Rửa rau'],
  dining:['Dọn bàn ăn','Trải khăn','Bày bát đũa','Mời mọi người'],
  library:['Giúp thủ thư','Nhận sách trả','Phân loại','Xếp lên kệ'],
  lounge:['Đón khách','Mời khách ngồi','Rót nước','Mời trà'],
  meeting:['Ghi biên bản','Ghi nội dung','Đọc lại','Gửi ban phục vụ'],
  office:['Phụ văn phòng','Nhận giấy tờ','Sắp theo ngày','Lưu hồ sơ'],
  bed:['Phụ dọn phòng','Gấp chăn','Xếp gối','Quét phòng'],
  chapel:['Cầu nguyện riêng','Thinh lặng','Tạ ơn','Kết thúc']
};
const rehearsal={title:'Tập cùng ca đoàn',choices:notes,done:'Đúng giai điệu! Cảm ơn bạn đã tập cùng ca đoàn.'};
export function activityPlan(room){
  if(room.type==='class')return lessons[Number(room.side>0)];
  if(room.type==='choir')return rehearsal;
  const [title,...steps]=tasks[room.type];
  return {title,steps,done:'Đã hoàn thành · '+title};
}

export function updateVisit(car,room){
  const p=car.onFoot;
  if(!room?.activity||!p||p.bike||p.carrying||p.ride||p.activity){
    car.roomVisit=null;
    return;
  }
  let v=car.roomVisit;
  if(v?.room!==room||v.person!==p){
    v=car.roomVisit={room,person:p,plan:activityPlan(room),phase:'ready',index:0};
  }
  if(v.phase==='working'&&car.datClock>=v.until){
    v.index++;
    v.phase=v.index===v.plan.steps.length?'done':'active';
  }
}

export function roomAction(car,v,action){
  if(!v||car.roomVisit!==v||v.person!==car.onFoot||!v.room.activity)return false;
  if(action==='leave'||action==='join'&&['ready','done'].includes(v.phase)){
    Object.assign(v,{phase:action==='join'?'active':'ready',index:0,hint:null,note:null});
    return true;
  }
  if(v.phase!=='active')return false;
  if(v.plan.steps){
    if(action!=='work')return false;
    v.phase='working';
    v.until=car.datClock+1.6;
    return true;
  }
  if(!Number.isInteger(action)||!v.plan.choices[action])return false;
  if(v.plan===rehearsal){
    v.note={index:action,time:car.datClock};
    if(action!==phrase[v.index]){
      v.hint='Thử lại từ nốt Đô đầu tiên nhé.';
      v.index=0;
    }else{
      v.hint=null;
      if(++v.index===phrase.length)v.phase='done';
    }
  }else if(action===v.plan.answer)v.phase='done';
  else v.hint=v.plan.hint;
  return true;
}
