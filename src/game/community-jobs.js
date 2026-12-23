import {crops} from './agriculture.js';

// Stable venue ids 16–23. Each stock slot counts whole lots.
export const communityJobs=[
  ['Làm vườn',crops.citrus.sites[0].label+' Đồng Nam','Nông nghiệp'],
  ['Chăn nuôi','Trang trại Đồng Nam','Nông nghiệp'],
  ['Đánh cá','Bến cá Hải Minh','Thủy sản'],
  ['Bán nông sản',crops.citrus.sites[1].label,'Phân phối'],
  ['Nhân viên thư viện','Thư viện Ánh Dương','Giáo dục'],
  ['Trợ giảng','Trường Tiểu học Ban Mai','Giáo dục'],
  ['Lễ tân bệnh viện','Bệnh viện Hòa An','Dịch vụ công'],
  ['Nhân viên văn phòng','Văn phòng An Bình','Hành chính']
];
export const goods=['Cam sành','Trứng gà','Cá tươi'];
export const buyers=['Nhà hàng Bếp Phố','Siêu thị Hoa Nắng'];
export const stockAt=(work,i)=>work.stock?.[i]??0;
export function localLot(work,venue){
  const start=venue===5?3:venue===2?6:null;
  return start==null?undefined:[start,start+1,start+2].find(i=>stockAt(work,i)>0);
}
export function moveLots(work,s){
  const stock={...work.stock};
  const add=(i,n)=>{
    stock[i]=(stock[i]??0)+n;
    if(stock[i]<0)throw Error('Insufficient produce');
  };
  if(s.venue>=16&&s.venue<=18)add(s.venue-16,s.mode+1);
  else if(s.venue===19){
    add(s.product,-1-s.mode);
    add(3+3*s.buyer+s.product,s.mode+1);
  }else if(s.lot!=null)add(s.lot,-1);
  else return;
  work.stock=stock;
}

function farm(v,b){
  const n=b?4:3;
  const count=['Tổng số đơn vị',n*2,n,n*2+1];
  if(v===16)return {
    name:'Cam sành · Lô '+(b?'B':'A'),
    detail:'Đồng Nam · '+(b?'Đất đủ ẩm':'Đất khô')+'. Hai cây, mỗi cây có '+n+' quả chín.',
    tasks:[
      ['Kiểm tra luống',b?'Đủ ẩm':'Khô','Ngập úng',b?'Khô':'Đủ ẩm'],
      ['Chăm gốc',b?'Tạm ngừng tưới':'Tưới gốc','Nhổ cây',b?'Tưới gốc':'Tạm ngừng tưới'],
      ['Chọn quả thu hoạch','Quả chín','Quả non','Quả dập'],
      ['Dụng cụ hái','Kéo hái quả','Cào đất','Bình tưới'],count,
      ['Nhập một lô','Sọt cam Đồng Nam','Khay trứng','Thùng cá']]
  };
  if(v===17)return {
    name:'Đàn gà · Chuồng '+(b?'Tây':'Đông'),
    detail:'Máng '+(b?'nước':'thức ăn')+' trống. Có 2 ổ, mỗi ổ '+n+' trứng nguyên vẹn.',
    tasks:[
      ['Kiểm tra máng thiếu',b?'Nước':'Thức ăn','Cả hai',b?'Thức ăn':'Nước'],
      ['Bổ sung',b?'Nước sạch':'Thức ăn cho gà','Cát',b?'Thức ăn cho gà':'Nước sạch'],
      ['Chăm chuồng','Thay lớp lót bẩn','Đóng kín chuồng','Bỏ qua'],
      ['Thu trứng','Chọn trứng nguyên vẹn','Trộn trứng vỡ','Đổ chung với cám'],count,
      ['Nhập một lô','Khay trứng Đồng Nam','Sọt cam','Thùng cá']]
  };
  return {
    name:'Chuyến cá · '+(b?'Bãi Đông':'Bãi Tây'),
    detail:'Bến cá Hải Minh · Dùng '+(b?'cần câu':'lưới')+'. Hai mẻ, mỗi mẻ có '+n+' cá đủ cỡ và một cá nhỏ.',
    tasks:[
      ['Chọn ngư cụ',b?'Cần câu':'Lưới','Sọt cam',b?'Lưới':'Cần câu'],
      ['Thả ngư cụ',b?'Bãi Đông':'Bãi Tây','Luồng tàu',b?'Bãi Tây':'Bãi Đông'],
      ['Thu mẻ',b?'Kéo cần':'Kéo lưới','Bỏ ngư cụ',b?'Kéo lưới':'Kéo cần'],
      ['Phân loại','Thả cá nhỏ','Giữ tất cả','Bỏ cá đủ cỡ'],
      ['Số cá giữ lại',n*2,n*2+2,n],['Nhập một lô','Thùng cá ướp lạnh','Khay trứng','Sọt cam']]
  };
}

function sale({product:i,buyer:j},b){
  const place=buyers[j],origin=communityJobs[i][1],price=[60,40,90][i]+b*5;
  const pack=['Sọt cam','Khay trứng','Thùng lạnh'];
  return {
    name:goods[i]+' → '+place,
    detail:origin+' · Giá lô '+price+'.000 ₫. Khách đưa 100.000 ₫. Tiền bán thuộc cơ sở.',
    tasks:[
      ['Đối chiếu nơi xuất',origin,communityJobs[(i+1)%3][1],communityJobs[(i+2)%3][1]],
      ['Chọn mặt hàng',goods[i],goods[(i+1)%3],goods[(i+2)%3]],
      ['Đóng gói',pack[i],pack[(i+1)%3],pack[(i+2)%3]],
      ['Điểm nhận',place,buyers[1-j],'Kho công nghiệp'],
      ['Tiền trả lại',(100-price)+'.000 ₫',(105-price)+'.000 ₫',(110-price)+'.000 ₫'],
      ['Chốt phiếu giao','Ký nhận · '+place,'Hủy phiếu','Hoàn kho']]
  };
}

// Fictional visitors and appointments, with no personal or medical records.
const desks=[
  [
    ['An','TV12','Mượn truyện','Văn học','Kệ A','Quầy mượn'],
    ['Vy','TV25','Tra cứu bản đồ','Địa lý','Kệ B','Phòng đọc']
  ],[
    ['Cô Mai','LH31','Lớp vẽ','Mỹ thuật','Phòng 2','Bàn dụng cụ'],
    ['Thầy Nam','LH42','Lớp đàn','Âm nhạc','Phòng 3','Bàn nhạc cụ']
  ],[
    ['Hà','HA18','Nhận giấy hẹn','Hành chính','Sảnh A','Quầy 1'],
    ['Bình','HA27','Đăng ký thăm','Khách thăm','Sảnh B','Quầy 2']
  ],[
    ['Anh Sơn','VP15','Họp dự án','Lịch họp','Tầng 2','Phòng Hoa Sen'],
    ['Chị Lan','VP26','Giao công văn','Văn thư','Tầng 1','Bàn tiếp nhận']
  ]
];
function desk(v,b){
  const rows=desks[v-20],r=rows[b],alt=rows[1-b],other=desks[(v-19)%4][b];
  const task=(label,i)=>[label,r[i],alt[i],other[i]];
  const hour=b?14:9;
  return {
    name:r[0]+' · '+r[1],
    detail:'“Tôi đến để '+r[2].toLowerCase()+'.” '+r[3]+' · '+r[4]+' → '+r[5]+'. Lịch '+hour+'h00 đã kín. Chọn giờ trống sớm nhất sau đó.',
    tasks:[task('Đón đúng khách',0),task('Tìm mã phiếu hư cấu',1),task('Phân loại hồ sơ',3),
      ['Xếp lịch',hour+'h30',hour+'h00',hour+1+'h00'],task('Hướng dẫn đến',4),task('Bàn giao tại',5)]
  };
}
export function communityOrder(s,b){
  if(s.venue<19)return farm(s.venue,b);
  return s.venue===19?sale(s,b):desk(s.venue,b);
}
