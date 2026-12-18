// A regular's permanent ID is their home stop, independent of XP and trip order.
export const residents=[
  ['Mai Anh','Dược sĩ','12 đường Hoa Sữa','Nhà thuốc vừa đổi ca, mình về nghỉ đây.'],
  ['Quang Minh','Kỹ thuật viên','24 phố Thành Công','Hôm nay xưởng vừa bàn giao chiếc xe cuối cùng.'],
  ['Thu Hà','Kế toán','8 đường Công Nghiệp','Mình vừa chốt xong sổ hàng tháng này.'],
  ['Bảo Nam','Điều độ cảng','16 phố Hải Đăng','Chuyến tàu sáng nay cập bến sớm đấy.'],
  ['Linh Chi','Kiến trúc sư','35 đường Đồi Thông','Mình đang vẽ một căn nhà có sân đầy nắng.'],
  ['Đức Anh','Đầu bếp','7 ngõ Vườn Cam','Bếp vừa thử món mới, lần sau ghé ăn nhé!'],
  ['Ngọc Lan','Giáo viên','19 phố Bình Minh','Lớp mình sắp đi tham quan nông trại.'],
  ['Hoàng Phúc','Nhiếp ảnh gia','42 đường Hồ Sen','Hoàng hôn bên hồ hôm nay đẹp lắm.']
].map(([name,role,address,story],id)=>({id,name,role,address,story,color:['#9c4269','#266388','#996117','#394779','#6a4295','#256658','#a73f35','#566735'][id]}));

export const regularBonus=120000;
export function contact(profile,id){
  const memory=profile.driver_life?.regulars?.[id];
  return {...residents[id],rides:0,trust:0,progress:0,...memory};
}
export function regulars(profile){
  return residents.map(r=>contact(profile,r.id)).filter(r=>r.rides)
    .sort((a,b)=>b.revision-a.revision);
}
export function directRoute(profile,id){
  const start=profile.station??1;
  return {start,end:start===id?(id+3)%8:id};
}
export function remember(profile,stars){
  const trip=profile.active,id=trip.npc??trip.end;
  const {rides,trust,progress,reply}=contact(profile,id);
  const qualified=trip.deal&&stars>=4;
  const count=progress+Number(!!qualified);
  const memory={rides:rides+1,trust:Math.min(5,trust+(stars===5?2:stars===4?1:0)),
    progress:count%3,reply:trip.reply??reply??null,stars,revision:profile.revision};
  return {regulars:{...profile.driver_life?.regulars,[id]:memory},paid:count===3};
}
