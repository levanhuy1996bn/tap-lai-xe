// Short original paraphrases for the simulation, not a daily lectionary.
const texts={
  advent:[
    ['Is 40','Hãy dọn một con đường cho Chúa, hãy san bằng những lối quanh co.'],
    ['Tv 25','Lạy Chúa, xin chỉ cho con đường đi và dạy con bước theo Ngài.'],
    ['Mc 13','Hãy tỉnh thức, vì anh em không biết lúc nào chủ nhà sẽ về.']],
  lent:[
    ['Ge 2','Hãy trở về với Ta bằng cả tấm lòng, với chay tịnh và nước mắt.'],
    ['Tv 51','Lạy Chúa, xin đổi mới tâm hồn con và cho con một trái tim trong sạch.'],
    ['Mt 6','Khi làm việc lành, đừng tìm cách để người khác trông thấy.']],
  easter:[
    ['Cv 10','Thiên Chúa đã cho Đức Giê-su sống lại và hiện ra với các chứng nhân.'],
    ['Tv 118','Hôm nay là ngày Chúa đã làm nên, chúng ta hãy vui mừng.'],
    ['Ga 20','Bà Ma-ri-a đi báo tin cho các môn đệ rằng bà đã gặp Chúa.']],
  ordinary:[
    ['Is 58','Hãy chia bánh cho người đói và đón người không nhà vào nhà mình.'],
    ['Tv 23','Chúa chăm sóc tôi như người mục tử dẫn đàn chiên tới đồng cỏ xanh.'],
    ['Mc 12','Hãy yêu mến Thiên Chúa hết lòng và yêu người thân cận như chính mình.']],
  passion:[
    ['Is 53','Người đã mang lấy những đau khổ và gánh lấy bệnh tật của chúng ta.'],
    ['Tv 31','Lạy Cha, con xin trao phó tâm hồn con trong tay Cha.'],
    ['Ga 19','Đức Giê-su nói rằng mọi sự đã hoàn tất, rồi Người gục đầu xuống.']],
  supper:[
    ['Xh 12','Dân Ít-ra-en cùng nhau chuẩn bị bữa ăn lễ Vượt Qua.'],
    ['Tv 116','Con lấy gì đáp lại những ơn lành Chúa đã ban cho con?'],
    ['Ga 13','Thầy đã rửa chân cho anh em, anh em cũng hãy phục vụ nhau.']],
  pentecost:[
    ['Cv 2','Các môn đệ được đầy tràn Thánh Thần và bắt đầu nói nhiều thứ tiếng.'],
    ['Tv 104','Lạy Chúa, xin gửi Thần Khí đến đổi mới mặt đất này.'],
    ['Ga 20','Đức Giê-su chúc bình an và ban Thánh Thần cho các môn đệ.']]
};
export const selections=Object.fromEntries(Object.entries(texts).map(([key,lines])=>[key,
  lines.map(([ref,line],i)=>({title:['Bài đọc','Đáp ca','Tin Mừng'][i]+' · '+ref,
    line,start:24+7*i,file:'reading-'+key+'-'+i}))]));
export function selection(clock){
  if(clock.kind==='passion'||clock.kind==='supper')return selections[clock.kind];
  if(clock.title.includes('Hiện Xuống'))return selections.pentecost;
  const season=clock.celebration.season;
  if(season==='Giáng sinh')return null;
  return selections[{'Mùa Vọng':'advent','Mùa Chay':'lent','Phục sinh':'easter'}[season]??'ordinary'];
}
