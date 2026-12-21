import {rectangleFootprint,overlapsFootprint} from '../driving.js';

export const storey=4,flight=3.6,stairWidth=1.45,steps=24;
const pastoral=[
  ['Văn phòng','office'],['Phòng tiếp đón','lounge'],['Hội trường','hall'],['Phòng họp','meeting'],
  ['Giáo lý 1','class'],['Giáo lý 2','class'],['Phòng ca đoàn','choir'],['Thư viện','library']
];
const rectory=[
  ['Phòng khách','lounge'],['Phòng ăn','dining'],['Phòng làm việc','office'],['Nhà bếp','kitchen'],
  ['Phòng nghỉ','bed'],['Phòng linh mục','bed'],['Phòng nguyện','chapel'],['Phòng đọc','library']
];

// Coordinates are shared by the renderer, swept movement and the camera.
// The stair runs from the front lobby to the rear landing. Both storeys
// share the same X/Z footprint, so elevation belongs to the walker only.
export function parishHouses(site){
  return [-1,1].map(side=>{
    const rooms=(side<0?pastoral:rectory).map(([name,type],i)=>({
      name,type,level:i>>2,side:i%2?1:-1,z:i%4<2?3.6:-3.6
    }));
    const house={key:site.id+'/'+side,x:site.x+side*64,z:site.z-9,side,rooms,
      title:side<0?'Nhà mục vụ':'Nhà xứ',half:side<0?11.8:10.4,levels:[[],[]]};
    for(let level=0;level<2;level++){
      layout(house,level,(x,z,w,d,h,material,base=0)=>{
        if(base>2||h<.09)return;
        house.levels[level].push({low:base+h<1.2,
          footprint:rectangleFootprint(house.x+x,house.z+z,0,w,d)});
      });
    }
    return house;
  });
}

export function layout(h,level,put){
  const w=h.half;
  put(0,-7.5,w*2,.26,4,'wall');
  for(const s of [-1,1]){
    put(s*w,0,.26,15,4,'wall');
    put(s*(w+1.6)/2,7.5,w-1.6,.26,4,'wall');
    put(s*(w+4)/2,0,w-4,.2,4,'plaster');
    for(const z of [-6.05,6.05])put(s*4,z,.2,2.9,4,'plaster');
    put(s*4,0,.2,5.2,4,'plaster');
    for(const z of [-3.6,3.6])put(s*4,z,.2,2,1.36,'plaster',2.64);
    put(s*stairWidth,0,.14,7.2,level?1.1:4,level?'rail':'plaster');
    if(level)put(s*(w-.1),8.65,.14,2.3,1.08,'rail');
    else for(const x of [2.55,w-1])put(x*s,9.42,.46,.46,4,'column');
  }
  put(0,7.5,3.2,.26,1.24,'wall',2.76);
  put(0,level?flight:-flight,stairWidth*2,.14,level?1.08:storey,level?'rail':'plaster');
  if(level)put(0,9.8,w*2,.16,1.08,'rail');
  for(const r of h.rooms)if(r.level===level)furnish(r,w,put);
}

function furnish({side:s,z,type},w,put){
  // Furniture is measured from the outer wall, keeping the door aisle free.
  const item=(u,v,a,b,height,mat,y=0)=>put(s*(w-u),z+v,a,b,height,mat,y);
  const desk=(u,v,a,b)=>{
    item(u,v,a,b,.11,'oak',.75);
    for(const du of [-1,1])for(const dv of [-1,1])
      item(u+du*(a/2-.1),v+dv*(b/2-.1),.11,.11,.75,'iron');
  };
  const seat=(u,v,dir)=>{
    item(u,v,.57,.59,.48,'wood');
    item(u+.25*dir,v,.09,.59,.52,'oak',.48);
  };
  if(type==='bed'){
    item(1.43,-1.1,2.47,2,.38,'wood');
    item(1.44,-1.1,2.38,1.95,.25,'linen',.38);
    item(1.83,-1.1,1.59,2.01,.09,'fabric',.63);
    item(.58,-1.1,.57,1.63,.15,'cream',.63);
    item(.6,2.45,.92,1.38,2.47,'oak');
  }else if(type==='library'){
    for(const v of [-2,0,2]){
      item(.38,v,.57,1.94,2.65,'wood');
      for(let i=0;i<5;i++)for(let j=0;j<9;j++)
        item(.68,v-.8+.2*j,.22,.16,.32+.05*(j%3),['fabric','gold','wine','sage'][(i+j)%4],.17+i*.5);
    }
    desk(3,1.7,1.25,2.42);seat(4,1.7,1);
  }else if(type==='lounge'){
    for(const v of [-2,2]){
      item(2.53,v,3.36,1,.47,'fabric');
      item(2.53,v*1.2,3.36,.24,.69,'sage',.47);
      for(const u of [1,4])item(u,v,.28,1,.72,'fabric');
    }
    item(2.53,0,2.2,1.05,.42,'oak');
  }else if(type==='dining'||type==='meeting'){
    desk(2.67,0,1.74,4.1);
    for(const v of [-1.45,0,1.45])for(const d of [-1,1])seat(2.67+d*1.32,v,d);
  }else if(type==='kitchen'){
    item(.68,0,.98,6,.94,'sage');
    item(.68,0,1.05,6,.12,'cream',.94);
    for(let i=-2;i<=2;i++)item(.47,i,.57,.97,.9,'oak',1.79);
    item(2.03,2.43,1,1,2.22,'linen');
    desk(3.35,-.65,1.3,2.8);
  }else if(type==='office'){
    desk(2.73,0,1.22,2.9);
    item(2.72,-.26,.11,1.08,.71,'iron',.86);
    seat(1.59,0,-1);seat(4.04,-.71,1);seat(4.04,.71,1);
    item(1,-2.6,1.4,.61,1.53,'oak');
  }else{
    const chapel=type==='chapel';
    if(type==='class')item(.19,0,.09,4.34,1.68,'sage',1.04);
    if(type==='choir'){
      item(.77,0,1,2.73,1.35,'iron');
      for(let i=0;i<27;i++)item(1.4,-1.16+i*.09,.42,.074,.06,'cream',.91);
    }
    if(chapel||type==='hall'){
      item(.94,0,1.28,3,.32,'oak');
      item(.94,0,.7,1.62,1.11,'wood');
      item(.94,0,.95,2.6,.12,'cream',1.11);
      item(.21,0,.1,.14,1.73,'gold',1.58);
      item(.21,0,.11,1.12,.14,'gold',2.62);
    }
    for(const u of [2.6,4.6])for(const v of [-1.72,1.72]){
      if(type==='class')desk(u,v,.7,2.25);
      for(const offset of [-.53,.53])seat(u+.76,v+offset,1);
    }
  }
}

export function nearbyHouse(route,p){
  if(!p)return;
  for(const site of route.churches??[]){
    if(Math.abs(Math.abs(p.x-site.x)-64)>18||Math.abs(p.z-site.z+9)>16)continue;
    return site.houses?.find(h=>Math.abs(h.x-p.x)<18);
  }
}

export function houseHeight(h,p){
  const x=p.x-h.x,z=p.z-h.z;
  if(Math.abs(x)<stairWidth&&Math.abs(z)<=flight)
    return storey*(flight-z)/(2*flight);
  return p.upperHouse===h.key?storey:0;
}

export function canEnterHouse(route,p,point,box){
  const h=nearbyHouse(route,point);
  if(!h)return true;
  if(p?.bike)return !overlapsFootprint(box,rectangleFootprint(h.x,h.z+1,0,2*h.half,18));
  const level=Number(p?.upperHouse===h.key);
  // Seated occupants are already covered by their chairs. Allow a walker
  // overlapping a newly started shift to move away from the staff member.
  for(const a of h.occupants??[]){
    if(a.sit||a.room.level!==level)continue;
    const x=h.x+a.x,z=h.z+a.z,d=Math.hypot(point.x-x,point.z-z);
    if(d<.54&&d<Math.hypot(p.x-x,p.z-z))return false;
  }
  return !h.levels[level].some(o=>overlapsFootprint(box,o.footprint));
}

export function updateLanding(route,p){
  const h=nearbyHouse(route,p);
  if(!h||Math.abs(p.x-h.x)>h.half||Math.abs(p.z-h.z)>10){delete p.upperHouse;return}
  if(Math.abs(p.x-h.x)>=stairWidth||Math.abs(p.z-h.z)>flight)return;
  if(p.z<h.z)p.upperHouse=h.key;
  else delete p.upperHouse;
}
