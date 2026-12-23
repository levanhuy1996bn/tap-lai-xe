import {tradeOrder} from './trades.js';
import {companyFor} from './enterprise.js';

export const courses=[
  ['Ngày học Ban Mai',21,'Phổ thông','Ban Mai'],
  ['Du lịch',10,'Đại học','Ánh Dương'],
  ['Vận tải',23,'Đại học','Ánh Dương'],
  ['Sửa xe',12,'Học nghề','Gara trung tâm'],
  ['Bếp',5,'Học nghề','Bếp Phố'],
  ['Vận hành kho',4,'Học nghề','Kho Hoa Nắng']
];
export const rooms=['Lớp học','Thư viện','Sân trường','Thực hành','Điểm đón xe'];
export const venue=i=>courses[i][1];
export const partner=i=>companyFor(venue(i));
export const clashes=p=>!!(p.active||p.driver_life?.work?.shift||p.driver_life?.mallOps?.shift||p.driver_life?.hospital?.shift&&!p.driver_life.hospital.shift.paused);
export const tuition=(i,n,p)=>i===0?0:n*(p.balance<25000?1000:2000);
export const qualified=(p,i)=>!!p.driver_life?.academy?.certs?.[i]||p.driver_life?.work?.skills?.[venue(i)]>=2;
export const duration=c=>c.i===0?5:c.i<3?3+c.credits:6;
// Prompt, expected choice, alternatives. The server verifies the rotated answer.
const lessons=[
 [['Xe BM01 tới cổng A. Chọn tuyến đến trường.','Lên xe BM01','Xe đi kho','Xe về nhà'],
  ['Điểm danh lớp Mai 1 cùng cô Lan','Có mặt · Mai 1','Lớp Mai 2','Vắng mặt'],
  ['Nhóm An có 3 bạn, mỗi bạn cần 2 bút. Chia bao nhiêu bút?','6 bút','3 bút','5 bút'],
  ['Chuông ra chơi. Cả nhóm hẹn ở đâu ngoài trời?','Sân trường','Phòng máy','Kho'],
  ['CLB đọc sách sau giờ học cần mượn truyện.','Đến thư viện','Ra bãi xe','Vào bếp']],
 [['Đồ án cùng Linh · 12 khách, mỗi xe 6 chỗ.','2 xe','1 xe','4 xe'],
  ['Linh phụ trách vé. Bạn lập lịch tham quan trước khi tàu rời bến lúc 10h.','Kết thúc 9h30','Kết thúc 10h15','Kết thúc 11h'],
  ['Vé 5.000 ₫ mỗi người. Dự toán cho 12 khách.','60.000 ₫','50.000 ₫','12.000 ₫'],
  ['Kiểm tra tên đoàn trước khi nộp. Linh ghi 11 trong 12 khách.','Bổ sung 1 khách','Xóa danh sách','Giữ 11 khách'],
  ['Đính kèm phương án khi tàu hủy.','Đổi tuyến có xác nhận','Bỏ đoàn','Thu tiền hai lần']],
 [['Đồ án cùng Nam · Chở 6 kiện, mỗi xe 3 kiện.','Điều 2 xe','Điều 1 xe','Điều 5 xe'],
  ['Nam đặt giờ giao 9h, đi mất 30 phút.','Rời kho 8h30','Rời kho 9h','Rời kho 9h30'],
  ['Mỗi lượt xe 20.000 ₫. Tính giá hai lượt.','40.000 ₫','20.000 ₫','60.000 ₫'],
  ['Đối chiếu 6 kiện nhưng chỉ có 5 mã.','Tìm mã thiếu','Giao đủ trên giấy','Xóa phiếu'],
  ['Đính kèm phương án xe hỏng.','Điều xe thay thế','Bỏ chuyến không báo','Nhân đôi hóa đơn']]
];
const exams=[
 ['CLB đọc sách họp ở đâu?','Thư viện','Kho','Bến xe'],
 ['18 khách, mỗi xe 6 chỗ. Cần ít nhất bao nhiêu xe?','3 xe','2 xe','4 xe'],
 ['Đi 45 phút để tới lúc 9h. Khởi hành lúc nào?','8h15','8h45','9h'],
 ['Trước khi trả xe, đối chiếu thông tin nào?','Biển số trên phiếu','Màu áo khách','Số bàn'],
 ['Khách đặt 2 suất, bếp đã làm 1. Còn thiếu?','1 suất','2 suất','3 suất'],
 ['10 kiện, xuất 4. Còn lại?','6 kiện','4 kiện','14 kiện']
];
const teaching=[
 ['Chuẩn bị lớp đọc sách cho 3 nhóm','3 bộ truyện','1 bộ','0 bộ'],
 ['Giao bài có tiêu chí rõ ràng','Tóm tắt và nêu nhân vật','Tự chọn không hướng dẫn','Bỏ bài'],
 ['An đã nộp, Vy đang làm, Minh chưa bắt đầu. Ai cần hỗ trợ trước?','Minh','An','Vy'],
 ['An đạt cả 2 tiêu chí, mỗi mục 5 điểm.','10 điểm','5 điểm','0 điểm'],
 ['Chuẩn bị xưởng cho hai nhóm luân phiên','Chia hai trạm','Đóng xưởng','Bỏ thiết bị'],
 ['Giao bài kiểm kê theo phiếu','Đếm và đối chiếu mã','Chỉ ghi tên','Bỏ kiểm đếm'],
 ['Lan đã xong, Bình thiếu phiếu, An đang đếm. Ai cần phiếu?','Bình','Lan','An'],
 ['Lan đếm đúng 6 điểm, sai mã mất 4 điểm.','6 điểm','10 điểm','4 điểm']
];
export function assignment(c){
  const {i,step}=c;
  if(c.phase==='intern'&&step<3||c.phase==='exam'&&step>0){
    return tradeOrder({venue:venue(i),seed:c.phase==='intern'?1:0,done:c.phase==='intern'?1:0,step:c.phase==='intern'?step:step+2,errors:0});
  }
  if(c.phase==='study'&&i>=3){
    const order=tradeOrder({venue:venue(i),seed:0,done:+!!c.solo,step,errors:0});
    return {...order,hint:c.solo?null:order.options[order.answer]};
  }
  const row=c.phase==='teach'?teaching[i*4+step]:c.phase==='exam'?exams[i]:
    c.phase==='intern'?['Phiếu giao việc ghi '+courses[i][3]+'. Chọn đúng đơn vị xác nhận.',courses[i][3],'Chưa có chữ ký','Sai đơn vị']:lessons[i][step];
  const [prompt,right,...options]=row;
  const answer=(i+step+(c.tries||0))%3;
  options.splice(answer,0,right);
  return {prompt,options,answer};
}
export function academyAction(p,key,id,now=Date.now()){
  const life={...p.driver_life},a={...life.academy},c=a.course&&{...a.course};
  const fail=()=>{throw Error('Invalid academy action')};
  if(!id||!key)fail();
  const busy=clashes(p);
  let pay=0;
  if(!c){
    if(/^join:[0-5]:[12]:[01]$/.test(key)){
      const [,i,credits,later]=key.split(':').map(Number);
      if(credits===2&&![1,2].includes(i)||a.certs?.[i])fail();
      pay=-tuition(i,credits,p);
      a.student??=id;
      a.course={id,i,credits,fee:-pay,phase:'wait',step:0,at:now+later*60000,errors:0};
    }else if(/^teach:[01]$/.test(key)&&!busy){
      a.course={id,i:+key.at(-1),phase:'teach',step:0,start:now,errors:0};
    }else fail();
  }else{
    a.course=c;
    if(key==='drop'&&c.phase==='teach')delete a.course;
    else if(key==='pause'&&!c.paused&&!['teach','grade'].includes(c.phase))c.paused=true;
    else if(key==='resume'&&c.paused){delete c.paused;if(c.phase==='wait')c.at=now}
    else if(c.paused)fail();
    else if(c.phase==='wait'&&['now','later'].includes(key)){
      if(now>=c.at+90000)c.absent=(c.absent||0)+1;
      c.at=now+(key==='later'?60000:0);
    }else if(busy)fail();
    else if(key==='attend'&&c.phase==='wait'&&now>=c.at&&now<c.at+90000){
      c.phase='study';c.start=now;
    }else if(/^pick:[012]$/.test(key)&&['study','exam','intern','teach'].includes(c.phase)){
      if(c.phase==='intern'&&now>=c.closes||now<(c.retry||0)||now<(c.busUntil||0))fail();
      if(assignment(c).answer!==+key.at(-1)){
        c.errors++;
        if(c.phase==='exam'){c.tries=(c.tries||0)+1;c.retry=now+5000;c.step=0}
      }else if(c.phase==='intern'&&c.step<3||c.phase==='exam'&&c.step<2){
        c.step++;
      }else if(c.phase==='exam'){
        const v=venue(c.i),work=life.work??{};
        life.work={...work,skills:{...work.skills,[v]:Math.max(2,work.skills?.[v]||0)}};
        a.certs={...a.certs,[c.i]:{code:'BM-'+c.id,at:now,credits:c.credits,tries:1+(c.tries||0),errors:c.errors,absent:c.absent||0,site:c.site}};
        delete a.course;
      }else if(c.phase==='intern'){
        if(now<c.placed+5000)fail();
        c.phase='exam';c.step=0;c.score=Math.max(60,100-5*c.errors);pay=1500;
      }else if(c.phase==='study'&&c.i===0&&c.step===0){
        c.busUntil=now+5000;c.step=1;
      }else if(++c.step===(c.phase==='teach'?4:duration(c))){
        if(c.phase==='teach')c.phase='grade';
        else if(c.i>=3&&!c.solo){c.solo=true;c.step=0}
        else c.phase='submit';
      }
    }else if(c.phase==='grade'&&key==='grade'&&now>=c.start+10000){
      pay=2500;a.review={i:c.i,at:now,score:Math.max(60,100-c.errors*10)};delete a.course;
    }else if(c.phase==='submit'&&key==='submit'){
      c.phase='placement';c.step=0;
    }else if(['intern','placement'].includes(c.phase)&&/^place:[01]$/.test(key)){
      if(c.phase==='intern'&&now<c.closes)fail();
      c.site=+key.at(-1);c.placed=now;c.closes=now+(c.site?180000:30000);c.phase='intern';
    }else fail();
  }
  if(p.balance+pay<0)throw Error('Insufficient funds');
  return {...p,revision:p.revision+1,balance:p.balance+pay,driver_life:{...life,academy:a}};
}
