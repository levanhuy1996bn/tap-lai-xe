// Gregorian dates at midnight on the shifted Vietnamese civil clock.
export const DAY=86400000;
const weekday=d=>new Date(d).getUTCDay();
const sunday=d=>d+(7-weekday(d))%7*DAY;
export function easter(year){
  // Meeus/Jones/Butcher Gregorian computus.
  const a=year%19,b=Math.floor(year/100),c=year%100;
  const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3);
  const h=(19*a+b-Math.floor(b/4)-g+15)%30;
  const l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7;
  const m=Math.floor((a+11*h+22*l)/451);
  const n=h+l-7*m+114;
  return Date.UTC(year,Math.floor(n/31)-1,n%31+1);
}
const colors={white:'#fff2d6',purple:'#79458d',green:'#217055',red:'#ba2637',rose:'#d88492'};
export function calendar(day){
  const date=new Date(day),year=date.getUTCFullYear(),sun=weekday(day)===0;
  const at=(m,d)=>Date.UTC(year,m-1,d);
  const epiphany=sunday(at(1,2)),baptism=epiphany+(epiphany>=at(1,7)?1:7)*DAY;
  const advent=sunday(at(11,27)),nativity=at(12,25);
  const delta=(day-easter(year))/DAY;
  const cycle='ABC'[(year+Number(day>=advent)+2)%3];
  let season='Thường niên',color='green',week=0;
  if(day>=nativity||day<=baptism){season='Giáng sinh';color='white'}
  else if(day>=advent){season='Mùa Vọng';color='purple';week=1+Math.floor((day-advent)/(7*DAY))}
  else if(delta>=-46&&delta<0){season='Mùa Chay';color='purple';week=7+Math.floor(delta/7)}
  else if(delta>=0&&delta<=49){season='Phục sinh';color='white';week=1+Math.floor(delta/7)}
  else week=delta<0?2+Math.floor((day-sunday(baptism+DAY))/(7*DAY)):35-Math.ceil((advent-day)/(7*DAY));
  const make=(title,tone=color,kind='mass')=>({day,title,season,cycle,sun,week,kind,color:colors[tone],tone});
  if(delta===-7)return make('Chúa nhật Lễ Lá','red');
  if(delta===-3)return make('Thứ Năm Tuần Thánh · Tiệc Ly','white','supper');
  if(delta===-2)return make('Thứ Sáu Tuần Thánh · Tưởng niệm Cuộc Thương Khó','red','passion');
  if(delta===-1)return make('Thứ Bảy Tuần Thánh','purple','vigil');
  if(delta===0)return make('Chúa nhật Phục sinh');
  if(delta===7)return make('Chúa nhật II Phục sinh · Lòng Chúa Thương Xót');
  if(delta===42)return make('Chúa Thăng Thiên');
  if(delta===49)return make('Chúa Thánh Thần Hiện Xuống','red');
  if(delta===56)return make('Chúa Ba Ngôi','white');
  if(delta===63)return make('Mình và Máu Thánh Chúa Kitô','white');
  if(delta===68)return make('Thánh Tâm Chúa Giêsu','white');
  if(day===advent-7*DAY)return make('Chúa Kitô Vua','white');
  if(day===advent-14*DAY)return make('Kính trọng thể Các Thánh Tử Đạo Việt Nam','red');
  if(day===at(1,1))return make('Đức Maria, Mẹ Thiên Chúa');
  if(day===epiphany)return make('Chúa Hiển Linh');
  if(day===baptism)return make('Chúa Giêsu chịu phép rửa');
  if(day===nativity)return make('Chúa Giáng sinh');
  if(day===(weekday(nativity)===0?at(12,30):sunday(nativity+DAY)))return make('Thánh Gia');
  if(year===2026&&day>=at(2,17)&&day<=at(2,19))return make(['Mồng Một Tết · Cầu bình an','Mồng Hai Tết · Kính nhớ tổ tiên','Mồng Ba Tết · Thánh hóa công việc'][date.getUTCDate()-17],'white');
  if(delta===(year===2026?-44:-46))return make('Lễ Tro','purple');
  if(delta>=-6&&delta<0)return make(['Thứ Hai','Thứ Ba','Thứ Tư'][delta+6]+' Tuần Thánh');
  if(delta>0&&delta<7)return make('Tuần Bát nhật Phục sinh');
  const transfer=(m,d)=>{
    const feast=at(m,d),offset=(feast-easter(year))/DAY;
    if(m===3&&offset>=-7&&offset<=7)return feast-offset*DAY+(d===19?-8:8)*DAY;
    return feast+(weekday(feast)===0?DAY:0);
  };
  if(day===transfer(3,19))return make('Thánh Giuse','white');
  if(day===transfer(3,25))return make('Truyền tin','white');
  if(day===transfer(12,8))return make('Đức Mẹ Vô Nhiễm Nguyên Tội','white');
  const fixed=[
    [2,2,'Dâng Chúa Giêsu trong đền thánh'],[6,24,'Sinh nhật thánh Gioan Tẩy Giả'],
    [6,29,'Thánh Phêrô và Phaolô','red'],[8,6,'Chúa Hiển Dung'],[8,15,'Đức Mẹ Hồn Xác Lên Trời'],
    [9,14,'Suy tôn Thánh Giá','red'],[11,1,'Các Thánh Nam Nữ'],[11,2,'Cầu cho các tín hữu đã qua đời','purple'],
    [11,9,'Cung hiến thánh đường Latêranô'],[11,24,'Các Thánh Tử Đạo Việt Nam','red'],
    [12,26,'Thánh Stêphanô','red'],[12,27,'Thánh Gioan Tông đồ'],[12,28,'Các Thánh Anh Hài','red']
  ];
  const feast=fixed.find(([m,d])=>day===at(m,d));
  if(feast)return make(feast[2],feast[3]??'white');
  const rose=sun&&(season==='Mùa Vọng'&&week===3||season==='Mùa Chay'&&week===4);
  const label=sun?'Chúa nhật':['','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][weekday(day)]+(week?' tuần':'');
  return make(label+(week?' '+week:'')+' '+season,rose?'rose':color);
}
