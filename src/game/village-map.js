import {accessJunction,path,locationOnPath} from '../exam-layout.js';
import {rectangleFootprint} from '../driving.js';
import {datPavementIndex} from '../dat-streets.js';
import {village} from './village.js';

export const grove=[[1622,370],[1640,371],[1621,406],[1641,406],[1651,367],[1657,362],[1679,373],[1679,383],[1679,401],[1673,410],[1663,410],[1653,410]];
export const cottages=[
 [1631,368,12,7,'Đình Đồng Nam'],[1624,402,7,6,'Nhà dân'],[1635,402,8,6,'Kho lạnh'],
 [1660,373,8,6,'Đồng cỏ'],[1672,373,8,6,'Chuồng gà']
];
export function installVillage(world,width){
 const road={...path('dat-branch',null,[accessJunction(world,1614.7,385),[1631,385],[1651,385],[1651,397],[1645,397],[1645,385]]),width:5.6,kind:'connector',district:true};
 world.village={...village};
 world.sideRoads.push(road);
 world.branchRails=world.branchRails.filter(o=>locationOnPath(road,o).distance>5);
 world.pavement=datPavementIndex(world,width);
 const solid=(x,z,w,d,name)=>world.objects.push({kind:'district',name,x,z,angle:0,footprint:rectangleFootprint(x,z,0,w,d)});
 for(const [x,z] of grove)solid(x,z,.52,.52,'Cây ven làng');
 for(const c of cottages)solid(...c);
 for(const x of [1623,1630,1637])solid(x,395,4,2,'Chợ sớm');
 for(const z of [370,400])solid(1646,z,4,26,'Kênh tưới');
 solid(1670,358,15,10,'Ao cá');
 for(const z of [383.85,386.15])solid(1646,z,7,.25,'Lan can cầu');
}
