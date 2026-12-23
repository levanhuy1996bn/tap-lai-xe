import {accessJunction,path,locationOnPath} from '../exam-layout.js';
import {rectangleFootprint} from '../driving.js';
import {datPavementIndex} from '../dat-streets.js';
import {mill} from './factory.js';
export const sheds=[
 [1637,524,14,13,'KHO LÚA'],[1656,524,21,13,'XAY XÁT'],[1676,524,14,13,'KHO GẠO'],
 [1623,547,6,4,'BẢO VỆ'],[1677,550,11,7,'XUẤT HÀNG']
];
// x, z, frontage, depth, name, height, facade direction
export const campus=[
 [1652,473,42,36,'ĐỒNG NAM GROUP',42,1],
 [1650,502,24,10,'ĐÓN KHÁCH',5,1],
 [1739,504,34,32,'01 · TIẾP NHẬN',13,1],
 [1781,504,38,32,'02 · SẤY LÚA',18,1],
 [1826,504,40,32,'03 · XAY XÁT',23,1],
 [1870,504,36,32,'04 · KIỂM PHẨM',12,1],
 [1740,574,36,32,'05 · ĐÓNG GÓI',15,-1],
 [1783,574,38,32,'KHO THÀNH PHẨM',16,-1],
 [1828,574,38,32,'KHO CÁCH LY',13,-1],
 [1870,574,34,32,'06 · BẢO TRÌ',12,-1],
 [1650,615,40,20,'NHÀ ĂN',7,-1],
 [1692,613,24,16,'ĐIỀU ĐỘ',9,-1],
 [1740,446,46,20,'KHO NGUYÊN LIỆU',12,1],
 [1880,446,38,20,'TRẠM ĐIỆN',9,1],
 [1840,446,28,20,'XỬ LÝ NƯỚC',6,1],
];
export const containers=Array.from({length:10},(_,i)=>[1730+i*17,612,14,5,'Container']);
export const silos=Array.from({length:5},(_,i)=>[1775+i*10,446,8,8,'Silo']);
export const queue=[1646.5,1655.5,1664.5];
export const ring=[[1706,540],[1914,540],[1914,470],[1706,470],[1706,540],[1730,540]];
export const parkBounds={minX:1618,maxX:1940,minZ:426,maxZ:636};
export const gates={staff:{x:1630,z:586},visitor:{x:1625,z:502},dock:{x:1783,z:546},dispatch:{x:1692,z:590}};
export function installMill(world,width){
 world.mill={...mill,shop:{x:1623,z:670}};
 world.branchRails=world.branchRails.filter(o=>!(o.x>1610&&o.x<1618&&Math.abs(o.z-670)<4));
 const roads=[
  [[accessJunction(world,1612,540),[1706,540]],9],
  [ring.slice(0,-1),13],
  [[accessJunction(world,1612,586),[1706,586],[1706,540]],9],
  [[accessJunction(world,1612,502),[1625,502],[1625,540]],5],
  [[[1704,584],[1706,599],[1914,599],[1914,540]],10],
  [[[1914,540],[1930,540],[1930,455],[1914,455],[1910,475]],8]
 ].reduce((roads,[points,width],i)=>{
   if(i===4||i===5){
     const end=i===4?0:points.length-1;
     points[end]=accessJunction({main:roads[i===4?2:1],sideRoads:[]},...points[end]);
   }
   roads.push({...path('dat-branch',null,points,{radius:i===1?18:8}),width,kind:'connector',district:true});
   return roads;
 },[]);
 world.sideRoads.push(...roads);
 world.branchRails=world.branchRails.filter(o=>o.x>1620||o.x<1608||!roads.some(r=>locationOnPath(r,o).distance<6));
 world.pavement=datPavementIndex(world,width);
 for(const [x,z,w,d,name] of [...sheds,...campus,...containers,...silos,[1623,670,6,10,'Quầy gạo Đồng Nam'],...queue.map(x=>[x,549,2.1,4.4,'Xe chờ cân']),[1636,563,11.3,2,'Xe máy'],[1620,581,.65,.65,'Cổng ca'],[1620,591,.65,.65,'Cổng ca'],[1781,457,.6,.6,'Trụ ống'],[1781,482,.6,.6,'Trụ ống'],[1620,535,1,1,'Cổng'],[1620,545,1,1,'Cổng']])
  world.objects.push({kind:'district',name,x,z,angle:0,footprint:rectangleFootprint(x,z,0,w,d)});
}

// Locations belong to the current map. Never put world coordinates into the ledger.
export function millPosts(route){
 return {
  scale:['Cầu cân',mill.stop],dryer:['Sấy lúa',{x:1781,z:540}],
  line:['Xay xát',{x:1826,z:540}],lab:['Kiểm phẩm',{x:1870,z:540}],
  pack:['Đóng gói',{x:1740,z:540}],repair:['Bảo trì',{x:1870,z:599}],
  stock:['Kho thành phẩm',gates.dock],hold:['Cách ly',{x:1828,z:599}],
  dock:['Điều độ',gates.dispatch],rail:['Ga liên vùng',route.railway?.[1]?.stop],
  port:['Bãi cảng',route.containerYard?.stop],shop:['Quầy Đồng Nam',{x:1614,z:670}]
 };
}
export function millPost(b,op,i){
 if(!b)return null;
 if(['service','schedule','fix'].includes(op)||b.fault)return 'repair';
 if(op==='transfer'||op==='book'&&i===1)return 'rail';
 if(op==='book'&&i===0&&b.route?.length)return 'rail';
 if(op==='book'&&i===2)return 'port';
 if(b.step===1)return b.duration?'line':'dryer';
 if(b.step===2)return b.sample==='hold'?'hold':b.sample==='pass'?'pack':'lab';
 if(b.step===4&&b.route?.length)return b.slot&&b.mode===2?'port':'rail';
 if(b.step===5)return b.mode===2?'port':'shop';
 return ['scale',null,null,'stock','dock',null,null][b.step];
}
