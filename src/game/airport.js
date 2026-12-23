import {bacThanh} from './airfields.js';
import {path} from '../exam-layout.js';
import {datPoint} from '../dat-geometry.js';
import {rectangleFootprint} from '../driving.js';

// TX246 touches down every two real minutes. The same epoch is used by SQL 056.
export const arrivalAt=now=>Math.ceil((now+30000)/120000)*120000;
export function flight(now=Date.now()){
  const t=(now%120000)/1000;
  const x=t<15?1080+10*t-t*t/3:t<55?1155:t<75?1155-6*(t-55):
    t<95?1035+.8*(t-75)**2:1080-10*(120-t);
  return {x,y:t>=95?(120-t)*3.2:t>87?(t-87)**2*.38:0,
    heading:t<15?0:t<55?Math.min(1,(t-15)/6)*Math.PI:t<75?Math.PI:Math.max(0,1-(t-75)/5)*Math.PI,
    status:t<15?'Đã hạ cánh':t<55?'Trả khách':t<95?'Khởi hành':'Sắp hạ cánh'};
}
const gate=(label,x,z,angle,verb)=>({label,x,z,angle,verb});
const terminal=gate('Ga đến A',1060,-748,0,'Đón khách');
const apron=gate('Sân đỗ B2',1165,-804,0,'Trả khách');
const cargo=gate('Kho hàng không',1200,-750,Math.PI/2,'Dỡ hàng');
export const airportJobs={
 airpickup:{title:'Đón khách · TX246',item:'Khách chuyến bay TX246',reward:310000,xp:115,level:150,
   vehicles:['manual','vf3','xforce','bmw-330i'],sites:[terminal,gate('Sảnh đón đoàn',1110,-748,0,'Đón thêm khách')]},
 baggage:{title:'Xe hành lý sân bay',item:'Vali ký gửi',reward:345000,xp:125,level:200,vehicles:['truck-c1'],
   sites:[{...apron,verb:'Xếp vali'}, {...cargo,verb:'Bàn giao vali'}]},
 airbus:{title:'Xe buýt sân đỗ',item:'Hành khách ra máy bay',reward:380000,xp:140,level:250,
   vehicles:['minibus','coach'],sites:[{...terminal,label:'Ga đi A'},apron]},
 aircargo:{title:'Vận tải hàng không',item:'Kiện hàng ưu tiên',reward:410000,xp:150,level:300,
   vehicles:['truck-c1'],sites:[{...apron,verb:'Nhận kiện'},cargo]}
};
for(const [kind,job] of Object.entries(airportJobs))Object.assign(job,{airport:true,start:4,end:2,metres:kind==='airpickup'?1601:kind==='airbus'?1800:1918});
export function airportRoad(links){
  const main=links.find(r=>r.worldId==='3/-2/x');
  if(!main)return;
  const a=datPoint(main,56),b=datPoint(main,main.length-56);
  return {...path('dat-branch',null,[[a.x,a.z],[1020,-748],[1133,-748],[1133,-804],[1200,-804],[1200,-705],[b.x,b.z]],{radius:15}),
    width:5,kind:'airport'};
}
export function airportGrade(x,z){
  const apron=Math.min((x-970)/35,(1260-x)/35,(-z-675)/35,(z+940)/35);
  const strip=Math.min((bacThanh.length/2+48-Math.abs(x-bacThanh.x))/30,
    (95-Math.abs(z-bacThanh.z))/30);
  return Math.max(0,Math.min(1,Math.max(apron,strip)));
}
export function airportLot(x,z){
  return Math.abs(x-bacThanh.x)<=260&&Math.abs(z-bacThanh.z)<=65||x>=995&&x<=1235&&z<=-700&&z>=-915;
}
export function installAirport(world){
  const road=world.sideRoads.find(r=>r.kind==='airport');
  if(!road)return;
  world.airport=[terminal,apron,cargo].map((stop,i)=>({id:'airport-'+i,label:'Sân bay · '+stop.label,icon:'✈',color:'#155b72',x:stop.x,z:stop.z,stop}));
  world.objects=world.objects.filter(o=>!airportLot(o.x,o.z));
  for(const [x,z,l,w,name] of [[1081,-727,76,22,'nhà ga'],[1218,-751,18,35,'kho hàng'],
    [1025,-784,9,9,'đài kiểm soát'],[1075,-830,140,1,'hàng rào đường băng'],[1255,-830,32,1,'hàng rào đường băng'],[1165,-820,24,16,'máy bay']]){
    // Collision broad phase only searches nearby object centres.
    const nx=Math.ceil(l/12),nz=Math.ceil(w/12);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const cx=x+l*((i+.5)/nx-.5),cz=z+w*((j+.5)/nz-.5);
      world.objects.push({x:cx,z:cz,kind:'airport-wall',name,footprint:rectangleFootprint(cx,cz,0,l/nx,w/nz)});
    }
  }
}
