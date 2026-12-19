import {supplies} from './game/supplies.js';
import {furnishings,expansionFee,capacity,designs,housingScale} from './game/homes.js';
import {market,money} from './game/career.js';
import {parts,upgradeOffer} from './game/garage.js';
import React,{useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas} from '@react-three/fiber';
import {WalkerModel} from './dat-people.jsx';

export function offerDetail(action,key,p){
  const [home,item]=String(key).split(':');
  const shop=market(p);
  switch(action){
    case 'buy':return shop.fleet.find(v=>v.id===key)?.label+' · '+money(shop.prices[key]);
    case 'supply':return supplies[key].label+' · '+money(supplies[key].price);
    case 'furnish':return furnishings[item][0]+' · '+money(furnishings[item][1]);
    case 'expand':return (capacity(p,home)+3)+' chỗ · '+money(expansionFee(p,home));
    case 'build':return designs[item].name+' · '+money(designs[item].cost*housingScale(p))+' · Chỉ được chọn mẫu một lần.';
    case 'house':
    case 'plot':return shop.homes[home].label+' · '+money(shop.homes[home].land??shop.homes[home].price);
    case 'upgrade':return parts[key].label+' · '+money(upgradeOffer(p,key).price);
  }
}
const sellers={
  ferry:['Lan · Bến phà','Bạn muốn lấy vé chuyến phà này chứ?'],
  service:['An · Kỹ thuật viên','Bạn muốn thực hiện dịch vụ đã chọn chứ?'],
  fuel:['An · Trạm năng lượng','Xác nhận thanh toán theo đồng hồ tại trạm?'],
  buy:['Minh · Tư vấn xe','Tôi sẽ giao chìa khóa tại đây. Xe cũ được giữ trong bộ sưu tập.'],
  market_buy:['Minh · Môi giới xe','Tôi sẽ làm thủ tục sang tên xe.'],
  auction_bid:['Minh · Đấu giá','Bạn muốn đặt giá cho chiếc xe này?'],
  auction_fix:['An · Kỹ thuật viên','Tôi sẽ phục chế chiếc xe này.'],
  supply:['Lan · Cửa hàng','Bạn muốn lấy món này chứ?'],
  house:['Mai · Nhà đất','Bạn muốn nhận căn nhà này chứ?'],
  plot:['Mai · Nhà đất','Bạn muốn nhận lô đất này chứ?'],
  build:['Nam · Xây dựng','Bạn muốn khởi công theo thiết kế này chứ?'],
  furnish:['Mai · Nội thất','Tôi sẽ giao đồ đến tận nhà.'],
  expand:['Nam · Xây dựng','Bạn muốn mở rộng gara thêm ba chỗ chứ?'],
  upgrade:['An · Kỹ thuật viên','Bạn muốn lắp nâng cấp này chứ?'],
  branch:['Lan · Đối tác','Bạn muốn mở chi nhánh tại đây chứ?'],
  invest:['Lan · Đối tác','Bạn muốn đầu tư vào cơ sở này chứ?'],
  insure:['Minh · Bảo hiểm','Bạn muốn mua bảo hiểm cho xe chứ?'],
  plate:['An · Đăng ký xe','Bạn muốn đăng ký biển số này chứ?']
};
export function merchant(action,key,p){
  if(action==='furnish'){
    const [home,item]=key.split(':');
    if(p.estate?.rooms?.[home]?.[item]!=null||item==='bed')return;
  }
  return sellers[action];
}
function Counter({seller,detail,finish}){
  const pose=useRef({waveUntil:performance.now()+1250});
  const [signing,sign]=useState(false);
  return <>
    <div><Canvas dpr={1} camera={{position:[0,1.32,1.65],rotation:[0,0,0],fov:36}}>
      <ambientLight intensity={1.65}/><directionalLight position={[3,4,5]} intensity={2.4}/>
      <group rotation-y={Math.PI}><WalkerModel index={2} color="#337d84" state={()=>pose.current}/></group>
    </Canvas></div>
    <h2>{seller[0]}</h2><p>{seller[1]}</p>{detail&&<p>{detail}</p>}
    <footer><button disabled={signing} onClick={()=>finish(false)}>Để sau</button>
      <button disabled={signing} onClick={()=>{
        pose.current={shaking:true};sign(true);setTimeout(()=>finish(true),800);
      }}>{signing?'Đang xác nhận…':'Đồng ý'}</button></footer>
  </>;
}
export function meet(seller,detail){
  return new Promise(resolve=>{
    const el=document.createElement('dialog');
    el.className='trade-dialog';
    el.setAttribute('aria-label',seller[0]);
    document.body.append(el);
    const root=createRoot(el);
    el.onclose=()=>{root.unmount();el.remove();resolve(el.returnValue==='yes')};
    root.render(<Counter seller={seller} detail={detail} finish={ok=>el.close(ok?'yes':'no')}/>);
    el.showModal();
  });
}
