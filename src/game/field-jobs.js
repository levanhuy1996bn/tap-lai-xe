// Append only. IDs 8–15 are stored in work.shift and work.skills.
export const fieldJobs=[
  ['Lễ tân khách sạn','Khách sạn Hải Đăng','Khách sạn'],
  ['Buồng phòng','Khách sạn Hải Đăng','Khách sạn'],
  ['Hướng dẫn viên','Trung tâm du lịch Hải Minh','Du lịch'],
  ['Nhiếp ảnh gia du lịch','Studio Ánh Dương','Du lịch'],
  ['Thợ sửa xe','Gara trung tâm','Kỹ thuật'],
  ['Kỹ thuật viên điện nước','Chung cư An Bình','Kỹ thuật'],
  ['Nhân viên vệ sinh','Phố đi bộ Ánh Trăng','Môi trường'],
  ['Chăm sóc cảnh quan','Công viên Hoa Nắng','Môi trường']
];

function hotel(v,b){
  const room=b?'305':'202',other=b?'202':'305',guest=b?'Lan':'Minh',count=b?3:2;
  if(v===8)return {
    name:guest+' · '+count+' khách · '+(b?'2 đêm':'1 đêm'),
    detail:'202 đôi · 305 gia đình · 401 đang dọn. Chọn phòng nhỏ nhất đủ chỗ. Giá 400.000 ₫/đêm.',
    tasks:[
      ['Tìm hồ sơ đặt phòng',guest,b?'Minh':'Lan','Hà'],
      ['Xác nhận số khách',count,b?2:3,1],
      ['Xếp phòng','Phòng '+room,'Phòng '+other,'Phòng 401'],
      ['Tổng tiền phòng',b?'800.000 ₫':'400.000 ₫','600.000 ₫',b?'400.000 ₫':'800.000 ₫'],
      ['Cấp thẻ','Thẻ '+room,'Thẻ 401','Thẻ '+other],
      ['Ghi sổ bàn giao','Đã nhận phòng','Hủy đặt chỗ','Chờ dọn phòng']]
  };
  return {
    name:'Phòng '+room+' · Khách đã trả phòng',
    detail:'Chuẩn bị cho '+count+' khách, mỗi người một khăn. '+(b?'Thay vỏ gối bẩn.':'Thay ga bị ố.'),
    tasks:[
      ['Đối chiếu phiếu phòng','Phòng '+room,'Phòng 401','Phòng '+other],
      ['Thu gom trước khi dọn','Tách đồ vải bẩn','Trải ga mới','Bổ sung khăn'],
      ['Thay đồ vải theo phiếu',b?'Vỏ gối':'Ga giường','Rèm cửa',b?'Ga giường':'Vỏ gối'],
      ['Số khăn sạch cần đặt',count,4,b?2:3],
      ['Kiểm tra lần cuối','Kiểm đủ đồ và vệ sinh','Bỏ qua phòng tắm','Để lại xe đẩy'],
      ['Báo lễ tân','Sẵn sàng đón khách','Đang có khách','Khóa bảo trì']]
  };
}

function tour(b){
  const route=b?['Bến Hải Minh','Khách sạn Hải Đăng','Bãi biển']:['Quảng trường','Phố đi bộ','Chợ Hoa Nắng'];
  const n=b?12:8;
  return {
    name:'Đoàn '+n+' khách · '+(b?'Ven biển':'Nội đô'),
    detail:route.join(' → ')+'. Có '+(n-1)+' khách tại điểm hẹn, một khách đang tới.',
    tasks:[
      ['Tập trung tại đâu?',route[0],route[1],route[2]],
      ['Điểm danh đầu tuyến','Đợi khách cuối','Đi ngay','Kết thúc tour'],
      ['Đã đủ đoàn, dẫn tới',route[1],route[2],route[0]],
      ['Giới thiệu điểm đang dừng',b?'Dịch vụ lưu trú':'Không gian đi bộ','Bến xe',b?'Khu chợ':'Bãi biển'],
      ['Điểm cuối hành trình',route[2],route[0],route[1]],
      ['Xác nhận đủ đoàn',n+' khách',n-1+' khách',n+1+' khách']]
  };
}

export const frames=['Toàn cảnh 16:9','Cận cảnh 1:1','Khung dọc 4:5'];
export const shots=b=>b?[2,0]:[0,1];
function photographer(b){
  const [a,c]=shots(b),client=b?'Lan':'Minh';
  return {
    name:'Album của '+client,
    detail:frames[a]+' → '+frames[c]+'. Ảnh lấy từ góc nhìn trong game. Có thể đóng điện thoại để đổi góc.',
    tasks:[
      ['Chọn khách đặt chụp',client,b?'Minh':'Lan','Hà'],
      ['Số ảnh khách yêu cầu','2 ảnh','3 ảnh','1 ảnh'],
      ['Chụp ảnh đầu tiên',frames[a],frames[(a+1)%3],frames[(a+2)%3]],
      ['Chụp ảnh thứ hai',frames[c],frames[(c+1)%3],frames[(c+2)%3]],
      ['Duyệt bộ ảnh','Chọn cả hai','Chỉ ảnh đầu','Chỉ ảnh cuối'],
      ['Giao album','Giao cho '+client,'Giao cho '+(b?'Minh':'Lan'),'Hủy đơn']]
  };
}

// Each ticket pairs the reported issue with its inspection, tools and acceptance check.
const calls=[
  [
    ['Gạt mưa để lại vệt','Cao su bị rách','Gạt mưa','Thước đo lưỡi','Lưỡi đúng cỡ','Thay lưỡi gạt','Kính sạch vệt'],
    ['Lọc gió cabin bẩn','Lọc phủ bụi','Lọc cabin','Đèn kiểm tra','Lọc đúng mẫu','Thay lọc cabin','Luồng gió đều']
  ],[
    ['Đèn hành lang tắt','Bóng hỏng','Đèn hành lang','Bộ kiểm tra điện','Bóng đúng mẫu','Thay bóng','Đèn sáng ổn định'],
    ['Vòi rỉ nước','Gioăng mòn','Vòi nước','Mỏ lết','Gioăng mới','Thay gioăng','Không còn rò']
  ],[
    ['Lối đi có lá khô','Lá phủ lối','Lối đi','Chổi và hót rác','Bao lá cây','Quét gom lá','Lối đi thông thoáng'],
    ['Thùng tái chế đầy','Chai tràn miệng','Thùng tái chế','Kẹp gắp','Bao tái chế','Thu gom chai','Thùng còn chỗ']
  ],[
    ['Bồn hoa thiếu nước','Đất khô','Bồn hoa','Bình tưới','Nước tưới','Tưới gốc','Đất đủ ẩm'],
    ['Hàng rào cây mọc lấn','Cành chìa ra lối','Hàng rào cây','Kéo tỉa','Bao cành lá','Tỉa theo đường viền','Không còn cành lấn']
  ]
];
function maintenance(v,b){
  const rows=calls[v-12],job=rows[b],other=rows[1-b],alt=calls[(v-11)%4][b];
  const task=(prompt,i)=>[prompt,job[i],other[i],alt[i]];
  return {name:job[0],detail:'Phiếu dịch vụ · '+job[1]+'. '+(v===13?'Hệ thống đã được cô lập trong mô phỏng. ':'')+'Nghiệm thu khi đạt yêu cầu.',
    tasks:[task('Kiểm tra vị trí',2),task('Chọn dụng cụ',3),task('Chuẩn bị vật tư',4),
      task('Thực hiện công việc',5),task('Kết quả cần kiểm tra',6),
      ['Chốt phiếu','Nghiệm thu · '+job[6],'Báo sai hạng mục','Để chờ xử lý']]};
}

export function fieldOrder(v,b){
  if(v<=9)return hotel(v,b);
  if(v===10)return tour(b);
  if(v===11)return photographer(b);
  return maintenance(v,b);
}
