import {datHour} from '../dat-clock.js';

export const marketStalls=[
  ['Bếp than','#aa3728',[['skewer','Xiên nướng',15000],['corn','Bắp nướng',12000]]],
  ['Bánh phố','#195d59',[['pancake','Bánh tráng nướng',18000],['cake','Bánh bò',10000]]],
  ['Chè đêm','#794161',[['lotusseed','Chè hạt sen',20000],['sugarcane','Nước mía',12000]]],
  ['Quà Hồ Sen','#234477',[['bunny','Thỏ Sen bông',35000],['lantern','Đèn lồng',25000],['postcard','Bưu thiếp Vịnh Ngọc',8000]]]
].map(([name,color,items],i)=>({name,color,items,x:-502+i*11,z:619.5,market:true,gift:i===3}));
export const keepsakes=marketStalls.at(-1).items;
export function marketOpen(car){
  const h=datHour(car);
  return h>=18||h<5;
}
export function hasKeepsake(profile,id){
  return !!profile.driver_life?.souvenirs?.[id];
}
