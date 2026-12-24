import {corridorAt} from './game/intercity.js';
import {benchSite} from './game/sen-bench.js';
import {landings,pierHeight,channel,pierZ} from './game/river-piers.js';
import {inWildlife,inReserve} from './game/wildlife.js';
import {parkFixtures} from './game/lotus-park.js';
import {islandAt} from './game/islands.js';
import {coastX} from './game/sky-loop.js';
import {counters,stationPoint} from './game/winter-guests.js';
import {snowPark,pines,snowStop} from './game/winter.js';
import {installExpressway} from './game/expressway.js';
import {ports,inRiver} from './game/ferry.js';
import {path} from './exam-layout.js';
import {rectangleFootprint} from './driving.js';
import {datPavementIndex} from './dat-streets.js';

export const facades=[
  ...Array.from({length:9},(_,i)=>[-390+i*9,233,8,3+i%3]),
  [-285,233,23,12],[-252,233,22,10],[-484,233,19,2],[-455,233,19,2],
  [-367,268,35,4,'HỒ SEN PLAZA'],[-330,268,21,3,'KARAOKE'],[-302,268,22,2,'SEN BAR']
];
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function districtLevel(x,z){
  const bridge=4*smooth((78-Math.abs(x+325))/62)*smooth((19-Math.abs(z-390))/10);
  const tunnel=-3*smooth((64-Math.abs(z-320))/41)*smooth((14-Math.abs(x+205))/8);
  const parking=4.2*smooth((x+375)/65)*smooth((-225-x)/17)*smooth((28-Math.abs(z-308))/13);
  return bridge+tunnel+parking;
}
export function installDistrict(world,width){
  const west=world.sideRoads.find(r=>r.worldId==='west');
  if(!west)return;
  const entrance=west.points.reduce((a,b)=>Math.abs(a.x+535)<Math.abs(b.x+535)?a:b);
  const clear=o=>Math.abs(o.x-entrance.x)>10||o.z<entrance.z-4||o.z>196;
  world.objects=world.objects.filter(o=>clear(o)&&!inWildlife(o.x,o.z,4));
  world.branchRails=world.branchRails.filter(clear);
  function road(points,w=4.8){
    world.sideRoads.push({...path('dat-branch',null,points),kind:'connector',width:w,district:true});
  }
  road([[entrance.x,entrance.z],[entrance.x,195],[-535,250]]);
  road([[-535,250],[-535,390]]);
  road([[-535,250],[-433,250]]);
  for(let q=0;q<4;q++)road(Array.from({length:13},(_,i)=>{
    const a=(q+i/12)*Math.PI/2;
    return [-415+18*Math.cos(a),250+18*Math.sin(a)];
  }));
  road([[-397,250],[-205,250]]);
  road([[-205,250],[-205,390]]);
  road([[-415,268],[-415,315],[-415,343],[-415,390]]);
  road([[-535,390],[-415,390],[-205,390]],7.4);
  for(const [z,exit] of [[315,301],[343,357]]){
    road([[-415,z],[-270,z]],6);
    road([[-270,z],[-251,z],[-251,exit],[-270,exit],[-415,exit]],6);
  }
  world.ports=ports;
  world.landings=landings;
  road([[-415,390],[-415,460],[-415,480],[-380,480]],5);
  road([[-205,390],[-205,460],[-205,480],[-270,480]],5);
  for(const x of [-388,-262]){
    road([[x-8,480],[x-8,498],[x+8,498],[x+8,480]],4);
  }
  installExpressway(world,road,block);
  world.pavement=datPavementIndex(world,width);
  const oldBay=world.inBay;
  // Keep the Hải Minh shipping lane open westward. Extending water to
  // infinity submerges inland passes and their fuel courts.
  const inCoast=(x,z)=>z>=-125&&z<=1375&&x<coastX(z);
  world.inBay=p=>inCoast(p.x,p.z)||!!oldBay?.(p);
  for(const key of ['heightAt','terrainAt']){
    const base=world[key];
    world[key]=(x,z)=>{
      if(key==='heightAt'&&Math.abs(z-pierZ)<=2.4){
        const y=pierHeight(x,z);
        if(y!=null)return y;
      }
      if(key==='heightAt'&&islandAt(x,z))return .12;
      // Both lanes share a deck elevation, including where the shoreline
      // bends back under a single wheel track. Keep the seabed independent.
      if(key==='heightAt'&&world.national&&x< -700&&z>=-125&&z<=1375&&corridorAt({x,z},10)){
        const blend=smooth((-700-x)/44)*smooth(Math.min(z+125,1375-z)/32);
        const land=base(x,z);
        return land+blend*(Math.max(.94,land)-land);
      }
      if(x< -700&&inCoast(x,z))return -4*smooth((coastX(z)-x)/9);
      if(key==='terrainAt'&&inRiver(world,{x,z}))return channel.bed;
      const mix=Math.max(smooth(Math.min((x+633)/14,(-155-x)/25,(z-150)/50,(925-z)/40)),
        inReserve(x,z,9)?smooth(Math.min(x+630,-523-x,1008-z)/8):0);
      if(!mix)return base(x,z);
      const deck=key==='terrainAt' ? smooth((16-Math.abs(x+325))/5)*smooth((10-Math.abs(z-390))/3) : 0;
      return (1-mix)*base(x,z)+mix*districtLevel(x,z)*(1-deck);
    };
  }
  world.district=[
    ['Vòng xuyến Hồ Sen · Quảng trường Giáng sinh',-435,252,'↻'],['Công viên ven hồ',-478,252,'♣'],
    ['Phố giải trí',-330,252,'♪'],['Hầm phía đông',-207,315,'H'],
    ['Cầu vượt · 90 km/h',-325,392,'90'],['Bãi xe tầng 1',-275,343,'P1'],['Bãi xe tầng 2',-275,315,'P2'],
    ['Sân tuyết Hồ Sen',snowStop.x,snowStop.z,'❄']
  ].map(([label,x,z,icon],i)=>({label,id:'sen-'+i,x,z,stop:{x,z},icon,color:'#166e65'}));
  world.district.push(...landings.map(l=>({...l,...l.stop})));
  function block(name,x,z,w,d){
    const nx=Math.ceil(w/12),nz=Math.ceil(d/12);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const cx=x+w*((i+.5)/nx-.5),cz=z+d*((j+.5)/nz-.5);
      world.objects.push({kind:'district',name,x:cx,z:cz,angle:0,footprint:rectangleFootprint(cx,cz,0,w/nx,d/nz)});
    }
  }
  for(const [x,z,w,,name] of facades)block(name||'Nhà ở',x,z,w,13);
  for(let i=-4;i<=4;i++)block('Đảo tròn',-415,250+i*2,2*Math.sqrt(100-4*i*i),2);
  for(const s of [-1,1])for(let i=0;i<10;i++)block('Cây xanh',-480+36*s,276+i*10,.46,.46);
  for(const x of [-477,-448])block('Cây xanh',x,241,.46,.46);
  for(const side of [-1,1]){
    const at=d=>-325+side*d;
    for(const edge of [-1,1]){
      block('Tay vịn bến đò',at(37),pierZ+edge*1.5,6,.12);
      block('Lan can sàn chờ',at(32),pierZ+edge*2.35,4,.12);
      block('Cọc đi bộ',at(49),pierZ+edge*1.1,.28,.28);
    }
    block('Lan can đầu bến',at(30),pierZ,.12,4.8);
    block('Ghế chờ đò',at(44),pierZ+1.95,4,.6);
    block('Bảng giờ đò',at(42),pierZ-2,.25,.25);
    block('Nhà vé',-325+side*51,471,6,5);
    for(const z of [475,485])block('Lan can bến phà',-325+side*45,z,10,.3);
  }
  block('Ghế công viên',benchSite.x,benchSite.z,benchSite.width,benchSite.depth);
  block('Hồ Sen',-480,326,56,48);
  for(const [x,z] of [...pines,[-6,-11],[6,-11]])block('Sân tuyết',snowPark.x+x,snowPark.z+z,1.4,1.4);
  parkFixtures(block);
  block('Dốc trượt',snowPark.x-17,snowPark.z,13,84);
  for(const side of [-1,1])for(let j=0;j<4;j++)block('Nhà gỗ',snowPark.x-9+j*10,snowPark.z+side*60.5,8,5);
  block('Đu quay',snowPark.x-3,snowPark.z+30,1.08,1.08);
  for(const r of counters){
    const ticket=stationPoint(r,-5,-5),desk=stationPoint(r,2.35,-1.27);
    const side=Math.abs(Math.sin(r.angle))>.5;
    block('Quầy vé',snowPark.x+ticket.x,snowPark.z+ticket.z,side?1.92:2.65,side?2.65:1.92);
    if(r.id!=='entrance')block('Bàn vận hành',snowPark.x+desk.x,snowPark.z+desk.z,side?.6:1.1,side?1.1:.6);
  }
  block('Tháp tuyết',snowPark.x+12,snowPark.z+32,3,3);
  block('Vòng quay',-480,281,19,4);
  for(const s of [-1,1]){
    block('Hầm',-205+s*5.8,320,.6,44);
    block('Lan can',-325,390+s*8, 32,.4);
    for(const z of [315,343])block('Bãi xe',-281,z+s*6.6,45,.4);
  }
  for(const z of [294.4,363.6])block('Bãi xe',-282,z,76,.4);
  for(const z of [308,350])block('Bãi xe',-244,z,.5,27);
  for(let x=-390;x<=-230;x+=20)block('Cột điện',x,242,.35,.35);
}
