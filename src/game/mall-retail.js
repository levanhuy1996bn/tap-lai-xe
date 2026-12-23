import {mallIndex} from './mall-ops.js';
import {layout} from './homes.js';

export const departments=['Thời trang','Điện máy','Nội thất','Nhà sách','Ẩm thực','Rạp phim','Trò chơi'];
export const catalog=[
  ['coral','Áo san hô',3500,0,'#cc4152'],['jade','Áo ngọc bích',4000,0,'#008c89'],
  ['radio','Radio bỏ túi',5000,1],['timer','Đồng hồ bấm giờ',3000,1],
  ['plant','Cây cảnh',15000,2],['lamp','Đèn đọc sách',25000,2],
  ['bay','Vịnh lúc bình minh',1500,3],['street','Phố sau mưa',2000,3],
  ['rice','Cơm gà',2500,4],['noodle','Mì trộn',2000,4],
  ['film','Chuyến tàu hoàng hôn',3000,5],['play','Bắt sao',1000,6]
].map(([id,name,price,dept,color])=>({id,name,price,dept,color}));
export const product=id=>catalog.find(i=>i.id===id);
export const alternative=item=>catalog.find(i=>i.dept===item.dept&&i.id!==item.id);
export const wornColor=p=>product(p?.driver_life?.mall?.wear)?.color;
export const mallOrders=p=>p?.driver_life?.mall?.orders??{};
export const atMall=(p,point)=>mallIndex(p,point)>=0;
export function retailAction(p,key,car,now=Date.now()){
  const invalid=()=>{throw Error('Invalid mall order')};
  const [op,id]=String(key).split(':');
  const item=product(id);
  if(!item||key!==op+':'+id||p.active)invalid();
  const mall={...p.driver_life?.mall},orders={...mall.orders},order=orders[id];
  const next={...p,revision:p.revision+1,driver_life:{...p.driver_life,mall}};
  mall.orders=orders;
  if(op!=='install'&&!atMall(p,car?.onFoot))invalid();
  const {price,dept}=item;
  if(op==='buy'&&!order){
    next.balance-=price;
    if(dept===4)next.driver_life.meal=Math.max(now,p.driver_life?.meal??0)+600000;
    else if(dept===2){
      if(!p.homes.includes(p.home)||layout(p,p.home)[id]!=null)invalid();
      orders[id]={state:'sealed',home:p.home};
    }else orders[id]={state:'sealed'};
  }else if(order?.state==='sealed'&&dept<4&&(op==='refund'||op==='swap')){
    delete orders[id];
    next.balance+=price;
    if(op==='swap'){
      const alt=alternative(item);
      if(orders[alt.id]||(dept===2&&layout(p,order.home)[alt.id]!=null))invalid();
      next.balance-=alt.price;
      orders[alt.id]=order;
    }
  }else if(op==='install'&&dept===2&&order?.state==='sealed'){
    const home=order.home,room=layout(p,home);
    const cell=Array.from({length:12},(_,i)=>i).find(i=>!Object.values(room).includes(i));
    if(!p.homes.includes(home)||p.estate?.leases?.[home]||room[id]!=null||cell==null)invalid();
    next.estate={...p.estate,rooms:{...p.estate?.rooms,[home]:{...room,[id]:cell}}};
    delete orders[id];
  }else if(op==='use'&&order&&dept!==2&&dept!==4){
    if(dept>=5)delete orders[id];
    else orders[id]={state:'used'};
    if(dept===0)mall.wear=mall.wear===id?null:id;
  }else invalid();
  if(next.balance<0)invalid();
  return next;
}
