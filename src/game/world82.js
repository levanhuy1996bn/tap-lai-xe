export const regions82=['Đồng Nam','Bắc Thành','Hải Minh'];
export const distance82=(a,b)=>[[0,42,156],[42,0,138],[156,138,0]][a][b];
export function timetable(ms){
 const minute=Math.floor(ms/60000),second=Math.floor(ms/1000);
 return {open:minute%12<10,clerk:['Mai','An','Bình'][Math.floor(minute/4)%3],
  truck:90-second%90,boat:150-second%150,day:Math.floor(minute/12),hour:(minute%12)*2};
}
export function offers82(list,zone,price,range){
 return list.filter(x=>x.kind==='sale'&&['held','open'].includes(x.stage)&&
  (x.held||x.ours||((!price||x.price<=Number(price))&&distance82(zone,x.zone)<=Number(range))))
  .sort((a,b)=>Number(!!b.held)-Number(!!a.held)||a.price-b.price||distance82(zone,a.zone)-distance82(zone,b.zone));
}
