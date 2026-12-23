import {roadOffset} from './church-grounds.js';
import {parishPlan} from './parish-plan.js';
export const shopX=-64,shopZ=17;
export const shops={
  'anh-sao':['Ánh Sao','An','#203866','#ffc866','star'],
  'an-binh':['Hiên Bình An','Hạnh','#953f30','#ffd298','tile'],
  'thien-an':['Mây Trắng','Vy','#306775','#a6e4ee','wave'],
  'duc-ba':['Hoa Hồng','Mai','#852c49','#ffbfc2','rose'],
  'thanh-giuse':['Xưởng Mộc','Minh','#684334','#e7b580','timber'],
  fatima:['Ô Liu','Linh','#376451','#e1dda0','dome'],
  'la-vang':['Sen Hồng','Lan','#993f26','#ffbca5','lotus'],
  'man-coi':['Chuỗi Ngọc','Thu','#593864','#f5bcdf','beads'],
  'thanh-phero':['Bến Đá','Phúc','#45606b','#ffe2ae','portico'],
  'kito-vua':['Hoàng Kim','Bảo','#4c2840','#ffca52','crown'],
  'nam-dinh':['Thành Nam','Linh','#354859','#f6deaa','star']
};
export const goods=[
  {id:'candle',name:'Nến thơm',price:5000,x:-4.5,z:2},
  {id:'cross',name:'Thánh giá gỗ',price:12000,x:-4.5,z:-1.7},
  {id:'rosary',name:'Tràng hạt',price:15000,x:4.5,z:2},
  {id:'frame',name:'Tranh giáo xứ',price:18000,x:4.5,z:-1.7}
];
export const shopBlocks=[[0,-5.18,.62,.62],[0,-6,12,.24],[0,-4.3,4.5,.94,true],
  ...[-1,1].flatMap(s=>[[s*6,0,.24,12],[s*3.85,6,4.3,.24]]),
  ...goods.map(g=>[g.x,g.z,1,2.8])];
export function giftShopAt(p,route){
  if(!p||p.bike)return;
  return route.churches?.find(c=>Math.abs(p.x-c.x-shopX)<6&&Math.abs(p.z-c.z-shopZ)<6.8);
}
export function shopTarget(p,site){
  const x=p.x-site.x-shopX,z=p.z-site.z-shopZ;
  if(Math.abs(x)<=2.25&&z>=-3.83&&z<=-2.15)return 'counter';
  return goods.find(g=>Math.abs(x)<4&&Math.abs(x-g.x)<2.25&&Math.abs(z-g.z)<1.6);
}
export function buyGift(profile,key,p){
  const site=giftShopAt(p,{churches:parishPlan.map(c=>({...c,z:c.roadZ-roadOffset}))});
  const item=goods.find(g=>key===site?.id+':'+g.id);
  const life=profile.driver_life??{},gifts=life.gifts??{};
  if(!site||shopTarget(p,site)!=='counter'||!item||gifts[key]||profile.balance<item.price)throw Error('Invalid gift purchase');
  return {...profile,balance:profile.balance-item.price,revision:profile.revision+1,
    driver_life:{...life,gifts:{...gifts,[key]:true}}};
}
