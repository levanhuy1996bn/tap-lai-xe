// Game-only cases. All times are real milliseconds, including after a reload.
export const rooms=['Tiếp nhận','Phòng chờ','Phòng khám','Cấp cứu','Lưu bệnh','Quầy thuốc'];
export const roles={desk:'Lễ tân',nurse:'Điều dưỡng',doctor:'Bác sĩ',pharm:'Dược sĩ'};
export const items={exam:1200,transport:800,bed:600,pack:400};
export const nextRole={desk:'nurse',nurse:'doctor',doctor:'pharm'};
export const shortId=id=>id.slice(0,8).toUpperCase();
export function health(p,now){
  const h=p.driver_life?.hospital??{};
  const since=Math.max(h.recovered||0,p.active?.since||h.shift?.start||0);
  const tired=since&&(p.active||h.shift)?Math.min(100,Math.floor(Math.max(0,now-since)/6000)):0;
  const rest=Math.max(0,Math.ceil(((h.rest||0)-now)/1000));
  const fatigue=rest?Math.ceil((h.beforeRest||0)*rest/8):tired;
  return {fatigue,rest,cause:rest?'Đang nghỉ':fatigue>=60?'Làm nhiệm vụ liên tục':fatigue?'Đang di chuyển':'Đã nghỉ đủ'};
}
export const bedTimes=v=>[v.start+18000,v.start+30000];
export function flow(role,urgent){
  const room=urgent?'Cấp cứu':'Phòng khám';
  return {
    desk:[['verify','Đối chiếu mã lượt',0],['route','Phân phòng',0,room,urgent?'Phòng khám':'Cấp cứu']],
    nurse:[['receive','Nhận người bệnh',urgent?3:2],['bed','Nhận giường',4],['release','Trả giường',4]],
    doctor:[['read','Đọc hồ sơ',urgent?3:2],['care','Chọn chăm sóc',urgent?3:2,urgent?'Theo dõi tại giường':'Nghỉ tại phòng khám',urgent?'Nghỉ tại phòng khám':'Theo dõi tại giường'],['finish','Xác nhận hoàn tất',urgent?3:2]],
    pharm:[['stock','Nhận 2 gói từ kho',5],['prepare','Soạn 1 gói theo phiếu',5],['match','Đối chiếu người nhận',5],['return','Trả 1 gói dư về kho',5]]
  }[role];
}
export function hospitalAction(p,key,id,now=Date.now()){
  const l={...p.driver_life},h={...l.hospital},v=h.visit,w=h.shift;
  const fail=()=>{throw Error('Invalid hospital action')};
  if(!id||!key)fail();
  let delta=0;
  if(key==='rest'&&!(h.rest>now)){
    h.beforeRest=health(p,now).fatigue;h.rest=now+8000;h.recovered=h.rest;
  }else if(['book','later','follow','move'].includes(key)){
    if(key==='move'?v?.stage!=='book':v||w||key==='follow'&&!h.history?.length)fail();
    h.visit={id:v?.id??id,stage:'book',at:key==='move'?Math.max(v.at,now)+30000:now+(key==='later'?60000:10000),follow:key==='follow'||!!v?.follow};
  }else if(key==='leave'&&['book','queue'].includes(v?.stage)){
    delete h.visit;
  }else if(key==='queue'&&!w&&(!v||v.stage==='book'&&v.at<=now||v.stage==='queue'&&now>=v.until)){
    h.serial=(h.serial||0)+1;
    h.visit={id:v?.id??id,stage:'queue',number:h.serial,ready:now+6000,until:now+66000,follow:!!v?.follow};
  }else if(key==='call'&&!w&&(!v||['book','queue'].includes(v.stage))){
    h.visit={id,stage:'dispatch',start:now,ready:now+3000,urgent:true};
  }else if(key==='locate'&&v?.stage==='dispatch'&&now>=v.ready){
    h.visit={...v,stage:'ride',ready:now+5000};
  }else if(key==='admit'&&v?.stage==='ride'&&now>=v.ready){
    h.visit={...v,stage:'ward'};
  }else if(key==='exam'&&v?.stage==='queue'&&now>=v.ready&&now<v.until){
    h.visit={...v,stage:'exam',ready:now+5000};
  }else if(['bed1','bed2'].includes(key)&&v?.stage==='ward'&&bedTimes(v)[+key[3]-1]<=now){
    h.visit={...v,stage:'bed',bed:+key[3],ready:now+6000};
  }else if(key==='release'&&['exam','bed'].includes(v?.stage)&&now>=v.ready){
    h.visit={...v,stage:'pharmacy'};delete h.visit.bed;
  }else if(key==='pack'&&v?.stage==='pharmacy'){
    h.visit={...v,stage:'bill'};
  }else if(key==='pay'&&v?.stage==='bill'){
    const lines=v.urgent?{...items}:{exam:items.exam,pack:items.pack};
    delta=-Object.values(lines).reduce((a,b)=>a+b,0);
    if(p.balance+delta<0)throw Error('Insufficient funds');
    h.history=[{code:'HA-'+v.id,lines,total:-delta,at:now,follow:v.follow||false},...h.history??[]].slice(0,20);
    h.recovered=now;delete h.visit;
  }else if(Object.hasOwn(roles,key)&&!w&&!v&&!p.active&&!l.work?.shift&&!l.mallOps?.shift){
    const urgent=!!h.incoming||key==='nurse'||key==='doctor'&&!!(h.completed%2);
    h.shift={role:key,id:h.incoming||id,start:now,step:0,urgent};
    delete h.incoming;delete h.transfer;
  }else if(key==='continue'&&h.transfer&&!v&&!w&&!p.active&&!l.work?.shift&&!l.mallOps?.shift){
    h.shift={...h.transfer,start:now,step:0};
    delete h.transfer;
  }else if(w){
    const steps=flow(w.role,w.urgent);
    if(key==='pause'&&!w.paused&&w.step<steps.length)h.shift={...w,paused:true};
    else if(key==='resume'&&w.paused&&!p.active&&!l.work?.shift&&!l.mallOps?.shift)h.shift={...w,paused:false};
    else if(key==='handover'){
      if(!w.paused&&w.step===steps.length&&now>=w.start+8000){
        delta=2500;h.completed=(h.completed||0)+1;
        if(nextRole[w.role])h.transfer={id:w.id,role:nextRole[w.role],urgent:w.urgent};
      }
      h.last={id:w.id,role:w.role,pay:delta,step:w.step,at:now};delete h.shift;
    }else{
      const expected=steps[w.step]?.[0];
      if(w.paused||!expected||now<(w.ready||0))fail();
      const correct=expected==='bed'?['bed1','bed2'].includes(key)&&bedTimes(w)[+key[3]-1]<=now:
        expected==='match'?key==='match-'+shortId(w.id):expected==='route'||expected==='care'?key===expected+(w.urgent?'1':'0'):key===expected;
      if(!correct)fail();
      const next=h.shift={...w,step:w.step+1,ready:now+(['care','bed'].includes(expected)?6000:0)};
      if(expected==='bed')next.bed=+key[3];
      if(expected==='release')delete next.bed;
      if(w.role==='pharm')next.stock=[2,1,1,0][w.step];
    }
  }else fail();
  return {...p,revision:p.revision+1,driver_life:{...l,hospital:h},balance:p.balance+delta};
}
